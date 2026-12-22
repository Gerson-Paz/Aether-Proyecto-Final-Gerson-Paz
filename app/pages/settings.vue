<script setup lang="ts">
import BorderSelector from "~/components/app/settings/appearance/BorderSelector.vue";
import ResetSettings from "~/components/app/settings/ResetSettings.vue";
import OllamaURL from "~/components/app/settings/connection/OllamaURL.vue";
import OllamaPort from "~/components/app/settings/connection/OllamaPort.vue";

useHead({ title: "Configuración" });
</script>

<template>
  <section class="aether-section">
    <h1>Configuración</h1>
    <div class="aether-settings">
      <section class="aether-settings-panel">
        <h2><UIcon name="i-lucide-settings" /> Preferencias</h2>
        <BorderSelector />
        <ResetSettings />
      </section>
      <section class="aether-settings-panel">
        <h2><UIcon name="i-lucide-cpu" /> Conexión local</h2>
        <p class="text-muted">Aether AI se conecta automáticamente a Ollama desde el navegador.</p>
        <OllamaURL />
        <OllamaPort />
      </section>
    </div>
  </section>
</template>
