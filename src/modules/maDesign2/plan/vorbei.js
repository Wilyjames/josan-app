// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (parcours 008, P008-1 et P008-4) — deux règles du Plan MA sur la FIN réelle d'une Schicht.
//  · schichtVorbei : « vorbei » = jour d'avant ET fin réelle passée (maStundenZeitraum.istGeleistet, nuit comprise).
//    Avant : la date seule — mercredi 00:30, la Nachtschicht du mardi 20:00–04:30 encore en cours était « vorbei »,
//    « Ist-Zeit fehlt », « LN fehlt », sans barre de réponse. Une Schicht du jour même reste « heute » (inchangé).
//  · zaehltImKopf : « N Einsätze » de l'en-tête compte ce que Stunden et la paie comptent — une Schicht passée jamais
//    confirmée ne compte plus (règle de Stunden.jsx : « eine vergangene unbestätigte zählt nie »).
//  Pur. Bancs : src/__tests__/mod-rev-ma-design-1111/p008-*.test.js.
// ============================================================
import { dayDate, isoDay } from "../../../lib/dates.js";
import { geplanteSchicht } from "../../../lib/woche.js";
import { istGeleistet } from "../../zeitbefund/maStundenZeitraum.js";

const datum = (e, week) => (e && week ? dayDate(week.monday, e.tag) : null);

export function schichtVorbei(e, week, jetzt = new Date()) {
  const dd = datum(e, week);
  return !!dd && isoDay(dd) < isoDay(jetzt) && istGeleistet({ ...e, date: dd }, jetzt);
}

/** MA-1 (23.12) : la Nachtschicht commencée HIER et pas encore finie (01:30) — elle « läuft », la carte le dit. */
export function nachtLaeuft(e, week, jetzt = new Date()) {
  const dd = datum(e, week);
  return !!dd && isoDay(dd) < isoDay(jetzt) && !schichtVorbei(e, week, jetzt);
}
/** Son mot : « bestätigt » devient « läuft · bestätigt ». */
export const laeuftWort = (wort, laeuft) => (laeuft && wort === "bestätigt" ? "läuft · bestätigt" : wort);
/** MA-2 (23.12.2026) : la Schicht est finie, le jour même compris (la nuit jusqu'à sa vraie fin). Avant : le LN « fehlt » pendant le travail. */
export function schichtZuEnde(e, week, jetzt = new Date()) {
  const dd = datum(e, week);
  return !!dd && istGeleistet({ ...e, date: dd }, jetzt);
}

export function zaehltImKopf(e, week, jetzt = new Date()) {
  if (!geplanteSchicht(e)) return false;
  if (e.wirk && e.wirk.zaehlt) return true;
  const dd = datum(e, week);
  return !dd || !istGeleistet({ ...e, date: dd }, jetzt);
}

// 23.12 (nuit, grand écran) : quelle Schicht s'ouvre à droite quand personne n'a choisi — celle qui attend une réponse, sinon la nuit
// encore en cours (à 01:30, c'est celle d'hier), sinon celle d'aujourd'hui, sinon la première.
export const rechtsErste = (karten, { wartet, laeuft, heute }) => karten.find(wartet) || karten.find(laeuft) || karten.find(heute) || karten[0] || null;
