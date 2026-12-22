import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { consumeAetherStream } from "~/utils/aetherStream";

function waitForAbort(signal: AbortSignal): Promise<never> {
  return new Promise((_, reject) => {
    if (signal.aborted) reject(signal.reason);
    else signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  });
}

describe("Flujo de Aether AI", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("publica por bloques mientras el flujo sigue abierto y vacía el último bloque", async () => {
    const publish = vi.fn();
    const result = consumeAetherStream(async () => (async function* () {
      yield { message: { content: "Frag" } };
      yield { message: { content: "mento " } };
      await new Promise((resolve) => setTimeout(resolve, 100));
      yield { message: { content: "final" } };
    })(), new AbortController(), publish);

    await vi.advanceTimersByTimeAsync(60);
    expect(publish.mock.calls).toEqual([["Fragmento "]]);
    await vi.advanceTimersByTimeAsync(60);
    await result;
    expect(publish.mock.calls).toEqual([["Fragmento "], ["final"]]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("cancela la espera inicial si Ollama no entrega el primer fragmento", async () => {
    const controller = new AbortController();
    const result = consumeAetherStream(waitForAbort, controller, vi.fn());
    const timedOut = expect(result).rejects.toMatchObject({ name: "TimeoutError" });

    await vi.advanceTimersByTimeAsync(89_000);
    expect(controller.signal.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1_000);
    await timedOut;
    expect(vi.getTimerCount()).toBe(0);
  });

  it("conserva el texto recibido si el flujo se corta por inactividad", async () => {
    const controller = new AbortController();
    const publish = vi.fn();
    const result = consumeAetherStream(async (signal) => (async function* () {
      yield { message: { content: "Respuesta parcial" } };
      await waitForAbort(signal);
    })(), controller, publish);
    const timedOut = expect(result).rejects.toMatchObject({ name: "TimeoutError" });

    await vi.advanceTimersByTimeAsync(45_000);
    await timedOut;
    expect(publish).toHaveBeenCalledExactlyOnceWith("Respuesta parcial");
  });

  it("mantiene el fragmento pendiente al detener una generación", async () => {
    const controller = new AbortController();
    const publish = vi.fn();
    const result = consumeAetherStream(async (signal) => (async function* () {
      yield { message: { content: "Ya recibido" } };
      await waitForAbort(signal);
    })(), controller, publish);
    const stopped = expect(result).rejects.toMatchObject({ name: "AbortError" });

    await vi.advanceTimersByTimeAsync(1);
    controller.abort();
    await stopped;
    expect(publish).toHaveBeenCalledExactlyOnceWith("Ya recibido");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("propaga el fallo al abrir el flujo sin publicar ni dejar temporizadores", async () => {
    const publish = vi.fn();
    const result = consumeAetherStream(
      async () => { throw new Error("Ollama no disponible"); },
      new AbortController(),
      publish,
    );

    await expect(result).rejects.toThrow("Ollama no disponible");
    expect(publish).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("conserva el texto parcial cuando el flujo se corta con un error", async () => {
    const publish = vi.fn();
    const result = consumeAetherStream(async () => (async function* () {
      yield { message: { content: "Respuesta parcial" } };
      throw new Error("Conexión interrumpida");
    })(), new AbortController(), publish);

    await expect(result).rejects.toThrow("Conexión interrumpida");
    expect(publish).toHaveBeenCalledExactlyOnceWith("Respuesta parcial");
    expect(vi.getTimerCount()).toBe(0);
  });
});
