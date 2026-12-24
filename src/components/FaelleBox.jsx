// S5 (24.12.2026) — LES CAS D'UNE LIGNE, DERRIÈRE UN TOUCHER, DANS UNE BOÎTE QUI DÉFILE. Fermée, la boîte ne peint rien :
// 138 cartes de Schicht ne coûtent plus rien à l'ouverture de l'écran. Ouverte, elle les montre toutes, dans l'ordre de la file.
import { useState } from "react";
import { tt } from "../i18n.js";
import "./faelleBox.css";

/** Au-delà de douze lignes, une liste défile dans sa boîte (COORD2, 24.12., 01:51). */
const ROLLT_AB = 12;
export const Rolle = ({ anzahl, label, children }) => (anzahl > ROLLT_AB
  ? <div className="fb-rolle" role="region" aria-label={label} tabIndex={0}>{children}</div> : children);

export default function FaelleBox({ anzahl, wort = "Fälle zeigen", label = "Fälle", anker = undefined, children }) {
  const [auf, setAuf] = useState(false);
  return (
    <details className="fb" data-anker={anker} onToggle={(e) => { if (e.target === e.currentTarget) setAuf(e.currentTarget.open); }}>
      <summary><b>{anzahl}</b> {tt(wort)}</summary>
      {auf ? <Rolle anzahl={anzahl} label={tt(label)}>{children()}</Rolle> : null}
    </details>
  );
}
