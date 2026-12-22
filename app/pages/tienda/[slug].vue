<script setup lang="ts">
import { getGame } from "~/data/games";

const route = useRoute();
const game = getGame(String(route.params.slug));

if (!game) {
  throw createError({ statusCode: 404, statusMessage: "Videojuego no encontrado", fatal: true });
}

useHead({ title: game.title });
</script>

<template>
  <StoreGameDetail v-if="game" :key="game.slug" :game="game" />
</template>
