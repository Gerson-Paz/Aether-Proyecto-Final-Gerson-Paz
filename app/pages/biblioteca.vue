<script setup lang="ts">
import { filterGames } from "~/utils/gameCatalog";

useHead({ title: "Biblioteca" });
const shop = useCommerceStore();
const query = ref("");
const dateFormat = new Intl.DateTimeFormat("es-BO", { dateStyle: "long" });
const visible = computed(() => {
  const matches = filterGames(shop.library.map(({ game }) => game), {
    title: query.value, genre: "", price: "all", sort: "title",
  });
  const slugs = new Set(matches.map((game) => game.slug));
  return shop.library.filter((entry) => slugs.has(entry.slug));
});
</script>

<template>
  <StoreEmptyPage v-if="!shop.library.length" title="Biblioteca" icon="i-lucide-library"
    heading="Tu biblioteca está vacía"
    description="Los juegos que adquieras en una compra demostrativa aparecerán aquí." shop-link />
  <section v-else class="game-catalog">
    <header class="game-page-heading">
      <h1>Biblioteca</h1>
      <p>{{ shop.library.length }} {{ shop.library.length === 1 ? "juego adquirido" : "juegos adquiridos" }}</p>
    </header>
    <label class="game-library-search">
      <span>Buscar en mi biblioteca</span>
      <span class="game-search-field">
        <UIcon name="i-lucide-search" />
        <input v-model="query" type="search" placeholder="Nombre del videojuego" />
      </span>
    </label>
    <ul v-if="visible.length" class="game-collection-list">
      <StoreCollectionRow v-for="entry in visible" :key="entry.slug" :game="entry.game">
        <p>Adquirido el <time :datetime="entry.acquiredAt">{{ dateFormat.format(new Date(entry.acquiredAt)) }}</time></p>
        <template #actions><UIcon name="i-lucide-arrow-up-right" class="game-collection-arrow" /></template>
      </StoreCollectionRow>
    </ul>
    <div v-else class="game-no-results" role="status">
      <span class="aether-tile"><UIcon name="i-lucide-search" /></span>
      <h2>No encontramos juegos</h2>
      <button type="button" class="game-section-link" @click="query = ''">Limpiar búsqueda</button>
    </div>
  </section>
</template>
