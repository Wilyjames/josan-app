// ============================================================
//  24.12.2026 — KRANK ODER URLAUB ZÄHLT SOFORT, AUCH OHNE GEÖFFNETEN WOCHENPLAN.
//  Fund JUMEAU-1 : eine bestätigte Schicht an einem Tag mit genehmigter Abwesenheit blieb im Lohn und in den Stunden, bis jemand den
//  Wochenplan dieser Woche öffnete (bestaetigung/repository.js#abwesenheitAbgleichen). Der Server gleicht nur Schichten ab, die noch nicht
//  begonnen haben : wer sich am Morgen krank meldet, stand als « gearbeitet » da.
//  HIER dieselbe Frage beim Lesen : bestätigt + genehmigte Abwesenheit an diesem Tag → « noch unsicher », nichts wird geschrieben.
//  Quelle der Abwesenheit : die Anträge (abwesenheit/deckung.js), wie die Bilanz des Wochenplans.
//  BLEIBT BEZAHLT, was belegt ist : « durchgeführt » festgestellt oder Istzeit freigegeben. Dort fragt die Durchführung nach (Krank-Tag, A6).
//  EIN GESCHLOSSENER MONAT ändert sich nie ; sind die Abschlüsse nicht gelesen, wird nichts geändert.
//  Schalter lohn:abwesend_sofort_1224 (read_from = "an") ; AUS = die Karte selbst. Fiche : docs/schalter/lohn-abwesend-sofort-1224.md
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";
import { namensSchluessel, schluesselKarteNormalisieren } from "../../lib/format.js";
import { durchfuehrungEintrag } from "../../lib/woche.js";
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";
import { abwesenheitsPruefer, einsatzIso } from "../abwesenheit/deckung.js";
import { istFreigegeben } from "./istGilt.js";

export const ABWESEND_SOFORT_SCHALTER = "lohn:abwesend_sofort_1224";
export const abwesendSofortAn = () => lohnEntscheidAn(ABWESEND_SOFORT_SCHALTER);

const karte = (x) => !!x && typeof x === "object" && !Array.isArray(x);
/** Die Freigaben des Urlaubs als { antragId: Freigabe } : die Liste der Einsatzleitung oder das Feld der Verwaltung. `null` = nicht gelesen. */
export const freigabenJeAntrag = (f) => (f && typeof f === "object" ? Object.fromEntries(Object.values(f).filter((x) => x && x.antragId).map((x) => [x.antragId, x])) : null);

/** Ist die Arbeit dieser Schicht belegt ? `durchfuehrung` : state:durchfuehrung ; sonst der Stand, den die App hält. `ist` : state:ist oder (Einsatz) → Istzeit. */
export function arbeitBelegt(e, weekTag, { durchfuehrung = null, ist = null } = {}) {
  const wt = weekTag || e.weekTag;
  const r = (karte(durchfuehrung) && ((durchfuehrung[`${wt}_${namensSchluessel(e.name)}`] || {}).schichten || {})[`b${e.block}:t${e.tag}:p${e.pi}`]) || durchfuehrungEintrag(wt, e.name, e.block, e.tag, e.pi);
  return (!!r && r.st === "durchgefuehrt") || istFreigegeben(typeof ist === "function" ? ist(e) : (ist || {})[e.id]);
}

/** (Einsatz, Woche) → der Antrag, der diese Schicht aus dem Lohn nimmt, sonst null. Schalter AUS oder etwas nicht gelesen : immer null. */
export function abwesendSofortPruefer({ antraege = null, freigaben = null, abschluesse = null, durchfuehrung = null, ist = null } = {}) {
  if (!abwesendSofortAn() || !Array.isArray(antraege) || !antraege.length || !karte(abschluesse)) return () => null;
  const weg = abwesenheitsPruefer({ antraege, freigaben: freigabenJeAntrag(freigaben) }), dw = schluesselKarteNormalisieren(durchfuehrung);
  return (e, week = null) => {
    const tag = einsatzIso(e, (week && week.monday) || null);
    if (!tag || (abschluesse[tag.slice(0, 7)] || {}).status === "geschlossen") return null;
    const a = weg({ maId: e.maId, name: e.name, datum: tag });
    return a && !arbeitBelegt(e, week && week.tag, { durchfuehrung: dw, ist }) ? a : null;
  };
}

/** Die Karte der Bestätigungen, wie sie nach dem Öffnen des Wochenplans wäre. Vor statusMapMitIst anwenden. */
export function statusMapOhneAbwesende(statusMap, data, quellen = {}) {
  if (!abwesendSofortAn() || !(statusMap instanceof Map)) return statusMap;
  const weg = abwesendSofortPruefer(quellen); let out = null;
  for (const w of (data && data.weeks) || []) {
    if (!w || !w.monday) continue;
    for (const e of weekEinsaetze(w)) {
      const alt = statusMap.get(e.id);
      if (!alt || alt.st !== "bestaetigt" || !weg(e, w)) continue;
      if (!out) out = new Map(statusMap);
      out.set(e.id, { ...alt, st: "pendeln", durchAbwesenheit: true });
    }
  }
  return out || statusMap;
}

/** Die Monate der genehmigten Abwesenheiten bis heute, höchstens `zurueck` Monate alt : von ihnen muss man wissen, ob sie geschlossen sind. */
export function monateDerAbwesenheiten(antraege, heute, zurueck = 24) {
  const aus = new Set(), bis = String(heute || "").slice(0, 7), n = (m) => +m.slice(0, 4) * 12 + +m.slice(5, 7) - 1; if (!/^\d{4}-\d{2}$/.test(bis)) return [];
  for (const a of Array.isArray(antraege) ? antraege : []) {
    const von = String((a && a.von) || "").slice(0, 7), ende = String((a && (a.bis || a.von)) || "").slice(0, 7); if (!/^\d{4}-\d{2}$/.test(von) || !/^\d{4}-\d{2}$/.test(ende)) continue;
    for (let i = Math.max(n(von), n(bis) - zurueck); i <= Math.min(n(ende), n(bis)); i += 1) aus.add(`${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`);
  }
  return [...aus].sort();
}

/** Die Stunden des Mitarbeiters : ohne die beendeten Schichten eines Tages mit genehmigter Abwesenheit. Eine kommende bleibt « geplant », wie nach dem Öffnen des Wochenplans.
 *  `zu` : { Monat: geschlossen? } ; ein Monat ohne Antwort gilt als geschlossen (nichts ändert sich). `istFuer(e)` : die Istzeit. */
export function stundenOhneAbwesende(einsaetze, { antraege, freigaben = null, zu = {}, istFuer = null, durchfuehrung = null, geleistet } = {}) {
  if (!abwesendSofortAn()) return einsaetze;
  const monate = {}, weg = abwesendSofortPruefer({ antraege, freigaben, durchfuehrung, ist: istFuer, abschluesse: monate });
  for (const e of einsaetze || []) { const m = einsatzIso(e).slice(0, 7); if (m && (zu || {})[m] !== false) monate[m] = { status: "geschlossen" }; }
  const l = (einsaetze || []).filter((e) => !(geleistet(e) && weg(e))); return l.length === (einsaetze || []).length ? einsaetze : l;
}
