// ============================================================
//  AUDIT-SELBST D5 (plan 1217, 19.12.2026, fenêtre V2-SELBST) — Ziele : le Soll est celui que le serveur rend.
//  Clé fix:ziele_soll_1219 (AUS par défaut ; AUS = l'écran d'hier à l'octet : la liste écrit 90 « abgeleitet » quand
//  zwilling_regler_lesen ne rend pas de Soll, la tuile du détail écrit « – »).
//  AN : aucun Soll écrit par le client. Liste : Soll réglé (zwilling_regler_lesen) sinon « Soll nicht gelesen » ;
//  détail : Soll de zwilling_regler_ziel (réglé, Verlauf ou valeur de départ, avec son origine) sinon « nicht gelesen ».
//  Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const ZIELE_SOLL_SCHALTER = "fix:ziele_soll_1219";
export const zieleSollAn = () => { try { return schalterAn(ZIELE_SOLL_SCHALTER) === true; } catch { return false; } };
const ALT_SOLL = 90;   // AUS seulement : la valeur que la liste d'hier écrivait d'elle-même

/** Le Soll de la liste : AN → celui du serveur ou null ; AUS → comme hier (90 si le serveur n'en rend pas). */
export function listeSoll1219(z) {
  const s = z && z.soll != null ? Number(z.soll) : null;
  return s != null ? s : zieleSollAn() ? null : ALT_SOLL;
}

/** La partie « Soll … » de la ligne de liste (après « Ist … % · »). */
export function listeSollText1219(z, soll, zahl, tt) {
  if (zieleSollAn() && soll == null) return tt("Soll nicht gelesen");
  return `${tt("Soll")} ${zahl(soll)} %${z.soll == null ? ` (${tt("abgeleitet")})` : ""}`;
}

/** La tuile du détail sans Soll : AN « nicht gelesen », AUS « – ». */
export const kachelOhneSoll1219 = (tt) => (zieleSollAn() ? tt("nicht gelesen") : "–");
