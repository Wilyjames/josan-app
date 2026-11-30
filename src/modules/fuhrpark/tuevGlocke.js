// ============================================================
//  AUDIT A2 (30.11.2026) — LE JOUR DE L'ÉCHÉANCE A SA PROPRE CLOCHE.
//
//  CONSTAT (prod, agrégats) : la cloche du palier 7 d'un TÜV au 30.11 a été
//  retirée à tort le 27.11 (lecture tombée servie comme une flotte vide). La
//  garde anti-résurrection (glocke:keine_auferstehung_1064 = an) refuse ensuite
//  la réémission À L'IDENTIQUE : le même id ne revient plus jamais, et le jour J
//  passait sans une cloche.
//
//  CORRECTIF : le jour J n'est plus « le palier 7 encore un peu » — il a son id
//  (`fz-tuev:<fz>:<tuevBis>:0:<an>`), son titre et son texte. Le lendemain, le
//  palier « abgelaufen » a déjà le sien. Un retrait à tort ne coûte donc plus que
//  le palier en cours : le suivant naît quand même.
//
//  Le tick serveur `fuhrpark_glocken_ticken()` (migration 20261130020000) pose
//  les mêmes ids pour 30 / 7 / 0 / abgelaufen, avec le même titre et le même
//  texte : jamais un jumeau, et le navigateur ne retire pas ce que pose le
//  serveur (même soll).
// ============================================================
import { tuevMeldungStufen } from "./logic.js";

/** Le palier du jour de l'échéance (tage === 0, jour de Berlin). */
export const TUEV_STUFE_HEUTE = 0;
/** Les paliers que le serveur pose aussi (le palier 60 reste au navigateur). */
export const TUEV_SERVER_STUFEN = Object.freeze([30, 7, TUEV_STUFE_HEUTE]);

/** Le palier le plus profond atteint, tel que la cloche le porte : la liste de
 *  `tuevMeldungStufen` réduite au dernier élément (Audit 09-M1), et le jour J
 *  nommé palier 0 au lieu de 7. [] sans date lisible. */
export function tuevGlockeStufen(fahrzeug, now = new Date()) {
  const l = tuevMeldungStufen(fahrzeug, now).slice(-1);
  return l.map((x) => (!x.abgelaufen && x.tage === 0 ? { ...x, stufe: TUEV_STUFE_HEUTE } : x));
}
