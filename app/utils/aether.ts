export const AETHER_MODEL = "qwen-coder-gerson:latest";
export const OLLAMA_PORT = 11434;

export const aetherLogoPaths = {
  logo: "/img/logo/aether-logo.webp",
  icon: "/img/logo/aether-icono.svg",
} as const;

export function getOllamaHostname() {
  return typeof window === "undefined" ? "127.0.0.1" : window.location.hostname;
}
