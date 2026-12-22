import type { Game, GameGenre } from "../types/game";

export const prices = [
  { value: "all", label: "Cualquier precio", min: 0, max: Infinity },
  { value: "under-150", label: "Menos de Bs 150", min: 0, max: 149 },
  { value: "150-249", label: "Bs 150 a Bs 249", min: 150, max: 249 },
  { value: "250-plus", label: "Bs 250 o más", min: 250, max: Infinity },
] as const;

export const sortOptions = [
  { value: "title", label: "Título de A a Z" },
  { value: "title-desc", label: "Título de Z a A" },
  { value: "price", label: "Precio menor a mayor" },
  { value: "price-desc", label: "Precio mayor a menor" },
] as const;

export interface GameFilters {
  title: string;
  genre: GameGenre | "";
  price: (typeof prices)[number]["value"];
  sort: (typeof sortOptions)[number]["value"];
}

const spanish = new Intl.Collator("es", { sensitivity: "base", numeric: true });
const bolivianos = new Intl.NumberFormat("es-BO");

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLocaleLowerCase("es");
}

export function formatDemoPrice(value: number) {
  return `Bs ${bolivianos.format(value)}`;
}

export function filterGames(games: readonly Game[], filters: GameFilters) {
  const query = normalize(filters.title);
  const { min, max } = prices.find((price) => price.value === filters.price) ?? prices[0];
  return games.filter((game) =>
    normalize(game.title).includes(query)
    && (!filters.genre || game.genres.includes(filters.genre))
    && game.demoPrice >= min && game.demoPrice <= max,
  ).sort((a, b) => {
    const title = spanish.compare(a.title, b.title);
    switch (filters.sort) {
      case "title-desc": return -title;
      case "price": return a.demoPrice - b.demoPrice || title;
      case "price-desc": return b.demoPrice - a.demoPrice || title;
      default: return title;
    }
  });
}
