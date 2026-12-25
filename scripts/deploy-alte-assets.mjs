// ============================================================
//  DÉPLOIEMENT SANS COUPURE (M6.DIAG, 17.11.2026) — LES FICHIERS DU BUILD
//  PRÉCÉDENT RESTENT SERVIS.
//
//  CONSTAT (prod, déploiement de 09:24Z) : `wrangler deploy` publie dist/ et
//  RIEN d'autre. Les /assets/ du build d'avant disparaissent à la seconde ; un
//  onglet ouvert avant (ou une coquille servie par le Service Worker) demande
//  encore /assets/index-cv2uzlL9.js et reçoit index.html.
//
//  LA RÈGLE (clé ASSETS_OHNE_LUECKE de wrangler*.jsonc, « aus » par défaut) :
//  avant `wrangler deploy`, on recopie dans dist/assets/ les fichiers des
//  DEUX builds précédents, pris sur le site en service lui-même :
//   · la liste du build en service : `BUILD_ASSETS` de son /sw.js (écrite au
//     build par scripts/lib/ma-vorrat.mjs — tous ses /assets/) ;
//   · les générations plus anciennes : son /assets-geerbt.json (écrit ICI) ;
//   · chaque fichier repris doit arriver 200 et ne JAMAIS être du HTML ;
//   · au-delà de 2 générations, un fichier n'est plus repris (borne).
//  La liste des fichiers du NOUVEAU build (sw.js de dist) n'est pas touchée :
//  le Service Worker ne précharge pas les anciens, il les retire en premier.
//  Un même dist/ peut partir vers deux cibles (deploy:beide) : ce qui a été
//  repris pour l'une est retiré avant de reprendre pour l'autre.
//
//  USAGE :  node scripts/deploy-alte-assets.mjs produktion|staging
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { deltaName, deltaDatei, deltaSchreiben, DELTA_AB_BYTES, DELTA_LISTE } from "./lib/asset-delta.mjs";

export const ZIELE = Object.freeze({
  produktion: { basis: "https://josan-cockpit.de", config: "wrangler.jsonc" },
  staging: { basis: "https://josan-app-staging.josan-cockpit.workers.dev", config: "wrangler.staging.jsonc" },
});
export const MAX_GENERATIONEN = 2;
/** START-DIFFERENZ 24.12.2026 : les gros fichiers (ceux dont le téléphone ne recharge que la différence) restent plus longtemps :
 *  un téléphone ouvert une fois par jour a souvent plusieurs mises en ligne de retard. docs/schalter/start-differenz-1224.md */
export const DELTA_GENERATIONEN = 12;
export const GEERBT_DATEI = "assets-geerbt.json";
const NOTIZ = ".alte-assets-uebernommen.json";   // dans dist/ : ce que CE passage a recopié

/** Pur : la clé est-elle « an » dans le texte d'une config wrangler (jsonc) ? */
export function schalterAusConfig(text) {
  return /"ASSETS_OHNE_LUECKE"\s*:\s*"an"/.test(String(text || ""));
}

/** Pur : les différences sont-elles à préparer (clé ASSETS_DELTA_1224 de la même config) ? « aus » : liste vide, l'appareil prend le fichier entier. */
export function deltaAusConfig(text) {
  return /"ASSETS_DELTA_1224"\s*:\s*"an"/.test(String(text || ""));
}

/** Pur : la liste BUILD_ASSETS d'un sw.js étampé ; null si absente ou pas étampée. */
export function buildAssetsAusSw(text) {
  const m = /const BUILD_ASSETS = (\[[^\]]*\])/.exec(String(text || ""));
  if (!m) return null;
  try {
    const l = JSON.parse(m[1]);
    return Array.isArray(l) ? l.filter((u) => typeof u === "string" && u.startsWith("/assets/") && !u.includes("..")) : null;
  } catch { return null; }
}

