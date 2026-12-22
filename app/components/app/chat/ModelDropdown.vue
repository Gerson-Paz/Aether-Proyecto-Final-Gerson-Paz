<script setup lang="ts">
import type { OllamaModel } from "~/types/ollama";
const selected = defineModel<string>();
const props = defineProps<{ models: OllamaModel[]; loading: boolean }>();
const { formatSize } = useUtils();
const options = computed(() =>
  props.models.map((m) => ({
    value: m.name,
    label: m.name,
    size: formatSize(m.size),
  })),
);
</script>
<template>
  <USelectMenu
    v-model="selected"
    :items="options"
    value-key="value"
    icon="i-lucide-box"
    :loading="loading"
    aria-label="Modelo local"
    placeholder="Seleccionar modelo"
    variant="subtle"
    :search-input="{ placeholder: 'Buscar modelo…' }"
    class="min-w-0 max-w-full"
  >
    <template #item-trailing="{ item }"
      ><small>{{ item.size }}</small></template
    >
  </USelectMenu>
</template>
