import { beforeEach, describe, it, expect } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { nextTick } from "vue";
import { useChatStore } from "~/stores/chat";
import { readAttachment, TXT_LIMIT } from "~/utils/conversations";

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});

describe("Historial del navegador", () => {
  it("aísla el historial anterior y restaura conversaciones de AETHER tras recargar", async () => {
    const old = {
      selectedModel: "uno",
      messages: [
        { role: "user", content: "Origen" },
        { role: "assistant", content: "Respuesta", thinking: "Notas" },
      ],
    };
    localStorage.setItem("app:chat", JSON.stringify(old));
    localStorage.setItem("app:conversations:v1", JSON.stringify(old));
    const chat = useChatStore();
    expect(chat.active.title).toBe("Nuevo chat");
    expect(chat.messages).toEqual([]);
    chat.addMessage({ role: "user", content: "Pregunta en AETHER" });
    chat.addMessage({ role: "assistant", content: "Respuesta de AETHER", thinking: "Notas" });
    const first = chat.active.id;
    chat.create();
    chat.setSelectedModel("dos");
    await nextTick();
    chat.$dispose();
    setActivePinia(createPinia());
    const restored = useChatStore();
    expect(restored.conversations).toHaveLength(2);
    expect(restored.selectedModel).toBe("dos");
    restored.select(first);
    expect(restored.messages[1]?.thinking).toBe("Notas");
    expect(localStorage.getItem("app:conversations:v1")).toBe(JSON.stringify(old));
    expect(localStorage.getItem("app:chat")).toBe(JSON.stringify(old));
  });
  it("mantiene un flujo pendiente ligado a su conversación", () => {
    const s = useChatStore();
    const first = s.active.id;
    const answer = s.addMessage({ role: "assistant", content: "" });
    s.create();
    s.addMessage({ role: "user", content: "Otra pregunta" });
    answer.content += "Fragmento";
    expect(s.messages.map((m) => m.content)).toEqual(["Otra pregunta"]);
    s.select(first);
    expect(s.messages[0]?.content).toBe("Fragmento");
  });
  it("importa una copia con identificadores nuevos y rechaza datos inválidos antes de modificar el historial", () => {
    const s = useChatStore();
    s.addMessage({ role: "user", content: "Pregunta" });
    const original = s.active;
    s.importChat(JSON.stringify({ version: 1, conversation: original }));
    expect(s.active.id).not.toBe(original.id);
    expect(s.messages[0]?.id).not.toBe(original.messages[0]?.id);
    for (const data of [
      "{",
      "[]",
      JSON.stringify({
        version: 1,
        conversation: {
          ...original,
          messages: [{ role: "system", content: "X" }],
        },
      }),
    ])
      expect(() => s.importChat(data)).toThrow();
    expect(s.conversations).toHaveLength(2);
    s.remove(s.active.id);
    expect(s.active.id).toBe(original.id);
  });
  it("lee TXT locales y comprueba extensión, tamaño y texto vacío", async () => {
    await expect(
      readAttachment(new File(["¡Hola!"], "nota.TXT")),
    ).resolves.toEqual({ name: "nota.TXT", content: "¡Hola!" });
    for (const file of [
      new File(["x"], "foto.jpg"),
      new File([" "], "vacio.txt"),
      new File(["x".repeat(TXT_LIMIT + 1)], "grande.txt"),
    ])
      await expect(readAttachment(file)).rejects.toThrow();
  });
});