/** Pur : la carte { "/assets/x": generation } à reprendre, sans les fichiers du nouveau build. */
export function zuUebernehmen({ neu = [], vorher = [], geerbtVorher = {}, gross = [] }) {
  const hat = new Set(neu), lang = new Set(gross);
  const grenze = (f) => { const n = deltaName(f); return n && lang.has(n.stamm) ? DELTA_GENERATIONEN : MAX_GENERATIONEN; };
  const karte = {};
  for (const [f, g] of Object.entries(geerbtVorher || {})) {
    const n = (+g || 0) + 1;
    if (typeof f === "string" && f.startsWith("/assets/") && !f.includes("..") && !hat.has(f) && n <= grenze(f)) karte[f] = n;
  }
  for (const f of vorher) if (!hat.has(f)) karte[f] = 1;
  return karte;
}

/** Pur : la liste DELTA_STAEMME d'un sw.js étampé ; [] si absente. */
export function deltaStaemmeAusSw(text) {
  const m = /const DELTA_STAEMME = (\[[^\]]*\])/.exec(String(text || ""));
  try { const l = m && JSON.parse(m[1]); return Array.isArray(l) ? l.filter((x) => typeof x === "string") : []; } catch { return []; }
}

const listeSchreiben = (dist, liste) => { const p = path.join(dist, DELTA_LISTE); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(liste)); };

/** START-DIFFERENZ : écrit `/delta/<neuf>.von-<empreinte>.gz` pour chaque gros fichier neuf et chaque version reprise, puis leur liste. Rend un bilan. */
export function differenzen({ dist, neu, karte, gross }) {
  const da = new Set(gross), liste = {};
  const alte = new Map(); for (const f of Object.keys(karte)) { const n = deltaName(f); if (n && da.has(n.stamm)) alte.set(n.stamm, [...(alte.get(n.stamm) || []), [f, n.marke]]); }
  const geschrieben = [];
  for (const f of neu) {
    const n = deltaName(f); if (!n || !alte.has(n.stamm)) continue;
    const roh = fs.readFileSync(path.join(dist, f)); if (roh.length < DELTA_AB_BYTES) continue;
    const ganz = zlib.gzipSync(roh).length;
    for (const [alt, marke] of alte.get(n.stamm)) {
      const p = path.join(dist, alt); if (!fs.existsSync(p)) continue;
      const vor = fs.readFileSync(p); if (vor.length < roh.length / 3 || vor.length > roh.length * 3) continue;   // même nom, autre fichier
      const kurz = deltaSchreiben(vor, roh); if (kurz.length > roh.length / 3) continue;
      const d = zlib.gzipSync(kurz, { level: 9 });
      if (d.length > ganz * 0.7) continue;   // presque rien de commun : le fichier entier
      const ziel = deltaDatei(f, marke); fs.mkdirSync(path.dirname(path.join(dist, ziel)), { recursive: true }); fs.writeFileSync(path.join(dist, ziel), d); geschrieben.push(ziel); (liste[f] = liste[f] || []).push(marke);
    }
  }
  listeSchreiben(dist, liste);
  return geschrieben;
}

/** Pur : une réponse acceptable pour un fichier repris. */
export function antwortTaugt(res) {
  if (!res || !res.ok || res.status !== 200) return false;
  const typ = (res.headers && res.headers.get("content-type")) || "";
  return !/text\/html/i.test(typ);
}

/** Un passage précédent sur CE dist (deploy:beide) : ses fichiers repris partent, et sa liste. */
export function aufraeumen(dist) {
  const assetsDir = path.join(dist, "assets");
  const notiz = path.join(dist, NOTIZ);
  if (fs.existsSync(notiz)) {
    for (const f of JSON.parse(fs.readFileSync(notiz, "utf8"))) {
      const p = path.join(dist, f);
      if (p.startsWith(assetsDir + path.sep) && fs.existsSync(p)) fs.rmSync(p);
    }
    fs.rmSync(notiz);
  }
  const g = path.join(dist, GEERBT_DATEI);
  if (fs.existsSync(g)) fs.rmSync(g);
  fs.rmSync(path.join(dist, path.dirname(DELTA_LISTE)), { recursive: true, force: true }); listeSchreiben(dist, {});   // les différences d'une autre cible ; la liste reste là, vide
}

