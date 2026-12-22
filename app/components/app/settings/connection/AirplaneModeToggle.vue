<script setup lang="ts">
  const settingsStore = useSettingsStore();
  const { radiusClasses } = useUIUtils();
</script>

<template>
  <div
    :class="[
      'flex items-center justify-between p-4 border border-[var(--ui-border)]',
      radiusClasses,
    ]">
    <div>
      <h3 class="font-medium">Modo avión</h3>
      <p class="text-sm text-[var(--ui-text-muted)]">
        Oculta los modelos en la nube cuando estés sin conexión
      </p>
    </div>
    <USwitch
      :model-value="settingsStore.airplaneMode"
      @update:model-value="settingsStore.setAirplaneMode($event)" />
  </div>
</template>
