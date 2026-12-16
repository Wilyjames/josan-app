// ============================================================
//  FIX-CHIFFRES 16.12.2026 (audit 1 : G15, G16) — clé `hotfix:ma_mindestens_1216` (AUS par défaut).
//  Fiche : docs/schalter/hotfix-ma-mindestens-1216.md. Le chiffre juste ou rien : quand une lecture manque, un compte
//  n'est qu'un minimum — « mind. N », jamais un total qui n'en est pas un.
//   G15 : Mein Zwilling (Mitarbeiter) — une source TOMBÉE (erreur, pas un refus voulu) disparaît de la vue et la pastille
//         disait « 0 bei dir ». Une source refusée par conception à un compte Mitarbeiter (42501, « nicht freigegeben »)
//         n'est pas une erreur : elle ne compte pas.
//   G16 : Mein Zwilling (Fokus) — « Überfällig », « Heute fällig », « Diese Woche » suivent la même règle que « Offen ».
//  Fonctions PURES ; clé AUS : les appelants gardent la branche d'hier, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const MA_MINDESTENS_SCHALTER = "hotfix:ma_mindestens_1216";
export function maMindestensAn() {
  try { return schalterAn(MA_MINDESTENS_SCHALTER) === true; } catch { return false; }
}

const GEWOLLT = /42501|nicht freigegeben|nicht lesbar|liest nur/i;
/** Les domaines TOMBÉS d'une chaîne (`ketteBauen`, avant le filtre du Mitarbeiter) : ni lisibles, ni en lecture, ni refusés par conception. */
export function maGefallen(kette) {
  try {
    return (kette && Array.isArray(kette.bereiche) ? kette.bereiche : [])
      .filter((b) => b && !b.lesbar && b.grund !== "nicht gelesen" && !GEWOLLT.test(String(b.grund || ""))).length;
  } catch { return 0; }
}
/** « mind. N » quand la lecture est incomplète ; sinon la valeur telle quelle. */
export function mindWert(alt, unvollstaendig) {
  return unvollstaendig ? `mind. ${alt}` : alt;
}
