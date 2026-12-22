import { useEventListener } from "@vueuse/core";
import { defineStore } from "pinia";
import { computed, shallowRef, ref } from "vue";
import { getGame } from "~/data/games";
import type { Game } from "~/types/game";

export const COMMERCE_STORAGE_KEY = "aether:commerce:v1";

interface Acquisition {
  slug: string;
  acquiredAt: string;
}

interface CommerceState {
  wishlist: string[];
  cart: string[];
  library: Acquisition[];
}

const emptyState = (): CommerceState => ({ wishlist: [], cart: [], library: [] });

function parseState(raw: string | null): CommerceState {
  if (!raw) return emptyState();
  const saved: Partial<CommerceState> | null = JSON.parse(raw);
  if (!saved || typeof saved !== "object") return emptyState();

  const owned = new Set<string>();
  const library = (Array.isArray(saved.library) ? saved.library : []).filter((item) => {
    if (typeof item?.slug !== "string" || !getGame(item.slug) || owned.has(item.slug)
      || typeof item.acquiredAt !== "string" || !Number.isFinite(Date.parse(item.acquiredAt))) return false;
    owned.add(item.slug);
    return true;
  });

  const available = (list: string[] | undefined) => Array.isArray(list)
    ? [...new Set(list.filter((slug) => typeof slug === "string" && getGame(slug) && !owned.has(slug)))]
    : [];

  return { wishlist: available(saved.wishlist), cart: available(saved.cart), library };
}

export const useCommerceStore = defineStore("commerce", () => {
  const state = shallowRef(emptyState());
  const storageError = ref("");

  function readStorage() {
    try {
      if (typeof window === "undefined") return false;
      state.value = parseState(window.localStorage.getItem(COMMERCE_STORAGE_KEY));
      storageError.value = "";
      return true;
    } catch {
      storageError.value = "No se pudo leer la colección guardada en este navegador.";
      return false;
    }
  }

  readStorage();
  useEventListener("storage", (event: StorageEvent) => {
    if (event.key === COMMERCE_STORAGE_KEY || event.key === null) readStorage();
  });

  const owns = (slug: string) => state.value.library.some((entry) => entry.slug === slug);
  const isWished = (slug: string) => state.value.wishlist.includes(slug);
  const inCart = (slug: string) => state.value.cart.includes(slug);
  const resolveGames = (slugs: string[]) => slugs.map(getGame).filter((game): game is Game => !!game);
  const wishlist = computed(() => resolveGames(state.value.wishlist));
  const cart = computed(() => resolveGames(state.value.cart));
  const library = computed(() => state.value.library.map((entry) => ({ ...entry, game: getGame(entry.slug)! })));
  const cartTotal = computed(() => cart.value.reduce((total, game) => total + game.demoPrice, 0));

  // Una compra actualiza las tres colecciones en la misma escritura.
  function update(change: (current: CommerceState) => CommerceState | undefined) {
    if (!readStorage()) return false;
    const next = change(state.value);
    if (!next) return false;
    try {
      window.localStorage.setItem(COMMERCE_STORAGE_KEY, JSON.stringify(next));
      state.value = next;
      return true;
    } catch {
      storageError.value = "No se pudo guardar el cambio en este navegador.";
      return false;
    }
  }

  function toggleWish(slug: string) {
    return update((current) => {
      if (!getGame(slug) || owns(slug)) return;
      const list = current.wishlist;
      return { ...current, wishlist: list.includes(slug) ? list.filter((item) => item !== slug) : [...list, slug] };
    });
  }

  function addToCart(slug: string) {
    return update((current) => {
      if (!getGame(slug) || owns(slug) || inCart(slug)) return;
      return { ...current, cart: [...current.cart, slug] };
    });
  }

  function removeFromCart(slug: string) {
    return update((current) => inCart(slug)
      ? { ...current, cart: current.cart.filter((item) => item !== slug) }
      : undefined);
  }

  function clearCart() {
    return update((current) => current.cart.length ? { ...current, cart: [] } : undefined);
  }

  function checkout(expectedSlugs: readonly string[]) {
    return update((current) => {
      if (!current.cart.length || current.cart.length !== expectedSlugs.length
        || current.cart.some((slug, index) => slug !== expectedSlugs[index])) return;

      const purchased = new Set(current.cart);
      const acquiredAt = new Date().toISOString();
      return {
        library: [...current.cart.map((slug) => ({ slug, acquiredAt })), ...current.library],
        cart: [],
        wishlist: current.wishlist.filter((slug) => !purchased.has(slug)),
      };
    });
  }

  return {
    cart, wishlist, library, cartTotal, storageError, owns, inCart, isWished,
    toggleWish, addToCart, removeFromCart, clearCart, checkout,
  };
});
