const clean = (text = "") => text.replaceAll("&amp;", "&").replaceAll("&nbsp;", " ")
  .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"')
  .replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();

export const steamApiUrl = (id) => `https://store.steampowered.com/api/appdetails?appids=${id}`;

export function isSteamGame(data, id, title) {
  return data?.steam_appid === id && data.type === "game" && data.name === title;
}

function imageUrl(value, id) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !/^(?:[a-z0-9-]+\.)+steamstatic\.com$/.test(url.hostname)) return undefined;
    const prefix = `/apps/${id}/`;
    if (!url.pathname.includes(prefix)) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

function parseRequirements(html) {
  if (typeof html !== "string") return undefined;
  const list = html.split(/<li(?:\s[^>]*)?>/i).slice(1)
    .map((line) => clean(line.split(/<\/li>/i)[0].replace(/<br\s*\/?\s*>/gi, " · ").replace(/<[^>]*>/g, ""))
      .replace(/^OS:/i, "Sistema:")
      .replace(/^Processor:/i, "Procesador:")
      .replace(/^Memory:/i, "Memoria:")
      .replace(/^Graphics:/i, "Gráficos:")
      .replace(/^Storage:/i, "Almacenamiento:")
      .replace(/^Sound Card:/i, "Sonido:")
      .replace(/^Additional Notes:/i, "Notas:")
      .replace(/^Network:/i, "Red:")
      .replace(/^Requires a 64-bit processor and operating system$/i, "Procesador y sistema de 64 bits")
      .replace(/available space/gi, "de espacio disponible")
      .replace(/(?:\s*·\s*)+$/, ""))
    .filter((line) => /^(?:Procesador|Sistema|Memoria|Gráficos|Almacenamiento|DirectX|Red|Sonido)(?::| y sistema)/i.test(line));
  return list.length ? list : undefined;
}

function parseLanguages(html) {
  if (typeof html !== "string") return undefined;
  const list = html.split(/<br\s*\/?\s*>/i)[0].split(",")
    .map((part) => ({
      name: clean(part.replace(/<[^>]*>/g, "").replaceAll("*", "")),
      audio: part.includes("*"),
    })).filter(({ name }) => name);
  return list.length ? list : undefined;
}

const modes = new Map([
  [2, "Un jugador"], [1, "Multijugador"], [9, "Cooperativo"], [24, "Pantalla compartida o dividida"],
  [36, "PvP en línea"], [37, "PvP local"], [38, "Cooperativo en línea"], [39, "Cooperativo local"],
  [27, "Multijugador multiplataforma"], [49, "PvP"],
]);

export function toPcDetails(data) {
  const id = data.steam_appid;
  const screenshots = (data.screenshots ?? []).flatMap((item) => {
    const url = imageUrl(item.path_full, id);
    const thumbnail = imageUrl(item.path_thumbnail, id);
    return url ? [{ url, thumbnail }] : [];
  });
  const categories = (data.categories ?? []).map(({ id }) => id);
  const minimum = parseRequirements(data.pc_requirements?.minimum);
  const recommended = parseRequirements(data.pc_requirements?.recommended);
  const date = !data.release_date?.coming_soon && Date.parse(data.release_date?.date ?? "");
  const screenshotsForGallery = screenshots.slice(0, 5);
  return Object.fromEntries(Object.entries({
    steamAppId: id,
    steamTitle: data.name,
    source: `https://store.steampowered.com/app/${id}/`,
    metadataSource: steamApiUrl(id),
    cover: imageUrl(data.header_image, id),
    banner: screenshots[5]?.url ?? screenshots[0]?.url,
    screenshots: screenshotsForGallery.length ? screenshotsForGallery : undefined,
    developer: data.developers?.join(", "),
    publisher: data.publishers?.join(", "),
    releaseDate: Number.isFinite(date) ? new Date(date).toISOString().slice(0, 10) : undefined,
    languages: parseLanguages(data.supported_languages),
    modes: categories.length ? [...new Set(categories.flatMap((id) => modes.has(id) ? [modes.get(id)] : []))] : undefined,
    controller: data.controller_support === "full" || categories.includes(28) ? "Completa"
      : data.controller_support === "partial" || categories.includes(18) ? "Parcial" : undefined,
    requirements: minimum || recommended ? { minimum, recommended } : undefined,
  }).filter(([, value]) => value !== undefined));
}
