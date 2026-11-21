// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, n°211) — LES DATES DES TEXTES ENREGISTRÉS EN « TT.MM.JJJJ ».
//  Les affichages purs passent à `anzeigeTag` sans clé. Les textes qui sont ENREGISTRÉS (cloches à id
//  déterministe, problèmes de Fahrgemeinschaft) changeraient de contenu : un renvoi du même avis le rendrait
//  « nouveau » et non lu. Ils passent donc sous la clé AUS `datum:klartext_gespeicherte_texte_1121` ;
//  seule la valeur "an" allume, toute erreur de lecture = AUS (le jour reste tel qu'aujourd'hui).
//  Fiche : docs/schalter/datum-klartext-gespeicherte-texte-1121.md
// ============================================================
import { anzeigeTag } from "./dates.js";
import { schalterAn } from "../data/backendFlag.js";

export const DATUM_KLARTEXT_TEXTE_SCHALTER = "datum:klartext_gespeicherte_texte_1121";
export function datumKlartextTexteAn() { try { return schalterAn(DATUM_KLARTEXT_TEXTE_SCHALTER) === true; } catch { return false; } }
/** Le jour d'un texte enregistré : « TT.MM.JJJJ » sous la clé, sinon tel quel. Ce qui n'est pas une date passe. */
export function textTag(x) { try { return datumKlartextTexteAn() ? anzeigeTag(x) : x; } catch { return x; } }
