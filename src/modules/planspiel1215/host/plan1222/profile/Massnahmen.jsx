// PLANSPIEL · PLAN 1222 · profile/Massnahmen.jsx — trois mesures au plus. « Übernehmen » : la main commune (hand/) fait ce geste par les chemins
// existants de l'app, après sa liste et un Ja. Le geste n'existe pas d'ici : le bouton le dit (Fenster, ou Aufgabe zuweisen), jamais un faux
// « Übernehmen ». Ici rien n'est écrit. Plusieurs cas pour une mesure : on choisit d'abord lequel.
import { Suspense, useState } from "react"; import { faul } from "../../../../../components/FaulerBildschirm.jsx";
import { Knopf, Gesten, Laden, Liste, Zeile } from "../design/Bauteile.jsx";
import { zuSchirm } from "../../../../suche/ziel.js";
import { datumText } from "./daten.js";

const HandGesten = faul(() => import("../hand/HandGesten.jsx"), { still: true });
const ZEIGEN = 6;
function Tun({ m }) {
  const [wahl, setWahl] = useState(m.faelle.length === 1 ? m.faelle[0].id : null), f = m.faelle.find((x) => x.id === wahl);
  if (!f) return <><p className="psd-satz">Welcher Fall zuerst?</p><Liste name="Fälle">{m.faelle.slice(0, ZEIGEN).map((x) => <Zeile key={x.id} data-fall="" name={x.text} neben={x.tag ? datumText(x.tag) : null} onClick={() => setWahl(x.id)} />)}</Liste>
    {m.faelle.length > ZEIGEN ? <p className="psd-quelle">{ZEIGEN} von {m.faelle.length} Fällen. Alle stehen im Fenster.</p> : null}</>;
  return <Suspense fallback={<Laden />}>{m.faelle.length > 1 ? <p className="psd-satz">{f.text}{f.tag ? `, ${datumText(f.tag)}` : ""}</p> : null}<HandGesten objekt={f.objekt} /></Suspense>;
}
export default function Massnahmen({ liste, darf }) {
  const [auf, setAuf] = useState(null);
  const gruende = liste.map((m) => m.grund).filter(Boolean), einmal = gruende.length > 1 && new Set(gruende).size === 1;   // la même cause : une phrase, pas trois
  return <><ol className="p22k-tun" aria-label="Höchstens drei Maßnahmen">{liste.map((m) => { const offen = auf === m.id, fenster = m.ziel && darf.has(m.ziel);
    const tun = m.faelle.length ? <Knopf key="t" art={offen || (!m.direkt && fenster) ? "neben" : "haupt"} aria-expanded={offen} onClick={() => setAuf(offen ? null : m.id)}>{offen ? "Zuklappen" : m.direkt ? "Übernehmen" : "Aufgabe zuweisen"}</Knopf> : null;
    const weg = fenster ? <Knopf key="w" art={m.direkt ? "neben" : "haupt"} onClick={() => zuSchirm(m.ziel, "")}>Fenster öffnen</Knopf> : null;
    return <li key={m.id} data-aktion={m.regel}>
      <strong>{m.text}</strong><span className="p22k-neben">{m.fall} · {m.anzahlText}{m.stundenText ? ` · ${m.stundenText}${m.geschaetzt ? " (geschätzt)" : ""}` : ""}</span>
      {m.wo ? <span className="p22k-neben">{m.wo}</span> : null}
      {m.grund && !einmal ? <span className="p22k-neben">{m.grund}</span> : null}
      <Gesten>{m.direkt ? [tun, weg] : [weg, tun]}</Gesten>
      {offen ? <div className="p22k-hand"><Tun m={m} /></div> : null}
    </li>; })}</ol>{einmal ? <p className="psd-quelle">{gruende.length === liste.length ? "Hier" : `Bei ${gruende.length} davon`} stehen Fälle statt Stunden: sie nennen keine Schicht aus dem gelesenen Plan.</p> : null}</>;
}