/** Le passage entier. `holen` = fetch (injecté pour le banc). Rend un compte rendu. */
export async function uebernehmen({ dist, basis, holen = globalThis.fetch, log = () => {}, delta = true }) {
  const assetsDir = path.join(dist, "assets");
  const notiz = path.join(dist, NOTIZ);
  aufraeumen(dist);   // 1)
  const swNeu = fs.readFileSync(path.join(dist, "sw.js"), "utf8"), neu = buildAssetsAusSw(swNeu), gross = deltaStaemmeAusSw(swNeu);
  if (!neu || !neu.length) throw new Error("dist/sw.js sans BUILD_ASSETS étampé — compiler d'abord (npm run build).");
  // 2) le site en service : sa liste, et ce qu'il avait lui-même repris
  const frisch = { cache: "no-store" };
  const swRes = await holen(basis + "/sw.js?frisch=" + Date.now(), frisch);
  if (!swRes || !swRes.ok) throw new Error("sw.js du site en service illisible (" + (swRes && swRes.status) + ") — rien n'est publié sans la liste du build précédent.");
  const vorher = buildAssetsAusSw(await swRes.text());
  if (!vorher) throw new Error("le sw.js du site en service ne porte pas BUILD_ASSETS — rien n'est publié à l'aveugle.");
  let geerbtVorher = {};
  try {
    const g = await holen(basis + "/" + GEERBT_DATEI + "?frisch=" + Date.now(), frisch);
    if (antwortTaugt(g)) { const j = await g.json(); if (j && typeof j === "object" && !Array.isArray(j)) geerbtVorher = j; }
  } catch { /* premier passage : aucune génération plus ancienne */ }
  const karte = zuUebernehmen({ neu, vorher, geerbtVorher, gross });
  // 3) on recopie ; un fichier introuvable là-bas est signalé, jamais remplacé par du HTML
  const geholt = [], fehlt = [];
  const reihe = Object.keys(karte), einer = async (f) => {
    const ziel = path.join(dist, f);
    if (!ziel.startsWith(assetsDir + path.sep)) { fehlt.push(f); return; }
    if (fs.existsSync(ziel)) return;
    let r = null;
    try { r = await holen(basis + f); } catch { r = null; }
    if (!antwortTaugt(r)) { fehlt.push(f); delete karte[f]; return; }
    fs.mkdirSync(path.dirname(ziel), { recursive: true });
    fs.writeFileSync(ziel, Buffer.from(await r.arrayBuffer()));
    geholt.push(f);
  };
  await Promise.all(Array.from({ length: 6 }, async () => { while (reihe.length) await einer(reihe.shift()); }));
  const deltas = delta ? differenzen({ dist, neu, karte, gross }) : [];
  fs.writeFileSync(path.join(dist, GEERBT_DATEI), JSON.stringify(karte, null, 0));
  fs.writeFileSync(notiz, JSON.stringify(geholt));
  log(`✓ alte Assets : ${geholt.length} repris (${Object.keys(karte).length} au total sur ${MAX_GENERATIONEN} générations, ${DELTA_GENERATIONEN} pour les gros), ${fehlt.length} introuvables, ${deltas.length} différences`);
  return { geholt, fehlt, karte, deltas };
}

const istHaupt = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (istHaupt) {
  const ziel = ZIELE[process.argv[2]];
  if (!ziel) { console.error("deploy-alte-assets : cible attendue produktion|staging"); process.exit(1); }
  const racine = process.cwd();
  const config = fs.readFileSync(path.join(racine, ziel.config), "utf8");
  if (!schalterAusConfig(config)) {
    aufraeumen(path.join(racine, "dist"));
    console.log("deploy-alte-assets : ASSETS_OHNE_LUECKE = aus (" + ziel.config + ") — rien n'est repris.");
  } else {
    uebernehmen({ dist: path.join(racine, "dist"), basis: ziel.basis, log: console.log, delta: deltaAusConfig(config) })
      .catch((e) => { console.error("deploy-alte-assets : " + (e && e.message || e)); process.exit(1); });
  }
}
