// ============================================================
//  V2 · C2-FAISABLE — LA PORTE du moteur de la demande (concept 7.1, 7.2, 7.5). Clé `concept:v2_faisable_1219`, livrée
//  AUS : éteinte, chaque entrée rend `null` et rien n'est calculé. Aucun écran n'importe anfrage.js ; seul l'écran choix
//  (ansicht/choix, clé concept:v2_ecran_choix_1219) passe par CETTE porte : clé AUS = l'app identique, à l'octet. Tout est calculé sur copie : rien n'est écrit, envoyé ni réservé.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { machbarkeitAnfrage, gewissheit, anfragePruefen } from "./anfrage.js";
import { reihenfolge as prioritaet54 } from "../modell/audit54Tor.js";

export const V2_FAISABLE_SCHALTER = "concept:v2_faisable_1219";
export function v2FaisableAn() {
  try { return schalterAn(V2_FAISABLE_SCHALTER) === true; } catch { return false; }
}
const tor = (f) => (...a) => (v2FaisableAn() ? f(...a) : null);
// A54 · 7.5 n° 2 (clé concept:v2_audit54_1219) : AN → l'étape 3 « Bedarfe entwickeln » range les postes par priorité
// contractuelle (`prioritaet`). AUS → la porte A54 rend null : la réponse est celle du moteur, à l'octet. Le moteur reste pur.
function mitPrioritaet(r, a) {
  const p = r && Array.isArray(r.schritte) ? prioritaet54(a && Array.isArray(a.neu) ? a.neu : []) : null;
  if (!p) return r;
  return { ...r, schritte: r.schritte.map((s) => (s.nr === 3 ? { ...s, ergebnis: { ...s.ergebnis, prioritaet: p } } : s)) };
}
export const anfrage = tor((a) => mitPrioritaet(machbarkeitAnfrage(a), a));
export const anfrageGewissheit = tor(gewissheit);
export const anfrageKontrolle = tor(anfragePruefen); export { STUFE_TEXT } from "./anfrage.js";   // BESOIN choix-tor (option 1, décidée par C1) : le libellé des niveaux, une constante (rien n'est calculé), pour l'écran choix
