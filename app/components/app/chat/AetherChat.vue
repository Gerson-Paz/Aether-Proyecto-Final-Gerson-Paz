<script setup lang="ts">
import { consumeAetherStream } from "~/utils/aetherStream";
import { AETHER_MODEL, aetherLogoPaths } from "~/utils/aether";
import { getGame } from "~/data/games";
import { buildCatalogChat, catalogReply, redactChatText, selectCatalogContext } from "~/utils/aetherCatalog";

const open = defineModel<boolean>("open", { required: true });
const chat = useChatStore();
const route = useRoute();
const activeGame = computed(() => route.name === "tienda-slug" && typeof route.params.slug === "string"
  ? getGame(route.params.slug) : undefined);
const input = ref<{ setDraft: (text: string) => void }>();
const suggestions = computed(() => activeGame.value ? [
  { label: "Requisitos", question: `¿Cuáles son los requisitos de ${activeGame.value.title}?` },
  { label: "Juegos similares", question: `Recomiéndame juegos similares a ${activeGame.value.title}.` },
  { label: "Alternativas hasta Bs 200", question: `Recomiéndame juegos similares a ${activeGame.value.title} con un presupuesto de Bs 200.` },
] : [
  { label: "Hasta Bs 200", question: "¿Qué juegos me recomiendas hasta Bs 200?" },
  { label: "Juegos de terror", question: "¿Qué juegos de terror hay en el catálogo?" },
  { label: "Requisitos para PC", question: "¿Cuáles son los requisitos de Elden Ring?" },
]);
const { models, fetchModels, streamChat, verifyLocalModel } = useOllama();
const status = ref<"idle" | "loading" | "ready" | "offline" | "missing">("idle");
const ready = computed(() => status.value === "ready");
const statusLabel = computed(() => ({
  idle: "Conexión automática con Ollama",
  loading: "Conectando con Ollama…",
  ready: "Ollama conectado",
  offline: "No se pudo conectar con Ollama. Comprueba que esté disponible y vuelve a intentar.",
  missing: `El modelo ${AETHER_MODEL} no está disponible para ejecución local en Ollama.`,
})[status.value]);

const generation = shallowRef<{ chatId: string; controller: AbortController }>();
const busy = computed(() => generation.value?.chatId === chat.active.id);
const generating = computed(() => !!generation.value);
const hasStreamedText = ref(false);
const progressLabel = computed(() => {
  if (!busy.value) return "Ollama está respondiendo en otro chat.";
  return hasStreamedText.value ? "Generando respuesta…" : "Esperando respuesta de Ollama…";
});
const liveMessage = ref("");
let liveMessageId = 0;
function announce(message: string) {
  const id = ++liveMessageId;
  liveMessage.value = "";
  void nextTick(() => {
    if (id === liveMessageId) liveMessage.value = message;
  });
}
const retrying = ref(false);
const actionsLocked = computed(() => generating.value || retrying.value);
const showHistory = ref(false);
const scrollArea = ref<HTMLElement>();
const closeButton = ref<HTMLButtonElement>();
const followOutput = ref(true);
let returnFocus: HTMLElement | undefined;

let connectionCheck: Promise<void> | undefined;
let connectionAbort: AbortController | undefined;

async function checkConnection(signal: AbortSignal) {
  status.value = "loading";
  try {
    await fetchModels(signal);
  } catch {
    status.value = "offline";
    return;
  }
  const model = models.value.find((entry) => entry.name === AETHER_MODEL);
  if (!model || "remote_host" in model || "remote_model" in model) {
    status.value = "missing";
    return;
  }
  try {
    await verifyLocalModel(AETHER_MODEL, signal);
    status.value = "ready";
  } catch (error) {
    status.value = signal.aborted || error instanceof TypeError ? "offline" : "missing";
  }
}

function refresh() {
  if (!connectionCheck) {
    const controller = new AbortController();
    connectionAbort = controller;
    const timeout = setTimeout(() => controller.abort(), 5000);
    connectionCheck = checkConnection(controller.signal).finally(() => {
      clearTimeout(timeout);
      connectionCheck = undefined;
      connectionAbort = undefined;
    });
  }
  return connectionCheck;
}

function stop() {
  generation.value?.controller.abort();
}

