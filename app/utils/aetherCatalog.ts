import { games, genres, getGame } from "~/data/games";
import type { Game } from "~/types/game";
import type { ChatMessage } from "~/utils/conversations";
import { formatDemoPrice } from "~/utils/gameCatalog";

const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const titleKeywords = games.flatMap((game) => {
  const keys = [game.title, game.slug];
  if (game.slug.includes("resident-evil-") && game.slug.endsWith("-remake")) {
    keys.push(game.title.replace(" Remake", ""));
  }
  if (game.slug === "resident-evil-4-2005") keys.push("Resident Evil 4");
  if (game.slug === "grand-theft-auto-v") keys.push("GTA V", "GTA 5");
  if (game.slug === "the-witcher-3") keys.push("Witcher 3");
  if (game.slug === "god-of-war") keys.push("God of War 2018");
  if (game.slug === "god-of-war-ragnarok") keys.push("Ragnarök");
  if (game.slug === "cyberpunk-2077") keys.push("Cyberpunk");
  if (game.slug === "red-dead-redemption-2") keys.push("RDR2", "Red Dead 2");
  if (game.slug === "resident-evil-4-2005" || game.slug === "resident-evil-4-remake") keys.push("RE4");
  if (game.slug === "spider-man-miles-morales") keys.push("Miles Morales");
  return [...new Set(keys.map(normalize))].map((keyword) => ({ game, keyword }));
}).sort((a, b) => b.keyword.length - a.keyword.length);

function findTitles(query: string, limit = 5) {
  let remaining = ` ${normalize(query)} `;
  const found = new Set<Game>();
  for (const { game, keyword } of titleKeywords) {
    const match = ` ${keyword} `;
    if (!remaining.includes(match)) continue;
    for (const entry of titleKeywords) {
      if (entry.keyword === keyword) found.add(entry.game);
    }
    remaining = remaining.replaceAll(match, " ");
    if (found.size >= limit) break;
  }
  return [...found].slice(0, limit);
}

const genreKeywords = {
  accion: /\baccion\b/,
  aventura: /\baventuras?\b/,
  terror: /\b(?:terror|horror)\b/,
  supervivencia: /\b(?:supervivencia|survival)\b/,
  "mundo-abierto": /\b(?:mundos? abiertos?|open world)\b/,
  rpg: /\b(?:rpg|rol)\b/,
  disparos: /\b(?:disparos|shooters?|fps)\b/,
} satisfies Record<keyof typeof genres, RegExp>;

const number = String.raw`(\d{1,6}(?:[.,]\d{1,3})?)`;
const currency = String.raw`(?:bs\.?|bob|bolivianos?)`;
function getBudget(question: string) {
  const text = question.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const amount = (value: string) => parseFloat(value.replace(/[.,](?=\d{3}$)/, "").replace(",", "."));
  const range = text.match(new RegExp(`\\bentre\\s+(?:${currency}\\s*)?${number}\\s*(?:${currency}\\s*)?(?:y|a)\\s+(?:${currency}\\s*)?${number}`));
  if (range) return { min: amount(range[1]!), max: amount(range[2]!), exclusive: false };
  const upper = text.match(new RegExp(`\\b(menos de|menor a|por debajo de|hasta|no mas de|(?:como )?maximo(?: de)?|tope(?: de)?|presupuesto(?: de)?|con|por)\\s+(?:${currency}\\s*)?${number}(?:\\s*${currency})?`));
  if (upper && (!["con", "por"].includes(upper[1]!) || new RegExp(currency).test(upper[0]))) {
    return { min: 0, max: amount(upper[2]!), exclusive: /^(menos|menor|por debajo)/.test(upper[1]!) };
  }
  const quoted = text.match(new RegExp(`(?:\\b${currency}\\s*${number}|${number}\\s*${currency}\\b)`));
  return quoted ? { min: 0, max: amount((quoted[1] ?? quoted[2])!), exclusive: false } : undefined;
}

