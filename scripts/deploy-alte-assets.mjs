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
import { fileURLToPath } from "node:url";

export const ZIELE = Object.freeze({
  produktion: { basis: "https://josan-cockpit.de", config: "wrangler.jsonc" },
  staging: { basis: "https://josan-app-staging.josan-cockpit.workers.dev", config: "wrangler.staging.jsonc" },
});
export const MAX_GENERATIONEN = 2;
export const GEERBT_DATEI = "assets-geerbt.json";
const NOTIZ = ".alte-assets-uebernommen.json";   // dans dist/ : ce que CE passage a recopié

/** Pur : la clé est-elle « an » dans le texte d'une config wrangler (jsonc) ? */
export function schalterAusConfig(text) {
  return /"ASSETS_OHNE_LUECKE"\s*:\s*"an"/.test(String(text || ""));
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
export function zuUebernehmen({ neu = [], vorher = [], geerbtVorher = {} }) {
  const hat = new Set(neu);
  const karte = {};
  for (const [f, g] of Object.entries(geerbtVorher || {})) {
    const n = (+g || 0) + 1;
    if (n <= MAX_GENERATIONEN && typeof f === "string" && f.startsWith("/assets/") && !f.includes("..") && !hat.has(f)) karte[f] = n;
  }
  for (const f of vorher) if (!hat.has(f)) karte[f] = 1;
  return karte;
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
}

/** Le passage entier. `holen` = fetch (injecté pour le banc). Rend un compte rendu. */
export async function uebernehmen({ dist, basis, holen = globalThis.fetch, log = () => {} }) {
  const assetsDir = path.join(dist, "assets");
  const notiz = path.join(dist, NOTIZ);
  aufraeumen(dist);   // 1)
  const neu = buildAssetsAusSw(fs.readFileSync(path.join(dist, "sw.js"), "utf8"));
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
  const karte = zuUebernehmen({ neu, vorher, geerbtVorher });
  // 3) on recopie ; un fichier introuvable là-bas est signalé, jamais remplacé par du HTML
  const geholt = [], fehlt = [];
  for (const f of Object.keys(karte)) {
    const ziel = path.join(dist, f);
    if (!ziel.startsWith(assetsDir + path.sep)) { fehlt.push(f); continue; }
    if (fs.existsSync(ziel)) continue;
    let r = null;
    try { r = await holen(basis + f); } catch { r = null; }
    if (!antwortTaugt(r)) { fehlt.push(f); delete karte[f]; continue; }
    fs.mkdirSync(path.dirname(ziel), { recursive: true });
    fs.writeFileSync(ziel, Buffer.from(await r.arrayBuffer()));
    geholt.push(f);
  }
  fs.writeFileSync(path.join(dist, GEERBT_DATEI), JSON.stringify(karte, null, 0));
  fs.writeFileSync(notiz, JSON.stringify(geholt));
  log(`✓ alte Assets : ${geholt.length} repris (${Object.keys(karte).length} au total sur ${MAX_GENERATIONEN} générations), ${fehlt.length} introuvables`);
  return { geholt, fehlt, karte };
}

const istHaupt = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (istHaupt) {
  const ziel = ZIELE[process.argv[2]];
  if (!ziel) { console.error("deploy-alte-assets : cible attendue produktion|staging"); process.exit(1); }
  const racine = process.cwd();
  if (!schalterAusConfig(fs.readFileSync(path.join(racine, ziel.config), "utf8"))) {
    aufraeumen(path.join(racine, "dist"));
    console.log("deploy-alte-assets : ASSETS_OHNE_LUECKE = aus (" + ziel.config + ") — rien n'est repris.");
  } else {
    uebernehmen({ dist: path.join(racine, "dist"), basis: ziel.basis, log: console.log })
      .catch((e) => { console.error("deploy-alte-assets : " + (e && e.message || e)); process.exit(1); });
  }
}
