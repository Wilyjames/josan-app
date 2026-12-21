// ============================================================
//  11.11.2026 · MOD-UNTERKUNFT-1111 — LA CLOCHE « BETT DOPPELT BELEGT » ET
//  SA SORTIE. Hors de repository.js : ce fichier-là est cité par numéro de
//  ligne (sim5-t6u-cascade-16 ⑨), il ne grandit pas.
// ============================================================
import { bettKonflikte } from "./logic.js";
import { notificationsRepository } from "../notifications/repository.js"; import { schalterAn } from "../../data/backendFlag.js"; import { nachUnterwegs } from "./glockenReihe.js";   // n°232 (unterkunft:bett_glocke_ein_traeger_1121) · suite n°15 → n°212 (glocke:retrait_attend_envoi_1121) : deux clés AUS, indépendantes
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
    try { const gid = `uk-bett-doppelt:${(uAlt || uNeu).id}:${bid}`; await nachUnterwegs(gid, () => notificationsRepository.zurueckziehen(gid)); }
    catch (e) { console.warn("[unterkunft] Bett-doppelt zurückziehen", e); }
  }
}

/* ============================================================
 *  NUIT 21.11.2026 (M8.projektierung, n°232) — DEUX CLOCHES JUMELLES POUR UN MÊME LIT.
 *  B saisi sur le lit de A sonne `uk-bett-doppelt:<haus>:B` (belegen). Modifier ensuite A sans lever le
 *  chevauchement sonnait `…:A` (belegungAendern) : le même conflit, deux cloches chez le profil Unterkunft.
 *  Sous la clé AUS `unterkunft:bett_glocke_ein_traeger_1121` ("an" seul allume), la cloche porte TOUJOURS l'id
 *  du séjour saisi le plus tard parmi ceux qui se chevauchent (rang dans `belegungen`) : `belegen` ne change pas
 *  (le séjour saisi est le dernier), une modification REMPLACE la cloche existante au lieu d'en poser une jumelle.
 *  Le retrait (`raeumeBettDoppelt`) regarde déjà le séjour touché ET ses voisins de lit : il couvre cet id.
 *  Clé éteinte : l'id du séjour modifié, comme aujourd'hui. Fiche : docs/schalter/unterkunft-bett-glocke-ein-traeger-1121.md
 * ============================================================ */
export const BETT_GLOCKE_TRAEGER_SCHALTER = "unterkunft:bett_glocke_ein_traeger_1121";
export function bettGlockeTraegerAn() { try { return schalterAn(BETT_GLOCKE_TRAEGER_SCHALTER) === true; } catch { return false; } }
/** L'id de séjour qui porte la cloche « Bett doppelt belegt ». `u` : la maison APRÈS le geste ; `b` : le séjour
 *  touché ; `konflikte` : bettKonflikte(u, b). Clé éteinte ou rien à départager : b.id. */
export function bettGlockeTraeger(u, b, konflikte) {
  if (!b || !bettGlockeTraegerAn() || !Array.isArray(konflikte) || !konflikte.length) return b && b.id;
  const rang = new Map(((u && u.belegungen) || []).map((x, i) => [x && x.id, i]));
  let best = b.id, r = rang.has(b.id) ? rang.get(b.id) : -1;
  for (const k of konflikte) {
    const id = k && k.belegungId;
    if (id && rang.has(id) && rang.get(id) > r) { best = id; r = rang.get(id); }
  }
  return best;
}
