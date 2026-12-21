// ============================================================
//  gs0-d1 · DÉCISION DU PROPRIÉTAIRE (12.11.2026 14:30Z) — UNE DEMANDE KRAFTSTOFF NEUVE SANS MOTIF
//  EST REFUSÉE, sous read_from["kraftstoff:motiv_pflicht"] = "ein" (AUS par défaut).
//  La même règle que le serveur (migration 20261112431330, trg_15u_kraftstoff_motiv_pflicht) :
//  hors planning (besonderheit) et sans `motiv` (absent, vide, blanc). Une demande liée à une
//  Schicht a la Schicht pour motif. La porte (kv.einreichen) ne juge que les demandes NEUVES :
//  elle passe après la garde d'idempotence (un rejeu rend l'enregistrement existant).
//  AUS (absent ou toute autre valeur) : rien ne change — motivFehler tolère comme avant.
//  Fiche : docs/schalter/kraftstoff-motiv-pflicht.md.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";

export const MOTIV_PFLICHT_SCHALTER = "kraftstoff:motiv_pflicht";
export const MOTIV_PFLICHT_TEXT = "Kraftstoff-Anfrage ohne Grund: bitte einen Grund aus der Liste wählen (Materialabholung, Werkstatt, Fahrt für das Büro, Sonstiges)";

/** L'interrupteur, lu dans la carte read_from (relue toutes les 5 minutes). En doute : AUS. */
export function motivPflichtAn() {
  try { return readFromKarte()[MOTIV_PFLICHT_SCHALTER] === "ein"; } catch { return false; }
}

/** `null` = la demande passe ; sinon le motif du refus (allemand, passé à `tt` au rendu). */
export function motivPflichtFehler(anfrage) {
  if (!anfrage || !anfrage.besonderheit) return null;
  if (String(anfrage.motiv == null ? "" : anfrage.motiv).trim()) return null;
  return motivPflichtAn() ? MOTIV_PFLICHT_TEXT : null;
}
