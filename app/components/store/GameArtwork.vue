<script setup lang="ts">
import type { Game } from "~/types/game";
import { genres } from "~/data/games";
import { gameImageSources, type GameImageVariant } from "~/utils/gameMedia";

const props = withDefaults(defineProps<{
  game: Game;
  variant?: GameImageVariant;
  capture?: number;
  thumbnail?: boolean;
  eager?: boolean;
  label?: string;
}>(), { variant: "cover", capture: 0 });

const config = useRuntimeConfig();
// Compartido por tarjetas, visor y miniaturas durante la sesión. Un error no
// vuelve a solicitarse cada vez que se monta la misma imagen.
const unavailable = useState<string[]>("aether-unavailable-game-images", () => []);
const failedSources = computed(() => new Set(unavailable.value));
const localPath = computed(() => props.variant === "capture"
  ? props.game.gallery[props.capture] : props.game[props.variant]);
const externalPath = computed(() => {
  if (props.variant !== "capture") return props.game.pc?.[props.variant];
  const capture = props.game.pc?.screenshots?.[props.capture];
  const preview = capture?.thumbnail;
  return props.thumbnail && preview && !failedSources.value.has(preview) ? preview : capture?.url;
});
const source = computed(() => gameImageSources(
  externalPath.value,
  localPath.value && Object.hasOwn(config.public.gameImages, localPath.value) ? localPath.value : undefined,
  config.public.gameImagePriority === "local-first" ? "local-first" : "external-first",
  failedSources.value,
)[0]);
const loaded = ref("");
const style = computed(() => ({
  "--game-tone": genres[props.game.genres[0]].tone,
  "--game-accent": genres[props.game.genres[1] ?? props.game.genres[0]].tone,
}));

function onLoad(event: Event) {
  loaded.value = (event.currentTarget as HTMLImageElement).getAttribute("src") ?? "";
}

function onError(event: Event) {
  const url = (event.currentTarget as HTMLImageElement).getAttribute("src");
  if (url && !failedSources.value.has(url)) unavailable.value.push(url);
}
</script>

<template>
  <div class="game-artwork" :class="[`game-artwork--${variant}`, { 'game-artwork--loaded': source && loaded === source }]"
    :style="style" :aria-hidden="label ? undefined : true" :role="label ? 'img' : undefined" :aria-label="label">
    <span class="game-artwork-orbit" aria-hidden="true">
      <UIcon :name="`i-lucide-${genres[game.genres[0]].icon}`" />
    </span>
    <span class="game-artwork-title" aria-hidden="true">{{ game.title }}</span>
    <img v-if="source" :key="source" :src="source" alt="" :loading="eager ? 'eager' : 'lazy'"
      decoding="async" referrerpolicy="no-referrer" @load="onLoad" @error="onError" />
  </div>
</template>
