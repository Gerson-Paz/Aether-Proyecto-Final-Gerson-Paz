<script setup lang="ts">
import { genres } from "~/data/games";
import type { Game } from "~/types/game";
import { formatDemoPrice } from "~/utils/gameCatalog";

const props = defineProps<{ game: Game }>();
const chatOpen = useState("aether-chat-open", () => false);

const pc = computed(() => props.game.pc);
const release = computed(() => pc.value?.releaseDate
  ? new Intl.DateTimeFormat("es-BO", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(`${pc.value.releaseDate}T00:00:00Z`))
  : "Por verificar");
const requirements = computed(() => [
  { label: "Mínimos", rows: pc.value?.requirements?.minimum },
  { label: "Recomendados", rows: pc.value?.requirements?.recommended },
]);

const languageNames: Record<string, string> = {
  English: "Inglés", French: "Francés", Italian: "Italiano", German: "Alemán",
  "Spanish - Spain": "Español (España)", "Spanish - Latin America": "Español (Latinoamérica)",
  Spanish: "Español", Japanese: "Japonés", Korean: "Coreano", Polish: "Polaco",
  Portuguese: "Portugués", "Portuguese - Brazil": "Portugués (Brasil)", "Portuguese - Portugal": "Portugués (Portugal)",
  Russian: "Ruso", "Simplified Chinese": "Chino simplificado", "Traditional Chinese": "Chino tradicional",
  Arabic: "Árabe", Czech: "Checo", Dutch: "Neerlandés", Greek: "Griego",
  Hungarian: "Húngaro", Thai: "Tailandés", Turkish: "Turco", Croatian: "Croata",
  Vietnamese: "Vietnamita", Finnish: "Finés", Danish: "Danés", Swedish: "Sueco", Norwegian: "Noruego",
  Ukrainian: "Ucraniano", Romanian: "Rumano", Indonesian: "Indonesio",
};
</script>

<template>
  <article class="game-detail game-product">
    <nav aria-label="Ruta de navegación" class="game-breadcrumb">
      <NuxtLink to="/tienda"><UIcon name="i-lucide-arrow-left" /> Tienda</NuxtLink>
      <span aria-current="page">{{ game.title }}</span>
    </nav>
    <header class="game-product-heading">
      <h1>{{ game.title }}</h1>
      <ul class="game-genre-list" aria-label="Géneros">
        <li v-for="genre in game.genres" :key="genre">
          <NuxtLink :to="{ path: '/tienda', query: { genero: genre } }">{{ genres[genre].label }}</NuxtLink>
        </li>
      </ul>
    </header>

    <div class="game-product-layout">
      <div class="game-product-main">
        <StoreGameGallery :key="game.slug" :game="game" />

        <section class="game-product-panel game-product-about">
          <h2>Sobre el juego</h2>
          <p>{{ game.synopsis }}</p>
          <p v-if="game.description">{{ game.description }}</p>
        </section>

        <section class="game-product-panel game-product-requirements">
          <h2>Requisitos para Windows</h2>
          <div class="game-requirements-grid">
            <div v-for="tier in requirements" :key="tier.label" class="game-requirements-tier">
              <h3>{{ tier.label }}</h3>
              <ul v-if="tier.rows?.length">
                <li v-for="(row, index) in tier.rows" :key="index">{{ row }}</li>
              </ul>
              <p v-else>Por verificar.</p>
            </div>
          </div>
        </section>
      </div>

      <aside class="game-product-side" aria-label="Ficha y precio">
        <section class="game-product-panel game-product-price">
          <div class="game-product-cover"><StoreGameArtwork :game="game" /></div>
          <div class="game-product-price-body">
            <h2>Precio demostrativo</h2>
            <strong>{{ formatDemoPrice(game.demoPrice) }}</strong>
            <StoreGameActions :game="game" />
            <button type="button" class="aether-button aether-button-secondary mt-2 w-full" @click="chatOpen = true">
              <UIcon name="i-lucide-sparkles" /> Consultar a Aether AI
            </button>
          </div>
        </section>

        <section class="game-product-panel game-product-facts">
          <h2>Información para PC</h2>
          <dl>
            <div><dt>Desarrollador</dt><dd>{{ pc?.developer || "Por verificar" }}</dd></div>
            <div><dt>Distribuidor</dt><dd>{{ pc?.publisher || "Por verificar" }}</dd></div>
            <div><dt>Lanzamiento</dt><dd><time :datetime="pc?.releaseDate">{{ release }}</time></dd></div>
            <div><dt>Modalidades</dt><dd>{{ pc?.modes?.join(" · ") || "Por verificar" }}</dd></div>
            <div v-if="pc?.controller"><dt>Compatibilidad con mandos</dt><dd>{{ pc.controller }}</dd></div>
          </dl>

          <details v-if="pc?.languages?.length" class="game-language-list">
            <summary>Idiomas confirmados ({{ pc.languages.length }})</summary>
            <ul>
              <li v-for="language in pc.languages" :key="language.name">
                {{ languageNames[language.name] || language.name }} <small v-if="language.audio">Audio completo</small>
              </li>
            </ul>
          </details>
          <p v-else class="game-language-missing">Idiomas por verificar.</p>
          <a v-if="pc?.source" :href="pc.source" target="_blank" rel="noopener noreferrer" class="game-section-link">
            Consultar fuente en Steam <UIcon name="i-lucide-external-link" />
          </a>
        </section>
      </aside>
    </div>
  </article>
</template>
