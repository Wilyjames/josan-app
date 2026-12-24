// 24.12.2026 — KOSTEN & ERLÖSE UND RENTABILITÄT SAGEN DASSELBE. Vier Sätze, kein Betrag wird geändert :
//  · wer Stunden hat und keinen Lohnsatz, zählt mit 0 € : beide Seiten nennen die Zahl der Personen, nie einen Namen ;
//  · Pauschalen (Stammdaten von Kosten & Erlöse) stehen in den Selbstkosten, nicht im Gewinn der Statistik ; die Ausgaben stehen seit dem 24.12. darin ;
//  · eine nicht gelesene Kostenquelle ist keine 0 : beide Seiten nennen sie (quellenGelesen1224.js) ;
//  · die Tabellen zeigen den Lohn je Einsatz, oben steht der ganze Lohn.
import { OHNE_SATZ_UNBEKANNT } from "../wirtschaftGleich1224.js";
import { tt } from "../../../i18n.js"; import { euro } from "../../../lib/format.js";
import { LOHN_JE_EINSATZ, nichtGelesenText } from "../finanzSumme1224.js"; import { lohnabzugSumme, LOHNABZUG_QUELLE, MATERIAL_LOHNABZUG_QUELLE } from "../lohnabzugNetto1224.js"; import ZahlTeile, { Zahl } from "./ZahlAuf.jsx"; import { useZahlAuf } from "../zahlAuf1224.js"; import { abzugTeile } from "../kostenTeile1224.js";

/** « 2 Mitarbeiter ohne Lohnsatz » unter Gewinn und Marge. Niemand : nichts. */
export function OhneLohnsatz({ zahl, anker }) {
  return +zahl > 0 ? <div className="hint orange" style={{ marginBottom: 12 }} data-anker={anker}>⚠ {+zahl} {tt("Mitarbeiter ohne Lohnsatz")}: {tt("Ihre Stunden zählen mit 0 €: Kosten zu niedrig, Gewinn und Marge zu hoch.")}</div> : null;
}

/** Was Kosten & Erlöse kennt und die Statistik nicht im Gewinn hat. */
export function PauschalenNichtImGewinn({ betrag }) {
  return +betrag > 0.005 ? <div className="hint" style={{ marginBottom: 12 }} data-anker="finanzen.pauschalen-nicht-im-gewinn">{tt("Nicht in diesem Gewinn: Pauschalen aus den Stammdaten dieser Seite (sie zählen in den Selbstkosten):")} {euro(betrag)}</div> : null;
}

/** Unter einer Tabelle, die den Lohn je Einsatz zeigt. `rest` = Lohn der gewählten Periode, der zu keinem Einsatz gehört ; unbekannt oder 0 : nur der Satz. */
export function LohnJeEinsatz({ rest = 0, label = "", anker }) {
  return <div className="hint" data-anker={anker}>{tt(LOHN_JE_EINSATZ)}{+rest > 0.005 ? ` ${label}: ${euro(rest)}` : ""}</div>;
}

/** Eine Kostenquelle ist gefallen : welche, und dass Gewinn und Marge ohne sie stehen. */
export function NichtGelesen({ von }) {
  const t = nichtGelesenText(von);
  return t ? <div className="hint orange" role="status" style={{ marginBottom: 12 }} data-anker="finanzen.nicht-gelesen">⚠ {tt("Nicht gelesen")}: {t}. {tt("Gewinn und Marge stehen ohne diese Kosten.")}</div> : null;
}

/** D4 (24.12.2026) : ein Profil ohne Lohnsätze. Oben steht der Lohn aus der hinterlegten Summe, die Tabellen darunter rechnen ohne Sätze und zeigen 0,00 €. Das wird gesagt. */
export const LOHN_AUS_ABLAGE = "Dieses Profil sieht keine Lohnsätze. Die Tabellen zeigen deshalb keinen Lohn je Einsatz. Oben steht der Lohn aus der hinterlegten Summe";
export function LohnAusAblage({ an = false, lohn = null, anker }) {
  return an ? <div className="hint" role="note" data-anker={anker}>ℹ {tt(LOHN_AUS_ABLAGE)}{lohn != null ? <>: <span style={{ whiteSpace: "nowrap" }}>{euro(lohn)}</span></> : null}. {tt(OHNE_SATZ_UNBEKANNT)}</div> : null;
}

/** Bußgeld und Selbstbeteiligung : der ganze Betrag, was der Lohn einbehalten hat, was der Firma bleibt (lohnabzugNetto1224.js). Nichts einbehalten : nichts. */
export function LohnabzugNetto({ positionen, drole = null, goto = null }) {
  const za = useZahlAuf(), l = [["Bußgeld und Selbstbeteiligung mit Lohnabzug", lohnabzugSumme(positionen), LOHNABZUG_QUELLE], ["Verlorenes Material mit Lohnabzug", lohnabzugSumme(positionen, MATERIAL_LOHNABZUG_QUELLE), MATERIAL_LOHNABZUG_QUELLE]].filter(([, s]) => s);
  const auf = za.auf && l.find(([, , q]) => q === za.auf.k), z = (q, s, x) => <Zahl za={za} k={q} s={s} leer={!x}>{euro(x)}</Zahl>;
  return l.length ? <><div className="hint" style={{ marginBottom: 12 }} data-anker="statkosten.lohnabzug-netto">{l.map(([w, s, q]) => <span key={w}>{tt(w)}: {tt("brutto")} {z(q, "brutto", s.brutto)}, {tt("vom Lohn einbehalten")} {z(q, "einbehalten", s.einbehalten)}, {tt("netto")} {z(q, "netto", s.netto)}. </span>)}{tt("In den Kosten zählt das Netto.")}</div>
    {auf ? <ZahlTeile key={`${auf[2]}|${za.auf.s}`} za={za} k={auf[2]} drole={drole} goto={goto} rechne={abzugTeile(positionen, auf[2], auf[0])} /> : null}</> : null;
}
