// ============================================================
//  NUIT 21.11 · n°238 (OUI M3 ulyq) — la cloche d'un Abzug du Fuhrpark.
//  `melde` (lohn/fuhrparkAbzug.js) avalait l'échec de la notification : le
//  salarié ou le Fuhrpark pouvait ne jamais apprendre la décision du Lohn, et
//  rien ne le disait. Sous la clé, la cloche est jugée et DITE :
//  "gesendet" (toutes parties) | "verloren" (au moins une perdue), au journal
//  (logEreignis.details.glocke), au retour de bestaetigen/ablehnen, à l'écran.
//  Jamais dans la décision stockée : la paie lit le magasin tel qu'hier.
//  Aucun montant, aucun Abzug, aucun chemin d'écriture ne change.
//
//  Clé : lohn:fuhrpark_abzug_glocke_1121 — AUS par défaut, lue === true
//  (docs/schalter/lohn-fuhrpark-abzug-glocke-1121.md). AUS = l'app d'hier.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js"; import { tt } from "../../i18n.js";

export const ABZUG_GLOCKE = "lohn:fuhrpark_abzug_glocke_1121";
export function abzugGlockeAn() { try { return schalterAn(ABZUG_GLOCKE) === true; } catch { return false; } }

/** oks : le succès de chaque cloche partie (true/false). */
export const glockeVon = (oks = []) => (oks.length && oks.every((x) => x === true) ? "gesendet" : "verloren");
/** Le retour de bestaetigen/ablehnen : AN, une copie qui porte la cloche ; AUS, l'objet tel quel. */
export function mitGlocke(d, oks) { return abzugGlockeAn() ? { ...d, glocke: glockeVon(oks) } : d; }
/** Les details du logEreignis : même règle. */
export function glockeDetails(details, oks) { return abzugGlockeAn() ? { ...details, glocke: glockeVon(oks) } : details; }
/** Le suffixe du message à l'écran : vide sauf clé AN ET cloche perdue. */
export function glockeHinweis(r) { return abzugGlockeAn() && r && r.glocke === "verloren" ? " · " + tt("Benachrichtigung nicht zugestellt — bitte selbst Bescheid geben") : ""; }
