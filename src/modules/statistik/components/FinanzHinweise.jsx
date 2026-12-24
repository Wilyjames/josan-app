// 24.12.2026 — KOSTEN & ERLÖSE UND RENTABILITÄT SAGEN DASSELBE. Vier Sätze, kein Betrag wird geändert :
//  · wer Stunden hat und keinen Lohnsatz, zählt mit 0 € : beide Seiten nennen die Zahl der Personen, nie einen Namen ;
//  · Pauschalen (Stammdaten von Kosten & Erlöse) stehen in den Selbstkosten, nicht im Gewinn der Statistik ; die Ausgaben stehen seit dem 24.12. darin ;
//  · eine nicht gelesene Kostenquelle ist keine 0 : beide Seiten nennen sie (quellenGelesen1224.js) ;
//  · die Tabellen zeigen den Lohn je Einsatz, oben steht der ganze Lohn.
import { tt } from "../../../i18n.js"; import { euro } from "../../../lib/format.js";
import { LOHN_JE_EINSATZ, nichtGelesenText } from "../finanzSumme1224.js";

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
