import { describe, expect, it } from "vitest";
import { games, getGame } from "~/data/games";
import { buildCatalogChat, catalogReply, CHAT_CONTEXT_BYTES, redactChatText, selectCatalogContext } from "~/utils/aetherCatalog";
import type { ChatMessage } from "~/utils/conversations";

describe("Contexto de Aether AI", () => {
  it("selecciona títulos y responde con el precio boliviano de la fuente local", () => {
    const selection = selectCatalogContext("¿Cuánto cuesta God of War Ragnarök?");
    expect(selection.games.map((game) => game.slug)).toEqual(["god-of-war-ragnarok"]);
    expect(catalogReply(selection)).toContain(`Bs ${getGame("god-of-war-ragnarok")!.demoPrice}`);
    expect(catalogReply(selection)).toContain("precio demo");
    expect(selectCatalogContext("¿Qué Resident Evil 4 tienes?").games.map((game) => game.slug).sort())
      .toEqual(["resident-evil-4-2005", "resident-evil-4-remake"]);
  });

  it("filtra recomendaciones por género y tope sin enviar todo el catálogo", () => {
    const selection = selectCatalogContext("Recomiéndame juegos de terror y supervivencia de menos de Bs 160");
    expect(selection.games).toHaveLength(4);
    expect(selection.count).toBeGreaterThan(selection.games.length);
    expect(selection.games.every((game) => game.demoPrice < 160
      && game.genres.includes("terror") && game.genres.includes("supervivencia"))).toBe(true);
    expect(selection.games.map((game) => game.demoPrice)).toEqual(
      [...selection.games].map((game) => game.demoPrice).sort((a, b) => a - b),
    );
    expect(catalogReply(selection)).not.toContain("Elden Ring");
  });

  it("permite presupuestos con rango o tope inclusivo y reconoce las sagas", () => {
    const range = selectCatalogContext("¿Qué shooters tienen entre 150 y 250 bolivianos?");
    expect(range.games.length).toBeGreaterThan(0);
    expect(range.games.every((game) => game.demoPrice >= 150 && game.demoPrice <= 250 && game.genres.includes("disparos"))).toBe(true);
    expect(selectCatalogContext("Juegos de terror hasta Bs 89").games.map((game) => game.demoPrice)).toContain(89);
    const saga = selectCatalogContext("¿Qué juegos de la saga Resident Evil tienen?");
    expect(saga.count).toBe(games.filter((game) => game.slug.startsWith("resident-evil-")).length);
    expect(saga.games.every((game) => game.slug.startsWith("resident-evil-"))).toBe(true);
  });

  it("reutiliza el juego de la ficha o el último título conocido para una pregunta de seguimiento", () => {
    const inGame = selectCatalogContext("¿Cuáles son los requisitos?", "elden-ring");
    expect(inGame.games[0]?.slug).toBe("elden-ring");
    expect(catalogReply(inGame)).toContain("Mínimos:");
    expect(catalogReply(inGame)).toContain("Recomendados:");
    const fromHistory = selectCatalogContext("¿Y su fecha de lanzamiento?", undefined, ["¿Cuánto cuesta Elden Ring?"]);
    expect(fromHistory.games[0]?.slug).toBe("elden-ring");
    expect(catalogReply(fromHistory)).toContain(getGame("elden-ring")!.pc!.releaseDate);
  });

  it("declara datos ausentes y no sustituye un título desconocido ni promete compatibilidad", () => {
    const unknown = selectCatalogContext("¿Cuáles son los requisitos de Minecraft?", "elden-ring");
    expect(unknown.games).toEqual([]);
    expect(catalogReply(unknown)).toContain("No encontré ese título");
    const noMatch = selectCatalogContext("Recomiéndame juegos de acción con 5 Bs");
    expect(noMatch.games).toEqual([]);
    expect(catalogReply(noMatch)).toContain("No encontré juegos");
    const noHardware = selectCatalogContext("¿Mi PC puede correr Elden Ring?");
    expect(catalogReply(noHardware)).toContain("cuánta RAM tienes");
    const missingFacts = {
      ...selectCatalogContext("Requisitos de Elden Ring"),
      games: [{ ...getGame("elden-ring")!, pc: undefined }],
    };
    expect(catalogReply(missingFacts)).toContain("Mínimos: sin datos en el catálogo");
    expect(catalogReply(missingFacts)).toContain("Recomendados: sin datos en el catálogo");
    const generic = selectCatalogContext("¿Qué géneros hay en la tienda?");
    expect(catalogReply(generic)).toContain("Mundo abierto");
  });

  it("selecciona requisitos y reserva el sistema del Modelfile en una consulta de hardware", () => {
    const question = "¿Puedo correr Elden Ring con una GTX 1060 y 8 GB de RAM?";
    const selection = selectCatalogContext(question);
    expect(catalogReply(selection)).toBeUndefined();
    const messages = buildCatalogChat(question, selection, []);
    expect(messages.map((message) => message.role)).toEqual(["user"]);
    expect(messages[0]?.content).toContain("Mínimos:");
    expect(messages[0]?.content).toContain("Recomendados:");
    expect(messages[0]?.content).toContain("No prometas compatibilidad ni FPS");
  });

  it("acota el historial y omite datos personales reconocibles", () => {
    const question = "¿Puedo correr Elden Ring con GTX 1060 y 8 GB? Soy aether@example.net. clave: secreto. " + "🎮".repeat(500);
    const recent: ChatMessage[] = [
      ...Array.from({ length: 6 }, (_, index): ChatMessage => ({
        id: String(index), role: "user", content: "Texto previo muy largo. ".repeat(60),
      })),
      { id: "response", role: "assistant", content: "Texto de otro modelo que no hace falta reenviar." },
    ];
    const messages = buildCatalogChat(question, selectCatalogContext(question), recent);
    const payload = messages.map((message) => message.content).join("");
    expect(messages.length).toBeLessThanOrEqual(3);
    expect(new TextEncoder().encode(payload).length).toBeLessThanOrEqual(CHAT_CONTEXT_BYTES);
    expect(payload).not.toMatch(/example.net|secreto|otro modelo/);
    expect(redactChatText("Me escribes al 999 123 4567")).not.toContain("123 4567");
    expect(redactChatText("me llamo Ana Pérez, tengo 8 GB de RAM")).toBe("[nombre omitido], tengo 8 GB de RAM");
  });

  it("explica las compras como un flujo manual sin producir acciones", () => {
    const reply = catalogReply(selectCatalogContext("Compra Elden Ring y añádelo a mi biblioteca"));
    expect(reply).toContain("confirmas la simulación");
    expect(reply).toContain("Aether AI solo puede orientarte");
  });
});
