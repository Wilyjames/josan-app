// ============================================================
//  C2-VITESSE P10 (22.12.2026) — perf:brotli_1221 : LES .br DE QUALITÉ 11, ÉCRITS AU BUILD.
//  Clé de BUILD `VITE_PERF_BROTLI_1221` (« an » seul ; l'environnement, sinon build-schalter.json — même règle que
//  vite.config.js : une variable déjà présente garde la main). Appelé en fin de `npm run build`.
//   · AN : pour chaque fichier texte de dist/assets/ (.js .mjs .css .json .svg .wasm) d'au moins 1 024 octets,
//     `<fichier>.br` (brotli qualité 11), gardé seulement s'il est plus petit que l'original.
//   · AUS : aucun .br ; ceux qu'un build précédent aurait laissés dans dist/assets/ sont retirés : dist/ d'hier.
//  Les .br ne sont servis que par workers/assets-tor.js, clé ASSETS_BROTLI_1221 « an » (vars de wrangler). Ils ne
//  sont pas dans la liste du Service Worker (BUILD_ASSETS, écrite par vite avant cette étape) : le SW reçoit le
//  fichier d'origine, décodé par le navigateur.
//  node scripts/pose/brotli-vorab-1221.mjs [--dist <dossier>]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

export const BROTLI_BUILD_SCHALTER = "VITE_PERF_BROTLI_1221";
export const ENDUNGEN = Object.freeze([".js", ".mjs", ".css", ".json", ".svg", ".wasm"]);
export const MIN_BYTES = 1024;
const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** « an » seul : l'environnement d'abord, sinon build-schalter.json. */
export function brotliBuildAn(env = process.env, schalterDatei = path.join(RACINE, "build-schalter.json")) {
  if (env && env[BROTLI_BUILD_SCHALTER] !== undefined && env[BROTLI_BUILD_SCHALTER] !== "") return env[BROTLI_BUILD_SCHALTER] === "an";
  try { return JSON.parse(fs.readFileSync(schalterDatei, "utf8"))[BROTLI_BUILD_SCHALTER] === "an"; } catch { return false; }
}

const liste = (d) => !fs.existsSync(d) ? [] : fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? liste(path.join(d, e.name)) : [path.join(d, e.name)]);

/** Écrit (an) ou retire (aus) les .br de `<dist>/assets`. Rend un bilan. */
export function brotliVorab(dist, an) {
  const assets = path.join(dist, "assets");
  const bilan = { an, geschrieben: 0, uebersprungen: 0, entfernt: 0, roh: 0, br: 0 };
  for (const f of liste(assets)) if (f.endsWith(".br")) { fs.rmSync(f); bilan.entfernt++; }
  if (!an) return bilan;
  for (const f of liste(assets)) {
    if (!ENDUNGEN.includes(path.extname(f).toLowerCase())) continue;
    const roh = fs.readFileSync(f);
    if (roh.length < MIN_BYTES) { bilan.uebersprungen++; continue; }
    const br = zlib.brotliCompressSync(roh, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: roh.length,
      [zlib.constants.BROTLI_PARAM_MODE]: path.extname(f) === ".wasm" ? zlib.constants.BROTLI_MODE_GENERIC : zlib.constants.BROTLI_MODE_TEXT } });
    if (br.length >= roh.length) { bilan.uebersprungen++; continue; }
    fs.writeFileSync(f + ".br", br); bilan.geschrieben++; bilan.roh += roh.length; bilan.br += br.length;
  }
  return bilan;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--dist");
  const dist = path.resolve(i > 0 ? process.argv[i + 1] : path.join(RACINE, "dist"));
  // K7 · S3 (24.12) : la garde du paquet joue ici, dans la dernière étape du build, avant que les .br soient écrits.
  const { distWacheLancer } = await import("./dist-wache-1224.mjs"); distWacheLancer(dist);
  const t0 = Date.now(); const b = brotliVorab(dist, brotliBuildAn());
  console.log(b.an
    ? `perf:brotli_1221 AN : ${b.geschrieben} .br (qualité 11), ${(b.roh / 1e6).toFixed(2)} → ${(b.br / 1e6).toFixed(2)} Mo, ${b.uebersprungen} laissés, ${Date.now() - t0} ms`
    : `perf:brotli_1221 AUS : aucun .br${b.entfernt ? ` (${b.entfernt} anciens retirés)` : ""}`);
}
