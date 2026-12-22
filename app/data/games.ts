import type { Game, GameGenre, GamePcDetails, GameTrailer } from "../types/game";
import { gameDescriptions } from "./game-descriptions";
import gamePcData from "./game-pc.json";
import gameTrailerData from "./game-trailers.json";

const pcDetails: Partial<Record<string, GamePcDetails>> = gamePcData;
const trailers: Partial<Record<string, GameTrailer>> = gameTrailerData;

export const genres = {
  accion: { label: "Acción", icon: "swords", tone: "#a3427b" },
  aventura: { label: "Aventura", icon: "compass", tone: "#5a55b8" },
  terror: { label: "Terror", icon: "ghost", tone: "#793f8c" },
  supervivencia: { label: "Supervivencia", icon: "flame", tone: "#9b5260" },
  "mundo-abierto": { label: "Mundo abierto", icon: "mountain", tone: "#32667b" },
  rpg: { label: "RPG", icon: "shield", tone: "#6449b4" },
  disparos: { label: "Disparos", icon: "crosshair", tone: "#494e95" },
} satisfies Record<GameGenre, { label: string; icon: string; tone: string }>;

export function isGameGenre(value: unknown): value is GameGenre {
  return typeof value === "string" && Object.hasOwn(genres, value);
}

export function getGameImages(slug: string): Pick<Game, "cover" | "banner" | "gallery"> {
  const image = (role: string) => `/img/juegos/${slug}/${slug}-${role}.webp`;
  return {
    cover: image("portada"),
    banner: image("banner"),
    gallery: [image("captura-1"), image("captura-2"), image("captura-3"), image("captura-4"), image("captura-5")],
  };
}

const featuredSlugs = [
  "god-of-war-ragnarok",
  "red-dead-redemption-2",
  "resident-evil-4-remake",
  "cyberpunk-2077",
  "elden-ring",
];

