import { describe, expect, it } from "vitest";
import { games, getGame } from "~/data/games";
import { gameImageSources, gameMedia, youtubeLinks } from "~/utils/gameMedia";

describe("Multimedia de AETHER", () => {
  const game = getGame("god-of-war-ragnarok")!;

  it("intenta la URL externa y luego WebP, con prioridad configurable", () => {
    const local = game.cover;
    const external = game.pc?.cover;
    expect(gameImageSources(external, local, "external-first", new Set())).toEqual([external, local]);
    expect(gameImageSources(external, local, "local-first", new Set())).toEqual([local, external]);
  });

  it("omite los orígenes fallidos y las URLs duplicadas", () => {
    const local = "/img/captura.webp";
    const external = "https://cdn.example.test/captura.jpg";
    expect(gameImageSources(external, local, "external-first", new Set([external]))).toEqual([local]);
    expect(gameImageSources(external, local, "external-first", new Set([external, local]))).toEqual([]);
    expect(gameImageSources(local, local, "external-first", new Set())).toEqual([local]);
    expect(gameImageSources(undefined, undefined, "external-first", new Set())).toEqual([]);
  });

  it("incluye capturas locales sin anunciar espacios vacíos", () => {
    const offline = { ...game, trailer: undefined, pc: undefined };
    expect(gameMedia(offline, {})).toEqual([{ kind: "banner" }]);
    expect(gameMedia(offline, { [game.gallery[2]]: true })).toEqual([{ kind: "capture", index: 2 }]);
    expect(gameMedia(game, {})).toHaveLength(6);
  });

  it("asocia 30 App IDs distintos y crea enlaces de YouTube solamente con IDs válidos", () => {
    expect(new Set(games.map(({ pc }) => pc?.steamAppId)).size).toBe(30);
    expect(games.every(({ pc }) => pc && pc.source.includes(`/app/${pc.steamAppId}/`))).toBe(true);
    expect(games.every(({ trailer }) => !trailer || youtubeLinks(trailer.id))).toBe(true);
    expect(youtubeLinks("../otro")).toBeUndefined();
    const links = youtubeLinks(game.trailer!.id)!;
    expect(links.embed).toContain("https://www.youtube-nocookie.com/embed/");
    expect(links.embed).toContain("autoplay=0");
  });
});
