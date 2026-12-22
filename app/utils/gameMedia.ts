import type { Game, GameTrailer } from "../types/game";

export type GameImagePriority = "external-first" | "local-first";
export type GameImageVariant = "cover" | "banner" | "capture";
export type GameMediaItem = { kind: "trailer"; trailer: GameTrailer }
  | { kind: "banner" }
  | { kind: "capture"; index: number };

export function gameImageSources(
  external: string | undefined,
  local: string | undefined,
  priority: GameImagePriority,
  unavailable: ReadonlySet<string>,
): string[] {
  const ordered = priority === "local-first" ? [local, external] : [external, local];
  return [...new Set(ordered.filter((url): url is string => !!url && !unavailable.has(url)))];
}

export function gameMedia(game: Game, localImages: Record<string, unknown>): GameMediaItem[] {
  const captures = game.gallery.flatMap((path, index): GameMediaItem[] =>
    Object.hasOwn(localImages, path) || game.pc?.screenshots?.[index]?.url
      ? [{ kind: "capture", index }] : [],
  );
  const images: GameMediaItem[] = captures.length ? captures : [{ kind: "banner" }];
  return game.trailer ? [{ kind: "trailer", trailer: game.trailer }, ...images] : images;
}

export function mediaLabel(item: GameMediaItem) {
  if (item.kind === "capture") return `Captura ${item.index + 1}`;
  return item.kind === "trailer" ? "Tráiler oficial" : "Imagen promocional";
}

export function youtubeLinks(id: string) {
  if (!/^[\w-]{11}$/.test(id)) return undefined;
  return {
    watch: `https://www.youtube.com/watch?v=${id}`,
    embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=0&rel=0`,
  };
}