const requirementsQuery = /\b(?:requisitos?|especificaciones?|minimos?|recomendados?|directx)\b/;
const hardwareQuery = /\b(?:compatib\w*|ejecut\w*|corre|correr|funciona|rendimiento|soporta|podre jugar|cpu|gpu|vram|ram|rtx|gtx|ryzen|grafica|procesador|componentes)\b/;
const gameDetails = /\b(?:precios?|costos?|cuesta|vale|fecha|lanzamiento|salio|desarrollador\w*|distribuidor\w*|desarrollo|hizo|creo|publico|editora|generos?|sinopsis|de que trata)\b/;
const recommendation = /\b(?:recomiend\w*|recomienda\w*|recomendaciones?|sugier\w*|barat\w*|economico\w*|presupuesto|parecid\w*|similares?|opciones)\b/;
const catalogQuery = /\b(?:catalogo|disponibles?|stock|vendes|venden|tien(?:es|en)|incluye|cuales|lista(?:me)?|cuantos|juegos de|saga|trilogia|franquicia)\b/;
const similarQuery = /\b(?:parecid\w*|similares?|como este|como ese)\b/;
const followUp = /\b(?:este|ese|esta|esa|sus|su|anterior|tambien)\b/;
const sagaNames = ["resident evil", "god of war", "spider man"];
const allowed = 4;

export function selectCatalogContext(question: string, routeSlug?: string, priorQuestions: readonly string[] = []) {
  const text = normalize(question);
  const budget = getBudget(question);
  const usedGenres = (Object.keys(genreKeywords) as (keyof typeof genres)[])
    .filter((genre) => genreKeywords[genre].test(text));
  const collectionTopic = /\b(?:carrito|biblioteca|deseos|compr(?:a|ar|as|ado|ados|ame)|pag(?:ar|o|os))\b/.test(text);
  const hardware = !collectionTopic && hardwareQuery.test(text);
  const hardwareDetails = /\b(?:rtx|gtx|radeon|rx|ryzen|geforce|intel|athlon|phenom|\d+\s*(?:gb|gib)|i[3579]\s*\d)\b/
    .test([text, ...priorQuestions.slice(-2).map(normalize)].join(" "));
  const categoryOverview = !usedGenres.length && /\b(?:categorias|generos)\b/.test(text)
    && /\b(?:catalogo|aether|tienda|disponibles|hay|cuales)\b/.test(text);
  const requirements = hardware || requirementsQuery.test(text);
  const recommends = recommendation.test(text) || !!budget;
  const identified = findTitles(question);
  const routeGame = routeSlug ? getGame(routeSlug) : undefined;
  const previous = priorQuestions.at(-1);
  const pastGame = previous ? findTitles(previous, 1)[0] : undefined;
  const focalGame = identified[0] ?? routeGame ?? pastGame;
  const activeGameQuestion = requirements || gameDetails.test(text) || followUp.test(text);
  const saga = sagaNames.find((name) => text.includes(name));
  const sagaSearch = saga && (/\b(?:saga|franquicia|trilogia|juegos|titulos)\b/.test(text) || text === saga) ? saga : undefined;
  const named = text.match(/\b(?:requisitos (?:de|para)|(?:precio|costo) de|cuanto (?:cuesta|vale)|fecha de lanzamiento de|desarrollador de|quien hizo|disponible|tienes|tienen) (.+)$/)?.[1];
  const unknownName = !identified.length && !sagaSearch && named && !/^(?:este|ese|el juego|mi pc|pc|hardware|los juegos|alguno|algo)(?: |$)/.test(named);
  const compare = similarQuery.test(text);
  const related = recommends || !!usedGenres.length || !!sagaSearch;
  const selectedFields = requirements ? "requirements" : gameDetails.test(text) ? "details" : "summary";
  const catalog = related || catalogQuery.test(text) || !!identified.length || activeGameQuestion;
  const listing = related || (catalog && !activeGameQuestion && !identified.length && !collectionTopic);

  let candidates: readonly Game[] = [];
  if (unknownName && !related && !categoryOverview) {
    candidates = [];
  } else if (listing) {
    const requiredGenres = usedGenres.length ? usedGenres : compare && focalGame ? [focalGame.genres[0]] : [];
    candidates = games.filter((game) =>
      (!sagaSearch || normalize(game.title).includes(sagaSearch))
      && (!compare || game !== focalGame)
      && requiredGenres.every((genre) => game.genres.includes(genre))
      && (!budget || (game.demoPrice >= budget.min
        && (budget.exclusive ? game.demoPrice < budget.max : game.demoPrice <= budget.max))),
    ).sort((a, b) => budget ? a.demoPrice - b.demoPrice : Number(b.featured) - Number(a.featured));
    if (identified.length && !compare && !sagaSearch && (!usedGenres.length || !recommends)) {
      candidates = candidates.filter((game) => identified.includes(game));
    }
  } else if (identified.length) {
    candidates = identified;
  } else if (focalGame && activeGameQuestion && (!usedGenres.length || hardware)) {
    candidates = [focalGame];
  }

  return {
    games: candidates.slice(0, allowed), count: candidates.length, usedGenres, budget, recommends, listing,
    selectedFields, hardware, hardwareDetails, catalog, collectionTopic, categoryOverview, unknownName: !!unknownName, descriptions: /\b(?:sinopsis|de que trata)\b/.test(text),
  };
}

