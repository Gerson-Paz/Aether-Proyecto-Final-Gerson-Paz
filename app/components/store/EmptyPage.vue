<script setup lang="ts">
defineProps<{ title: string; icon: string; heading: string; description: string; shopLink?: boolean }>();
</script>

<template>
  <section class="aether-section">
    <h1>{{ title }}</h1>
    <div class="aether-empty">
      <span class="aether-tile"><UIcon :name="icon" /></span>
      <h2>{{ heading }}</h2>
      <p>{{ description }}</p>
      <NuxtLink v-if="shopLink" to="/tienda" class="aether-button aether-button-primary">
        Ir a la tienda <UIcon name="i-lucide-arrow-right" />
      </NuxtLink>
    </div>
  </section>
</template>
