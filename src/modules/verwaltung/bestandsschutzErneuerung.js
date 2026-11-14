// ============================================================
//  AUDIT-1111 · AV-02 (M2, décision du propriétaire 11.11) — LE BESTANDSSCHUTZ
//  NE COUVRE PAS UNE PIÈCE RENOUVELÉE SANS CONTRÔLE.
//
//  `dokumentPruefung` (logic.js) rend « geprueft » à toute pièce saisie avant le
//  Stichtag (2026-08-04) sans contrôle déclaré. Deux trous :
//   · une pièce ancienne RENOUVELÉE ensuite sans contrôle (fichier ou échéance
//     changés, S205-2 retire `pruefung`) repassait « geprueft » par son vieux
//     `createdAt` : la pièce NEUVE, jamais contrôlée, ne bloquait pas le plan ;
//   · un `createdAt` VIDE se lisait « avant le Stichtag » ("" < "2026-08-04").
//
//  Interrupteur client AUS par défaut :
//  `app_config.read_from["verwaltung:av02_bestandsschutz_erneuerung"] = "ein"`.
//  AUS (absent ou toute autre valeur) : rien ne change — ni la lecture, ni ce
//  qui est écrit (la marque ci-dessous n'est posée que sous EIN).
//  EIN : un renouvellement sans contrôle pose `erneuertOhnePruefungAm` sur la
//  pièce (repository.js, dokumentSpeichern), et le Bestandsschutz ne vaut plus
//  pour une pièce qui porte cette marque ni pour un `createdAt` vide : elles
//  redeviennent « ungeprueft » (à vérifier, bloquant) jusqu'au contrôle.
//  Fiche : docs/schalter/verwaltung-av02-bestandsschutz-erneuerung.md.
//  Fichier NEUF : logic.js et repository.js sont cités par numéro de ligne.
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";   // T40 B : lecteur pur, posé par backendFlag (même carte)

export const AV02_SCHALTER = "verwaltung:av02_bestandsschutz_erneuerung";
export const ERNEUERT_FELD = "erneuertOhnePruefungAm";

/** L'interrupteur. Une carte illisible = AUS (jamais un blocage par accident). */
export function av02BestandsschutzErneuerungAn() {
  try { return readFromKarte()[AV02_SCHALTER] === "ein"; } catch { return false; }
}

/** Le Bestandsschutz vaut-il encore pour cette pièce (déjà antérieure au Stichtag) ?
 *  AUS : toujours oui (comme avant). EIN : non pour un `createdAt` vide ni pour une
 *  pièce renouvelée sans contrôle. */
export function bestandsschutzBleibt(d) {
  if (!av02BestandsschutzErneuerungAn()) return true;
  return !!(d && String(d.createdAt || "").trim()) && !(d && d[ERNEUERT_FELD]);
}
