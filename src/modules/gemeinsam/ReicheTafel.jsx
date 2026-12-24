// ============================================================
//  INFO-STANDARD (K11, 23.12.2026) — la tafel d'un module : la situation en une phrase, puis trois à cinq choses à faire.
//  Une ligne porte Was, Zeit, Folge et UN geste ; « Warum und woher? » ouvre les autres réponses ; le nombre ouvre la liste qui le compose.
//  Elle ne calcule rien. Punkt : { key, gruppe, ton, was, zeit, folge, fragen:[[frage, antwort]], zahl, liste:{zeilen:[[…]], summe, gehe?:(i)=>void}, listeFehlt, knopf, los }
// ============================================================
import { useState } from "react";
import { tt } from "../../i18n.js"; import GanzUnten from "./GanzUnten.jsx"; import { faelleZahl } from "../../lib/entscheidungZeilen.js";   // Chef, 23.12, 23:05 : tout en bas de la page, fermée ; l'écran d'aujourd'hui reste au-dessus
import "./reicheTafel.css";

const GRUPPEN = [["jetzt", "Passiert gerade"], ["heute", "Heute noch"], ["woche", "Diese Woche"], ["spaeter", "Später"]];
export const ERST_ZEIGEN = 5;
const SEITE = 12;

function Liste({ l }) {
  const [n, setN] = useState(SEITE);
  return (
    <div className="rt-liste" data-testid="rt-liste">
      <ul>{l.zeilen.slice(0, n).map((z, i) => <li key={i}>{z.filter(Boolean).map((t, j) => <span key={j}>{tt(t)}</span>)}{l.gehe && <button type="button" className="linkbtn no-print" data-anker="tafel.zeile-oeffnen" aria-label={`${tt("Öffnen")}: ${z.filter(Boolean).join(", ")}`} onClick={() => l.gehe(i)}>{tt("Öffnen")}</button>}</li>)}</ul>
      {l.zeilen.length > n && <button type="button" className="linkbtn" onClick={() => setN(l.zeilen.length)}>{`${tt("Alle zeigen")} (${l.zeilen.length})`}</button>}
      <p className="rt-summe">{tt(l.summe)}</p>
    </div>
  );
}
function Punkt({ p, erst }) {
  const [auf, setAuf] = useState(""); const um = (x) => setAuf((a) => (a === x ? "" : x));
  return (
    <li className="rt-punkt" data-ton={p.ton} data-anker="tafel.punkt" data-id={p.key}>
      <div className="rt-text"><b>{tt(p.was)}</b><span>{[p.zeit, p.folge].filter(Boolean).map((t) => tt(t)).join(" · ")}</span></div>
      <div className="rt-akt no-print">
        {p.los && <button type="button" className={(erst ? "btn-dark" : "btn-ghost") + " sm"} data-anker="tafel.geste" onClick={p.los}>{tt(p.knopf)}</button>}
        {p.zahl && (p.liste ? <button type="button" className="btn-ghost sm tnum" data-anker="tafel.zahl" aria-expanded={auf === "zahl"} onClick={() => um("zahl")}>{tt(p.zahl)}</button> : <span className="rt-zahl tnum">{tt(p.zahl)}</span>)}
        <button type="button" className="linkbtn" data-anker="tafel.warum" aria-expanded={auf === "warum"} onClick={() => um("warum")}>{tt("Warum und woher?")}</button>
      </div>
      {auf === "zahl" && <Liste l={p.liste} />}
      {auf === "warum" && <dl className="rt-fragen">{p.fragen.map(([f, a]) => <div key={f}><dt>{tt(f)}</dt><dd>{tt(a)}</dd></div>)}{p.listeFehlt ? <div><dt>{tt("Liste")}</dt><dd>{tt(p.listeFehlt)}</dd></div> : null}</dl>}
    </li>
  );
}

export default function ReicheTafel({ titel, satz, punkte = [], hinweis = "", leer = "", anker, deckt = undefined }) {
  const [alle, setAlle] = useState(false); const sicht = alle ? punkte : punkte.slice(0, ERST_ZEIGEN);
  return (
    <GanzUnten anker={anker} titel={titel} satz={satz} zahl={punkte.length} faelle={faelleZahl(punkte)} zuerst={punkte[0] && punkte[0].was} deckt={deckt}><div className="rt" data-zahl={punkte.length}>
      <p className="rt-satz">{tt(satz)}</p>
      {hinweis && <p className="rt-hinweis" role="status">{tt(hinweis)}</p>}
      {!punkte.length && leer && <p className="rt-hinweis">{tt(leer)}</p>}
      {GRUPPEN.map(([g, wort]) => { const l = sicht.filter((p) => p.gruppe === g); return l.length ? <div key={g} className="rt-gruppe"><h3>{tt(wort)} <span className="tnum">{punkte.filter((p) => p.gruppe === g).length}</span></h3><ul>{l.map((p) => <Punkt key={p.key} p={p} erst={p === punkte[0]} />)}</ul></div> : null; })}
      {punkte.length > ERST_ZEIGEN && <button type="button" className="linkbtn rt-alle no-print" aria-expanded={alle} onClick={() => setAlle((x) => !x)}>{alle ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (${punkte.length})`}</button>}
    </div></GanzUnten>
  );
}
