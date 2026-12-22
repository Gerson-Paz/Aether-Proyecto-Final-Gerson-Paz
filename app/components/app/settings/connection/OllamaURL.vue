<script setup lang="ts">
const settings = useSettingsStore();
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-2">
    <span>Servidor de Ollama</span>
    <span class="text-muted">{{ settings.ollamaHost }}</span>
  </div>
</template>
