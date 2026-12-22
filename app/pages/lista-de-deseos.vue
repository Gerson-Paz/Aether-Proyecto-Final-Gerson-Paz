<script setup lang="ts">
useHead({ title: "Lista de deseos" });
const shop = useCommerceStore();
</script>

<template>
  <StoreEmptyPage v-if="!shop.wishlist.length" title="Lista de deseos" icon="i-lucide-heart"
    heading="Tu lista de deseos está vacía"
    description="Guarda los juegos que quieras tener a mano para más adelante." shop-link />
  <section v-else class="game-catalog">
    <header class="game-page-heading">
      <h1>Lista de deseos</h1>
      <p>{{ shop.wishlist.length }} {{ shop.wishlist.length === 1 ? "juego guardado" : "juegos guardados" }}</p>
    </header>
    <div class="game-grid">
      <StoreGameCard v-for="game in shop.wishlist" :key="game.slug" :game="game" />
    </div>
  </section>
</template>
