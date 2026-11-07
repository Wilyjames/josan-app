// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2 · T2-a — le ＋ « Einreichen » de l'écran
//  Team MA (v13-4, v16) : deux pages, « Häufig » et « Nach Abteilung ».
//  Choisir une entrée ouvre le fil d'Abteilung existant (`onWahl`) ; ce
//  composant n'écrit rien, ne lit rien, ne garde rien hors de son état.
// ============================================================
import { useState } from "react";
import { einreichenHaeufig, einreichenNachAbteilung, einreichenZiel } from "../einreichen.js";

export default function MaEinreichen({ tt = (s) => s, nurLesen = false, onWahl, offenAnfang = false }) {
  const [offen, setOffen] = useState(offenAnfang);
  const [seite, setSeite] = useState("haeufig");
  const knopf = (e) => {
    const ziel = einreichenZiel(e);
    return (
      <button key={e.id} type="button" className="chat-abt-karte" data-anker={"ma-einreichen." + e.id}
        disabled={nurLesen} onClick={() => { setOffen(false); onWahl && onWahl(e); }}>
        <span className="cak-ic" aria-hidden="true">{e.ikone}</span>
        <span className="cak-txt"><b>{tt(e.label)}</b><small>{ziel ? "→ " + tt(ziel.label) : ""}</small></span>
      </button>
    );
  };
  return (
    <div className="chat-einreichen">
      <button type="button" className="btn-prim" data-anker="ma-einreichen" aria-expanded={offen}
        disabled={nurLesen} onClick={() => setOffen((o) => !o)}>＋ {tt("Einreichen")}</button>
      {offen && (
        <div className="chat-abt" role="dialog" aria-label={tt("Einreichen")} data-anker="ma-einreichen.blatt">
          <div className="seg2 wide">
            <button type="button" className={seite === "haeufig" ? "on" : ""} data-anker="ma-einreichen.haeufig"
              onClick={() => setSeite("haeufig")}>{tt("Häufig")}</button>
            <button type="button" className={seite === "abteilung" ? "on" : ""} data-anker="ma-einreichen.nach-abteilung"
              onClick={() => setSeite("abteilung")}>{tt("Nach Abteilung")}</button>
          </div>
          {seite === "haeufig"
            ? <div className="chat-abt-gitter">{einreichenHaeufig().map(knopf)}</div>
            : einreichenNachAbteilung().map((g) => (
              <div key={g.abteilung.id} className="chat-einreichen-gruppe">
                <div className="chat-abt-h"><b>{g.abteilung.ikone} {tt(g.abteilung.label)}</b></div>
                <div className="chat-abt-gitter">{g.eintraege.map(knopf)}</div>
              </div>
            ))}
          <div className="fns">{tt("Deine Nachricht geht an die zuständige Abteilung. Einchecken auf der Baustelle: im Reiter Heute.")}</div>
        </div>
      )}
    </div>
  );
}
