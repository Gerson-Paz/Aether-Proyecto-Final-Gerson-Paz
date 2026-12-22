export type GameGenre = "accion" | "aventura" | "terror" | "supervivencia" | "mundo-abierto" | "rpg" | "disparos";

export interface Game {
  id: string;
  slug: string;
  title: string;
  synopsis: string;
  genres: readonly [GameGenre, ...GameGenre[]];
  demoPrice: number;
  cover: string;
  banner: string;
  gallery: readonly [string, string, string, string, string];
  featured: boolean;
  description: string;
  pc?: GamePcDetails;
  trailer?: GameTrailer;
}

export interface GameScreenshot {
  url: string;
  thumbnail?: string;
}

export interface GamePcDetails {
  steamAppId: number;
  steamTitle: string;
  source: string;
  metadataSource?: string;
  cover?: string;
  banner?: string;
  screenshots?: (GameScreenshot | null)[];
  developer?: string;
  publisher?: string;
  releaseDate?: string;
  releaseSource?: string;
  languages?: { name: string; audio: boolean }[];
  modes?: string[];
  controller?: string;
  mediaSource?: string;
  requirements?: { minimum?: string[]; recommended?: string[] };
}

export interface GameTrailer {
  id: string;
  channel: string;
}
