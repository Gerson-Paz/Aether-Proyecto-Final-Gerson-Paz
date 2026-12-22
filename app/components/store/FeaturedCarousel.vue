<script setup lang="ts">
import { featuredGames, gamePath, genres } from "~/data/games";

const currentIndex = ref(0);
const current = computed(() => featuredGames[currentIndex.value]!);

function step(offset: number) {
  currentIndex.value = (currentIndex.value + offset + featuredGames.length) % featuredGames.length;
}
</script>

<template>
  <section class="featured-carousel" aria-label="Carrusel de juegos destacados"
    @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
    <div class="featured-stage">
      <Transition name="game-slide">
        <div :key="current.slug" class="featured-slide" aria-live="polite">
          <StoreGameArtwork :game="current" variant="banner" eager />
          <div class="featured-copy">
            <p class="game-kicker"><UIcon name="i-lucide-sparkles" /> Selección destacada</p>
            <h2>{{ current.title }}</h2>
            <p class="featured-genres">{{ current.genres.map((genre) => genres[genre].label).join(" · ") }}</p>
            <p class="featured-synopsis">{{ current.synopsis }}</p>
            <NuxtLink :to="gamePath(current.slug)" class="aether-button aether-button-primary">
              Ver juego <UIcon name="i-lucide-arrow-right" />
            </NuxtLink>
          </div>
        </div>
      </Transition>
    </div>
    <div class="featured-controls">
      <button type="button" class="featured-arrow" aria-label="Juego anterior" @click="step(-1)">
        <UIcon name="i-lucide-chevron-left" />
      </button>
      <div class="featured-indicators">
        <button v-for="(entry, index) in featuredGames" :key="entry.slug" type="button"
          :aria-label="entry.title" :aria-current="index === currentIndex ? 'true' : undefined"
          @click="currentIndex = index">
          <span />
        </button>
      </div>
      <button type="button" class="featured-arrow" aria-label="Juego siguiente" @click="step(1)">
        <UIcon name="i-lucide-chevron-right" />
      </button>
    </div>
  </section>
</template>
