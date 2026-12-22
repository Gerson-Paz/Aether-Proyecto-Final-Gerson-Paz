<script setup lang="ts">
import { gamePath, getGame } from "~/data/games";
import type { ChatMessage } from "~/utils/conversations";
import { parseThinking } from "~/composables/useThinkingParser";
const props = defineProps<{ messages: ChatMessage[]; busy: boolean; ready: boolean; visible: boolean }>();
defineEmits<{ edit: [id: string]; regenerate: [] }>();
const { radiusClasses } = useUIUtils();
const { copy } = useClipboard({ legacy: true });
const feedback = ref("");
async function copyText(text: string) {
  try {
    await copy(text);
    feedback.value = "Respuesta copiada.";
  } catch {
    feedback.value = "El navegador no permitió copiar la respuesta.";
  }
}
function gameLinks(message: ChatMessage) {
  if (!Array.isArray(message.catalogSlugs)) return [];
  return [...new Set(message.catalogSlugs)].slice(0, 4)
    .flatMap((slug) => {
      const game = getGame(slug);
      return game ? [{ title: game.title, to: gamePath(game.slug) }] : [];
    });
}
function parsed(m: ChatMessage) {
  return m.role === "assistant" && !m.thinking
    ? parseThinking(m.content)
    : { thinking: m.thinking, cleanContent: m.content };
}
// Vue escapa tanto el texto normal como el contenido de las cercas de código.
function blocks(text: string) {
  return text
    .split(/^`{3}[^\n]*\n?/gm)
    .map((body, i) => ({ body, code: i % 2 === 1 }));
}
const voice = shallowRef<SpeechSynthesisVoice>();
const speaking = ref("");
const synth =
  typeof window !== "undefined" ? window.speechSynthesis : undefined;
function voices() {
  const local = synth?.getVoices().filter((v) => v.localService) ?? [];
  voice.value = local.find((v) => /^es/i.test(v.lang)) ?? local[0];
}
function stop() {
  speaking.value = "";
  synth?.cancel();
}
function read(m: ChatMessage) {
  stop();
  if (!voice.value || !synth) return;
  const utterance = new SpeechSynthesisUtterance(parsed(m).cleanContent);
  utterance.voice = voice.value;
  utterance.lang = voice.value.lang;
  speaking.value = m.id;
  utterance.onend = utterance.onerror = () => {
    if (speaking.value === m.id) speaking.value = "";
  };
  synth.speak(utterance);
}
watch(() => props.visible, (visible) => {
  if (!visible && speaking.value) stop();
});
onMounted(() => {
  voices();
  synth?.addEventListener("voiceschanged", voices);
});
onBeforeUnmount(() => {
  stop();
  synth?.removeEventListener("voiceschanged", voices);
});
</script>
<template>
  <div class="flex flex-col gap-6 p-3 sm:p-6">
    <article
      v-for="m in messages"
      :key="m.id"
      class="min-w-0 max-w-full"
      :class="
        m.role === 'user'
          ? ['self-end bg-elevated px-4 py-3 sm:max-w-[88%]', radiusClasses]
          : 'self-stretch'
      "
    >
      <header class="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted">
        <UIcon
          :name="m.role === 'user' ? 'i-lucide-user' : 'i-lucide-sparkles'"
        />
        <strong class="text-highlighted">{{
          m.role === "user" ? "Tú" : m.catalogReply ? "Catálogo de AETHER" : "Aether AI · Ollama"
        }}</strong>
        <time v-if="m.createdAt" :datetime="m.createdAt">{{
          new Date(m.createdAt).toLocaleString("es", {
            dateStyle: "short",
            timeStyle: "short",
          })
        }}</time>
      </header>
      <AppChatThinkingDisplay
        v-if="parsed(m).thinking"
        :thinking="parsed(m).thinking!"
      />
      <template v-for="(b, i) in blocks(parsed(m).cleanContent)" :key="i">
        <pre
          v-if="b.code"
          class="overflow-x-auto bg-muted p-3 text-sm"
          :class="radiusClasses"
        ><code>{{ b.body }}</code></pre>
        <p v-else class="whitespace-pre-wrap break-words leading-relaxed">
          {{ b.body }}
        </p>
      </template>
      <ul v-if="m.role === 'assistant' && m.content && gameLinks(m).length" class="aether-chat-links" aria-label="Fichas del catálogo">
        <li v-for="link in gameLinks(m)" :key="link.to">
          <NuxtLink :to="link.to"><UIcon name="i-lucide-arrow-up-right" /> {{ link.title }}</NuxtLink>
        </li>
      </ul>
      <p v-if="m.notice" class="text-sm text-muted">
        {{ m.notice }}
      </p>
      <footer class="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
        <UButton
          v-if="m.role === 'user'"
          variant="ghost"
          size="xs"
          aria-label="Editar y reenviar mi mensaje"
          :disabled="busy || !ready"
          @click="$emit('edit', m.id)"
          >Editar</UButton
        >
        <template v-else>
          <UButton
            v-if="m.content"
            variant="ghost"
            size="xs"
            icon="i-lucide-copy"
            aria-label="Copiar respuesta de Aether AI"
            @click="copyText(parsed(m).cleanContent)"
            >Copiar</UButton
          >
          <UButton
            v-if="voice && m.content"
            icon="i-lucide-volume-2"
            variant="ghost"
            size="xs"
            :aria-label="speaking === m.id ? 'Detener lectura en voz alta' : 'Leer respuesta en voz alta'"
            @click="speaking === m.id ? stop() : read(m)"
            >{{ speaking === m.id ? "Detener lectura" : "Leer" }}</UButton
          >
          <UButton
            v-if="m === messages.at(-1)"
            variant="ghost"
            size="xs"
            icon="i-lucide-rotate-ccw"
            :aria-label="m.notice ? 'Reintentar respuesta de Aether AI' : 'Regenerar respuesta de Aether AI'"
            :disabled="busy || (!ready && !m.notice)"
            @click="$emit('regenerate')"
            >{{ m.notice ? "Reintentar respuesta" : "Regenerar" }}</UButton
          >
        </template>
      </footer>
    </article>
    <small role="status" aria-live="polite" aria-atomic="true">{{ feedback }}</small>
  </div>
</template>
