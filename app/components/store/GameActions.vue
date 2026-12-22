<script setup lang="ts">
import type { Game } from "~/types/game";

const props = withDefaults(defineProps<{ game: Game; compact?: boolean }>(), { compact: false });
const shop = useCommerceStore();
const toast = useToast();
const wished = computed(() => shop.isWished(props.game.slug));
const inCart = computed(() => shop.inCart(props.game.slug));
const wishLabel = computed(() => wished.value ? "Quitar de la lista de deseos" : "Añadir a la lista de deseos");

function notify(title: string, success: boolean, icon: string) {
  if (success) toast.add({ title, description: props.game.title, icon });
  else if (shop.storageError) toast.add({ title: shop.storageError, color: "error", icon: "i-lucide-circle-alert" });
}

function toggleWish() {
  const success = shop.toggleWish(props.game.slug);
  notify(wished.value ? "Añadido a la lista de deseos" : "Quitado de la lista de deseos", success, "i-lucide-heart");
}

function addToCart() {
  const success = shop.addToCart(props.game.slug);
  notify("Añadido al carrito", success, "i-lucide-shopping-cart");
}
</script>

<template>
  <div class="game-purchase-actions" :class="{ 'game-purchase-actions--compact': compact }">
    <NuxtLink v-if="shop.owns(game.slug)" to="/biblioteca" class="game-collection-state">
      <UIcon name="i-lucide-circle-check" /> En tu biblioteca
    </NuxtLink>
    <template v-else>
      <NuxtLink v-if="inCart" to="/carrito" class="aether-button aether-button-secondary game-cart-button">
        <UIcon name="i-lucide-check" /> En el carrito
      </NuxtLink>
      <button v-else type="button" class="aether-button aether-button-primary game-cart-button"
        :aria-label="`Añadir al carrito: ${game.title}`" @click="addToCart">
        <UIcon name="i-lucide-shopping-cart" /> Añadir al carrito
      </button>
      <button type="button" class="game-wish-button" :aria-pressed="wished" :title="wishLabel"
        :aria-label="`${wishLabel}: ${game.title}`" @click="toggleWish">
        <UIcon :name="wished ? 'i-lucide-heart-off' : 'i-lucide-heart'" />
      </button>
    </template>
  </div>
</template>
