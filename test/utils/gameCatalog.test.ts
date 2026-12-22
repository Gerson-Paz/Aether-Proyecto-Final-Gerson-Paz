import { describe, expect, it } from "vitest";
import { featuredGames, gameGenres, gamePath, games, getGame, isGameGenre } from "~/data/games";
import { filterGames, type GameFilters } from "~/utils/gameCatalog";

const defaults: GameFilters = { title: "", genre: "", price: "all", sort: "title" };

describe("Catálogo AETHER", () => {
  it("publica 30 rutas únicas con cinco capturas locales por juego", () => {
    expect(games).toHaveLength(30);
    expect(new Set(games.map((game) => game.id)).size).toBe(30);
    expect(new Set(games.map((game) => gamePath(game.slug))).size).toBe(30);
    expect(getGame("sin-juego")).toBeUndefined();
    for (const game of games) {
      const base = `/img/juegos/${game.slug}/${game.slug}`;
      expect(getGame(game.slug)).toBe(game);
      expect(game.cover).toBe(`${base}-portada.webp`);
      expect(game.banner).toBe(`${base}-banner.webp`);
      expect(game.gallery).toEqual([1, 2, 3, 4, 5].map((number) => `${base}-captura-${number}.webp`));
    }
  });

  it("conserva las cinco selecciones del carrusel en el orden solicitado", () => {
    expect(featuredGames.map((game) => game.slug)).toEqual([
      "god-of-war-ragnarok", "red-dead-redemption-2", "resident-evil-4-remake", "cyberpunk-2077", "elden-ring",
    ]);
    expect(games.filter((game) => game.featured)).toHaveLength(5);
  });

  it("busca sin distinguir acentos y combina título, género y precio", () => {
    expect(filterGames(games, { ...defaults, title: "  RAGNAROK " }).map((game) => game.slug))
      .toEqual(["god-of-war-ragnarok"]);
    expect(filterGames(games, {
      title: "resident evil", genre: "terror", price: "150-249", sort: "price",
    }).map((game) => game.slug)).toEqual([
      "resident-evil-7", "resident-evil-3-remake", "resident-evil-2-remake", "resident-evil-village",
    ]);
    expect(filterGames(games, { ...defaults, title: "resident", genre: "rpg" })).toEqual([]);
  });

  it("ordena por título y precio en ambos sentidos y mantiene el catálogo original", () => {
    expect(filterGames(games, defaults)[0]?.title).toBe("Cyberpunk 2077");
    expect(filterGames(games, { ...defaults, sort: "title-desc" })[0]?.title).toBe("The Witcher 3: Wild Hunt");
    expect(filterGames(games, { ...defaults, sort: "price" })[0]?.slug).toBe("resident-evil-4-2005");
    expect(filterGames(games, { ...defaults, sort: "price-desc" })[0]?.slug).toBe("god-of-war-ragnarok");
    expect(games[0]?.slug).toBe("god-of-war");
  });

  it("acepta los géneros del catálogo y descarta consultas de género inválidas", () => {
    expect(gameGenres).toHaveLength(7);
    expect(gameGenres.every(isGameGenre)).toBe(true);
    expect(isGameGenre(["terror"])).toBe(false);
    expect(isGameGenre("constructor")).toBe(false);
  });
});
