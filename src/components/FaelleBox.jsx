// S5 (24.12.2026) — LES CAS D'UNE LIGNE, DERRIÈRE UN TOUCHER, DANS LA BOÎTE COMMUNE QUI DÉFILE (styles/listenBox1224.js, .zp-liste et .kf-liste ; ici un peu plus basse). Fermée, la boîte ne peint rien :
// 138 cartes de Schicht ne coûtent plus rien à l'ouverture de l'écran. Ouverte, elle les montre toutes, dans l'ordre de la file.
import { useState } from "react";
import { tt } from "../i18n.js";
import "./faelleBox.css";

export default function FaelleBox({ anzahl, wort = "Fälle zeigen", label = "", anker = undefined, children }) {
  const [auf, setAuf] = useState(false);
  return (
    <details className="fb" data-anker={anker} onToggle={(e) => { if (e.target === e.currentTarget) setAuf(e.currentTarget.open); }}>
      <summary><b>{anzahl}</b> {tt(wort)}</summary>
      {auf ? <div role="group" aria-label={label || undefined}>{children()}</div> : null}
    </details>
  );
}
