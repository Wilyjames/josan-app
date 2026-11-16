// A.u-app1 (11.11.2026) — socle des bancs de ce poste : ils EXÉCUTENT les vraies lignes de src/legacy/App.jsx,
// trouvées par leur contenu, jamais par leur numéro (même méthode que u-app2-1111/_app.js).
// UAPP1_APP=<fichier> : juger une autre version d'App.jsx (p. ex. celle d'avant la correction).
import { readFileSync } from "node:fs";
import { quelle } from "../_quelle.js";
import process from "node:process";

const pfad = process.env.UAPP1_APP || new URL("../../legacy/App.jsx", import.meta.url);
export const APP = (process.env.UAPP1_APP ? readFileSync(pfad, "utf8") : quelle()).split("\n");   // T36 : App.jsx + écrans sortis (src/__tests__/_quelle.js)

/** L'UNIQUE ligne qui contient `stueck`. */
export function zeile(stueck) {
  const treffer = APP.filter((l) => l.includes(stueck));
  if (treffer.length !== 1) throw new Error(`« ${stueck} » : ${treffer.length} lignes dans App.jsx (attendu : 1)`);
  return treffer[0];
}
/** Un morceau de code d'App.jsx exécuté avec les noms donnés. */
export function ausfuehren(code, namen) {
  return new Function(...Object.keys(namen), code)(...Object.values(namen));
}
