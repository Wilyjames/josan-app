// ============================================================
//  T42 · MOIS CLOS (ordre M4 lp05) — UN CAS SANS « monat » N'ÉCHAPPE PLUS AU VERROU.
//  INTERRUPTEUR : `read_from["lohn:klaerung_monat_real"] = "an"`.
//  AUS (défaut, carte illisible comprise) = la prod d'aujourd'hui : `anlegen` ne vérifie le mois clos que si
//  le cas porte un « monat » ; un cas sans mois s'ouvre même quand son mois réel (nm) est clos.
//  EIN : le verrou lit le mois réel du cas — « monat », sinon le mois courant (le même `nm` que le numéro K-…).
//  Fiche : docs/schalter/lohn-klaerung-monat-real.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const KLAERUNG_MONAT_REAL_SCHALTER = "lohn:klaerung_monat_real";
const forciert = new Map();
/** AUS par défaut ; une carte illisible vaut AUS. */
export function klaerungMonatRealAn() {
  if (forciert.has(KLAERUNG_MONAT_REAL_SCHALTER)) return forciert.get(KLAERUNG_MONAT_REAL_SCHALTER);
  try { return schalterAn(KLAERUNG_MONAT_REAL_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function klaerungMonatRealSetzen(an) {
  if (an == null) forciert.delete(KLAERUNG_MONAT_REAL_SCHALTER); else forciert.set(KLAERUNG_MONAT_REAL_SCHALTER, !!an);
}
