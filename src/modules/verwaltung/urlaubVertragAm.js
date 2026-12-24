// ============================================================
//  24.12.2026 · A6 — urlaub:vertrag_am_1224 : LE DROIT AUX CONGÉS LIT LE CONTRAT DE SON ANNÉE.
//  Le droit sans nombre saisi vient de la Vertragsart. Il lisait `ma.vertrag`, le DERNIER contrat, même s'il ne commence
//  que l'an prochain : préparer le 28.12.2026 une Teilzeit pour le 01.01.2027 ramenait 2026 de 24 à 12 jours, et le
//  passage à la nouvelle année reportait un reste faux.
//  AN : une année passée se lit au contrat de son 31.12, l'année en cours au contrat d'aujourd'hui, une année à venir au
//  contrat de son 01.01. Un changement déjà commencé cette année : comme hier. Un nombre saisi passe toujours avant.
//  AUS (défaut) : la fiche telle quelle. Fiche : docs/schalter/urlaub-vertrag-am-1224.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { maVertragAm } from "../../lib/vertrag.js";
import { heuteIso } from "../../lib/dates.js";

export const URLAUB_VERTRAG_AM = "urlaub:vertrag_am_1224";
const an = () => { try { return schalterAn(URLAUB_VERTRAG_AM) === true; } catch { return false; } };

export function maFuerUrlaubsjahr(ma, jahr = null, heute = heuteIso()) {
  if (!ma || !Array.isArray(ma.vertragVerlauf) || !ma.vertragVerlauf.length || !an()) return ma;
  const jetzt = +heute.slice(0, 4), j = +jahr > 0 ? +jahr : jetzt;
  return maVertragAm(ma, j < jetzt ? `${j}-12-31` : j > jetzt ? `${j}-01-01` : heute);
}
