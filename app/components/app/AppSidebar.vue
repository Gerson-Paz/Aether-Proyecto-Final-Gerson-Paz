<script setup lang="ts">
import { aetherLogoPaths } from "~/utils/aether";

const settings = useSettingsStore();
const menuOpen = ref(false);
const menuButton = ref<HTMLButtonElement>();
const route = useRoute();
watch(() => route.path, () => { menuOpen.value = false; });

function dismissMenu() {
  if (!menuOpen.value) return;
  menuOpen.value = false;
  menuButton.value?.focus();
}
</script>

<template>
  <aside class="aether-sidebar" :class="{ 'aether-sidebar--menu-open': menuOpen }" @keydown.esc="dismissMenu">
    <div class="aether-sidebar-heading">
      <NuxtLink to="/" class="aether-brand" aria-label="AETHER, inicio" @click="menuOpen = false">
        <img :src="aetherLogoPaths.logo" alt="" width="1600" height="400" class="aether-logo" />
        <img :src="aetherLogoPaths.icon" alt="" width="40" height="40" class="aether-brand-icon" />
      </NuxtLink>
      <button type="button" class="aether-sidebar-toggle aether-sidebar-toggle--desktop"
        :aria-expanded="settings.sidebarOpen" aria-controls="aether-nav"
        :aria-label="settings.sidebarOpen ? 'Contraer barra lateral' : 'Expandir barra lateral'"
        :title="settings.sidebarOpen ? 'Contraer barra lateral' : 'Expandir barra lateral'"
        @click="settings.toggleSidebar">
        <UIcon :name="settings.sidebarOpen ? 'i-lucide-panel-left-close' : 'i-lucide-panel-left-open'" />
      </button>
      <button ref="menuButton" type="button" class="aether-sidebar-toggle aether-menu"
        :aria-label="menuOpen ? 'Cerrar menú' : 'Abrir menú'"
        :aria-expanded="menuOpen" aria-controls="aether-nav" @click="menuOpen = !menuOpen">
        <UIcon :name="menuOpen ? 'i-lucide-x' : 'i-lucide-menu'" />
      </button>
    </div>
    <AppSidebarNav id="aether-nav" :class="{ 'is-open': menuOpen }" @navigate="menuOpen = false" />
  </aside>
</template>
