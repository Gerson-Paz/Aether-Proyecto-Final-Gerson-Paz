<script setup lang="ts">
  import type { OllamaModel } from "~/types/ollama";
  const { radiusClasses } = useUIUtils();
  const { formatSize } = useUtils();

  defineProps<{
    model: OllamaModel;
    isCloud: boolean;
  }>();
</script>

<template>
  <div class="space-y-2 px-2">
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-base w-36">Familia del modelo:</span>
      <UBadge
        v-for="family in model.details?.families"
        :key="family"
        :label="family"
        :class="[radiusClasses]"
        class="capitalize text-sm"
        variant="soft"
        color="primary" />
    </div>

    <div class="grid lg:grid-cols-2 gap-y-2 gap-x-12">
      <div
        v-if="!isCloud"
        class="flex flex-wrap items-center gap-3">
        <span class="text-base w-36">Tamaño:</span>
        <span class="text-[var(--ui-text-muted)] text-base">
          {{ formatSize(model.size) }}
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <span class="text-base w-36">Parámetros:</span>
        <span class="text-[var(--ui-text-muted)] text-base">
          {{ model.details?.parameter_size }}
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <span class="text-base w-36">Formato:</span>
        <span class="text-[var(--ui-text-muted)] text-base uppercase">
          {{ model.details?.format }}
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <span class="text-base w-36">Cuantización:</span>
        <span class="text-[var(--ui-text-muted)] text-base">
          {{ model.details?.quantization_level }}
        </span>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <span class="text-base w-36">Última modificación:</span>
      <span
        class="text-[var(--ui-text-muted)] text-base flex items-center gap-2">
        {{ new Date(model.modified_at).toLocaleDateString('es') }}
        <UBadge
          :label="`${useTimeAgoIntl(model.modified_at, { locale: 'es' }).value}`"
          :class="[radiusClasses]"
          class="text-xs"
          variant="soft"
          color="neutral" />
      </span>
    </div>

    <div class="flex flex-wrap items-start gap-3">
      <span class="text-base w-36">Digest:</span>
      <span
        class="text-[var(--ui-text-muted)] break-all text-sm flex-1 font-mono line-clamp-2">
        {{ model.digest }}
      </span>
    </div>
  </div>
</template>
