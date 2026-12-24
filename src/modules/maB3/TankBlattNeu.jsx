// ============================================================
//  08.11.2026 · FIX-TANK (inventaire n°9) — « NEUE ANFRAGE » DANS LA FEUILLE PALETTE, AVEC SON RETOUR.
//
//  Le bouton « Neue Anfrage » de Tank remplaçait toute la page par l'ancien assistant KraftstoffAnfrage : ni retour,
//  ni fermeture visible, couleurs de l'ancienne app. L'assistant (ses cinq étapes, ses contrôles d'adresse, la
//  barrière TÜV, l'envoi) ne change pas : il est la seule porte d'écriture d'une Anfrage, et 33 bancs le gardent.
//  Il s'ouvre ici dans la feuille palette de tkDet / tkKonto (.mx-sheet), sous l'en-tête de la maquette (tkNew,
//  « Neue Kraftstoff-Anfrage ») avec ✕ et « Abbrechen » ; la peau palette de ses classes est dans ma-b3.css
//  (portée .mxb3-nk). Banc : src/modules/maB3/__tests__/tank-senden-palette.test.jsx.
// ============================================================
import { tt } from "../../i18n.js";
import KraftstoffAnfrage from "../kraftstoff/components/KraftstoffAnfrage.jsx"; import { entwurfVerwerfen } from "../kraftstoff/anfrageEntwurf.js";

const TANK = "M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v5.5a1.5 1.5 0 0 0 3 0V8l-3-3M7 7h5";

export default function TankBlattNeu({ me, name, sd, toast, onClose, onZurBestaetigung, korrektur = null }) {   // HOTFIX TANK (C) 13.11 : `korrektur` = sa demande offen, l'assistant la corrige

  return (
    <>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": "var(--st-warn)", "--c-s": "var(--st-warn-fl)" }}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={TANK} /></svg>
        </span>
        <span>
          <b>{tt(korrektur ? "Anfrage korrigieren" : "Neue Kraftstoff-Anfrage")}</b>
          <small>{tt(korrektur ? "Solange sie offen ist — die Schicht bleibt." : "Erst anfragen, dann tanken.")}</small>
        </span>
        <button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick={onClose}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <div className="mx-sh-b mxb3-nk">
        <KraftstoffAnfrage me={me} name={name} sd={sd} toast={toast} onFertig={onClose} onZurBestaetigung={onZurBestaetigung} korrektur={korrektur} />
      </div>
      <div className="mx-sh-f">
        <button type="button" className="mx-btn line" data-a="nkAbbrechen" onClick={() => { if (!korrektur) entwurfVerwerfen(me && me.id); onClose(); }}>{tt("Abbrechen")}</button>
      </div>
    </>
  );
}
