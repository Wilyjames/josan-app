// MA-3 · 23.12.2026 (INFO-STANDARD : zwei Berührungen) — Krank, Vorschuss, Tausch, Panne und Unfall lagen drei bis vier Berührungen
// tief. Hier steht jede Meldung einmal, gleich unter der Karte des Tages in Team. Jede öffnet das Formular, das es schon gibt.
import { schnellStartSetzen } from "../../lib/schnellStart.js";
import { SCHNELL } from "./schnellMeldungen.js";
import "./schnell-melden.css";

export default function SchnellMelden({ einreichen = null, onBlatt = null }) {
  if (!einreichen) return null;
  const los = (e) => { if (e.blatt) { if (onBlatt) onBlatt(e.blatt); return; } if (e.start) schnellStartSetzen(e.start); einreichen(e.ziel); };
  return (
    <div className="mx-schnell" role="group" aria-label="Schnell melden" data-anker="ma-team-b1.schnell">
      <b>{"Schnell melden"}</b>
      <div>{SCHNELL.map((e) => <button key={e.id} type="button" aria-label={e.lang || undefined} data-schnell={e.id} onClick={() => los(e)}>{e.wort}</button>)}</div>
    </div>
  );
}
