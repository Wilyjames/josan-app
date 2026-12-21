// ============================================================
//  22.11.2026 · M8 nuit, n°723 (coord/zf-mineurs, part LNW de ZF-m3 ; OUI CODER de M3) —
//  LA PAUSE DÉCLARÉE SUR LE LEISTUNGSNACHWEIS.
//
//  Aujourd'hui `lnwZeile` (lib/lnw.js) écrit toujours la pause de la RÈGLE du Nachweis
//  (`lnwMaterial.js#pauseMinuten` : 30 min jusqu'à 10 h, 60 au-delà), même quand l'Ist
//  libéré « ok » porte une pause DÉCLARÉE (champ « Pause » de la Zeiterfassung, ZF-m3,
//  sous zeit:zf_mineurs). Wortlaut, réponse 24 : « Sur le LNW signé, inscrire la pause
//  réellement déclarée et vérifiée … cette divergence … doit être signalée et vérifiée,
//  jamais corrigée silencieusement. »
//
//  Interrupteur client read_from["zeit:lnw_pause_deklariert_1122"] = "an", lu par le
//  lecteur pur `lib/schalterKarte.js` (posé par backendFlag.js, et par le cmp-paie).
//  AUS (défaut, clé absente ou toute autre valeur) = la ligne d'aujourd'hui, à l'octet.
//  AN :
//   · Ist libéré « ok » + pause déclarée valable → le LNW porte la pause déclarée,
//     JAMAIS sous le minimum légal (ArbZG § 4 : plus de 6 h → 30 min, plus de 9 h → 45) ;
//   · la ligne dit d'où vient sa pause (`pauseQuelle` : erklaert | mindest | regel),
//     la règle (`pauseRegel`) et l'écart (`pauseAbweichung`) ;
//   · un écart (ou une déclaration relevée au minimum) se SIGNALE : une entrée non
//     obligatoire « Pause prüfen » dans la liste « Noch zu ergänzen » de la Vorbereitung.
//  La paie n'est pas touchée : elle garde sa Pausenregel (lib/lohn.js#pauseMinFor) et
//  ne lit pas lib/lnw.js.
//  BORNE (décision M3 dsqm, 22.11) : seule une ligne À PARTIR du 01.12.2026
//  (LNW_PAUSE_DEKLARIERT_AB) prend la pause déclarée ; avant (novembre clos et plus
//  tôt), la règle, même sous AN. La même borne vaut pour la paie
//  (lib/lohnPauseDeklariert.js, clé zeit:lohn_pause_deklariert_1122).
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { lnTag } from "./lnAbgleich.js";

export const LNW_PAUSE_DEKLARIERT_SCHALTER = "zeit:lnw_pause_deklariert_1122";
/** Premier jour où la pause déclarée entre au LNW (M3 dsqm) : novembre est clos. */
export const LNW_PAUSE_DEKLARIERT_AB = "2026-12-01";
/** Vrai si la ligne du jour `datum` (ISO, Date…) est à partir de la borne ; sans date lisible : faux (la règle). */
export function lnwPauseAbGilt(datum) { const t = lnTag(datum); return !!t && t >= LNW_PAUSE_DEKLARIERT_AB; }

/** L'interrupteur, lu sans jamais jeter (hors session : AUS). */
export function lnwPauseDeklariertAn() {
  try { return schalterAn(LNW_PAUSE_DEKLARIERT_SCHALTER) === true; } catch { return false; }
}

/**
 *  LE PLANCHER LÉGAL (ArbZG § 4), en minutes, pour une durée brute en minutes :
 *  plus de 360 → 30 ; plus de 540 → 45 ; sinon 0.
 *
 *  Ce que la prod a déjà, et pourquoi ce n'est pas repris tel quel : `lib/arbzg.js#
 *  arbzgArbeitsMinuten` porte les MÊMES deux seuils (> 360 : 30 ; > 540 : 45, la règle
 *  du serveur 20261113432660), mais y ajoute la marche de la PAIE (≥ 600 : 60) et rend
 *  un temps de travail, pas une pause. La prendre comme plancher relèverait 45 → 60 sur
 *  21:00–09:45 — exactement la pause déclarée que ce lot doit laisser passer. Le banc
 *  croise les deux fonctions minute par minute sous 600 : un seul juge des seuils.
 */
export function arbzgMindestPause(bruttoMin) {
  const b = Number(bruttoMin);
  if (!Number.isFinite(b) || b <= 0) return 0;
  return b > 540 ? 45 : b > 360 ? 30 : 0;
}

const txt = (v) => String(v == null ? "" : v).trim();
/** « ok » au sens de lib/lohn.js#istMarke (st, sinon abgleich). */
const istOk = (r) => !!r && txt(r.st != null ? r.st : r.abgleich) === "ok";

/**
 *  La pause de la ligne sous AN. `istRec` : l'Ist que la ligne a retenu (null si la
 *  ligne garde le plan) ; `brutto` : minutes von–bis ; `regelMin` : la pause de la
 *  règle du Nachweis ; `datum` : le jour de la ligne (avant LNW_PAUSE_DEKLARIERT_AB,
 *  ou illisible : la règle). Rend `null` sans règle (pas d'heures), sinon
 *  `{ pauseMin, quelle, regel, erklaert, abweichung, hinweis }`.
 */
export function lnwPauseEntscheid({ istRec = null, brutto = null, regelMin = null, datum = null } = {}) {
  if (regelMin == null) return null;
  const roh = istOk(istRec) && lnwPauseAbGilt(datum) ? istRec.pause : null;
  const erklaert = roh != null && txt(roh) !== "" && Number.isInteger(+roh) && +roh >= 0
    && Number.isFinite(+brutto) && +roh < +brutto ? +roh : null;
  if (erklaert == null) return { pauseMin: regelMin, quelle: "regel", regel: regelMin, erklaert: null, abweichung: false, hinweis: false };
  const mindest = arbzgMindestPause(brutto);
  const pauseMin = Math.max(erklaert, mindest);
  const quelle = pauseMin > erklaert ? "mindest" : "erklaert";
  const abweichung = pauseMin !== regelMin;
  return { pauseMin, quelle, regel: regelMin, erklaert, abweichung, hinweis: abweichung || quelle === "mindest" };
}

/** Les mots du signal (allemand ; l'écran les passe à `tt()`). */
export const LNW_PAUSE_TEXT = Object.freeze({
  label: (name, datum, p) => `Pause prüfen — ${name}, ${datum}: im Nachweis ${p.pauseMin} Min., Pausenregel ${p.regel} Min.`,
  erklaert: "Die freigegebene Ist-Zeit trägt eine erklärte Pause, die von der Pausenregel abweicht. Im Nachweis steht die erklärte Pause.",
  mindest: (p) => `Die erklärte Pause (${p.erklaert} Min.) liegt unter dem gesetzlichen Mindestmaß. Im Nachweis steht das Mindestmaß (${p.pauseMin} Min.).`,
});
