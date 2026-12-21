// ============================================================
//  T44 · 42 FZ-13 — `fahrzeuge.aktueller_mitarbeiter_id` N'EST PAS ÉCRIT
//  PAR L'APP À CHAQUE ATTRIBUTION.
//
//  CE QUI EST MESURÉ, et ce qui ne l'est pas :
//   · Côté SERVEUR, le lot E3 (migration 20261105010100) pose déjà la
//     colonne à chaque Zuordnung par le miroir du KV, et rattrape les
//     anciennes lignes. Ce lot-ci NE LA RÉÉCRIT PAS d'une ligne.
//   · Côté CLIENT, il reste un trou : quand le DOUBLE ÉCRIVAIN travaille
//     (`dualSchreiben() && !d5EinSchreiber("fuhrpark")`, repository.js:1693),
//     c'est `tSpeichern` qui pose la ligne `fahrzeuge` — et il porte depuis
//     toujours « aktueller_mitarbeiter_id volontairement absent : le mapping
//     mitarbeiter v1 ↔ uuid arrive avec la bascule tables ». Or ce mapping
//     EST câblé depuis (kraftstoff/repository.js#mitarbeiterUuidFinden :
//     `mitarbeiter.source_key = maId`, la convention même de la migration E3).
//     Et `zuordnen` n'appelle jamais `tSpeichern` : dans cette configuration,
//     la colonne ne bouge à AUCUNE attribution.
//   · La branche `fuhrparkBackend() === "tables"` de la façade est morte :
//     `fuhrparkBackend()` rend « kv » dans tous les cas (repository.js:163).
//     Ce lot ne la réanime pas ; il passe par la main qui écrit vraiment.
//
//  CLÉ NEUVE, ÉTEINTE : `fuhrpark:aktueller_ma_schreiben`.
//   AUS (absente, autre valeur, carte illisible) : aucun champ posé, aucune
//     requête de correspondance — la ligne écrite est celle d'aujourd'hui.
//   AN : la colonne suit l'attribution, par la MÊME main que le reste de la
//     ligne (jamais une seconde main sur la même colonne).
//
//  LE RATTRAPAGE des lignes anciennes n'est PAS ici : le Nachzug du lot E3
//  le fait déjà côté serveur. Un rattrapage client serait un geste à part,
//  à demander à M4.
//  Fiche : docs/schalter/fuhrpark-aktueller-ma-schreiben.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const AKTUELLER_MA_SCHREIBEN_SCHALTER = "fuhrpark:aktueller_ma_schreiben";

let forciert = null;

/** Vrai seulement si la carte porte la clef (ou si un banc l'a forcée). */
export function aktuellerMaSchreibenAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(AKTUELLER_MA_SCHREIBEN_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clef, `null` rend la main à la carte. */
export function aktuellerMaSchreibenSetzen(an) { forciert = an == null ? null : !!an; }

/** Le champ à étaler sur l'écriture : `{}` sous AUS, la colonne sous AN.
 *
 *  Trois cas, et le troisième est le plus important :
 *   · un conducteur, sa correspondance trouvée → la colonne porte l'uuid ;
 *   · AUCUN conducteur (`maId` vide) → la colonne passe à `null` : c'est une
 *     valeur voulue, le véhicule est rendu ;
 *   · un conducteur dont la correspondance est INTROUVABLE → `{}` : on
 *     n'écrit rien du tout. Écrire `null` effacerait ce que le miroir du lot
 *     E3 a posé côté serveur, sur la foi d'une lecture qui a échoué. */
export function aktuellerMaFeld(uuid, maId = null) {
  if (!aktuellerMaSchreibenAn()) return {};
  if (maId && !uuid) return {};
  return { aktueller_mitarbeiter_id: uuid || null };
}
