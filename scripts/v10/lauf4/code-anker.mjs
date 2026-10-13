// ============================================================
//  LAUF 4 · LES ANCRES QUE L'APP PORTE VRAIMENT (12.10.2026, K7).
//
//  POURQUOI CE MODULE EXISTE. Un geste nomme l'ancre de son action, et le
//  joueur de l'écran clique CETTE ancre. Il y a dans la maison DEUX
//  vocabulaires d'ancres qui ne se recouvrent pas :
//    · celui du CODE : les attributs littéraux `data-anker=` et
//      `data-testid=` des composants, les seuls que Chrome trouvera ;
//    · celui des FICHES : la colonne `anker` de src/diagnose/
//      seiten-abdeckung.json, un nom de registre (« kraftstoff-erinnern »)
//      qui n'est pas toujours celui du bouton (« kraftstoff.beleg-erinnern »).
//  Relevé du 12.10 (coordination) : 132 ancres distinctes, citées par 241
//  gestes du Drehbuch, viennent du vocabulaire des fiches et n'existent dans
//  aucun composant. Un geste qui les cite passe le juge et échoue devant
//  Chrome : c'est un vert qui ne veut rien dire.
//
//  CE MODULE REND DONC LE RELEVÉ DU CODE, et rien d'autre : l'ensemble des
//  ancres littérales de `src` (hors `__tests__`, où une ancre est une
//  question posée au DOM et non un élément rendu), chacune avec le
//  fichier:ligne de sa première occurrence, pour qu'un geste puisse CITER
//  d'où vient son ancre. La passerelle entre les deux vocabulaires est le
//  registre signé docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json (29
//  noms tranchés par le LAUF 3) : on ne la devine pas, on la lit.
//
//  Ce qui n'est ni dans le code ni au registre n'est pas une ancre : c'est une
//  PROPOSITION, et un geste l'écrit sous `rezept.ankerVorschlag`, jamais sous
//  `rezept.anker`.
// ============================================================
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "./geste-schema.mjs";

const RE = /data-(?:anker|testid)="([^"]+)"/g;
const UEBERSPRINGEN = new Set(["node_modules", "__tests__", "__snapshots__"]);

let RELEVE = null;

/** Map ancre -> « fichier:ligne » de sa première occurrence dans src. */
export function codeAnker(wurzel = join(RACINE, "src")) {
  if (RELEVE && wurzel === join(RACINE, "src")) return RELEVE;
  const treffer = new Map();
  const gehe = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (!UEBERSPRINGEN.has(e.name)) gehe(p); continue; }
      if (!/\.(jsx?|tsx?)$/.test(e.name)) continue;
      const zeilen = readFileSync(p, "utf8").split("\n");
      // toujours des slashes, jamais le séparateur de l'OS qui régénère (`join`
      // hérite celui de la machine ; un train régénéré sous Windows écrivait des
      // antislash que le même banc, relu sous Linux, refusait de retrouver).
      const kurz = (p.startsWith(RACINE) ? p.slice(RACINE.length + 1) : p).split("\\").join("/");
      for (let i = 0; i < zeilen.length; i++) {
        RE.lastIndex = 0;
        let m;
        while ((m = RE.exec(zeilen[i]))) if (!treffer.has(m[1])) treffer.set(m[1], `${kurz}:${i + 1}`);
      }
    }
  };
  if (existsSync(wurzel)) gehe(wurzel);
  if (wurzel === join(RACINE, "src")) RELEVE = treffer;
  return treffer;
}

let REGISTER = null;
/** Le registre signé du LAUF 3 : nom de fiche -> ancres du code. */
export function ankerRegister(datei = join(RACINE, "docs", "AUTOPILOT", "VT2609", "ANKER-RESOLUTION-LAUF3.json")) {
  if (REGISTER) return REGISTER;
  try { REGISTER = existsSync(datei) ? (JSON.parse(readFileSync(datei, "utf8")).resolues || {}) : {}; }
  catch { REGISTER = {}; }
  return REGISTER;
}

/**
 * Ce qu'un nom d'ancre VAUT. Rend
 *   { anker: ["…"], quelle: "fichier:ligne" }   l'app porte cette ancre
 *   { anker: ["…"], quelle, aus: "<nom de fiche>" }  le registre l'a tranché
 *   { vorschlag: ["…"], grund }                 personne ne la porte
 */
export function ankerPruefen(name, { code = null, register = null } = {}) {
  const n = typeof name === "string" ? name.trim() : "";
  if (!n) return { vorschlag: [], grund: "aucun nom d'ancre" };
  const C = code || codeAnker();
  if (C.has(n)) return { anker: [n], quelle: C.get(n) };
  const R = register || ankerRegister();
  const gelenkt = (R[n] || []).filter((x) => C.has(x));
  if (gelenkt.length) return { anker: gelenkt, quelle: C.get(gelenkt[0]), aus: n };
  return {
    vorschlag: [n],
    grund: `« ${n} » n'est pas une ancre du code (${C.size} ancres littérales dans src) ni un nom tranché par docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json : c'est le vocabulaire des fiches`,
  };
}
