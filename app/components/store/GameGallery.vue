<script setup lang="ts">
import type { Game } from "~/types/game";
import { gameMedia, mediaLabel, youtubeLinks } from "~/utils/gameMedia";

const props = defineProps<{ game: Game }>();
const config = useRuntimeConfig();
const items = computed(() => gameMedia(props.game, config.public.gameImages));
const imageItems = computed(() => items.value.filter((item) => item.kind !== "trailer"));
const selectedIndex = ref(props.game.trailer ? 1 : 0);
const selected = computed(() => items.value[selectedIndex.value] ?? items.value[0]!);
const trailer = computed(() => selected.value.kind === "trailer" ? youtubeLinks(selected.value.trailer.id) : undefined);

const dialog = ref<HTMLDialogElement>();
const expanded = ref(false);
const thumbnails = ref<HTMLElement>();

function select(index: number) {
  selectedIndex.value = (index + items.value.length) % items.value.length;
  void nextTick(() => {
    const container = thumbnails.value;
    const thumb = container?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!container || !thumb) return;
    const bounds = container.getBoundingClientRect();
    const item = thumb.getBoundingClientRect();
    if (item.left < bounds.left) container.scrollBy({ left: item.left - bounds.left });
    if (item.right > bounds.right) container.scrollBy({ left: item.right - bounds.right });
  });
}

function step(offset: number) {
  select(selectedIndex.value + offset);
}

async function expand() {
  if (selected.value.kind === "trailer" || !dialog.value || dialog.value.open) return;
  expanded.value = true;
  await nextTick();
  dialog.value?.showModal();
}

function stepExpanded(offset: number) {
  const index = imageItems.value.indexOf(selected.value);
  const image = imageItems.value[(index + offset + imageItems.value.length) % imageItems.value.length];
  if (image) select(items.value.indexOf(image));
}
</script>

<template>
  <section class="game-gallery" aria-label="Galería del videojuego">
    <div class="game-viewer" tabindex="0" aria-label="Visor multimedia"
      @keydown.left.self.prevent="step(-1)" @keydown.right.self.prevent="step(1)">
      <iframe v-if="trailer" :src="trailer.embed" :title="`Tráiler oficial de ${game.title}`"
        loading="lazy" referrerpolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen />
      <template v-else>
        <div :key="selectedIndex" class="game-viewer-image">
          <StoreGameArtwork :game="game" :variant="selected.kind === 'capture' ? 'capture' : 'banner'"
            :capture="selected.kind === 'capture' ? selected.index : undefined" eager
            :label="`${mediaLabel(selected)} de ${game.title}`" />
        </div>
        <button type="button" class="game-viewer-expand" aria-label="Ampliar imagen" @click="expand">
          <UIcon name="i-lucide-maximize-2" /> <span>Ampliar</span>
        </button>
      </template>
    </div>

    <div class="game-gallery-toolbar">
      <p role="status">{{ mediaLabel(selected) }} <span>{{ selectedIndex + 1 }} / {{ items.length }}</span></p>
      <a v-if="trailer" :href="trailer.watch" target="_blank" rel="noopener noreferrer" class="game-section-link">
        Ver en YouTube <UIcon name="i-lucide-external-link" />
      </a>
      <div v-if="items.length > 1" class="game-gallery-arrows">
        <button type="button" class="featured-arrow" aria-label="Medio anterior" @click="step(-1)"><UIcon name="i-lucide-chevron-left" /></button>
        <button type="button" class="featured-arrow" aria-label="Medio siguiente" @click="step(1)"><UIcon name="i-lucide-chevron-right" /></button>
      </div>
    </div>

    <div v-if="items.length > 1" ref="thumbnails" class="game-gallery-thumbs" aria-label="Miniaturas">
      <button v-for="(item, index) in items" :key="index" type="button" class="game-gallery-thumb"
        :aria-label="mediaLabel(item)" :aria-pressed="index === selectedIndex" @click="select(index)">
        <StoreGameArtwork :game="game" :variant="item.kind === 'capture' ? 'capture' : 'banner'"
          :capture="item.kind === 'capture' ? item.index : undefined" thumbnail />
        <span v-if="item.kind === 'trailer'" class="game-gallery-play"><UIcon name="i-lucide-play" /></span>
        <span v-else class="game-gallery-thumb-number">{{ item.kind === "capture" ? item.index + 1 : "" }}</span>
      </button>
    </div>

    <dialog ref="dialog" class="game-lightbox" aria-label="Imagen ampliada" @close="expanded = false"
      @click.self="dialog?.close()" @keydown.left.prevent="stepExpanded(-1)" @keydown.right.prevent="stepExpanded(1)">
      <div v-if="expanded" class="game-lightbox-panel">
        <header>
          <span>{{ mediaLabel(selected) }} · {{ game.title }}</span>
          <button type="button" class="featured-arrow" aria-label="Cerrar imagen ampliada" autofocus @click="dialog?.close()">
            <UIcon name="i-lucide-x" />
          </button>
        </header>
        <div class="game-lightbox-picture">
          <StoreGameArtwork :game="game" :variant="selected.kind === 'capture' ? 'capture' : 'banner'"
            :capture="selected.kind === 'capture' ? selected.index : undefined" eager
            :label="`${mediaLabel(selected)} de ${game.title}`" />
        </div>
        <div v-if="imageItems.length > 1" class="game-gallery-arrows">
          <button type="button" class="featured-arrow" aria-label="Captura anterior ampliada" @click="stepExpanded(-1)"><UIcon name="i-lucide-chevron-left" /></button>
          <button type="button" class="featured-arrow" aria-label="Captura siguiente ampliada" @click="stepExpanded(1)"><UIcon name="i-lucide-chevron-right" /></button>
        </div>
      </div>
    </dialog>
  </section>
</template>