watch(open, async (visible) => {
  if (visible) {
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
    if (!ready.value && !generating.value) void refresh();
    followOutput.value = true;
    await nextTick();
    closeButton.value?.focus();
    scrollToLatest();
  } else {
    showHistory.value = false;
    returnFocus?.focus();
  }
}, { immediate: true });
watch(() => chat.active.id, () => { followOutput.value = true; });
watch(
  () => [chat.active.id, chat.messages.length, chat.messages.at(-1)?.content, busy.value],
  scrollToLatest,
  { flush: "post" },
);
onBeforeUnmount(() => {
  stop();
  connectionAbort?.abort();
});

function scrollToLatest() {
  const area = scrollArea.value;
  if (open.value && area && followOutput.value) area.scrollTop = area.scrollHeight;
}

function trackScroll() {
  const area = scrollArea.value;
  if (area) followOutput.value = area.scrollHeight - area.clientHeight - area.scrollTop < 48;
}

async function generate() {
  if (generating.value || !ready.value) return;
  const id = chat.active.id;
  const latest = chat.messages.at(-1);
  if (!latest || latest.role !== "user") return;
  const recent = chat.messages.slice(-7, -1);
  const selection = selectCatalogContext(latest.content, latest.contextGameSlug, recent
    .filter((message) => message.role === "user").map((message) => message.content));
  const exactReply = catalogReply(selection);
  const references = selection.categoryOverview ? [] : exactReply ? selection.games : selection.games.slice(0, 1);
  const answer = chat.addMessage({
    role: "assistant", content: "", catalogSlugs: references.map((game) => game.slug),
  });
  if (exactReply) {
    answer.content = exactReply;
    answer.catalogReply = true;
    announce("Respuesta del catálogo de AETHER lista.");
    return;
  }
  const messages = buildCatalogChat(latest.content, selection, recent);
  const controller = new AbortController();
  generation.value = { chatId: id, controller };
  hasStreamedText.value = false;
  answer.model = AETHER_MODEL;
  announce(progressLabel.value);
  try {
    await consumeAetherStream(async (signal) => {
      await verifyLocalModel(AETHER_MODEL, signal);
      return streamChat({ model: AETHER_MODEL, stream: true, messages, options: { num_ctx: 2048 } }, signal);
    }, controller, (text) => {
      answer.content += text;
      if (!hasStreamedText.value) {
        hasStreamedText.value = true;
        announce(progressLabel.value);
      }
    });
    if (!answer.content.trim()) {
      answer.content = "";
      answer.notice = "Ollama no devolvió texto. Puedes reintentar la respuesta.";
      announce(answer.notice);
    } else {
      announce("Respuesta de Aether AI completada.");
    }
  } catch {
    let notice: string;
    if (controller.signal.reason?.name === "TimeoutError") {
      notice = "Ollama tardó demasiado en enviar datos. Puedes reintentar la respuesta.";
    } else if (controller.signal.aborted) {
      notice = "Generación detenida.";
    } else {
      notice = "No se pudo completar la respuesta de Ollama. Puedes reintentarla o enviar otra consulta.";
      void refresh();
    }
    answer.notice = notice;
    announce(notice);
  } finally {
    generation.value = undefined;
  }
}

function send(text: string, contextGameSlug: string | null = activeGame.value?.slug ?? null) {
  if (!ready.value || actionsLocked.value || !text.trim()) return;
  followOutput.value = true;
  chat.addMessage({ role: "user", content: redactChatText(text).slice(0, 600), contextGameSlug: contextGameSlug ?? undefined });
  void generate();
}

async function regenerate() {
  const last = chat.messages.at(-1);
  if (actionsLocked.value || last?.role !== "assistant") return;
  const id = chat.active.id;
  if (!ready.value) {
    retrying.value = true;
    try {
      await refresh();
    } finally {
      retrying.value = false;
    }
  }
  if (!ready.value || chat.active.id !== id || chat.messages.at(-1) !== last) return;
  followOutput.value = true;
  chat.messages.pop();
  void generate();
}

