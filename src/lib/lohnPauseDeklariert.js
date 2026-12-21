// ============================================================
//  22.11.2026 · M8 nuit, LOT PAIE n°1012 (OUI CODER de M3, décision j3ot) —
//  LA PAUSE DÉCLARÉE DANS LA PAIE.
//
//  Aujourd'hui la paie (lib/lohn.js#istEinsatz → netMinutes → pauseFuerSchicht)
//  retranche toujours la pause de la RÈGLE (Schichtmodell, sinon la Pausenregel
//  `pauseMinFor`), même quand l'Ist libéré « ok » porte une pause DÉCLARÉE (champ
//  « Pause » de la Zeiterfassung, ZF-m3, sous zeit:zf_mineurs) : 21:00–09:45 à
//  pause déclarée 45 se paie 12 h 45 − 60.
//
//  Interrupteur client read_from["zeit:lohn_pause_deklariert_1122"] = "an", lu
//  par lib/lohn.js#lohnSchalterAn (le lecteur pur lib/schalterKarte.js, comme
//  les clés lohn:*). AUS (défaut, clé absente ou toute autre valeur) = la paie
//  d'aujourd'hui, à l'octet : `lohnPauseQuelle` rend la source du plan telle
//  quelle et `netMinutes` prend son chemin d'hier.
//  AN, pour un Ist libéré « ok » (hors décompte du Lohn-Manager, qui fixe ses
//  minutes lui-même) :
//   · pause déclarée lisible (minutes entières, ≥ 0, plus courte que la
//     Schicht) → la paie retient la pause déclarée, JAMAIS sous le plancher
//     légal (ArbZG § 4 : plus de 6 h → 30 min, plus de 9 h → 45) ;
//   · Helfer / Arbeiter (codes 200, 225 : hors du Leistungsnachweis, paie
//     pauschal), Ist non « ok », sans pause déclarée, pause illisible : la règle ;
//   · une Schicht d'avant LOHN_PAUSE_DEKLARIERT_AB = 01.12.2026 (décision M3
//     dsqm : novembre est clos, comme octobre et avant) : la règle — un mois payé
//     ne se réécrit pas. La même borne vaut pour le LNW (LNW_PAUSE_DEKLARIERT_AB).
//
//  LA MÊME DÉCISION QUE LE LNW (lib/lnwPauseDeklariert.js#lnwPauseEntscheid, clé
//  zeit:lnw_pause_deklariert_1122) : même plancher, même lecture de l'Ist « ok »
//  et de sa pause. Dupliquée ici exprès : la paie n'importe pas le LNW (banc
//  n°723 ③) ; un banc croise les deux décisions sur une matrice de cas.
//  ALLUMAGE : les DEUX clés ensemble, ou aucune (fiche
//  docs/schalter/zeit-lohn-pause-deklariert-1122.md).
//  Module sans import de lib/lohn.js (lohn.js l'importe : pas de cycle).
// ============================================================
import { funktionsCode } from "./funktionen.js";
import { lnTag } from "./lnAbgleich.js";

export const LOHN_PAUSE_DEKLARIERT_SCHALTER = "zeit:lohn_pause_deklariert_1122";
/** Premier jour payé avec la pause déclarée (M3 dsqm) : novembre est clos (sa photo fait foi). */
export const LOHN_PAUSE_DEKLARIERT_AB = "2026-12-01";
/** Vrai si la Schicht du jour `datum` (ISO, Date…) est à partir de la borne ; sans date lisible : faux (la règle). */
export function lohnPauseAbGilt(datum) { const t = lnTag(datum); return !!t && t >= LOHN_PAUSE_DEKLARIERT_AB; }
/** Les codes qui ne sortent jamais sur le LNW (= lib/lnw.js#HELFER_CODES, recopiés : la paie n'importe pas lnw.js). */
export const LOHN_PAUSE_HELFER_CODES = Object.freeze(["200", "225"]);

/** Le plancher légal (ArbZG § 4), en minutes, pour une durée brute en minutes : > 360 → 30 ; > 540 → 45 ; sinon 0. */
export function lohnMindestPause(bruttoMin) {
  const b = Number(bruttoMin);
  if (!Number.isFinite(b) || b <= 0) return 0;
  return b > 540 ? 45 : b > 360 ? 30 : 0;
}

const txt = (v) => String(v == null ? "" : v).trim();
/** « ok » au sens de lib/lohn.js#istMarke (st, sinon abgleich). */
const istOk = (r) => !!r && txt(r.st != null ? r.st : r.abgleich) === "ok";
const istHelfer = (funktion) => LOHN_PAUSE_HELFER_CODES.includes(funktionsCode(funktion) || "");

/**
 *  LA DÉCISION (pure), même forme que lnwPauseEntscheid. `istRec` : l'Ist de la
 *  Schicht ; `brutto` : minutes von–bis ; `regelMin` : la pause de la règle de
 *  la paie ; `funktion` : la fonction de la Schicht (Helfer → la règle) ;
 *  `datum` : le jour de la Schicht (avant LOHN_PAUSE_DEKLARIERT_AB, ou illisible : la règle).
 *  Rend `null` sans règle, sinon `{ pauseMin, quelle, regel, erklaert, abweichung }`.
 */
export function lohnPauseEntscheid({ istRec = null, brutto = null, regelMin = null, funktion = "", datum = null } = {}) {
  if (regelMin == null) return null;
  const roh = istOk(istRec) && !istHelfer(funktion) && lohnPauseAbGilt(datum) ? istRec.pause : null;
  const erklaert = roh != null && txt(roh) !== "" && Number.isInteger(+roh) && +roh >= 0
    && Number.isFinite(+brutto) && +roh < +brutto ? +roh : null;
  if (erklaert == null) return { pauseMin: regelMin, quelle: "regel", regel: regelMin, erklaert: null, abweichung: false };
  const pauseMin = Math.max(erklaert, lohnMindestPause(brutto));
  return { pauseMin, quelle: pauseMin > erklaert ? "mindest" : "erklaert", regel: regelMin, erklaert, abweichung: pauseMin !== regelMin };
}

const MARKE = Symbol("lohnPauseDeklariert");

/**
 *  Appelée par lib/lohn.js#istEinsatz (Ist « ok ») à la place de la source de
 *  pause du plan (`e.uhrzeit`). AUS, ou Schicht hors du lot : rend `quelle`
 *  telle quelle (la paie d'aujourd'hui). AN : une marque qui porte la source du
 *  plan et l'Ist ; `netMinutes` la reconnaît (`lohnPauseMarke`).
 */
export function lohnPauseQuelle(quelle, { an = false, istRec = null, funktion = "", datum = null } = {}) {
  if (an !== true || !istOk(istRec) || istRec.pause == null || istHelfer(funktion)) return quelle;
  if (!lohnPauseAbGilt(datum)) return quelle;
  return Object.freeze({ [MARKE]: true, quelle, istRec, funktion, datum });
}

/** Vrai pour la marque de `lohnPauseQuelle` (jamais pour une source du plan). */
export const lohnPauseMarke = (q) => !!(q && typeof q === "object" && q[MARKE] === true);

/** La pause retenue pour une marque : `regelFn(quelle du plan)` donne la règle de la paie. */
export function lohnPauseRetenue(marke, brutto, regelFn) {
  const regelMin = regelFn(marke.quelle);
  const p = lohnPauseEntscheid({ istRec: marke.istRec, brutto, regelMin, funktion: marke.funktion, datum: marke.datum });
  return p ? p.pauseMin : regelMin;
}
