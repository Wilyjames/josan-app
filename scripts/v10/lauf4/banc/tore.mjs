// ============================================================
//  LAUF 4 · LE BANC · LES PORTES (Wortlaut 540, concept §4.1 et §5).
//
//  Un geste nomme sa porte par `tor: "<repository>.<méthode>"`, le nom même
//  que le Gate Sweep donne à ses 661 portes (src/diagnose/gate-sweep.json,
//  champ `porte`, avec `repository` et `datei`). Le banc ne tient AUCUNE table
//  recopiée : il lit la ligne du registre, importe le fichier qu'elle nomme
//  et y prend l'objet exporté sous le nom du repository. Une porte que le
//  registre ne connaît pas se cherche dans un fichier que le geste nomme
//  (`torDatei`), sinon le geste est rendu au lot qui l'a écrit avec son motif.
//
//  Ce que le registre dit aussi, et que les essais du §5 lisent :
//    · `kontrollen[K].stand` (gruen ou ohne) et son `grund` (G0, M2, N0…) ;
//    · le DOMAINE de la matrice que la garde juge, tiré du beleg du contrôle
//      WRONG ACTOR (« wache: torWache("bestaetigung") »), ou de LIVE RIGHT
//      REMOVED, ou de la ligne `torWache("…")` du fichier de la porte ;
//    · la porte du RÜCKWEG, tirée du beleg (« Symmetrisches Tor: zuruecknehmen »).
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../geste-schema.mjs";

export const GATE_SWEEP = join(RACINE, "src", "diagnose", "gate-sweep.json");
let REGISTER = null;
/** Le registre du Gate Sweep, lu une fois. */
export function register() {
  if (!REGISTER) {
    const g = JSON.parse(readFileSync(GATE_SWEEP, "utf8"));
    REGISTER = { ...g, parPorte: new Map(g.tore.map((t) => [t.porte, t])) };
  }
  return REGISTER;
}

/** La ligne du Gate Sweep d'une porte, ou null. */
export const torZeile = (name) => register().parPorte.get(name) || null;

const MODULE = new Map();
async function modulLaden(datei) {
  const abs = join(RACINE, datei);
  if (!existsSync(abs)) throw new Error(`fichier de porte introuvable : ${datei}`);
  if (!MODULE.has(abs)) MODULE.set(abs, import(/* @vite-ignore */ abs));
  return MODULE.get(abs);
}

/**
 * Résout une porte. Rend { name, repository, methode, fn, objekt, zeile,
 * datei } ; lève avec un motif nommé si la porte n'existe pas.
 */
export async function torAufloesen(name, { torDatei = null } = {}) {
  const [repository, methode, ...rest] = String(name || "").split(".");
  if (!repository || !methode || rest.length) throw new Error(`nom de porte invalide : « ${name} » (attendu <repository>.<méthode>)`);
  const zeile = torZeile(name);
  const datei = (zeile && zeile.datei) || torDatei;
  if (!datei) throw new Error(`porte inconnue du Gate Sweep et sans torDatei : ${name}`);
  const mod = await modulLaden(datei);
  const objekt = mod[repository] || (mod.default && mod.default[repository]) || null;
  if (!objekt) throw new Error(`${datei} n'exporte pas ${repository}`);
  const fn = objekt[methode];
  if (typeof fn !== "function") throw new Error(`${repository}.${methode} n'est pas une fonction dans ${datei}`);
  return { name, repository, methode, fn: (...a) => fn.apply(objekt, a), objekt, zeile, datei };
}

/** Le domaine de la matrice que la garde de cette porte juge, ou null. */
export function torBereich(name) {
  const z = torZeile(name);
  const aus = (k) => {
    const b = z && z.kontrollen && z.kontrollen[k] && z.kontrollen[k].beleg;
    const m = b && String(b).match(/torWache\(\s*["']([^"']+)["']/);
    return m ? m[1] : null;
  };
  const direkt = aus("WRONG ACTOR") || aus("LIVE RIGHT REMOVED");
  if (direkt) return direkt;
  if (!z) return null;
  // La garde posée sur le repository, dans son fichier (`torWache("…")`).
  try {
    const text = readFileSync(join(RACINE, z.datei), "utf8");
    const alle = [...text.matchAll(/torWache\(\s*["']([^"']+)["']/g)].map((m) => m[1]);
    return alle.length === 1 ? alle[0] : null;
  } catch { return null; }
}

/** Le stand d'un contrôle pour cette porte : { stand, grund, zeile, beleg } ou null. */
export function kontrollStand(name, kontrolle) {
  const z = torZeile(name);
  return (z && z.kontrollen && z.kontrollen[kontrolle]) || null;
}

/** La porte du Rückweg que le registre nomme, ou null. */
export function rueckwegTor(name) {
  const s = kontrollStand(name, "RÜCKWEG");
  const b = s && s.beleg ? String(s.beleg) : "";
  const m = b.match(/Symmetrisches Tor:\s*([A-Za-z_$][\w$]*)/) || b.match(/@rueckweg\s+([A-Za-z_$][\w$]*)/);
  if (!m) return null;
  const [repository] = String(name).split(".");
  return `${repository}.${m[1]}`;
}
