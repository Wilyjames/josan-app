// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2 · T2-a — le ＋ « Einreichen » de l'écran
//  Team MA (v13-4, v16). Étape 3 (v29/v30) : deux groupes, « Schicht &
//  Baustelle » et « Weitere Anträge » (et « Hier im Chat » depuis un fil).
//  Choisir une entrée ouvre le fil d'Abteilung existant (`onWahl`) ; ce
//  composant n'écrit rien, ne lit rien, ne garde rien hors de son état.
// ============================================================
import { useState } from "react";
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { einreichenGruppen, einreichenZiel } from "../einreichen.js";
import { einreichenAbteilungLabel } from "../einreichenZiel.js";
import MaC2EinreichenBlatt from "../../ma-einreichen/MaC2EinreichenBlatt.jsx";

/** La feuille seule (étape 3) : les groupes, chaque ligne avec son icône de couleur, son titre,
 *  son destinataire (einreichenAbteilungLabel, table unique) et un chevron. */
export function EinreichenBlatt({ tt = (s) => s, nurLesen = false, onWahl, hierAbteilung = null }) {
  return (
    <div className="chat-abt" role="dialog" aria-label={tt("Anträge & Belege")} data-anker="ma-einreichen.blatt">
      {einreichenGruppen(hierAbteilung).map((g) => (
        <div key={g.id} className="chat-einreichen-gruppe" data-anker={"ma-einreichen.gruppe." + g.id}>
          <div className="chat-abt-h"><b>{tt(g.label)}</b></div>
          <div className="chat-abt-gitter">{g.eintraege.map((e) => {
            const ziel = einreichenZiel(e);
            return (
              <button key={g.id + e.id} type="button" className="chat-abt-karte" data-anker={"ma-einreichen." + e.id}
                disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => onWahl && onWahl(e)}>
                <span className={"cak-ic ton-" + ((ziel && ziel.id) || "x")} aria-hidden="true">{e.ikone}</span>
                <span className="cak-txt"><b>{tt(e.label)}</b><small>{"→ " + tt(einreichenAbteilungLabel(e.id))}</small></span>
              </button>
            );
          })}</div>
        </div>
      ))}
      <div className="fns">{tt("Deine Nachricht geht an die zuständige Abteilung. Einchecken auf der Baustelle: im Reiter Heute.")}</div>
    </div>
  );
}

export default function MaEinreichen({ tt = (s) => s, nurLesen = false, onWahl, onMeineAntraege = null, offenAnfang = false }) {
  const [offen, setOffen] = useState(offenAnfang);
  return (
    <div className="chat-einreichen">
      {/* E4 (maquette MA v6) : l'en-tête de Team porte le ＋ Einreichen ; MJ-A2 : et « Meine Anträge »,
          la seule entrée visible vers la liste, le statut et les Stellungnahmen (onglet caché « antr »). */}
      <div className="chat-team-kopf" data-anker="ma-team.kopf">
        <b className="chat-team-titel">{tt("Team")}</b>
        {onMeineAntraege && <button type="button" className="btn-ghost sm" data-anker="ma-meine-antraege"
          onClick={onMeineAntraege}>📋 {tt("Meine Anträge")}</button>}
        <button type="button" className="btn-prim" data-anker="ma-einreichen" aria-expanded={offen}
          disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => setOffen((o) => !o)}>＋ {tt("Einreichen")}</button>
      </div>
      {/* MA-C2 (8 nov.) : la feuille de la maquette (team.html#ma, conversion automatique), mêmes gestes. */}
      {offen && <MaC2EinreichenBlatt nurLesen={nurLesen} onClose={() => setOffen(false)} onWahl={(e) => { setOffen(false); onWahl && onWahl(e); }} />}
    </div>
  );
}
