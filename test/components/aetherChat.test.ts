import { computed, defineComponent, nextTick, onBeforeUnmount, ref, shallowRef, watch } from "vue";
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useChatStore } from "~/stores/chat";
import { AETHER_MODEL } from "~/utils/aether";

const route = { name: "index", params: {} };
let ollama: {
  models: ReturnType<typeof ref>;
  fetchModels: ReturnType<typeof vi.fn>;
  streamChat: ReturnType<typeof vi.fn>;
  verifyLocalModel: ReturnType<typeof vi.fn>;
};

Object.assign(globalThis, {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  shallowRef,
  watch,
  useRoute: () => route,
  useChatStore,
  useOllama: () => ollama,
});

const AetherChat = (await import("~/components/app/chat/AetherChat.vue")).default;

const ChatInputStub = defineComponent({
  name: "AppChatInput",
  props: { ready: Boolean, isLoading: Boolean },
  emits: ["submit", "stop"],
  methods: {
    setDraft() {},
  },
  template: '<form class="composer"><slot /></form>',
});

const ChatDisplayStub = defineComponent({
  name: "AppChatDisplay",
  props: { messages: Array, busy: Boolean, ready: Boolean, visible: Boolean },
  emits: ["edit", "regenerate"],
  template: '<div class="chat-display" />',
});

function mountChat() {
  return mount(AetherChat, {
    props: { open: true },
    global: {
      stubs: {
        UButton: defineComponent({ template: "<button type='button'><slot /></button>" }),
        UIcon: true,
        AppChatHistory: true,
        AppChatDisplay: ChatDisplayStub,
        AppChatInput: ChatInputStub,
      },
    },
  });
}

function inputStub(wrapper: ReturnType<typeof mountChat>) {
  return wrapper.findComponent(ChatInputStub);
}

function displayStub(wrapper: ReturnType<typeof mountChat>) {
  return wrapper.findComponent(ChatDisplayStub);
}

async function flushUi() {
  await flushPromises();
  await nextTick();
  await flushPromises();
}

async function flushMicrotasks() {
  for (let i = 0; i < 12; i += 1) {
    await Promise.resolve();
    await nextTick();
  }
}

