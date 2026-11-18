// ============================================================
//  18.11.2026 · LOHN — L'ÉDITEUR DES ZUSCHLÄGE REFUSE UNE ÜZ « JOUR DE SEMAINE Mo–So » ACTIVE.
//  Constat en prod (18.11, lecture seule) : une règle « Überstundenzuschlag » de type « Tag » cochée sur les sept
//  jours majorait toutes les heures. Le propriétaire l'a décochée, puis : « il faut enlever ce réglage de l'app »,
//  et « ça doit passer cette nuit ». Le moteur l'ignore déjà sous lohn:uez_wochentag_sperre_1118 ; ici, l'écran
//  ne la laisse plus active : la case « Aktiv » est grisée sur elle, et un changement qui rendrait active une telle
//  règle (7e jour, type Tag, nom ÜZ) l'enregistre DÉCOCHÉE — sans refus à chaque touche (Wortlaut 249).
//  Une règle déjà fausse et active reste modifiable vers le juste (décocher, retirer un jour, changer de type).
//  Schalter lohn:uez_editor_sperre_1118 (app_config.read_from = "an") ; AUS = l'éditeur d'aujourd'hui.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";
import { uezWochentagRegel as uezAlsWochentag } from "../../lib/lohn.js";   // 18.11.2026 (M5) : le motif PRÉCIS — Überstund…/ÜZ/UEZ, jamais « Übernachtung »

export const UEZ_EDITOR_SPERRE_SCHALTER = "lohn:uez_editor_sperre_1118";
export const UEZ_EDITOR_SPERRE_TEXT = "Überstunden gelten erst nach der Tagesreferenz (8 h). Eine ÜZ-Regel „Wochentag Mo–So“ zahlt auf jede Stunde und wird nicht aktiv gesetzt — bitte „In ÜZ nach 8 h umwandeln“ verwenden.";
const falschAktiv = (r) => !!r && !!r.aktiv && uezAlsWochentag(r);

/** Vrai si le passage `vorher` → `nachher` de la règle rend ACTIVE une ÜZ « Wochentag Mo–So » qui ne l'était pas. */
export function uezEditorVerweigert(vorher, nachher) {
  if (!lohnEntscheidAn(UEZ_EDITOR_SPERRE_SCHALTER)) return false;
  return falschAktiv(nachher) && !falschAktiv(vorher);
}
/** Le passage `vorher` → `nachher`, désamorcé : la même règle, mais décochée si elle devenait une ÜZ fausse active.
 *  Rend `nachher` lui-même (même objet) quand il n'y a rien à désamorcer. `melden` (facultatif) est appelé UNE fois,
 *  au désamorçage — le toast « Regel deaktiviert » (M5, condition 5cwn) ; la frappe suivante ne le rappelle pas,
 *  puisque la règle est alors déjà décochée. */
export function uezEditorEntschaerfen(vorher, nachher, melden = null) {
  if (!uezEditorVerweigert(vorher, nachher)) return nachher;
  if (typeof melden === "function") { try { melden(); } catch { /* le message n'arrête jamais l'écriture */ } }
  return { ...nachher, aktiv: false };
}
export const UEZ_EDITOR_DEAKTIVIERT = "Regel deaktiviert";
/** La case « Aktiv » est grisée sur une telle règle tant qu'elle est décochée (la décocher reste toujours permis). */
export function uezAktivGesperrt(r) {
  return lohnEntscheidAn(UEZ_EDITOR_SPERRE_SCHALTER) && !!r && !r.aktiv && uezAlsWochentag(r);
}
