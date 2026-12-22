<script setup lang="ts">
import type { Game } from "~/types/game";
import { formatDemoPrice } from "~/utils/gameCatalog";

useHead({ title: "Carrito" });

const shop = useCommerceStore();
const toast = useToast();
const clearOpen = ref(false);
const reviewOpen = ref(false);
const review = ref<Game[]>([]);
const reviewTotal = computed(() => review.value.reduce((total, game) => total + game.demoPrice, 0));
const acquiredCount = ref(0);

function showStorageError() {
  if (shop.storageError) toast.add({ title: shop.storageError, color: "error", icon: "i-lucide-circle-alert" });
}

function remove(game: Game) {
  if (shop.removeFromCart(game.slug)) {
    toast.add({ title: "Quitado del carrito", description: game.title, icon: "i-lucide-trash-2" });
  } else {
    showStorageError();
  }
}

function clearCart() {
  if (shop.clearCart()) toast.add({ title: "Carrito vaciado", icon: "i-lucide-trash-2" });
  else showStorageError();
  clearOpen.value = false;
}

function openReview() {
  review.value = [...shop.cart];
  if (review.value.length) reviewOpen.value = true;
}

function confirmPurchase() {
  if (!reviewOpen.value) return;
  const items = review.value.map((game) => game.slug);
  reviewOpen.value = false;
  if (shop.checkout(items)) {
    acquiredCount.value = items.length;
    toast.add({ title: "Compra demostrativa completada", icon: "i-lucide-circle-check", color: "success" });
  } else if (shop.storageError) {
    showStorageError();
  } else {
    toast.add({
      title: "El carrito cambió",
      description: "Revisa los productos antes de confirmar.",
      icon: "i-lucide-circle-alert",
    });
  }
}
</script>

<template>
  <StoreEmptyPage v-if="!shop.cart.length && !acquiredCount" title="Carrito" icon="i-lucide-shopping-cart"
    heading="Tu carrito está vacío"
    description="Añade juegos desde la tienda o tu lista de deseos para preparar una compra demostrativa." shop-link />
  <section v-else class="game-catalog">
    <header class="game-page-heading">
      <h1>Carrito</h1>
    </header>
    <div v-if="acquiredCount" class="game-purchase-success" role="status">
      <span class="aether-tile"><UIcon name="i-lucide-circle-check" /></span>
      <div>
        <h2>Compra demostrativa completada</h2>
        <p>{{ acquiredCount }} {{ acquiredCount === 1 ? "juego añadido a tu biblioteca" : "juegos añadidos a tu biblioteca" }}.</p>
      </div>
      <NuxtLink class="aether-button aether-button-secondary" to="/biblioteca">
        Ir a mi biblioteca <UIcon name="i-lucide-arrow-right" />
      </NuxtLink>
    </div>
    <div v-if="shop.cart.length" class="game-cart-layout">
      <div>
        <div class="game-cart-list-heading">
          <p>{{ shop.cart.length }} {{ shop.cart.length === 1 ? "juego" : "juegos" }}</p>
          <button type="button" class="game-section-link" @click="clearOpen = true">
            <UIcon name="i-lucide-trash-2" /> Vaciar carrito
          </button>
        </div>
        <ul class="game-collection-list">
          <StoreCollectionRow v-for="game in shop.cart" :key="game.slug" :game="game">
            <p>Precio demostrativo</p>
            <template #actions>
              <div class="game-cart-row-actions">
                <strong>{{ formatDemoPrice(game.demoPrice) }}</strong>
                <UButton type="button" color="neutral" variant="ghost" icon="i-lucide-trash-2"
                  :aria-label="`Eliminar del carrito: ${game.title}`" @click="remove(game)" />
              </div>
            </template>
          </StoreCollectionRow>
        </ul>
      </div>
      <aside class="game-cart-summary">
        <h2>Resumen del carrito</h2>
        <div class="game-cart-total"><span>Total demostrativo</span><strong>{{ formatDemoPrice(shop.cartTotal) }}</strong></div>
        <button type="button" class="aether-button aether-button-primary" @click="openReview">
          Revisar compra <UIcon name="i-lucide-arrow-right" />
        </button>
        <p>La operación es una simulación. No se realizará ningún cobro.</p>
      </aside>
    </div>

    <UModal v-model:open="clearOpen" title="Vaciar carrito" description="Se quitarán todos los juegos del carrito.">
      <template #footer>
        <UButton color="neutral" variant="ghost" @click="clearOpen = false">Cancelar</UButton>
        <UButton color="error" icon="i-lucide-trash-2" @click="clearCart">Vaciar carrito</UButton>
      </template>
    </UModal>

    <UModal v-model:open="reviewOpen" title="Confirmar compra demostrativa"
      description="Los juegos pasarán a tu biblioteca. No se realizará ningún cobro.">
      <template #body>
        <ul class="game-review-items">
          <li v-for="game in review" :key="game.slug">
            <span>{{ game.title }}</span><strong>{{ formatDemoPrice(game.demoPrice) }}</strong>
          </li>
        </ul>
        <div class="game-cart-total"><span>Total demostrativo</span><strong>{{ formatDemoPrice(reviewTotal) }}</strong></div>
      </template>
      <template #footer>
        <UButton color="neutral" variant="ghost" @click="reviewOpen = false">Cancelar</UButton>
        <button type="button" class="aether-button aether-button-primary" @click="confirmPurchase">
          <UIcon name="i-lucide-check" /> Confirmar simulación
        </button>
      </template>
    </UModal>
  </section>
</template>