describe("Aether AI: errores, cancelación y reintentos", () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
    ollama = {
      models: ref([{ name: AETHER_MODEL, modified_at: "2026-12-22", size: 1, digest: "abc" }]),
      fetchModels: vi.fn().mockResolvedValue(undefined),
      verifyLocalModel: vi.fn().mockResolvedValue(undefined),
      streamChat: vi.fn(),
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("libera la generación tras un corte y permite enviar otra consulta", async () => {
    ollama.streamChat
      .mockResolvedValueOnce((async function* () {
        yield { message: { content: "Parcial" } };
        throw new Error("Conexión interrumpida");
      })())
      .mockResolvedValueOnce((async function* () {
        yield { message: { content: "Respuesta nueva" } };
      })());

    const wrapper = mountChat();
    await flushUi();
    expect(inputStub(wrapper).props("ready")).toBe(true);

    inputStub(wrapper).vm.$emit("submit", "Primera consulta");
    await flushUi();

    const chat = useChatStore();
    expect(chat.messages).toHaveLength(2);
    expect(chat.messages[1]).toMatchObject({
      role: "assistant",
      content: "Parcial",
      notice: expect.stringContaining("No se pudo completar la respuesta de Ollama"),
    });
    expect(chat.messages[1]?.notice).toContain("enviar otra consulta");
    expect(inputStub(wrapper).props("ready")).toBe(true);
    expect(inputStub(wrapper).props("isLoading")).toBe(false);

    inputStub(wrapper).vm.$emit("submit", "Segunda consulta");
    await flushUi();

    expect(chat.messages).toHaveLength(4);
    expect(chat.messages[3]).toMatchObject({
      role: "assistant",
      content: "Respuesta nueva",
    });
    expect(chat.messages[3]?.notice).toBeUndefined();
    expect(inputStub(wrapper).props("ready")).toBe(true);
  });

  it("libera la generación al cancelar y permite continuar con otra consulta", async () => {
    ollama.streamChat
      .mockImplementationOnce((_request, signal: AbortSignal) =>
        Promise.resolve((async function* () {
          yield { message: { content: "Deteniendo" } };
          await new Promise((_, reject) => {
            signal.addEventListener("abort", () => reject(signal.reason), { once: true });
          });
        })()),
      )
      .mockResolvedValueOnce((async function* () {
        yield { message: { content: "Lista" } };
      })());

    const wrapper = mountChat();
    await flushUi();
    inputStub(wrapper).vm.$emit("submit", "Consulta larga");
    await flushUi();
    expect(inputStub(wrapper).props("isLoading")).toBe(true);

    inputStub(wrapper).vm.$emit("stop");
    await flushUi();

    const chat = useChatStore();
    expect(chat.messages[1]).toMatchObject({
      role: "assistant",
      content: "Deteniendo",
      notice: "Generación detenida.",
    });
    expect(inputStub(wrapper).props("ready")).toBe(true);
    expect(inputStub(wrapper).props("isLoading")).toBe(false);

    inputStub(wrapper).vm.$emit("submit", "Otra consulta");
    await flushUi();
    expect(chat.messages).toHaveLength(4);
    expect(chat.messages[3]?.content).toBe("Lista");
  });

  it("libera la generación cuando se agota el tiempo de espera", async () => {
    vi.useFakeTimers();
    ollama.streamChat.mockImplementationOnce((_request, signal: AbortSignal) =>
      Promise.resolve((async function* () {
        yield { message: { content: "Parcial" } };
        await new Promise((_, reject) => {
          signal.addEventListener("abort", () => reject(signal.reason), { once: true });
        });
      })()),
    );

    const wrapper = mountChat();
    await flushMicrotasks();
    inputStub(wrapper).vm.$emit("submit", "Consulta lenta");
    await flushMicrotasks();
    expect(inputStub(wrapper).props("isLoading")).toBe(true);

    await vi.advanceTimersByTimeAsync(90_000);
    await flushMicrotasks();

    const chat = useChatStore();
    expect(chat.messages[1]).toMatchObject({
      role: "assistant",
      content: "Parcial",
      notice: expect.stringContaining("tardó demasiado"),
    });
    expect(chat.messages[1]?.notice).toContain("reintentar");
    expect(inputStub(wrapper).props("ready")).toBe(true);
    expect(inputStub(wrapper).props("isLoading")).toBe(false);
  });

  it("permite reintentar la conexión y luego enviar una consulta", async () => {
    ollama.fetchModels
      .mockRejectedValueOnce(new Error("Sin red"))
      .mockResolvedValueOnce(undefined);
    const wrapper = mountChat();
    await flushUi();

    expect(wrapper.text()).toContain("No se pudo conectar con Ollama");
    expect(inputStub(wrapper).props("ready")).toBe(false);

    const retry = wrapper.findAll("button").find((button) => button.text().includes("Reintentar"));
    expect(retry).toBeDefined();
    await retry!.trigger("click");
    await flushUi();

    expect(inputStub(wrapper).props("ready")).toBe(true);
    ollama.streamChat.mockResolvedValueOnce((async function* () {
      yield { message: { content: "Disponible de nuevo" } };
    })());
    inputStub(wrapper).vm.$emit("submit", "Consulta tras reconectar");
    await flushUi();

    const chat = useChatStore();
    expect(chat.messages[1]?.content).toBe("Disponible de nuevo");
  });

  it("permite reintentar una respuesta fallida cuando se recupera la conexión", async () => {
    ollama.fetchModels
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("Sin red"))
      .mockResolvedValueOnce(undefined);
    ollama.streamChat
      .mockRejectedValueOnce(new Error("Sin conexión"))
      .mockResolvedValueOnce((async function* () {
        yield { message: { content: "Recuperada" } };
      })());

    const wrapper = mountChat();
    await flushUi();
    inputStub(wrapper).vm.$emit("submit", "Consulta fallida");
    await flushUi();

    const chat = useChatStore();
    expect(chat.messages[1]?.notice).toContain("No se pudo completar");
    expect(inputStub(wrapper).props("ready")).toBe(false);

    displayStub(wrapper).vm.$emit("regenerate");
    await flushUi();

    expect(chat.messages).toHaveLength(2);
    expect(chat.messages[1]).toMatchObject({
      role: "assistant",
      content: "Recuperada",
    });
    expect(chat.messages[1]?.notice).toBeUndefined();
    expect(inputStub(wrapper).props("ready")).toBe(true);
  });

  it("avisa en español y limpia la respuesta cuando Ollama no devuelve texto", async () => {
    ollama.streamChat.mockResolvedValueOnce((async function* () {
      yield { message: { content: "   \n" } };
    })());

    const wrapper = mountChat();
    await flushUi();
    inputStub(wrapper).vm.$emit("submit", "Consulta vacía");
    await flushUi();

    const chat = useChatStore();
    expect(chat.messages[1]).toMatchObject({
      role: "assistant",
      content: "",
      notice: "Ollama no devolvió texto. Puedes reintentar la respuesta.",
    });
    expect(inputStub(wrapper).props("ready")).toBe(true);
  });
});
