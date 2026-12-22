import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useOllama } from "~/composables/useOllama";
import { AETHER_MODEL } from "~/utils/aether";

beforeEach(() => setActivePinia(createPinia()));
afterEach(() => vi.unstubAllGlobals());

it("envía el historial con fetch al endpoint nativo y entrega los fragmentos del SDK", async () => {
  const parts = [
    { message: { content: "Hola", thinking: "Notas" }, done: false },
    { message: { content: "" }, done: true, eval_count: 2 },
  ];
  const fetch = vi
    .fn()
    .mockResolvedValue(
      new Response(parts.map((p) => JSON.stringify(p)).join("\n") + "\n"),
    );
  vi.stubGlobal("fetch", fetch);
  const api = useOllama();
  const request = {
    model: AETHER_MODEL,
    stream: true as const,
    messages: [{ role: "user", content: "Saluda" }],
  };
  const stream = await api.streamChat(request);
  const received = [];
  for await (const part of stream) received.push(part);
  expect(received).toEqual(parts);
  const [url, init] = fetch.mock.calls[0]!;
  expect(url).toBe(`http://${window.location.hostname}:11434/api/chat`);
  expect(init.method.toUpperCase()).toBe("POST");
  expect(JSON.parse(init.body)).toEqual(request);
});

it("cancela incluso antes de recibir las cabeceras", async () => {
  const controller = new AbortController();
  vi.stubGlobal(
    "fetch",
    (_: unknown, init: RequestInit) =>
      new Promise((_, reject) => {
        expect(init.signal).toBe(controller.signal);
        init.signal!.addEventListener("abort", () =>
          reject(new Error("Abortado")),
        );
      }),
  );
  const api = useOllama();
  const pending = api.streamChat(
    { model: "local", messages: [], stream: true },
    controller.signal,
  );
  expect(api.isLoading.value).toBe(true);
  controller.abort();
  await expect(pending).rejects.toThrow("No se pudo recibir");
  expect(api.isLoading.value).toBe(false);
});

it("informa en español cuando falla la conexión antes de abrir el chat", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  const api = useOllama();
  await expect(
    api.streamChat(
      { model: AETHER_MODEL, messages: [], stream: true },
      new AbortController().signal,
    ),
  ).rejects.toThrow(
    `No se pudo recibir la conversación en tiempo real con el modelo ${AETHER_MODEL}`,
  );
  expect(api.error.value).toBe(
    `No se pudo recibir la conversación en tiempo real con el modelo ${AETHER_MODEL}`,
  );
  expect(api.isLoading.value).toBe(false);
});

it("explica en español que el modelo local ya no está disponible", async () => {
  const fetch = vi.fn().mockResolvedValue(new Response('{"models":[]}'));
  vi.stubGlobal("fetch", fetch);
  const api = useOllama();
  await api.fetchModels();
  await expect(
    api.verifyLocalModel(AETHER_MODEL, new AbortController().signal),
  ).rejects.toThrow("El modelo ya no está disponible.");
  expect(fetch).toHaveBeenCalledTimes(1);
});

it("distingue una lista vacía válida de una API inaccesible", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response('{"models":[]}'))
    .mockRejectedValueOnce(new Error("Sin red"));
  vi.stubGlobal("fetch", fetch);
  const api = useOllama();
  await api.fetchModels();
  expect(api.models.value).toEqual([]);
  expect(api.error.value).toBeNull();
  await expect(api.fetchModels()).rejects.toThrow("No se pudieron obtener");
});

it("identifica alias de modelos remotos antes de enviar el historial", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          models: [{ name: "alias", digest: "123", modified_at: "2026-12-17" }],
        }),
      ),
    )
    .mockResolvedValueOnce(
      new Response(
        '{"remote_model":"remoto","remote_host":"https://example.invalid"}',
      ),
    );
  vi.stubGlobal("fetch", fetch);
  const api = useOllama();
  await api.fetchModels();
  await expect(
    api.verifyLocalModel("alias", new AbortController().signal),
  ).rejects.toThrow("ejecución local");
  expect(fetch.mock.calls.map(([url]) => new URL(url).pathname)).toEqual([
    "/api/tags",
    "/api/show",
  ]);
});

it("interrumpe el streaming después del primer fragmento", async () => {
  const controller = new AbortController();
  const first = { message: { content: "Fragmento" }, done: false };
  vi.stubGlobal("fetch", (_: unknown, init: RequestInit) => {
    expect(init.signal).toBe(controller.signal);
    const body = new ReadableStream<Uint8Array>({
      start(stream) {
        stream.enqueue(new TextEncoder().encode(JSON.stringify(first) + "\n"));
        init.signal!.addEventListener("abort", () => stream.error(init.signal!.reason));
      },
    });
    return Promise.resolve(new Response(body));
  });
  const stream = await useOllama().streamChat(
    { model: AETHER_MODEL, messages: [], stream: true },
    controller.signal,
  );
  const iterator = stream[Symbol.asyncIterator]();
  await expect(iterator.next()).resolves.toMatchObject({ value: first, done: false });
  const next = iterator.next();
  controller.abort();
  await expect(next).rejects.toMatchObject({ name: "AbortError" });
});
