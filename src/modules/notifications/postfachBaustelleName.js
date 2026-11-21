// ============================================================
//  Nuit 21.11.2026 · M8.personal — n°156c · LA CLOCHE DU POSTFACH NOMME LA BAUSTELLE.
//
//  `postfachEingangNotif` (repository.js:2423) écrivait « Baustelle <semaine> ·
//  <rang du Kasten> · <pièce> · <qui> » : la clé du dossier, pas un chantier
//  qu'on reconnaît. L'écran du Postfach connaît le nom (`kasten.title`) et le
//  passe aux trois gestes de dateien/repository.js (ajout, retour du
//  Papierkorb, déplacement → le Kasten d'arrivée). Rien de plus n'est stocké
//  avec la photo ; le `ziel` de la cloche ne change pas.
//  Module propre : repository.js est cité par numéro de ligne.
//
//  INTERRUPTEUR `dateien:postfach_eingang_baustelle_name`, AUS :
//   · AUS (défaut, pas d'entrée, toute valeur autre que « an ») : aujourd'hui,
//     octet pour octet — semaine et rang, le nom passé est ignoré ;
//   · « an » : « Baustelle <Name> · <pièce> · <qui> » ; sans nom connu, le
//     texte d'aujourd'hui.
//  Fiche : docs/schalter/dateien-postfach-eingang-baustelle-name.md
//  Banc : src/__tests__/nuit-1121-personal/n156c-postfach-baustelle-name.test.js
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const POSTFACH_BAUSTELLE_NAME = "dateien:postfach_eingang_baustelle_name";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function postfachBaustelleNameAn() { try { return schalterAn(POSTFACH_BAUSTELLE_NAME) === true; } catch { return false; } }

/** Le nom à dire dans la cloche, ou `null` (clé éteinte, nom vide) → le texte d'aujourd'hui. */
export function postfachBaustelleName(baustelle) {
  if (!postfachBaustelleNameAn()) return null;
  const n = String(baustelle == null ? "" : baustelle).trim();
  return n || null;
}
