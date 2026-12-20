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
//  AUS : rien ne change, à l'octet (aucun appel, aucune lecture).
//  AN, réglages lus     : la liste des réglages (comme aujourd'hui).
//  AN, réglages non lus : la MÊME liste, lue par la fonction SQL
//                         `urlaub_hausfeiertage_lesen` (20261128420000 : les
//                         dates seules, pour qui accorde un congé) ;
//  AN, et cette lecture ÉCHOUE : le calendrier codé, mais DIT — avertissement
//                         à qui accorde et `feiertageUngelesen: true`.
//  Décision du coordinateur (28.11) : la seule vérité est la liste Lohn ›
//  Konditionen ; le Land A12 (`feiertage.bundesland`) n'entre pas ici.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js";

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

// ---- la liste des réglages pour qui ne lit pas state:lohnsaetze ----------
export const HAUS_FEIERTAGE_RPC = "urlaub_hausfeiertage_lesen";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison, chargé au premier appel). */
export function _bancHausFeiertageClientSetzen(c) { bancClient = c || null; }
let MERK = null;   // la dernière liste lue par la fonction (null = jamais lue, ou la dernière lecture a échoué)
/** Bancs : oublier la liste lue. */
export function _hausFeiertageVergessen() { MERK = null; }

/** Les dates de la liste des réglages, par la fonction SQL ; null en démo, sur
 *  refus (42501), fonction absente (42883) ou panne. Ne lève jamais. Un échec
 *  efface la liste gardée : on ne décompte jamais sur une lecture périmée. */
export async function hausFeiertageLesen() {
  try {
    if (!bancClient && DEMO) { MERK = null; return null; }
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    const { data, error } = (await supabase.rpc(HAUS_FEIERTAGE_RPC, {})) || {};
    if (error || !Array.isArray(data)) { MERK = null; return null; }
    MERK = data.filter((x) => typeof x === "string");
    return MERK.slice();
  } catch { MERK = null; return null; }
}

/** Ce que `feiertageZeitraum` prend à la place de `sd.zuschlaege.feiertage` :
 *  la liste lue par la fonction, SEULEMENT sous AN et quand les réglages ne
 *  sont pas lus ; null sinon (AUS : toujours null — l'expression d'hier). */
export function hausFeiertageErsatz(sd) {
  if (!urlaubFeiertageEinstellungenAn() || urlaubFeiertageStand(sd) !== "ungelesen" || !MERK) return null;
  return MERK.slice();
}
