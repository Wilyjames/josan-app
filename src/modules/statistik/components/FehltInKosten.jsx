// 24.12.2026 (Chef, par COORD) — la ligne calme en haut de Statistik : « In diesen Kosten fehlt: Material (13 Ausgaben ohne Preis), … ». Règles : ../fehltInKosten1224.js.
//  Chaque mot ouvre l'écran où on le saisit ; un profil sans cet écran lit le mot, sans bouton. Rien à dire : rien.
//  Derrière, deux phrases : la part de l'employeur comptée dans le Lohn, et les coûts sans date (règle du Chef du 11.11. : ils comptent dans chaque période).
//  `fehlt` : useFehltInKosten ; `drole`, `goto` : ceux de l'écran.
import { tt } from "../../../i18n.js"; import "./wirtschaftLageStil.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { grundText } from "../fehltInKosten1224.js"; import { arbeitgeberText } from "../arbeitgeberAnteil1224.js";

export default function FehltInKosten({ fehlt, drole, goto }) {
  const { liste = [], satz = null, ohneDatum = 0, geaendert = [] } = fehlt || {}; if (!liste.length && !satz && !ohneDatum && !geaendert.length) return null;
  const darf = new Set(drole ? ansichtenVon(drole) : []);
  const wort = (view, tab, text, tipp) => (goto && darf.has(view) ? <button type="button" data-ziel={view} title={tt(tipp)} onClick={() => goto(view, tab ? { tab } : undefined)}>{text}</button> : <span>{text}</span>);
  return (
    <p className="fehlt-kosten" role="note" data-anker="statistik.fehlt-in-kosten">
      {liste.length ? <><b>{tt("In diesen Kosten fehlt:")}</b>{" "}
        {liste.map((x, i) => <span key={x.key}>{wort(x.view, x.tab, tt(x.wort), "Hier eintragen")} ({grundText(x, tt)}){i < liste.length - 1 ? ", " : ". "}</span>)}
        {tt("Der wirkliche Gewinn kann deshalb niedriger sein.")}</> : null}
      {satz ? <span data-teil="arbeitgeber"> {arbeitgeberText(satz, tt)}</span> : null}
      {ohneDatum ? <span data-teil="ohne-datum"> {wort("statkosten", null, `${ohneDatum} ${tt(ohneDatum === 1 ? "Kostenposition ohne Datum" : "Kostenpositionen ohne Datum")}`, "Kosten öffnen")} {tt(ohneDatum === 1 ? "zählt in jedem Zeitraum." : "zählen in jedem Zeitraum.")}</span> : null}
      {geaendert.length ? <span data-teil="nach-abschluss"> {tt("Seit dem Abschluss geändert")}: {geaendert.map(([m, n]) => `${m.slice(5)}/${m.slice(0, 4)} (${n} ${tt(n === 1 ? "Kostenposition" : "Kostenpositionen")})`).join(", ")}.</span> : null}
    </p>
  );
}
