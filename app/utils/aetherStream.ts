interface ChatChunk {
  message?: { content?: string };
}

const FIRST_CHUNK_TIMEOUT_MS = 90_000;
const STREAM_IDLE_TIMEOUT_MS = 45_000;
const PUBLISH_INTERVAL_MS = 50;

// Agrupa fragmentos para evitar repintados y escrituras en localStorage por token.
export async function consumeAetherStream(
  open: (signal: AbortSignal) => Promise<AsyncIterable<ChatChunk>>,
  controller: AbortController,
  publish: (text: string) => void,
) {
  const { signal } = controller;
  let deadline: ReturnType<typeof setTimeout> | undefined;
  let nextPublish: ReturnType<typeof setTimeout> | undefined;
  let pending = "";

  function resetDeadline(delay: number) {
    clearTimeout(deadline);
    deadline = setTimeout(() => {
      controller.abort(new DOMException("Ollama dejó de enviar datos.", "TimeoutError"));
    }, delay);
  }

  function flush() {
    clearTimeout(nextPublish);
    nextPublish = undefined;
    if (!pending) return;
    const text = pending;
    pending = "";
    publish(text);
  }

  try {
    signal.throwIfAborted();
    resetDeadline(FIRST_CHUNK_TIMEOUT_MS);
    const stream = await open(signal);
    signal.throwIfAborted();
    for await (const chunk of stream) {
      signal.throwIfAborted();
      resetDeadline(STREAM_IDLE_TIMEOUT_MS);
      if (!chunk.message?.content) continue;
      pending += chunk.message.content;
      nextPublish ??= setTimeout(flush, PUBLISH_INTERVAL_MS);
    }
    signal.throwIfAborted();
  } finally {
    clearTimeout(deadline);
    flush();
  }
}
