import { existsSync } from "node:fs";
import { games, gamePath } from "./app/data/games";
import { aetherLogoPaths } from "./app/utils/aether";

// Los archivos ausentes no se solicitan desde el navegador.
const gameImages = Object.fromEntries(
  games.flatMap(({ cover, banner, gallery }) => [cover, banner, ...gallery])
    .filter((path) => existsSync(new URL(`./public${path}`, import.meta.url)))
    .map((path) => [path, true]),
);
export default defineNuxtConfig({
  app: {
    head: {
      htmlAttrs: { lang: "es" },
      link: [{ rel: "icon", type: "image/svg+xml", href: aetherLogoPaths.icon }],
    },
  },
  modules: ["@nuxt/ui", "@pinia/nuxt", "@vueuse/nuxt", "@nuxt/eslint"],
  css: ["~/assets/main.css", "~/assets/catalog.css", "~/assets/game-detail.css", "~/assets/commerce.css"],
  compatibilityDate: "2024-11-01",
  // Aplicación estática: Ollama atiende directamente las peticiones del navegador.
  ssr: false,
  ignore: ["**/pages/models.vue", "**/pages/modelfile.vue"],
  colorMode: { storageKey: "aether:color-mode", preference: "dark", fallback: "dark" },
  devtools: { enabled: false },
  runtimeConfig: { public: { gameImages, gameImagePriority: "external-first" } },
  nitro: {
    prerender: {
      routes: [
        "/", "/tienda", "/categorias", "/lista-de-deseos", "/carrito", "/biblioteca", "/settings",
        ...games.map((game) => gamePath(game.slug)),
      ],
    },
  },
  icon: {
    provider: "none",
    fallbackToApi: false,
    clientBundle: { icons: ["lucide:heart-off", "lucide:play", "lucide:maximize-2", "lucide:external-link", "lucide:swords", "lucide:compass", "lucide:ghost", "lucide:flame", "lucide:mountain", "lucide:shield", "lucide:crosshair", "lucide:gamepad-2", "lucide:house", "lucide:store", "lucide:layout-grid", "lucide:shopping-cart", "lucide:library", "lucide:message-circle", "lucide:cpu", "lucide:history", "lucide:volume-2", "lucide:arrow-down", "lucide:arrow-left", "lucide:arrow-right", "lucide:arrow-up", "lucide:arrow-up-right", "lucide:box", "lucide:brain", "lucide:check", "lucide:chevron-down", "lucide:chevron-left", "lucide:chevron-right", "lucide:chevron-up", "lucide:chevrons-left", "lucide:chevrons-right", "lucide:circle-alert", "lucide:circle-check", "lucide:circle-x", "lucide:clipboard", "lucide:clipboard-check", "lucide:clock", "lucide:cloud", "lucide:copy", "lucide:copy-check", "lucide:database", "lucide:ellipsis", "lucide:eye", "lucide:eye-off", "lucide:file", "lucide:file-text", "lucide:files", "lucide:folder", "lucide:folder-open", "lucide:grip-vertical", "lucide:hash", "lucide:heart", "lucide:info", "lucide:lightbulb", "lucide:loader-circle", "lucide:menu", "lucide:messages-square", "lucide:minus", "lucide:monitor", "lucide:moon", "lucide:panel-left-close", "lucide:panel-left-open", "lucide:plus", "lucide:refresh-cw", "lucide:rotate-ccw", "lucide:search", "lucide:settings", "lucide:sort-asc", "lucide:sparkles", "lucide:square", "lucide:square-pen", "lucide:sun", "lucide:trash-2", "lucide:triangle-alert", "lucide:upload", "lucide:user", "lucide:x"] },
  },
  future: {
    compatibilityVersion: 4,
  },
  ui: {
    fonts: false,
    theme: {
      colors: [
        "primary",
        "secondary",
        "success",
        "info",
        "warning",
        "error",
        "neutral",
      ],
    },
  },
});
