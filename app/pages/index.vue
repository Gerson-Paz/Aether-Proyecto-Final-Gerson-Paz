<script setup lang="ts">
import { featuredGames, gameGenres, games } from "~/data/games";

useHead({ title: "Inicio" });

const discoverSlugs = [
  "doom-eternal", "ghost-of-tsushima", "metro-exodus", "the-witcher-3", "spider-man-miles-morales",
];
const discover = discoverSlugs.map((slug) => games.find((game) => game.slug === slug)!);
const popular = [...gameGenres].sort((a, b) =>
  games.filter((game) => game.genres.includes(b)).length
  - games.filter((game) => game.genres.includes(a)).length,
).slice(0, 4);
</script>

<template>
  <div class="game-home">
    <h1 class="sr-only">AETHER, videojuegos para PC</h1>
    <StoreFeaturedCarousel />

    <section class="game-shelf" aria-labelledby="destacados">
      <div class="game-section-heading">
        <h2 id="destacados">Juegos destacados</h2>
      </div>
      <div class="game-grid game-grid--home">
        <StoreGameCard v-for="game in featuredGames" :key="game.id" :game="game" />
      </div>
    </section>

    <section class="game-shelf" aria-labelledby="descubrir">
      <div class="game-section-heading">
        <h2 id="descubrir">Descubre videojuegos</h2>
        <NuxtLink to="/tienda" class="game-section-link">Ver catálogo <UIcon name="i-lucide-arrow-right" /></NuxtLink>
      </div>
      <div class="game-grid game-grid--home">
        <StoreGameCard v-for="game in discover" :key="game.id" :game="game" />
      </div>
    </section>

    <section class="game-shelf" aria-labelledby="generos-populares">
      <div class="game-section-heading">
        <h2 id="generos-populares">Categorías populares</h2>
        <NuxtLink to="/categorias" class="game-section-link">Ver categorías <UIcon name="i-lucide-arrow-right" /></NuxtLink>
      </div>
      <StoreCategoryGrid :categories="popular" />
    </section>
  </div>
</template>