function edit(id: string) {
  const index = chat.messages.findIndex((m) => m.id === id && m.role === "user");
  if (index < 0 || actionsLocked.value || !ready.value) return;
  const text = window.prompt("Editar y reenviar. Se reemplazarán los mensajes posteriores.", chat.messages[index]!.content)?.trim();
  if (!text) return;
  const contextGameSlug = chat.messages[index]?.contextGameSlug ?? null;
  chat.messages.splice(index);
  send(text, contextGameSlug);
}

function newChat() {
  if (chat.hasMessages) chat.create();
  showHistory.value = false;
}
</script>

<template>
  <Transition name="aether-panel">
    <section v-show="open" id="aether-chat-panel" class="aether-chat-panel" role="dialog"
      aria-modal="false" aria-labelledby="aether-chat-title">
      <header class="aether-chat-header">
        <img :src="aetherLogoPaths.icon" alt="" width="40" height="40" class="aether-chat-avatar" />
        <div class="min-w-0 flex-1">
          <h2 id="aether-chat-title">Aether AI</h2>
          <p class="break-all">{{ AETHER_MODEL }}</p>
        </div>
        <UButton icon="i-lucide-history" variant="ghost" color="neutral" aria-label="Historial de conversaciones"
          :aria-expanded="showHistory" aria-controls="aether-chat-history" @click="showHistory = !showHistory" />
        <UButton icon="i-lucide-square-pen" variant="ghost" color="neutral" aria-label="Crear nuevo chat" @click="newChat" />
        <button ref="closeButton" type="button" class="aether-chat-close" aria-label="Cerrar Aether AI" @click="open = false">
          <UIcon name="i-lucide-x" />
        </button>
      </header>
      <div class="aether-chat-status">
        <span role="status" aria-live="polite" aria-atomic="true">
          <i :class="{ 'is-ready': ready }" aria-hidden="true" />{{ statusLabel }}
        </span>
        <UButton v-if="status === 'offline' || status === 'missing'" icon="i-lucide-refresh-cw"
          size="xs" variant="soft" aria-label="Reintentar conexión con Ollama" @click="refresh">Reintentar</UButton>
      </div>
      <p class="sr-only" role="status" aria-live="polite" aria-atomic="true">{{ liveMessage }}</p>
      <p v-if="activeGame" class="aether-chat-context">
        <UIcon name="i-lucide-gamepad-2" /> {{ activeGame.title }}
      </p>
      <AppChatHistory v-show="showHistory" id="aether-chat-history" @select="showHistory = false" />
      <p v-if="chat.storageError" role="alert" aria-live="assertive" class="px-4 py-2 text-sm text-error">{{ chat.storageError }}</p>
      <div ref="scrollArea" class="aether-chat-scroll" role="region" aria-label="Conversación con Aether AI"
        aria-live="off" :aria-busy="busy" tabindex="0" @scroll.passive="trackScroll">
        <AppChatDisplay v-if="chat.hasMessages" :key="chat.active.id" :messages="chat.messages"
          :busy="actionsLocked" :ready="ready" :visible="open" @edit="edit" @regenerate="regenerate" />
        <div v-else class="aether-chat-welcome">
          <img :src="aetherLogoPaths.icon" alt="" width="40" height="40" class="aether-chat-avatar" />
          <h3>¿En qué te ayudo?</h3>
          <p>Consulta el catálogo, tus opciones de presupuesto o los requisitos para PC.</p>
        </div>
      </div>
      <div v-if="generating" class="aether-chat-progress">
        <span>
          <UIcon name="i-lucide-loader-circle" aria-hidden="true" class="motion-safe:animate-spin" />
          {{ progressLabel }}
        </span>
        <UButton v-if="!busy" size="xs" variant="ghost" aria-label="Detener generación en curso" @click="stop">Detener</UButton>
      </div>
      <div v-if="activeGame || !chat.hasMessages" class="aether-chat-suggestions">
        <button v-for="suggestion in suggestions" :key="suggestion.label" type="button"
          :aria-label="`Usar sugerencia ${suggestion.label}: ${suggestion.question}`"
          :disabled="actionsLocked" @click="input?.setDraft(suggestion.question)">
          {{ suggestion.label }}
        </button>
      </div>
      <AppChatInput :key="chat.active.id" ref="input" :ready="ready && !actionsLocked" :is-loading="busy"
        @submit="send($event)" @stop="stop" />
    </section>
  </Transition>
</template>
