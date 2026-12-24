// 24.12.2026 (Chef, par COORD) — la ligne calme en haut de Statistik : « In diesen Kosten fehlt: Material (13 Ausgaben ohne Preis), … ». Règles : ../fehltInKosten1224.js.
//  Chaque mot ouvre l'écran où on le saisit ; un profil sans cet écran lit le mot, sans bouton. Rien à dire : rien.
//  Derrière, deux phrases : la part de l'employeur comptée dans le Lohn, et les coûts sans date (règle du Chef du 11.11. : ils comptent dans chaque période).
//  A4, 24.12.2026 : `x.teile` (kostenFehlen1224.js#eineZeile) = « 16 Artikel ohne Preis », à ouvrir sous la ligne ; `auf` = { offen, um } de KostenFehlenZeile.jsx.
//  `fehlt` : useFehltInKosten ; `drole`, `goto` : ceux de l'écran.
import { tt } from "../../../i18n.js"; import "./wirtschaftLageStil.js";
import { ansichtenVon } from "../../../lib/roles.js"; import { feldZiel } from "../../../lib/navigation/feldZiel1224.js"; import { wortZiel } from "../kostenZiel1224.js";
import { grundText } from "../fehltInKosten1224.js"; import { arbeitgeberText } from "../arbeitgeberAnteil1224.js";

export default function FehltInKosten({ fehlt, drole, goto, auf = null, tel = null }) {
  // `tel` = { auf, um } (KostenSaisieAnsicht) : am Telefon eine Zeile « 7 Bereiche », ein Tipp zeigt je Bereich eine Zeile (wirtschaftLage.css, bis 620 px) ; am Rechner der Satz wie bisher. Ohne `tel` : genau der Satz von gestern.
  const genau = !!tel, offenJetzt = genau && !!(tel.auf || (auf && auf.offen));
  const { liste = [], satz = null, ohneDatum = 0, geaendert = [] } = fehlt || {}; if (!liste.length && !satz && !ohneDatum && !geaendert.length) return null;
  const darf = new Set(drole ? ansichtenVon(drole) : []);
  const wort = (view, tab, text, tipp, feld = null) => (goto && darf.has(view) ? <button type="button" data-ziel={view} title={tt(tipp)} onClick={() => { goto(view, tab ? { tab } : undefined); if (feld) feldZiel(feld); }}>{text}</button> : <span>{text}</span>);
  const trenner = (t, c) => (genau ? <span className={c}>{t}</span> : t);
  const wortVon = (x) => { const z = genau ? wortZiel(x, (v) => darf.has(v)) : x; return wort(z.view, z.tab, tt(x.wort), "Hier eintragen", z.feld ? z : null); };   // FONCTIONS-1 24.12 : bis ins genaue Feld (kostenZiel1224.js)
  const teil = (z) => (auf ? <button type="button" data-ziel={z.view} aria-expanded={auf.offen === z.key} data-anker="statistik.kosten-fehlen-teil" onClick={() => auf.um(z.key)}>{tt(z.text)}</button> : tt(z.text));
  const klammer = (x) => [x.grund ? grundText(x, tt) : null, ...(x.teile || []).map(teil)].filter(Boolean).map((s, i, l) => <span key={i}>{i ? " " : ""}<span className="fehlt-teil">{i ? "" : "("}{s}{i < l.length - 1 ? "," : ")"}</span></span>);   // die Klammer bleibt an ihrem Wort
  return (
    <p className={`fehlt-kosten${genau && liste.length ? " fk-tel" : ""}`} data-auf={genau ? (offenJetzt ? "ja" : "nein") : undefined} role="note" data-anker="statistik.fehlt-in-kosten">
      {liste.length ? <><b>{tt("In diesen Kosten fehlt:")}</b>{" "}{genau ? <button type="button" className="fk-mehr" aria-expanded={offenJetzt} onClick={() => { tel.um(!offenJetzt); if (offenJetzt && auf && auf.offen) auf.um(auf.offen); }}>{liste.length} {tt(liste.length === 1 ? "Bereich" : "Bereiche")}</button> : null}
        {liste.map((x, i) => <span key={x.key} className={genau ? "fk-eintrag" : undefined}>{x.saisie ? <button type="button" data-ziel={x.view} aria-expanded={auf.offen === x.saisie} title={tt("Hier eintragen")} onClick={() => auf.um(x.saisie)}>{tt(x.wort)}</button> : wortVon(x)} {x.teile ? klammer(x) : `(${grundText(x, tt)})`}{trenner(i < liste.length - 1 ? ", " : ". ", "fk-trenner")}</span>)}
        {trenner(tt("Der wirkliche Gewinn kann deshalb niedriger sein."), "fk-nach")}</> : null}
      {satz ? <span data-teil="arbeitgeber"> {arbeitgeberText(satz, tt)}</span> : null}
      {ohneDatum ? <span data-teil="ohne-datum"> {wort("statkosten", null, `${ohneDatum} ${tt(ohneDatum === 1 ? "Kostenposition ohne Datum" : "Kostenpositionen ohne Datum")}`, "Kosten öffnen")} {tt(ohneDatum === 1 ? "zählt in jedem Zeitraum." : "zählen in jedem Zeitraum.")}</span> : null}
      {geaendert.length ? <span data-teil="nach-abschluss"> {tt("Seit dem Abschluss geändert")}: {geaendert.map(([m, n]) => `${m.slice(5)}/${m.slice(0, 4)} (${n} ${tt(n === 1 ? "Kostenposition" : "Kostenpositionen")})`).join(", ")}.</span> : null}
    </p>
  );
}
