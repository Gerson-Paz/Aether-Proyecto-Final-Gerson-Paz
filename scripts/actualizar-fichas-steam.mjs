import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { isSteamGame, toPcDetails, steamApiUrl } from "./datos-steam.mjs";

const root = new URL("../", import.meta.url);
const args = process.argv.slice(2);
const evidenceIndex = args.indexOf("--evidence");
const evidence = evidenceIndex < 0 ? undefined : args[evidenceIndex + 1];
if (evidenceIndex >= 0 && !evidence) throw new Error("Indica el JSON de evidencia.");
const targets = JSON.parse(await readFile(new URL("app/data/steam-sources.json", root), "utf8"));
const output = new URL("app/data/game-pc.json", root);
const previous = JSON.parse(await readFile(output, "utf8").catch((error) => {
  if (error.code !== "ENOENT") throw error;
  return "{}";
}));
const snapshots = evidence ? JSON.parse(await readFile(evidence, "utf8")) : undefined;

async function getSteamData(id) {
  const response = await fetch(steamApiUrl(id), { signal: AbortSignal.timeout(9000) });
  if (response.status === 429) throw new Error("Steam limita las peticiones (HTTP 429).");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const entry = (await response.json())[id];
  if (entry?.success !== true) throw new Error("Ficha no disponible en la API.");
  return entry.data;
}

for (const [slug, [id, title]] of Object.entries(targets)) {
  try {
    const data = snapshots ? snapshots[slug] : await getSteamData(id);
    if (!isSteamGame(data, id, title)) throw new Error("Identidad sin verificar.");
    const current = previous[slug];
    const fields = toPcDetails(data);
    if (current?.releaseSource) delete fields.releaseDate;
    if (current?.mediaSource) {
      delete fields.banner;
      delete fields.screenshots;
    }
    previous[slug] = { ...current, ...fields };
    console.log(`${slug} (${id}): ficha verificada.`);
  } catch (error) {
    console.error(`${slug} (${id}): ${error.message}`);
    process.exitCode = 1;
    if (error.message.includes("HTTP 429")) break;
  }
  if (!snapshots) await delay(1100);
}

await writeFile(output, JSON.stringify(previous, null, 2) + "\n");
