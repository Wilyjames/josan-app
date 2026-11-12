// 09.11.2026 · FIX-TEAM (le propriétaire, prod) — « Neue Nachricht » (team.html#ma, feuille 'neu') : à qui écrire, en un geste.
// Même cadre que « Anträge & Belege » (ma-einreichen : .ma-c2-hote, .mx-sheet, en-tête collé) ; un choix ouvre le fil par
// `onWahl(zeile)` (TeamMaB1.oeffne : Baustelle, Disposition, Abteilung, Gruppe). Rien n'est écrit ici.
import { ABTEILUNG_IKONE_LEER } from "../../lib/abteilungIkonen.js";
import I from "./Ikon.jsx";
import { IKONE } from "./teamIkonen.js";
import { neuEmpfaenger } from "./neuEmpfaenger.js";

// FIX-TEAM 09.11 (passe sombre) : groupe et Brett lisent la table partagée — --tx-muted / --mx-avatar-neu devenaient pâles en sombre (2,5 / 2,1:1)
const AB = { bau: "var(--mx-team-bau)", gruppe: ABTEILUNG_IKONE_LEER.farbe };
import "../ma-einreichen/ma-c2-host.css";
import { fadenFarben } from "./fadenFarbe.js";   // MA-13 : les MÊMES teintes de fil que dans la liste

const X = "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z";

export default function NeuNachrichtBlatt({ zeilen = [], onWahl = () => {}, onClose = () => {} }) {
  const sek = neuEmpfaenger(zeilen);
  return (
    <div className="ma-c2-hote ma-c2-fix" data-anker="ma-team-b1.neu-blatt">
      <div className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true" aria-label="Neue Nachricht">
          <div />
          <div className="mx-sh-h">
            <b>{"Neue Nachricht"}</b>
            <button type="button" className="mx-x" data-a="w-sheetx" aria-label="Schließen" onClick={onClose}><svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={X} /></svg></button>
          </div>
          {sek.map((s) => (
            <div key={s.titel}>
              <div className="mx-eg-h">{s.titel}</div>
              <div className="mx-card mx-rows">
                {s.zeilen.map((r) => { const soft = r.art === "abt" || r.art === "dispo"; const { c, c2 } = fadenFarben(r, AB); return (
                  <button type="button" key={r.id} className="mx-row" data-a="w-neu" data-v={r.id} onClick={() => onWahl(r)}>
                    <span className="mx-cav" data-ikone={soft ? r.motiv : undefined} style={{ "--c": c, "--c2": c2 }}><I d={soft && r.ikone ? r.ikone : IKONE[r.art] || IKONE.gruppe} /></span>
                    <span className="mx-tx"><b>{r.titel}</b></span>
                  </button>
                ); })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
