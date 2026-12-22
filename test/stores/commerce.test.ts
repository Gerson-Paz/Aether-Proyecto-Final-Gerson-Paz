import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { getGame } from "~/data/games";
import { COMMERCE_STORAGE_KEY, useCommerceStore } from "~/stores/commerce";

const elden = "elden-ring";
const cyberpunk = "cyberpunk-2077";
const doom = "doom-eternal";

describe("Colección de AETHER", () => {
  beforeEach(() => {
    window.localStorage.clear();
    setActivePinia(createPinia());
  });

  afterEach(() => vi.restoreAllMocks());

  it("agrega y quita deseos sin duplicar el juego y permite ponerlo en el carrito", () => {
    const shop = useCommerceStore();
    expect(shop.toggleWish(elden)).toBe(true);
    expect(shop.isWished(elden)).toBe(true);
    expect(shop.wishlist.map((game) => game.slug)).toEqual([elden]);
    expect(shop.addToCart(elden)).toBe(true);
    expect(shop.isWished(elden)).toBe(true);
    expect(shop.toggleWish(elden)).toBe(true);
    expect(shop.wishlist).toEqual([]);
    expect(shop.toggleWish("no-existe")).toBe(false);
  });

  it("calcula el total y el conteo y rechaza duplicados y juegos inexistentes", () => {
    const shop = useCommerceStore();
    expect(shop.addToCart(elden)).toBe(true);
    expect(shop.addToCart(elden)).toBe(false);
    expect(shop.addToCart("no-existe")).toBe(false);
    expect(shop.addToCart(cyberpunk)).toBe(true);
    expect(shop.cart).toHaveLength(2);
    expect(shop.cartTotal).toBe(getGame(elden)!.demoPrice + getGame(cyberpunk)!.demoPrice);
    expect(shop.removeFromCart(elden)).toBe(true);
    expect(shop.removeFromCart(elden)).toBe(false);
    expect(shop.cartTotal).toBe(getGame(cyberpunk)!.demoPrice);
    expect(shop.clearCart()).toBe(true);
    expect(shop.clearCart()).toBe(false);
    expect(shop.cart).toEqual([]);
    expect(shop.cartTotal).toBe(0);
  });

  it("traslada el carrito a la biblioteca en una compra y conserva los deseos ajenos a ella", () => {
    const shop = useCommerceStore();
    shop.toggleWish(elden);
    shop.toggleWish(doom);
    shop.addToCart(elden);
    shop.addToCart(cyberpunk);

    expect(shop.checkout([elden, cyberpunk])).toBe(true);
    expect(shop.cart).toEqual([]);
    expect(shop.wishlist.map((game) => game.slug)).toEqual([doom]);
    expect(shop.library.map(({ slug }) => slug)).toEqual([elden, cyberpunk]);
    expect(shop.library.every(({ acquiredAt }) => Number.isFinite(Date.parse(acquiredAt)))).toBe(true);
    expect(shop.owns(elden)).toBe(true);
    expect(shop.checkout([elden, cyberpunk])).toBe(false);
    expect(shop.checkout([])).toBe(false);
    expect(shop.addToCart(elden)).toBe(false);
    expect(shop.toggleWish(elden)).toBe(false);
    expect(shop.library).toHaveLength(2);
  });

  it("restaura las tres colecciones y la fecha de adquisición desde una nueva instancia", () => {
    const shop = useCommerceStore();
    shop.addToCart(elden);
    shop.checkout([elden]);
    const acquiredAt = shop.library[0]?.acquiredAt;
    shop.toggleWish(doom);
    shop.addToCart(cyberpunk);

    shop.$dispose();
    setActivePinia(createPinia());
    const restored = useCommerceStore();
    expect(restored.library.map(({ slug, acquiredAt }) => ({ slug, acquiredAt })))
      .toEqual([{ slug: elden, acquiredAt }]);
    expect(restored.wishlist.map((game) => game.slug)).toEqual([doom]);
    expect(restored.cart.map((game) => game.slug)).toEqual([cyberpunk]);
    expect(restored.cartTotal).toBe(getGame(cyberpunk)!.demoPrice);
  });

  it("rechaza una confirmación anterior si otra instancia cambió el carrito", () => {
    const first = useCommerceStore(createPinia());
    const second = useCommerceStore(createPinia());
    first.addToCart(elden);
    const review = first.cart.map((game) => game.slug);
    second.addToCart(cyberpunk);

    expect(first.checkout(review)).toBe(false);
    expect(first.library).toEqual([]);
    expect(first.cart.map((game) => game.slug)).toEqual([elden, cyberpunk]);
    expect(second.checkout([elden, cyberpunk])).toBe(true);
    expect(first.checkout([elden, cyberpunk])).toBe(false);
    expect(first.library.map(({ slug }) => slug)).toEqual([elden, cyberpunk]);
  });

  it("ignora duplicados, adquisiciones inválidas y conflictos en los datos guardados", () => {
    const acquiredAt = "2026-10-25T15:00:00.000Z";
    window.localStorage.setItem(COMMERCE_STORAGE_KEY, JSON.stringify({
      wishlist: [elden, doom, doom, "no-existe"],
      cart: [elden, cyberpunk, cyberpunk],
      library: [
        { slug: elden, acquiredAt }, { slug: elden, acquiredAt },
        { slug: doom, acquiredAt: "fecha inválida" }, { slug: "no-existe", acquiredAt }, null,
      ],
    }));
    const shop = useCommerceStore();
    expect(shop.library.map(({ slug }) => slug)).toEqual([elden]);
    expect(shop.wishlist.map((game) => game.slug)).toEqual([doom]);
    expect(shop.cart.map((game) => game.slug)).toEqual([cyberpunk]);
  });

  it("mantiene el carrito y los deseos si la compra no se puede guardar", () => {
    const shop = useCommerceStore();
    shop.toggleWish(elden);
    shop.addToCart(elden);
    const previous = window.localStorage.getItem(COMMERCE_STORAGE_KEY);
    const write = vi.spyOn(window, "localStorage", "get").mockReturnValue({
      getItem: () => previous,
      setItem: () => { throw new Error("Almacenamiento no disponible"); },
    } as unknown as Storage);

    expect(shop.checkout([elden])).toBe(false);
    expect(shop.storageError).toBeTruthy();
    expect(shop.inCart(elden)).toBe(true);
    expect(shop.isWished(elden)).toBe(true);
    expect(shop.owns(elden)).toBe(false);
    write.mockRestore();
    expect(window.localStorage.getItem(COMMERCE_STORAGE_KEY)).toBe(previous);
  });

  it("mantiene la colección en una clave separada del historial de Aether AI", () => {
    const history = JSON.stringify({ activeId: "uno", conversations: [] });
    window.localStorage.setItem("aether:conversations:v1", history);
    const shop = useCommerceStore();
    shop.addToCart(elden);
    shop.checkout([elden]);
    expect(window.localStorage.getItem("aether:conversations:v1")).toBe(history);
  });
});