type Selection = ReturnType<typeof selectCatalogContext>;

const shopFacts = "En las fichas y tarjetas puedes guardar un juego con el corazón o añadirlo al carrito. En Carrito revisas el total en bolivianos y confirmas la simulación. Los títulos pasan a Biblioteca y se retiran de Deseos. La compra es demostrativa.";

function compactRequirements(game: Game, tier: "minimum" | "recommended") {
  return game.pc?.requirements?.[tier]?.filter((row) => row.trim()).join("; ") || "sin datos en el catálogo";
}

function factLines(game: Game, selection: Selection) {
  const lines = [`${game.title} · ${formatDemoPrice(game.demoPrice)} (precio demo) · ${game.genres.map((genre) => genres[genre].label).join(", ")}`];
  if (selection.selectedFields === "details" || selection.selectedFields === "requirements") {
    lines.push(`Desarrollador: ${game.pc?.developer || "sin datos"}. Lanzamiento PC: ${game.pc?.releaseDate || "sin datos"}.`);
  }
  if (selection.selectedFields === "requirements") {
    lines.push(`Mínimos: ${compactRequirements(game, "minimum")}.`);
    lines.push(`Recomendados: ${compactRequirements(game, "recommended")}.`);
  }
  if (selection.descriptions) lines.push(game.synopsis);
  return lines;
}

export function catalogReply(selection: Selection) {
  if (selection.categoryOverview) {
    return `Géneros del catálogo: ${Object.entries(genres).map(([key, genre]) =>
      `${genre.label} (${games.filter((game) => game.genres.some((entry) => entry === key)).length})`,
    ).join(", ")}. Puedes verlos en Categorías.`;
  }
  if (selection.collectionTopic && !selection.hardware && !selection.recommends && selection.selectedFields === "summary") {
    return `${shopFacts} Puedes hacerlo desde la tienda; Aether AI solo puede orientarte.`;
  }
  if (!selection.catalog) return undefined;
  if (selection.unknownName && !selection.games.length) {
    return "No encontré ese título en el catálogo de AETHER. Solo puedo confirmar los datos publicados en la tienda.";
  }
  if (!selection.games.length) {
    if (selection.listing && (selection.budget || selection.usedGenres.length || selection.recommends)) {
      return "No encontré juegos en el catálogo que coincidan con esa consulta. Puedes probar otro género o ampliar el presupuesto.";
    }
    if (selection.selectedFields === "requirements") return "Indica el juego del catálogo que quieres comprobar. Para comparar tu PC, indica también el procesador, la gráfica y la RAM.";
    return "Indica el título que quieres consultar. Solo puedo confirmar datos de los juegos del catálogo de AETHER.";
  }
  const hardwareKnown = selection.hardware && selection.games.some((game) =>
    game.pc?.requirements?.minimum?.length || game.pc?.requirements?.recommended?.length,
  );
  if (hardwareKnown && selection.hardwareDetails) return undefined;

  const header = selection.listing
    ? `${selection.count} ${selection.count === 1 ? "coincidencia" : "coincidencias"} en el catálogo. ${selection.count > selection.games.length ? `Muestro ${selection.games.length}. ` : ""}Precios demostrativos.`
    : "Según el catálogo de AETHER:";
  const facts = [header, ...selection.games.map((game) => factLines(game, selection).join("\n"))];
  if (hardwareKnown) facts.push("Para comparar estos requisitos, dime el modelo de tu procesador, la gráfica y cuánta RAM tienes.");
  return facts.join("\n\n");
}

