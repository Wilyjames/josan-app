// ============================================================
//  A1 (24.12.2026) — DAS WORT DER RÜCKWEGE. Une porte de retour ne défait que ce qui a été écrit : quand quelqu'un est passé depuis,
//  elle le dit et n'écrit rien ; et elle n'écrit jamais sans motif. Partagé par les fichiers `rueckweg1224.js` de chaque domaine. PUR.
// ============================================================
import { clean } from "./format.js";

export const INZWISCHEN = "Inzwischen geändert: nichts zurückgenommen.";
export const mitGrund = (g) => { const t = clean(g); if (!t) throw new Error("Grund ist Pflicht"); return t; };
export const nein = () => { throw new Error(INZWISCHEN); };
/** Ce qu'il faut pour revenir voyage dans le résultat d'un ordre, en texte et sans nom de personne. */
export const packen = (o) => JSON.stringify(o);
export const auspacken = (s) => { try { return JSON.parse(s); } catch { return null; } };
/** Le champ du résultat qui prouve que l'ordre a écrit ; absent : rien à défaire. */
export const geschrieben = (erg, feld) => { const v = erg && erg[feld]; return v == null || v === "" ? nein() : v; };
