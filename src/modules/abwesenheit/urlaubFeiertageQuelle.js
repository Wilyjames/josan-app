// ============================================================
//  28.11.2026 · URLAUB-FERIES — interrupteur `lohn:urlaub_feiertage_einstellungen_1128`
//  (AUS par défaut ; seule la valeur « an » allume).
//
//  Décision de la propriétaire (28.11) : « Les congés ou fériés suivent les
//  réglages dans l'app. »
//
//  CE QUE LE CODE FAISAIT DÉJÀ. Le décompte du solde (`feiertageZeitraum`,
//  wirkung.js) lit la MÊME source que le férié payé non travaillé (Lohnart
//  1004, nachweis.js) : `feiertageFuerJahr(sd.zuschlaege.feiertage, jahr, sd)`
//  — la liste Lohn › Konditionen, complétée par le calendrier de la maison
//  pour une année qu'elle ne porte pas. Une seule vérité, dès que la liste
//  est LUE.
//
//  LE TROU : la liste vit dans `state:lohnsaetze` (droit `lohn.saetze_lesen` :
//  master, chefin, lohn). Un Teamleiter ou la Verwaltung qui accorde un congé
//  n'a pas `sd.zuschlaege` : le décompte retombe EN SILENCE sur le calendrier
//  codé (Hessen), quels que soient les réglages.
//
//  AUS : rien ne change, à l'octet.
//  AN, réglages lus     : la liste des réglages (comme aujourd'hui).
//  AN, réglages non lus : le décompte reste celui d'aujourd'hui (calendrier),
//                         mais il le DIT : avertissement à qui accorde, et
//                         `feiertageUngelesen: true` dans le résultat.
//  Le Land A12 (`feiertage.bundesland`) n'entre pas ici : ni le 1004 ni le FZ
//  de la maison ne le lisent (seul T44 le compare au Land du chantier) ; le
//  suivre pour le seul congé ferait deux vérités — question ouverte.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const URLAUB_FEIERTAGE_EINSTELLUNGEN_SCHALTER = "lohn:urlaub_feiertage_einstellungen_1128";
let ZWANG;   // undefined = la carte app_config ; true/false = forcé par un banc
/** L'interrupteur, lu à chaque décompte. Absent, autre valeur, carte illisible : AUS. */
export function urlaubFeiertageEinstellungenAn() {
  if (ZWANG !== undefined) return ZWANG;
  try { return schalterAn(URLAUB_FEIERTAGE_EINSTELLUNGEN_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : true/false force, null rend la main à la carte. */
export function urlaubFeiertageEinstellungenSetzen(an) { ZWANG = an == null ? undefined : !!an; }

/** « einstellungen » : les Stammdaten portent la part paie des réglages
 *  (`zuschlaege`, lue dans state:lohnsaetze) ; « ungelesen » sinon. */
export function urlaubFeiertageStand(sd) {
  return sd && sd.zuschlaege && typeof sd.zuschlaege === "object" ? "einstellungen" : "ungelesen";
}

export const URLAUB_FEIERTAGE_UNGELESEN_TEXT = "Feiertage aus den Lohn-Einstellungen nicht lesbar — Urlaub nach Standard-Kalender gezählt, bitte im Lohn prüfen";
