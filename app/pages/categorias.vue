<script setup lang="ts">
import { gameGenres } from "~/data/games";

useHead({ title: "Categorías" });
</script>

<template>
  <section class="game-categories">
    <header class="game-page-heading">
      <h1>Categorías</h1>
      <p>Elige un género para ver sus juegos en la tienda.</p>
    </header>
    <StoreCategoryGrid :categories="gameGenres" />
  </section>
</template>
