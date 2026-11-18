// ============================================================
//  18.11.2026 · LOHN — L'ÉDITEUR DES ZUSCHLÄGE REFUSE UNE ÜZ « JOUR DE SEMAINE Mo–So » ACTIVE.
//  Constat en prod (18.11, lecture seule) : une règle « Überstundenzuschlag » de type « Tag » cochée sur les sept
//  jours majorait toutes les heures. Le propriétaire l'a décochée, puis : « il faut enlever ce réglage de l'app »,
//  et « ça doit passer cette nuit ». Le moteur l'ignore déjà sous lohn:uez_wochentag_sperre_1118 ; ici, l'écran
//  refuse qu'on la (re)mette active : la cocher, ou rendre active une règle qui le devient (type, jours, nom).
//  Une règle déjà fausse et active reste modifiable vers le juste (décocher, retirer un jour, changer de type).
//  Schalter lohn:uez_editor_sperre_1118 (app_config.read_from = "an") ; AUS = l'éditeur d'aujourd'hui.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";
import { uezAlsWochentag } from "./zuschlagSaetze.js";

export const UEZ_EDITOR_SPERRE_SCHALTER = "lohn:uez_editor_sperre_1118";
export const UEZ_EDITOR_SPERRE_TEXT = "Überstunden gelten erst nach der Tagesreferenz (8 h). Eine ÜZ-Regel „Wochentag Mo–So“ zahlt auf jede Stunde und wird nicht aktiv gesetzt — bitte „In ÜZ nach 8 h umwandeln“ verwenden.";
const falschAktiv = (r) => !!r && !!r.aktiv && uezAlsWochentag(r);

/** Vrai si le passage `vorher` → `nachher` de la règle rend ACTIVE une ÜZ « Wochentag Mo–So » qui ne l'était pas. */
export function uezEditorVerweigert(vorher, nachher) {
  if (!lohnEntscheidAn(UEZ_EDITOR_SPERRE_SCHALTER)) return false;
  return falschAktiv(nachher) && !falschAktiv(vorher);
}
/** La case « Aktiv » est grisée sur une telle règle tant qu'elle est décochée (la décocher reste toujours permis). */
export function uezAktivGesperrt(r) {
  return lohnEntscheidAn(UEZ_EDITOR_SPERRE_SCHALTER) && !!r && !r.aktiv && uezAlsWochentag(r);
}
