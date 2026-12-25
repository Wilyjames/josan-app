// ============================================================
//  Z2, 25.12.2026 (Chef, 24.12. 23:08) — « jedes Problem hat seinen Knopf » : eine offene Zahl, die ein Loch zeigt, trägt den Knopf, der es schließt. Schalter zwilling:loest_alles_1224.
//  Hier steht nur, WELCHES Loch die offene Zahl zeigt, und welche Dinge genau. Die Knöpfe kommen aus lib/zwilling/loesen/ (u-geld.js, u-lohn-schritte.js), dieselben wie in der Stadt und bei Wily.
//  Loch : { ursache, wort, n, betrag?, dinge: [{ id, name, grund?, tag? , betrag? }] } ; `ursache` und `dinge` nach vertrag.js. Kein Loch : [].
// ============================================================
import { clean } from "../../lib/format.js"; import { restNetto, anteilDerRechnung } from "../../lib/geld.js"; import { isoDay } from "../../lib/dates.js"; import { inPeriode } from "./logic.js";
import { SUMME } from "./zahlTeile1224.js";

const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), ct = (x) => Math.round((+x || 0) * 100);
const isoTagVon = (v) => { const s = clean(v); if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10); const d = s ? new Date(s) : null; return d && !isNaN(d) ? isoDay(d) : ""; };
const echt = (z) => z && clean(z.baustelle) && clean(z.baustelle) !== "—" && !String(z.schluessel || "").startsWith("#");
const bau = (z) => ({ id: `baustelle:${clean(z.baustelle)}`, name: clean(z.baustelle) });
const summe = (dinge) => dinge.reduce((a, d) => a + ct(d.betrag), 0) / 100;

/** Kosten, für die niemand eine Baustelle kennt (res.pauschal, « nicht_zugeordnet »). */
export function kostenOhneBaustelle(res, alleKosten = []) {
  const nach = new Map(L(alleKosten).map((k) => [String(k.id), k]));
  return L(res && res.pauschal && res.pauschal.items).filter((i) => i.schluessel === "nicht_zugeordnet" && clean(i.id)).map((i) => {
    const tag = clean((nach.get(String(i.id)) || {}).datum).slice(0, 10);
    return { id: `kosten:${i.id}`, name: clean(i.label).replace(/ \[[^\]]*\]$/u, ""), grund: "Keine Baustelle gefunden", betrag: i.betrag, ...(tag ? { tag } : {}) };
  });
}
/** Baustellen mit Kosten in dieser Zeit und ohne eine einzige Rechnung. */
export const ohneRechnung = (res, k) => L(res && res.zeilen).filter((z) => echt(z) && (k === SUMME || z.baustelle === k) && !ct(z.erloes) && ct(z.kosten) > 0).map(bau);
/** Rechnungen, deren Tag der Zahlung vorbei ist, in derselben Zeit und mit demselben Anteil wie « Noch zu kassieren ». */
export function ueberfaellig(geld, { k, periode, anker, heute }) {
  const je = new Map(); if (!periode) return [];
  for (const f of L(geld && geld.forderungen)) {
    const nr = clean(f.nr), tag = isoTagVon(f.datum || f.von), bis = isoTagVon(f.faellig);
    if (!nr || nr === "manuell" || f.quelle === "manuell" || !tag || !bis || bis >= heute || !inPeriode(tag, periode, anker)) continue;
    const offen = k === SUMME ? restNetto(f) : restNetto(f) * anteilDerRechnung(f, k); if (ct(offen) <= 0) continue;
    if (!je.has(nr)) je.set(nr, { id: `rechnung:${nr}`, name: `Rechnung ${nr}`, betrag: offen, tag: bis });
  }
  return [...je.values()].sort((a, b) => a.tag.localeCompare(b.tag));
}
const imMinus = (res, k) => L(res && res.zeilen).filter((z) => echt(z) && (k === SUMME || z.baustelle === k) && ct(z.erloes) > 0 && ct(z.gewinn) < 0).map(bau);

/** Wer Stunden hat und keinen Stundensatz : die Personen, jede mit ihrem Knopf (`satzDinge`, ohneSatz1225.js) ; wer die Namen nicht sieht, eine Sache für alle. */
export const ohneSatzLoch = (n, satzDinge = null) => ({ ursache: "lohn", wort: "Personen ohne Stundensatz", n: +n, ...(L(satzDinge).length > 1 ? { jeZeile: true } : {}), dinge: L(satzDinge).length ? satzDinge : [{ id: "lohnschritt:pruefung", name: "Stundensatz fehlt", grund: "Stundensatz fehlt" }] });

/**
 * Die Löcher der offenen Zahl. `auf` : { k, s } (Baustelle oder SUMME ; Spalte der Rentabilität oder des Cockpits).
 * `q` : was zahlTeile braucht, dazu `ohneSatz` (Zahl der Personen ohne Stundensatz) ; `heute` : JJJJ-MM-TT.
 */
export function loecherVon(auf, { res, geld = null, alleKosten = [], periode, anker, ohneSatz = 0, satzDinge = null, lohnUnbekannt = false } = {}, heute = "") {
  if (!auf || !res) return []; const { k, s } = auf, ganz = k === SUMME, aus = [];
  const dazu = (ursache, wort, dinge, mitBetrag = false) => { if (dinge.length) aus.push({ ursache, wort, n: dinge.length, ...(mitBetrag ? { betrag: summe(dinge) } : {}), dinge }); };
  if (["kosten", "sonstige", "pauschalUmlage", "ohneBaustelle"].includes(s) && ganz) dazu("zuordnung", "Kosten ohne Baustelle", kostenOhneBaustelle(res, alleKosten), true);
  if (["kosten", "lohn"].includes(s) && ganz && !lohnUnbekannt && +ohneSatz > 0) aus.push(ohneSatzLoch(ohneSatz, satzDinge));
  if (s === "erloes") dazu("rechnung", "Baustellen ohne Rechnung", ohneRechnung(res, k));
  if (s === "erloes" || s === "zuKassieren") dazu("zahlung", "Überfällige Rechnungen", ueberfaellig(geld, { k, periode, anker, heute }), true);
  if ((s === "gewinn" || s === "marge") && !lohnUnbekannt) dazu("defizit", "Baustellen im Minus", imMinus(res, k));
  return aus;
}
