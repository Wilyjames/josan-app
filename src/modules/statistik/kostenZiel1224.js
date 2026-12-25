// ============================================================
//  FONCTIONS-1, 24.12.2026 (COORD) — « In diesen Kosten fehlt … » : für jedes Wort das genaue Feld, nicht nur der Schirm. Schalter statistik:kosten_eintragen_1224.
//  Material, Fuhrpark, Unterkunft, Schulungen, PSA haben ihre Felder schon unter der Zeile (KostenEintragen.jsx) ; hier steht, wohin die anderen Wörter führen :
//   · Lohnsätze : die Personen ohne Satz, je Person ihr Feld « Std. » ; nur wer « Stundenlöhne » im Menü hat, sieht die Namen ;
//   · Kraftstoff : die Wochen, je Woche ihr Knopf « berechnen » ; · Versicherung : das Formular ; · Arbeitgeberanteile : das Prozentfeld ;
//   · Weitere Ausgaben : « Eigene Kosten », Feld Betrag. « Finanzen » nimmt seit dem 27.10. keine neue Ausgabe mehr an.
// ============================================================
import { clean } from "../../lib/format.js";
import { isoDay, berlinTag } from "../../lib/dates.js"; import { ansichtenVon } from "../../lib/roles.js"; import { kostenEintragenAn } from "./kostenEintragen1224.js";
import { zielSetzen } from "../suche/ziel.js";
import { zeileSelektor } from "../../lib/navigation/feldZiel1224.js";
import { kostenFuerSetzen } from "../fuhrpark/kostenFuer1224.js";
import { ksAuswertung } from "../kraftstoff/ksAuswertung.js";

const FELDER = Object.freeze({
  versicherung: { feld: '[data-anker="fuhrpark-versicherung-anlegen"] [data-ziel-feld="beitrag"]', oeffner: '[data-anker="fuhrpark-versicherung-neu"]' },
  ausgaben: { view: "statkosten", feld: '[data-ziel-feld="statkosten.betrag"]' },
  arbeitgeber: { feld: '[data-testid="lohn-arbeitgeber-prozent"]' },
});
/** → { view, tab, feld, oeffner } des Wortes `x` ; ohne genaues Feld nur der Schirm. `darf(view)` : steht er im Menü ? */
export function wortZiel(x, darf = () => true) {
  const f = FELDER[x.key]; if (!f || (f.view && !darf(f.view)) || x.grund === "nicht gelesen") return { view: x.view, tab: x.tab };
  return { view: f.view || x.view, tab: f.view ? undefined : x.tab, feld: f.feld, oeffner: f.oeffner };
}
/** « 21.12-27.12.26 » → « 21.12. bis 27.12.26 ». */
const wocheWort = (tag) => clean(tag).replace(/^(\d\d\.\d\d)\.?-/, "$1. bis ");
/** Der Name in der Liste (KostenEintragen.jsx) : ein Fahrzeug ohne Kosten öffnet « ＋ Kfz-Kosten » mit diesem Fahrzeug ; jeder andere Eintrag hat schon seine Zeile. `merken` : kostenFuer1224.js#kostenFuerSetzen */
export function eintragZiel(e, merken = kostenFuerSetzen) {
  if (e.art === "unterkunft") { zielSetzen("unterkunft", "haus:fokus", { hausId: e.id, seg: "haeuser" }); return null; }   // die Karte trägt keine Kennung : das Haus geht allein auf, durch die Tür der Suche
  if (e.art !== "fahrzeug") return { feld: zeileSelektor(e.id) };
  merken(e.id); return { feld: '[data-anker="fuhrpark-kfzkosten-erfassen"] [data-ziel-feld="betrag"]', oeffner: '[data-anker="fuhrpark-kfzkosten-neu"]' };
}
/** Die Wochen-Tabelle liegt im Kraftstoff hinter zwei Reitern : « Auswertung » (im Kopf des Bereichs ; ohne den neuen Kopf ein Knopf), dann « Verlauf & Bericht ». true : die Tabelle kommt. */
const wochenTabelleAuf = (doc) => {
  const v = doc.querySelector('[data-anker="kraftstoff.verlauf"]'); if (v) { v.click(); return true; }
  const z = ksAuswertung(), k = doc.querySelector('[data-anker="kraftstoff.auswertung"]'); if (z && z.oeffnen) z.oeffnen(); else if (k) k.click();
  return false;
};
/** Die Einträge hinter Wort und Klammer, wo man nicht hier, sondern in seinem Feld einträgt. [] : keine Liste, das Wort führt zum Schirm. */
export function zielListe(x, t = (s) => s) {
  if (x.key === "lohnsatz") return (x.personen || []).map((p) => ({ id: p.id, name: p.name, view: "loehne", ziel: { genau: true, name: p.name }, feld: `[data-lohnfeld="${p.id}:std"]` }));
  if (x.key === "kraftstoff" || x.key === "strecken") return [...(x.wochen || [])].reverse().map((w) => ({ id: w, name: `${t("Woche")} ${wocheWort(w)}`, view: "fuel", ziel: undefined, feld: `[data-anker="kraftstoff-auswertung-berechnen"][data-id="${w}"]`, oeffner: wochenTabelleAuf }));   // die jüngste Woche zuerst
  return [];
}
/** Die letzte Schicht dieser Baustelle bis heute. Der Aufrufer fragt nur für Baustellen ohne jeden Erlös : dort fehlt der LN oder die Rechnung. null : keine. */
export function lnZielVon({ geld, weeks, baustelle, heute }) {
  const name = clean(baustelle).toLowerCase(); if (!name) return null;
  const l = ((geld && (geld.valid || geld.all)) || []).filter((e) => e && clean(e.baustelle).toLowerCase() === name && e.date && isoDay(e.date) && isoDay(e.date) <= heute && Number.isInteger(e.wi) && Number.isInteger(e.block) && (weeks || [])[e.wi]);
  l.sort((a, b) => (isoDay(a.date) < isoDay(b.date) ? 1 : -1)); const e = l[0];
  return e ? { genau: true, weekTag: weeks[e.wi].tag, bi: e.block } : null;
}
/** Die Alarme der Wirtschaft : das LN-Ziel des Alarms `i`, nur beim ersten Alarm einer Baustelle ohne jeden Erlös, und nur wo « Leistungsnachweise » im Menü steht. Schalter aus : null, die Zeile bleibt wie gestern. */
export function lnAlarmZiel(alarme, i, { zeilen, geld, weeks, goto, drole, heute = berlinTag(new Date()), an = kostenEintragenAn } = {}) {
  const wort = (b) => clean(b).toLowerCase(), k = wort(alarme[i] && alarme[i].baustelle);
  try { if (!k || !an() || typeof goto !== "function" || !(ansichtenVon(drole) || []).includes("ln")) return null; } catch { return null; }
  if (alarme.findIndex((x) => wort(x.baustelle) === k) !== i || !(zeilen || []).some((r) => wort(r.baustelle) === k && r.anzahl > 0 && !(r.erloes > 0))) return null;
  return lnZielVon({ geld, weeks, baustelle: k, heute });
}
