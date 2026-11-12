// B1-r3 · l'en-tête commun de Für dich (Offen | Gesendet) sur la palette : .mx-tl-head + .mx-tseg + .mx-tseg.mx-team-seg2.
// Rejet C.rel-css M2 : chaque bouton a son geste (Zurück, onglets, Offen | Gesendet, Anträge & Belege) — aucune impasse.
// B1-r4 : « Anträge & Belege » vit dans l'en-tête de la coque (MaKopfSlot), plus dans le corps (C.rel-css fm7e).
import I from "./Ikon.jsx";
import AntraegeKnopf from "./AntraegeKnopf.jsx";
import TeamVollbildKnopf from "./TeamVollbild.jsx";   // MA-13
import { P } from "./teamIkonen.js";

const IK = { list: P.chat, todo: P.stern, bell: P.glocke };
const ZURUECK = "M15.4 7.4 14 6l-6 6 6 6 1.4-1.4-4.6-4.6 4.6-4.6Z";

export default function TeamKopf({ titel = "Für dich", zahlen = {}, seg2 = "open", offen = null, gesendet = null, nurLesen = false,
  onZurueck = () => {}, onTab = () => {}, onSeg = () => {}, onAntraege = () => {}, vb = null }) {
  const z = { chats: 0, fuerDich: 0, mitteilungen: 0, ...zahlen };
  const seg = [["list", "Chats", z.chats], ["todo", "Für dich", z.fuerDich]];   // FIX-TEAM 09.11 (le propriétaire : « Mitteilungen löschen partout, Team le remplace ») : plus de pilule Mitteilungen ; ses lignes sont dans Für dich (Hinweise)
  return (<>
    <div className="mx-team-kopfblock">
    <div className="mx-tl-head mx-team-kopf">
      <button type="button" className="mx-ib0 mx-team-zurueck" data-a="w-back" data-anker="ma-team-b1.zurueck" aria-label="Zurück" onClick={onZurueck}><I d={ZURUECK} /></button>
      <b>{titel}</b>
    </div>
    <div className="mx-team-leiste">
      <AntraegeKnopf onAntraege={onAntraege} nurLesen={nurLesen} inline={!!(vb && vb.an)} />
      {vb && <TeamVollbildKnopf {...vb} stelle="liste" />}
    </div>
    <div className="mx-tseg" role="group" aria-label="Team">
      {seg.map(([v, l, n]) => (
        <button type="button" key={v} data-a="w-tab" data-v={v} aria-pressed={v === "todo" ? "true" : "false"} onClick={() => onTab(v)}>
          <span className="mx-team-tabik"><I d={IK[v]} /></span>{l}{n > 0 && <i>{n}</i>}
        </button>
      ))}
    </div>
    <div className="mx-tseg mx-team-seg2" role="tablist">
      <button type="button" role="tab" data-a="w-seg2" data-v="open" aria-selected={seg2 === "open"} aria-pressed={seg2 === "open" ? "true" : "false"} onClick={() => onSeg("open")}>{offen == null ? "Offen" : `Offen · ${offen}`}</button>
      <button type="button" role="tab" data-a="w-seg2" data-v="sent" aria-selected={seg2 === "sent"} aria-pressed={seg2 === "sent" ? "true" : "false"} onClick={() => onSeg("sent")}>{gesendet == null ? "Gesendet" : `Gesendet · ${gesendet}`}</button>
    </div>
    </div>
  </>);
}
