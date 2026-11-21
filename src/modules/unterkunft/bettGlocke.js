// ============================================================
//  11.11.2026 · MOD-UNTERKUNFT-1111 — LA CLOCHE « BETT DOPPELT BELEGT » ET
//  SA SORTIE. Hors de repository.js : ce fichier-là est cité par numéro de
//  ligne (sim5-t6u-cascade-16 ⑨), il ne grandit pas.
// ============================================================
import { bettKonflikte } from "./logic.js";
import { notificationsRepository } from "../notifications/repository.js"; import { nachlaufZurueckziehen } from "./glockenUnterwegs.js";   // suite n°15 : glocke:retrait_attend_envoi_1121 (AUS)
/* ============================================================
 *  « BETT DOPPELT BELEGT » SURVIVAIT À SON PROBLÈME.
 *  La cloche `uk-bett-doppelt:<haus>:<belegung>` se posait à `belegen` et à
 *  `belegungAendern`, et ne se retirait NULLE PART : changer de lit,
 *  raccourcir, sortir ou retirer le séjour la laissait sonner. Même règle
 *  que `raeumeHausDoppelt` (n°315, « l'avis meurt avec son problème »), et
 *  des DEUX côtés : le séjour qu'on touche ET ceux qui partageaient son lit
 *  (la cloche a pu être posée sur le jumeau, saisi en second).
 *  `uAlt` : la maison AVANT le geste ; `uNeu` : après (`null` = séjour retiré).
 * ============================================================ */
export async function raeumeBettDoppelt(uAlt, uNeu, belegungId) {
  const vorher = ((uAlt && uAlt.belegungen) || []).find((b) => b && b.id === belegungId);
  const ziele = [belegungId, ...(vorher ? bettKonflikte(uAlt, vorher, { ausser: belegungId }).map((k) => k.belegungId) : [])];
  for (const bid of ziele) {
    const b = ((uNeu && uNeu.belegungen) || []).find((x) => x && x.id === bid);
    if (b && bettKonflikte(uNeu, b, { ausser: bid }).length) continue;
    try { const gid = `uk-bett-doppelt:${(uAlt || uNeu).id}:${bid}`; await notificationsRepository.zurueckziehen(gid); nachlaufZurueckziehen(gid, (x) => notificationsRepository.zurueckziehen(x)); }   /* suite n°15 : AN → si un envoi du même id est en route, un second retrait part à sa fin, en tâche de fond (le geste n'attend pas) */
    catch (e) { console.warn("[unterkunft] Bett-doppelt zurückziehen", e); }
  }
}
