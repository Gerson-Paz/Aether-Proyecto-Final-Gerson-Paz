<script setup lang="ts">
import type { GameGenre } from "~/types/game";
import { games, genres } from "~/data/games";

defineProps<{ categories: readonly GameGenre[] }>();

const counts = Object.fromEntries(Object.keys(genres)
  .map((genre) => [genre, games.filter((game) => game.genres.some((entry) => entry === genre)).length]));
</script>

<template>
  <div class="game-category-grid">
    <NuxtLink v-for="genre in categories" :key="genre"
      :to="{ path: '/tienda', query: { genero: genre } }"
      class="game-category" :style="{ '--game-tone': genres[genre].tone }">
      <span class="game-category-icon"><UIcon :name="`i-lucide-${genres[genre].icon}`" /></span>
      <div>
        <h3>{{ genres[genre].label }}</h3>
        <p>{{ counts[genre] }} {{ counts[genre] === 1 ? 'juego' : 'juegos' }}</p>
      </div>
      <UIcon name="i-lucide-arrow-up-right" class="game-category-arrow" />
    </NuxtLink>
  </div>
</template>
