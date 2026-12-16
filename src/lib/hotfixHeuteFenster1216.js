// ============================================================
//  FIX-CHIFFRES 16.12.2026 (audit 1 : G6, G11) — clé `hotfix:heute_fenster_1216` (AUS par défaut).
//  Fiche : docs/schalter/hotfix-heute-fenster-1216.md.
//  UNE fenêtre pour « hier » et « à venir », la même que la Lage (leitstand/ausnahmen.js, stundenKette.bedingungsEinsaetze) :
//   - le passé mesuré s'arrête à HIER (jours clos) : une Schicht de l'après-midi n'est pas une « perte » le matin (G6) ;
//   - ce qui bloque se mesure À PARTIR D'AUJOURD'HUI (compris), jusqu'au Vorlauf (G11).
//  Fonctions PURES ; clé AUS : les appelants gardent la branche d'hier, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HEUTE_FENSTER_SCHALTER = "hotfix:heute_fenster_1216";
export function heuteFensterAn() {
  try { return schalterAn(HEUTE_FENSTER_SCHALTER) === true; } catch { return false; }
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Les bornes communes : `bis` = hier (dernier jour clos), `zukunftVon` = aujourd'hui. `null` si `heute` n'est pas un jour ISO. */
export function fensterGrenzen(heute) {
  const h = String(heute || "").slice(0, 10);
  if (!ISO.test(h)) return null;
  return { bis: plus(h, -1), zukunftVon: h };
}
