// PLANSPIEL 1222 · K7 — l'escalier dessiné : cinq marches ; toucher une marche montre ses actions et leur historique. Lecture seule.
// Sans la clé des dessins (`bild` faux) : les mêmes cinq niveaux en boutons plats, dans la rangée des quatre nombres.
import { useId, useState } from "react";
import { tt } from "../../../../../i18n.js";
import { mehrzahl } from "../motor/_form.js";
import { SEITE, sucheAktionen } from "./treppe.js";

export function Treppe({ m, karten = [], bild = false }) {
  const [offen, setOffen] = useState(null), [text, setText] = useState(""), [bis, setBis] = useState(SEITE), feld = useId();
  const kopf = <h4>{tt("Welche Stufe hat welche Aktion?")}</h4>;
  if (!m.gelesen) return <section className="va-treppe" aria-label={tt("Die Stufen")}>{kopf}<p className="va-leise">{tt("Nicht gelesen. Die Stufen liest nur die Leitung.")}</p></section>;
  const s = m.stufen.find((x) => x.n === offen), l = s ? sucheAktionen(s.aktionen, text) : [];
  const auf = (n) => { setOffen(offen === n ? null : n); setText(""); setBis(SEITE); };
  return <section className="va-treppe" aria-label={tt("Die Stufen")}>
    {kopf}<p className="va-leise">{tt("Je höher die Stufe, desto mehr macht er selbst. Tippe auf eine Stufe und sieh ihre Aktionen mit Verlauf.")}</p>
    <div className={bild ? "vt-stufen" : "vz-reihe"}>{m.stufen.map((x) => <button key={x.n} type="button" data-stufe={x.n} aria-expanded={offen === x.n} onClick={() => auf(x.n)}>
      <b>{`${tt("Stufe")} ${x.n}`}</b><span>{tt(x.wort)}</span><strong>{mehrzahl(x.zahl, "Aktion", "Aktionen")}</strong>{x.zahl ? <span>{`${x.gemessen} mit Verlauf`}</span> : null}
      {x.hoch ? <em>{`${x.hoch} höher möglich`}</em> : null}{x.runter ? <em data-runter="">{`${x.runter} tiefer ratsam`}</em> : null}</button>)}</div>
    {s ? <div className="vt-liste" data-offen={s.n}>
      <h5>{`${tt("Stufe")} ${s.n}: ${tt(s.wort)}`}</h5>
      {karten.filter((x) => x.n === s.n).map((x) => <div key={x.n} className="vt-karte"><p>{`${tt("Beispiele")}: ${x.beispiele}`}</p><dl>{x.zeilen.map(([a, b]) => <div key={a}><dt>{tt(a)}</dt><dd>{b}</dd></div>)}</dl></div>)}
      {s.zahl > SEITE ? <p><label htmlFor={feld}>{tt("Aktion suchen")}</label><input id={feld} type="search" value={text} onChange={(e) => { setText(e.target.value); setBis(SEITE); }} /></p> : null}
      {s.zahl ? <ul>{l.slice(0, bis).map((a) => <li key={a.id} data-art={a.art}><b>{a.titel}</b>{a.ort ? <small>{a.ort}</small> : null}{a.verlauf ? <span>{a.verlauf}</span> : null}{a.urteil ? <em>{a.urteil}</em> : null}</li>)}</ul> : null}
      <p role="status">{!s.zahl ? tt("Zurzeit hat keine Aktion diese Stufe.") : l.length ? `${Math.min(bis, l.length)} von ${l.length} gezeigt.` : tt("Keine Aktion gefunden.")}{l.length > bis ? <button type="button" className="va-knopf" data-geste="autopilot-mehr" onClick={() => setBis(bis + SEITE)}>{tt("Weitere zeigen")}</button> : null}</p>
    </div> : null}
    {m.lohn ? <p className="va-leise">{`${mehrzahl(m.lohn, "Aktion betrifft", "Aktionen betreffen")} den Lohn. Sie werden hier nur gezählt.`}</p> : null}
    {m.ohneStufe ? <p className="va-leise">{`Bei ${mehrzahl(m.ohneStufe, "Aktion", "Aktionen")} ist die Stufe nicht gelesen.`}</p> : null}
  </section>;
}
