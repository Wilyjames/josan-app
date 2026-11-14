// ============================================================
//  p046 ① (M2.reste-partiel, 12.11.2026) — L'INTERRUPTEUR
//  read_from["verwaltung:pruefung_nach_aenderung"] = "an".
//  Une pièce saisie avant PRUEF_STICHTAG (Bestandsschutz) vaut « geprüft »
//  sans contrôle. Quand son échéance ou son fichier change, le magasin efface
//  son contrôle (repository.js, S205-2) — et le Bestandsschutz la relisait
//  aussitôt « geprüft ». À "an", la pièce changée porte `pruefungOffenSeit`
//  (l'heure du changement) : le Bestandsschutz ne vaut plus pour elle, elle
//  est « noch nicht kontrolliert » jusqu'au prochain contrôle.
//  Absent ou toute autre valeur : AUS, la prod à l'octet (aucun champ écrit,
//  aucun champ lu). Fiche : docs/schalter/verwaltung-pruefung-nach-aenderung.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const PRUEFUNG_NACH_AENDERUNG_SCHALTER = "verwaltung:pruefung_nach_aenderung";

export function pruefungNachAenderungAn() {
  try { return schalterAn(PRUEFUNG_NACH_AENDERUNG_SCHALTER) === true; } catch { return false; }
}
