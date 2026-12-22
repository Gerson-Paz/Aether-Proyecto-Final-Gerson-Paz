<script setup lang="ts">
import type { Game } from "~/types/game";
import { gamePath, genres } from "~/data/games";
import { formatDemoPrice } from "~/utils/gameCatalog";

defineProps<{ game: Game }>();
</script>

<template>
  <article class="game-card">
    <NuxtLink :to="gamePath(game.slug)" class="game-card-link">
      <StoreGameArtwork :game="game" />
      <div class="game-card-body">
        <h3>{{ game.title }}</h3>
        <p class="game-card-genres">{{ game.genres.map((genre) => genres[genre].label).join(" · ") }}</p>
        <div class="game-card-footer">
          <div>
            <strong>{{ formatDemoPrice(game.demoPrice) }}</strong>
            <span>Precio demo</span>
          </div>
          <UIcon name="i-lucide-arrow-up-right" />
        </div>
      </div>
    </NuxtLink>
    <StoreGameActions :game="game" compact />
  </article>
</template>
