<script setup lang="ts">
import type { Game } from "~/types/game";
import { gamePath } from "~/data/games";

defineProps<{ game: Game }>();
</script>

<template>
  <li class="game-collection-row">
    <NuxtLink :to="gamePath(game.slug)" class="game-collection-row-link">
      <div class="game-collection-cover"><StoreGameArtwork :game="game" /></div>
      <div>
        <h2>{{ game.title }}</h2>
        <slot />
      </div>
    </NuxtLink>
    <slot name="actions" />
  </li>
</template>
