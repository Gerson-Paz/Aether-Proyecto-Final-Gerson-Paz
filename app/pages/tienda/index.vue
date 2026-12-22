<script setup lang="ts">
import { gameGenres, games, genres, isGameGenre } from "~/data/games";
import { filterGames, prices, sortOptions, type GameFilters } from "~/utils/gameCatalog";

useHead({ title: "Tienda" });

const route = useRoute();
const router = useRouter();
const title = ref("");
const price = ref<GameFilters["price"]>("all");
const sort = ref<GameFilters["sort"]>("title");
const genre = computed<GameFilters["genre"]>({
  get: () => isGameGenre(route.query.genero) ? route.query.genero : "",
  set: (value) => {
    void router.replace({ query: { ...route.query, genero: value || undefined } });
  },
});
const results = computed(() => filterGames(games, {
  title: title.value,
  genre: genre.value,
  price: price.value,
  sort: sort.value,
}));

function clearFilters() {
  title.value = "";
  genre.value = "";
  price.value = "all";
  sort.value = "title";
}
</script>

<template>
  <section class="game-catalog">
    <header class="game-page-heading">
      <h1>Tienda</h1>
      <p>Explora el catálogo de videojuegos para PC de AETHER. Los precios en bolivianos son demostrativos.</p>
    </header>

    <form class="game-filters" aria-label="Filtros del catálogo" @submit.prevent>
      <label class="game-search">
        <span>Buscar por título</span>
        <span class="game-search-field">
          <UIcon name="i-lucide-search" />
          <input v-model="title" type="search" name="titulo" placeholder="Nombre del videojuego" />
        </span>
      </label>
      <label>
        Género
        <select v-model="genre" name="genero">
          <option value="">Todos los géneros</option>
          <option v-for="entry in gameGenres" :key="entry" :value="entry">{{ genres[entry].label }}</option>
        </select>
      </label>
      <label>
        Precio
        <select v-model="price" name="precio">
          <option v-for="entry in prices" :key="entry.value" :value="entry.value">{{ entry.label }}</option>
        </select>
      </label>
      <label>
        Ordenar por
        <select v-model="sort" name="orden">
          <option v-for="entry in sortOptions" :key="entry.value" :value="entry.value">{{ entry.label }}</option>
        </select>
      </label>
    </form>

    <div class="game-results">
      <p role="status"><strong>{{ results.length }}</strong> {{ results.length === 1 ? 'juego' : 'juegos' }}</p>
      <button type="button" class="game-section-link" @click="clearFilters">
        <UIcon name="i-lucide-rotate-ccw" /> Limpiar filtros
      </button>
    </div>
    <div v-if="results.length" class="game-grid" aria-label="Resultados">
      <StoreGameCard v-for="game in results" :key="game.id" :game="game" />
    </div>
    <div v-else class="game-no-results">
      <span class="aether-tile"><UIcon name="i-lucide-search" /></span>
      <h2>No encontramos juegos</h2>
      <p>Prueba con otro título o cambia los filtros.</p>
    </div>
  </section>
</template>
