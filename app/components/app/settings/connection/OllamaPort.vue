<script setup lang="ts">
const settings = useSettingsStore();
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-2">
    <span>Puerto de Ollama</span>
    <span class="text-muted">{{ settings.ollamaPort }}</span>
  </div>
</template>
