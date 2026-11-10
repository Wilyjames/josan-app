// LOT C (11.11.2026) — le socle des bancs « fautes d'App.jsx » : ils EXÉCUTENT les vraies
// lignes de src/legacy/App.jsx (trouvées par leur contenu, jamais par leur numéro).
// LOTC_APP=<fichier> : jouer le même banc contre une autre version (preuve « rouge avant »).
import { readFileSync } from "node:fs";
import process from "node:process";

const pfad = process.env.LOTC_APP || new URL("../../legacy/App.jsx", import.meta.url);
export const APP = readFileSync(pfad, "utf8").split("\n");

/** L'index (0-basé) de l'UNIQUE ligne qui contient `stueck`. */
export function zeileNr(stueck, ab = 0) {
  const treffer = [];
  for (let i = ab; i < APP.length; i++) if (APP[i].includes(stueck)) treffer.push(i);
  if (treffer.length !== 1) throw new Error(`« ${stueck} » : ${treffer.length} lignes dans App.jsx (attendu : 1)`);
  return treffer[0];
}
export const zeile = (stueck) => APP[zeileNr(stueck)];
/** Les lignes de celle qui contient `von` à celle qui contient `bis` (la première après), jointes. */
export function block(von, bis) {
  const a = zeileNr(von);
  let b = a;
  while (b < APP.length && !APP[b].includes(bis)) b++;
  if (b >= APP.length) throw new Error(`« ${bis} » introuvable après « ${von} »`);
  return APP.slice(a, b + 1).join("\n");
}
/** Un morceau de code d'App.jsx exécuté avec les noms donnés. */
export function ausfuehren(code, namen) {
  // eslint-disable-next-line no-new-func
  return new Function(...Object.keys(namen), code)(...Object.values(namen));
}
/** Un `setState` de banc : garde la valeur, joue les fonctions de mise à jour. */
export function zustand(start) {
  const z = { wert: start, rufe: [] };
  z.setzen = (x) => { z.rufe.push(x); z.wert = typeof x === "function" ? x(z.wert) : x; };
  return z;
}
