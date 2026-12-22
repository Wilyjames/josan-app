// PLANSPIEL 1222 · K7 — la rue dessinée : huit maisons, une par autopilote ; un clic entre dans la sienne. Aucune animation.
import { tt } from "../../../../../i18n.js";
import { mehrzahl } from "../motor/_form.js";
import { FENSTER } from "./strasse.js";

const FEN = Array.from({ length: FENSTER }, (_, i) => ({ x: 17 + (i % 4) * 11, y: 34 + Math.floor(i / 4) * 12 }));
function Haus({ h }) {
  const licht = Math.min(FENSTER, h.getan || 0);   // garde:null-ok non lu : aucune fenêtre allumée, le texte dit « nicht gelesen »
  return <svg viewBox="0 0 88 88" aria-hidden="true" focusable="false">
    <path d="M4 80H84" className="vs-weg" /><path d="M62 28 78 20V74L62 80Z" className="vs-seite" /><path d="M10 28 26 14 78 20 62 28Z" className="vs-dach" /><path d="M10 28H62V80H10Z" className="vs-wand" />
    {FEN.map((f, i) => <rect key={i} x={f.x} y={f.y} width="6" height="7" className={i < licht ? "vs-an" : "vs-aus"} />)}<path d="M31 80V70H41V80" className="vs-tuer" />
    {h.hoch && h.stufe && h.id !== "ap.geld" ? <path d="M70 14V3M65.5 7.5 70 3 74.5 7.5" className="vs-hoch" /> : null}
  </svg>;
}

export function Strasse({ m, onHaus }) {
  return <section className="va-strasse" aria-label={tt("Die Straße der Autopiloten")}>
    <h4>{tt("Jeder Autopilot hat sein Haus")}</h4>
    <p className="va-leise">{tt("Ein Fenster leuchtet für jede ausgeführte Aktion der letzten 28 Tage, höchstens zwölf. Geh in ein Haus und sieh, was er getan hat.")}</p>
    <div className="vs-reihe">{m.haeuser.map((h) => <button key={h.id} type="button" data-haus={h.id} data-z={h.zustand} aria-label={h.satz} onClick={() => onHaus(h.id)}>
      <Haus h={h} /><b>{tt(h.titel).replace("Leistungsnachweise", "Leistungs\u00ADnachweise")}</b>{h.zeilen.map((z) => <span key={z}>{z}</span>)}{h.stufe ? <em>{h.stufe}</em> : null}</button>)}</div>
    {m.ohneHaus ? <p className="va-leise">{`${mehrzahl(m.ohneHaus, "Aktion gehört", "Aktionen gehören")} zu keinem der acht Häuser. Du findest sie unten im Gebäude.`}</p> : null}
  </section>;
}
