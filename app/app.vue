<script setup lang="ts">
import { es } from "@nuxt/ui/locale";
import { aetherLogoPaths } from "~/utils/aether";

const config = useAppConfig();
const chatOpen = useState("aether-chat-open", () => false);
const chatLoaded = ref(chatOpen.value);
watch(chatOpen, (open) => {
  if (open) chatLoaded.value = true;
});
const settings = useSettingsStore();

useHead({
  titleTemplate: (title) => title ? `${title} | AETHER` : "AETHER",
  htmlAttrs: { class: "aether" },
});
</script>

<template>
  <UApp :locale="es" :toaster="config.toaster">
    <div class="aether-shell" :class="{ 'aether-shell--compact': !settings.sidebarOpen }">
      <AppSidebar />
      <div class="aether-main">
        <header class="aether-top">
          <span><UIcon name="i-lucide-gamepad-2" /> Plataforma de videojuegos para PC</span>
          <button type="button" class="aether-top-ai" :aria-expanded="chatOpen"
            :aria-controls="chatLoaded ? 'aether-chat-panel' : undefined" aria-haspopup="dialog"
            @click="chatOpen = !chatOpen">
            <UIcon name="i-lucide-sparkles" /> Aether AI
          </button>
        </header>
        <main class="aether-content" id="contenido">
          <NuxtPage :transition="{ name: 'aether-page', mode: 'out-in' }" />
        </main>
      </div>
    </div>
    <div class="aether-chat" @keydown.esc="chatOpen = false">
      <LazyAppChatAetherChat v-if="chatLoaded" v-model:open="chatOpen" />
      <button type="button" class="aether-chat-launcher" :aria-expanded="chatOpen"
        :aria-controls="chatLoaded ? 'aether-chat-panel' : undefined" aria-haspopup="dialog"
        :aria-label="chatOpen ? 'Cerrar Aether AI' : 'Abrir Aether AI'"
        @click="chatOpen = !chatOpen">
        <img :src="aetherLogoPaths.icon" alt="" width="43" height="43" class="aether-chat-avatar" />
      </button>
    </div>
  </UApp>
</template>
