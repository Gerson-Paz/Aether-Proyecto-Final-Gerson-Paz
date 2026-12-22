import { v4 as uuid } from "uuid";

export const personas = {
  General: "Eres un asistente general. Responde en español con claridad.",
  Académica:
    "Eres un tutor académico. Explica los conceptos con ejemplos en español.",
  Programación:
    "Eres un asistente de programación. Explica tus soluciones en español.",
  Creativa: "Eres un asistente creativo. Propón ideas originales en español.",
};
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
  thinking?: string;
  model?: string;
  seconds?: number;
  tokens?: number;
  tokensPerSecond?: number;
  notice?: string;
  contextGameSlug?: string;
  catalogSlugs?: string[];
  catalogReply?: boolean;
}
export interface Conversation {
  id: string;
  title: string;
  selectedModel: string;
  persona: keyof typeof personas;
  updatedAt: string;
  messages: ChatMessage[];
}
export function newConversation(selectedModel = ""): Conversation {
  return {
    id: uuid(),
    title: "Nuevo chat",
    persona: "General",
    selectedModel,
    updatedAt: new Date().toISOString(),
    messages: [],
  };
}

const record = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const date = (v: unknown) =>
  typeof v === "string" && Number.isFinite(Date.parse(v));

function readMessages(values: unknown): ChatMessage[] {
  if (!Array.isArray(values)) throw new Error("Lista de mensajes inválida.");
  return values.map((m) => {
    if (
      !record(m) ||
      (m.role !== "user" && m.role !== "assistant") ||
      typeof m.content !== "string" ||
      (m.createdAt !== undefined && !date(m.createdAt)) ||
      ["model", "thinking", "notice"].some(
        (k) => m[k] !== undefined && typeof m[k] !== "string",
      ) ||
      ["seconds", "tokens", "tokensPerSecond"].some(
        (k) =>
          m[k] !== undefined &&
          (typeof m[k] !== "number" || !Number.isFinite(m[k]) || m[k] < 0),
      )
    )
      throw new Error("Mensaje inválido.");
    return { ...m, id: uuid() } as ChatMessage;
  });
}
export function importConversation(text: string): Conversation {
  const data = JSON.parse(text);
  const c = data?.conversation;
  if (
    data?.version !== 1 ||
    !record(c) ||
    typeof c.title !== "string" ||
    !c.title.trim() ||
    typeof c.selectedModel !== "string" ||
    !date(c.updatedAt) ||
    typeof c.persona !== "string" ||
    !Object.hasOwn(personas, c.persona)
  )
    throw new Error("Formato de conversación inválido.");
  return {
    ...newConversation(c.selectedModel),
    title: c.title,
    persona: c.persona as Conversation["persona"],
    updatedAt: c.updatedAt as string,
    messages: readMessages(c.messages),
  };
}
export function migrateLegacy(text: string): Conversation {
  const old = JSON.parse(text);
  const c = newConversation(
    typeof old.selectedModel === "string" ? old.selectedModel : "",
  );
  c.messages = readMessages(old.messages);
  c.title =
    c.messages.find((m) => m.role === "user")?.content.slice(0, 60) || c.title;
  return c;
}
export const TXT_LIMIT = 8192;
export async function readAttachment(file: File) {
  if (!/\.txt$/i.test(file.name) || file.size > TXT_LIMIT)
    throw new Error("Elige un TXT de hasta 8 KiB.");
  const content = await file.text();
  if (!content.trim() || content.includes("\0"))
    throw new Error("El archivo debe contener texto.");
  return { name: file.name, content };
}