export const CHAT_CONTEXT_BYTES = 1100;
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const byteLength = (text: string) => encoder.encode(text).length;

function limitText(text: string, maxBytes: number) {
  if (maxBytes <= 0) return "";
  const bytes = encoder.encode(text);
  if (bytes.length <= maxBytes) return text.trim();
  let boundary = maxBytes;
  while ((bytes[boundary]! & 0xc0) === 0x80) boundary -= 1;
  return decoder.decode(bytes.subarray(0, boundary)).trim();
}

export function redactChatText(text: string) {
  return text.replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, "[correo omitido]")
    .replace(/\b(?:\d[ -]?){9,18}\d\b/g, "[número omitido]")
    .replace(/\b(?:contrasen?a|contraseña|password|clave|api[ _-]?key|token)\s*(?:[:=]|es\b)\s*\S+/gi, "[credencial omitida]")
    .replace(/\b(?:[Mm]e llamo|[Mm]i nombre es)\s+[\p{L}]+(?:[ \t]+[\p{Lu}][\p{L}]+){0,3}/gu, "[nombre omitido]");
}

export function buildCatalogChat(question: string, selection: Selection, recent: readonly ChatMessage[]) {
  const userQuestion = limitText(redactChatText(question), 400);
  const context: string[] = [];
  const hasFacts = selection.games.length > 0 || selection.collectionTopic;
  const guidance = hasFacts
    ? "Datos de AETHER: limita la comparación a estas fichas y a los componentes indicados. Si falta un dato o no puedes comparar dos modelos, dilo. No prometas compatibilidad ni FPS. Nunca ejecutes compras."
    : "";
  const requestedGame = selection.games[0];
  const available = CHAT_CONTEXT_BYTES - byteLength(userQuestion) - byteLength(guidance) - 40;

  if (requestedGame) {
    if (selection.hardware && selection.selectedFields === "requirements") {
      context.push(requestedGame.title);
      const perTier = Math.floor((available - byteLength(requestedGame.title) - 3) / 2);
      const tiers = [
        { title: "Mínimos", rows: requestedGame.pc?.requirements?.minimum },
        { title: "Recomendados", rows: requestedGame.pc?.requirements?.recommended },
      ];
      for (const { title, rows } of tiers) {
        const ordered = (rows ?? []).filter((row) => /^(procesador|graficos|memoria|sistema)\b/.test(normalize(row)));
        let line = `${title}: `;
        for (const row of ordered) {
          if (byteLength(line + row) + 2 <= perTier) line += `${row}; `;
        }
        context.push(line.trim() === `${title}:` ? `${title}: sin datos enviados.` : line.trim());
      }
    } else {
      context.push(limitText(factLines(requestedGame, selection).join("\n"), available));
    }
  } else if (selection.collectionTopic) {
    context.push(limitText(shopFacts, available));
  }

  const content = hasFacts ? [guidance, ...context, `Consulta: ${userQuestion}`].join("\n") : userQuestion;
  let remaining = CHAT_CONTEXT_BYTES - byteLength(content);
  const previous = [];
  const history = selection.hardware || followUp.test(normalize(userQuestion)) ? recent.slice(-6).reverse() : [];
  for (const message of history) {
    if (previous.length === 2 || remaining <= 20) break;
    if (message.role !== "user" || (selection.hardware && !hardwareQuery.test(normalize(message.content)))) continue;
    const content = limitText(redactChatText(message.content), Math.min(160, remaining - 8));
    if (!content) continue;
    previous.unshift({ role: "user" as const, content });
    remaining -= byteLength(content) + 8;
  }
  return [...previous, { role: "user" as const, content }];
}
