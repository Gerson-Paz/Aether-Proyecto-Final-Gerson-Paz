<script setup lang="ts">
defineEmits<{ navigate: [] }>();

const route = useRoute();
const shop = useCommerceStore();
const cartLabel = computed(() => `Carrito, ${shop.cart.length} ${shop.cart.length === 1 ? "juego" : "juegos"}`);

const groups = [
  {
    label: "Explorar",
    links: [
      { to: "/", label: "Inicio", icon: "i-lucide-house" },
      { to: "/tienda", label: "Tienda", icon: "i-lucide-store" },
      { to: "/categorias", label: "Categorías", icon: "i-lucide-layout-grid" },
    ],
  },
  {
    label: "Tu colección",
    links: [
      { to: "/lista-de-deseos", label: "Lista de deseos", icon: "i-lucide-heart" },
      { to: "/carrito", label: "Carrito", icon: "i-lucide-shopping-cart" },
      { to: "/biblioteca", label: "Biblioteca", icon: "i-lucide-library" },
    ],
  },
];
</script>

<template>
  <nav class="aether-nav" aria-label="Navegación principal">
    <div v-for="group in groups" :key="group.label" class="aether-nav-group">
      <p>{{ group.label }}</p>
      <NuxtLink v-for="item in group.links" :key="item.to" :to="item.to"
        :class="{ 'aether-nav-active': item.to === '/tienda' && route.path.startsWith('/tienda/') }"
        :aria-label="item.to === '/carrito' ? cartLabel : item.label"
        :title="item.label"
        @click="$emit('navigate')">
        <UIcon :name="item.icon" /> <span class="aether-nav-label">{{ item.label }}</span>
        <span v-if="item.to === '/carrito' && shop.cart.length" class="game-cart-count" aria-hidden="true">
          {{ shop.cart.length }}
        </span>
      </NuxtLink>
    </div>
    <div class="aether-nav-settings">
      <NuxtLink to="/settings" aria-label="Configuración" title="Configuración" @click="$emit('navigate')">
        <UIcon name="i-lucide-settings" /> <span class="aether-nav-label">Configuración</span>
      </NuxtLink>
    </div>
  </nav>
</template>