const catalog: readonly [
  slug: string,
  title: string,
  demoPrice: number,
  genres: Game["genres"],
  synopsis: string,
][] = [
  ["god-of-war", "God of War (2018)", 279, ["accion", "aventura"],
    "Kratos y Atreus emprenden un viaje por tierras de la mitología nórdica. El camino pone a prueba su relación tanto como su destreza en combate."],
  ["god-of-war-ragnarok", "God of War Ragnarök", 389, ["accion", "aventura"],
    "Kratos y Atreus recorren los Nueve Reinos mientras se acerca el Ragnarök. Sus decisiones los enfrentan a dioses, criaturas y al futuro que cada uno imagina para el otro."],
  ["resident-evil-hd-remaster", "Resident Evil HD Remaster", 99, ["terror", "supervivencia"],
    "Una investigación lleva a un equipo de élite a una mansión aislada. Recorrerla exige resolver acertijos y decidir cuándo merece la pena gastar munición."],
  ["resident-evil-0", "Resident Evil 0", 89, ["terror", "supervivencia"],
    "Rebecca Chambers y Billy Coen coinciden en un tren donde algo ha salido terriblemente mal. Alterna entre ambos para avanzar y repartir sus escasos recursos."],
  ["resident-evil-2-remake", "Resident Evil 2 Remake", 209, ["terror", "supervivencia"],
    "Leon y Claire llegan a Raccoon City en pleno brote. Sus recorridos por la ciudad cruzan amenazas persistentes, rutas bloqueadas y decisiones de supervivencia."],
  ["resident-evil-3-remake", "Resident Evil 3 Remake", 189, ["terror", "accion"],
    "Jill Valentine busca escapar de Raccoon City mientras Nemesis acorta distancias. Esquivar y encontrar una salida importan tanto como responder con fuego."],
  ["resident-evil-4-remake", "Resident Evil 4 Remake", 299, ["terror", "accion", "supervivencia"],
    "Leon S. Kennedy sigue el rastro de una joven desaparecida hasta una aldea aislada. Cada rescate y cada emboscada lo acercan al origen de la amenaza."],
  ["resident-evil-5", "Resident Evil 5", 109, ["accion", "supervivencia"],
    "Chris Redfield y Sheva Alomar investigan una amenaza biológica. El combate gira en torno a la coordinación y al uso conjunto de los recursos."],
  ["resident-evil-6", "Resident Evil 6", 119, ["accion", "disparos"],
    "Varias campañas siguen a distintos protagonistas durante una crisis bioterrorista. Sus historias se cruzan entre persecuciones y combates a gran escala."],
  ["resident-evil-7", "Resident Evil 7: Biohazard", 169, ["terror", "supervivencia"],
    "La búsqueda de Mia conduce a Ethan Winters a una propiedad apartada en Luisiana. La perspectiva en primera persona intensifica cada encuentro en sus habitaciones y pasillos."],
  ["resident-evil-village", "Resident Evil Village", 249, ["terror", "supervivencia", "accion"],
    "Ethan Winters llega a una aldea de montaña donde cada zona esconde una amenaza distinta. Explorar sus caminos y edificios aporta pistas para seguir su búsqueda."],
  ["resident-evil-4-2005", "Resident Evil 4 (2005)", 79, ["accion", "terror"],
    "Una misión de rescate lleva a Leon a una región rural hostil. Su combate sobre el hombro exige elegir dónde apuntar y cuándo abrirse paso."],
  ["resident-evil-revelations", "Resident Evil Revelations", 95, ["terror", "supervivencia"],
    "Jill Valentine sube a un crucero aparentemente abandonado para investigar una desaparición. Pasillos estrechos y puertas cerradas devuelven el peso a la exploración."],
  ["resident-evil-revelations-2", "Resident Evil Revelations 2", 129, ["terror", "supervivencia"],
    "Claire y Moira despiertan en una isla, mientras Barry sigue su rastro. Cada pareja combina capacidades distintas para resolver obstáculos y resistir a sus perseguidores."],
  ["red-dead-redemption-2", "Red Dead Redemption 2", 329, ["mundo-abierto", "aventura", "accion"],
    "Arthur Morgan cruza la frontera estadounidense con una banda de forajidos en retirada. Pueblos, campamentos y caminos dan forma a una historia de lealtades cambiantes."],
  ["grand-theft-auto-v", "Grand Theft Auto V", 229, ["mundo-abierto", "accion", "disparos"],
    "Tres protagonistas de Los Santos cruzan sus planes en una sucesión de golpes. Puedes cambiar de perspectiva y recorrer la ciudad o su periferia entre misiones."],
  ["cyberpunk-2077", "Cyberpunk 2077", 319, ["rpg", "mundo-abierto", "disparos"],
    "V se abre paso entre corporaciones y mercenarios en Night City. Los implantes, los contactos y la forma de afrontar cada trabajo definen su recorrido."],
  ["the-witcher-3", "The Witcher 3: Wild Hunt", 179, ["rpg", "mundo-abierto", "aventura"],
    "Geralt de Rivia busca a Ciri por territorios marcados por la guerra. Los encargos y las decisiones lo llevan de aldeas remotas a ciudades y regiones costeras."],
  ["elden-ring", "Elden Ring", 359, ["rpg", "mundo-abierto", "accion"],
    "Explora las Tierras Intermedias a tu ritmo y decide qué ruinas, castillos y criaturas enfrentar. Tu equipo y tus habilidades cambian la forma de abordar cada desafío."],
  ["sekiro", "Sekiro: Shadows Die Twice", 309, ["accion", "aventura"],
    "Un shinobi intenta recuperar a su joven señor. El ritmo de los duelos depende de desviar golpes, quebrar posturas y encontrar el instante preciso para atacar."],
  ["dark-souls-3", "Dark Souls III", 269, ["rpg", "accion"],
    "Viaja a través de reinos que se consumen mientras buscas a los Señores de la Ceniza. La exploración conecta atajos y el combate recompensa la paciencia."],
  ["hogwarts-legacy", "Hogwarts Legacy", 289, ["rpg", "aventura", "mundo-abierto"],
    "Un estudiante con un vínculo singular con la magia antigua explora Hogwarts y sus alrededores. Entre clases y expediciones aprende hechizos para sortear nuevos desafíos."],
  ["spider-man-remastered", "Marvel's Spider-Man Remastered", 279, ["accion", "mundo-abierto"],
    "Peter Parker alterna sus responsabilidades personales con la defensa de Nueva York. Balancearte entre edificios te lleva con rapidez de la exploración al combate."],
  ["spider-man-miles-morales", "Spider-Man: Miles Morales", 239, ["accion", "mundo-abierto"],
    "Miles protege su barrio mientras aprende a ejercer como Spider-Man. El camuflaje y las descargas bioeléctricas le permiten afrontar cada enfrentamiento de forma distinta."],
  ["the-last-of-us-part-1", "The Last of Us Part I", 319, ["aventura", "supervivencia", "accion"],
    "Joel acompaña a Ellie por un país devastado. El viaje alterna exploración y encuentros en los que el sigilo, la improvisación y los recursos marcan la diferencia."],
  ["days-gone", "Days Gone", 199, ["mundo-abierto", "supervivencia", "accion"],
    "Deacon recorre en moto una región de Oregón marcada por el colapso. Mantener la moto operativa y entender cómo se mueven las hordas son parte de sobrevivir."],
  ["horizon-zero-dawn-remastered", "Horizon Zero Dawn Remastered", 249, ["aventura", "mundo-abierto", "rpg"],
    "Aloy explora un mundo habitado por máquinas y busca respuestas sobre su origen. Preparar trampas y estudiar los puntos débiles de cada criatura cambia el combate."],
  ["ghost-of-tsushima", "Ghost of Tsushima Director's Cut", 339, ["accion", "aventura", "mundo-abierto"],
    "Jin Sakai defiende Tsushima durante la invasión mongola. El viaje lo enfrenta a una elección constante entre el duelo abierto y las tácticas de sigilo."],
  ["doom-eternal", "DOOM Eternal", 219, ["disparos", "accion"],
    "El Slayer combate una invasión demoníaca encadenando movimiento y ataques. Cambiar de arma y recuperar suministros en plena pelea forma parte del ritmo de cada arena."],
  ["metro-exodus", "Metro Exodus", 159, ["disparos", "supervivencia", "terror"],
    "Artyom abandona el metro de Moscú junto a su grupo a bordo de un tren. Cada parada abre territorios donde explorar, buscar suministros y elegir entre sigilo o combate."],
];

export const games: readonly Game[] = catalog.map(([slug, title, demoPrice, genres, synopsis]) => ({
  id: slug,
  slug,
  title,
  demoPrice,
  genres,
  synopsis,
  description: gameDescriptions[slug] ?? "",
  pc: pcDetails[slug],
  trailer: trailers[slug],
  featured: featuredSlugs.includes(slug),
  ...getGameImages(slug),
}));

export function getGame(slug: string) {
  return games.find((game) => game.slug === slug);
}

export const featuredGames = featuredSlugs.map((slug) => getGame(slug)!);
export const gameGenres = Object.keys(genres).filter(isGameGenre)
  .filter((genre) => games.some((game) => game.genres.includes(genre)));

export function gamePath(slug: string) {
  return `/tienda/${slug}`;
}
