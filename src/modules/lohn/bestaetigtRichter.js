// ============================================================
//  12.11.2026 · DÉFAUT 1 (A …2d8a) — DEUX JUGES DE « bestätigt » (M1.ba-11).
//
//  Juge PLANNING : la porte TOR (lib/woche.js torBestaetigt) — elle reçoit conf/conf2 NORMALISÉS
//    (bestaetigung/repository.js:160, App.jsx : schluesselKarteNormalisieren).
//  Juge PAIE : zaehltMit (logic.js) relit statusMapAlle → wochenStatus sur les cartes BRUTES.
//  Une clé à l'ancienne graphie (« KW33_Max Muster » au lieu de « KW33_max muster ») : le planning dit
//  bestätigt, la paie ne compte pas (écart É4, banc bestaetigt-zwei-richter-1112).
//
//  Interrupteur `lohn:bestaetigt_ein_richter` (app_config read_from, "an" = allumé, lu à chaque calcul ;
//  AUS par défaut — docs/schalter/lohn-bestaetigt-ein-richter.md) : AN, la paie lit les MÊMES cartes
//  normalisées que la porte. AUS : la paie d'aujourd'hui, mot pour mot.
//  `zweiRichterAbweichung` NOMME l'écart restant (Prüfassistent), quelle que soit la position.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { schluesselKarteNormalisieren } from "../../lib/format.js";
import { statusWirkung } from "../../lib/lohn.js";
import * as wocheLib from "../../lib/woche.js";

// É1 (A.chef-lib, a/ba11-e1-1111 @f64f2b9738) : la porte TOR (lib/woche.js) ne lit pas app_config elle-même ; elle
// reçoit sa source ici. lohn/logic.js (donc ce module) est chargé au démarrage par App.jsx:532. Sans le wagon
// lib, la fonction n'existe pas et rien n'est branché (AUS).
// Lecture SÛRE d'un export du wagon lib : un `vi.mock("lib/woche.js")` sans cet export LÈVE à la simple lecture
// (zf05-krank-telefonisch, rouge sur cette branche) — absent ou illisible = rien n'est branché (AUS).
const wocheFn = (n) => { try { const f = wocheLib[n]; return typeof f === "function" ? f : null; } catch { return null; } };
const quelleSetzen = wocheFn("bestaetigtEinRichterQuelleSetzen");
if (quelleSetzen) quelleSetzen((k) => schalterAn(k) === true);

export const BESTAETIGT_EIN_RICHTER_SCHALTER = "lohn:bestaetigt_ein_richter";
var BESTAETIGT_EIN_RICHTER;   // undefined = la carte app_config ; true/false = forcé par un banc
export function bestaetigtEinRichter() {
  if (BESTAETIGT_EIN_RICHTER !== undefined) return BESTAETIGT_EIN_RICHTER;
  try { return schalterAn(BESTAETIGT_EIN_RICHTER_SCHALTER) === true; } catch { return false; }
}
export function bestaetigtEinRichterSetzen(an) { BESTAETIGT_EIN_RICHTER = an == null ? undefined : !!an; const f = wocheFn("bestaetigtEinRichterSetzen"); if (f) f(an); }   // un seul réglage de banc pour la paie ET la porte (É1)

/** Les cartes que la paie juge : AN = normalisées comme celles de la porte TOR ; AUS = telles quelles. */
export function confKartenDerPaie(conf, conf2) {
  if (!bestaetigtEinRichter()) return [conf, conf2];
  return [schluesselKarteNormalisieren(conf), schluesselKarteNormalisieren(conf2)];
}

/** L'écart des deux juges pour UN Einsatz : le planning l'a laissé passer comme confirmé (porte TOR),
 *  la paie le retire faute de « bestätigt » dans statusMap. Rend le statut lu par la paie
 *  ("offen" = rien sous la clé de la paie, "geaendert", "abgelehnt"… ; "fehlt" = Einsatz absent de statusMap) ou null (pas d'écart).
 *  `K` : la Konfig NORMALISÉE de la paie. */
export function zweiRichterAbweichung(e, K, statusMap) {
  if (!e || !e.zusagePflicht || e.unbestaetigt || e.bestandGeschuetzt) return null;
  const w = e.wirk || statusWirkung(e.status);
  if (!w || !w.lohn || !w.zuschl) return null;   // Ausfall bezahlt (lohn sans zuschl) : exempté des deux côtés
  if (!K || !K.nurBestaetigt || !statusMap) return null;
  const st = statusMap.get(e.id);
  return st && st.st === "bestaetigt" ? null : (st ? st.st : "fehlt");
}
