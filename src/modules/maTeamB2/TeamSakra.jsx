// ============================================================
//  08.11.2026 · LAUF 4 · B2 — le Sakra-Kanal vu par le MA (CH-05, LN-01), sur la PALETTE MA.
//  Composants : .mx-chat · .mx-ch-h · .mx-msgs · .mx-sysm · .mx-bb/.mx-who/.mx-txt/.mx-tm2 · .mx-comp.
//  Épinglé, pastille du jour, lieu : team-b2.css (jetons MA seuls). Données : maSakraAnsicht.
//  Le Sakra écrit au canal ; en viewAs (nurLesen) rien ne part et la saisie dit pourquoi.
// ============================================================
import { Fragment } from "react";
import { TeamB2Icon as I } from "./teamB2Icons.jsx";
import WaEmoji from "../chat/components/WaEmoji.jsx";   // HOTFIX 10.11 (le propriétaire) : la saisie comme WhatsApp — 🙂 à gauche dans la pilule
// MA-13 · 09.11.2026 : le MÊME rendu de message que les autres fils de Team MA
import NachrichtText from "../maTeamB1/NachrichtText.jsx";

export const NUR_LESEN_SENDEN = "Nur lesen: Aus dieser Ansicht wird nichts gesendet.";

export default function TeamSakra({ ansicht: a, text = "", laeuft = false, hinweis = null, nurLesen = false,
  onText = () => {}, onSenden = () => {}, onZurueck = undefined }) {
  if (!a) return null;
  const gesperrt = nurLesen || laeuft;
  return (
    <div className="mx-chat mx-team mx-team-sakra" data-anker="team.ma.sakra">
      <div className="mx-ch-h">
        <button type="button" className="mx-ib0" aria-label="Zurück" onClick={onZurueck}><I id="zurueck" /></button>
        <span className="mx-cav lg mx-b2-c-lila"><I id="gruppe" /></span>
        <span className="mx-tx"><b>{a.name}</b><small>{a.untertitel}</small></span>
      </div>
      {a.pin && <div className="mx-cbar"><I id="pin" /><span><b>{"Angeheftet "}</b>{a.pin}</span></div>}
      <div className="mx-msgs">
        <div className="mx-sysm"><I id="schloss" />{a.hinweis}</div>
        {a.nachrichten.map((n) => (
          <Fragment key={n.id}>
            {n.tag && <div className="mx-sysm">{n.tag}</div>}
            <div className={"mx-bm" + (n.mein ? " me mx-me" : "")} data-mid={n.id}>
              {!n.mein && n.erste && <div className="mx-who" style={{ color: n.farbe }}>{n.wer}{n.rolle && <small>{" · " + n.rolle}</small>}</div>}
              <div className="mx-bb">
                <span className="mx-txt"><NachrichtText text={n.text} /></span>
                {n.bezug && <span className="mx-b2-ort"><I id="ort" />{n.bezug}</span>}
                <span className="mx-tm2">{n.zeit}</span>
              </div>
            </div>
          </Fragment>
        ))}
        {hinweis && <div className="mx-b2-grund" role="status">{hinweis}</div>}
      </div>
      {nurLesen ? (
        <div className="mx-ro" role="note" title={NUR_LESEN_SENDEN}><I id="schloss" />{"Nur lesen · aus dieser Ansicht wird nichts gesendet"}</div>
      ) : (
      <form className="mx-comp mx-wa-comp" onSubmit={(e) => { e.preventDefault(); if (text.trim() && !nurLesen) onSenden(text); }}>
        <WaEmoji gesperrt={gesperrt} onWahl={(x) => onText(String(text || "") + x)} />
        <input type="text" value={text} onChange={(e) => onText(e.target.value)} disabled={gesperrt} aria-label="Nachricht"
          title={nurLesen ? NUR_LESEN_SENDEN : undefined} placeholder={nurLesen ? "Nur lesen" : "Nachricht"} />
        <button type="submit" className="mx-sendb" aria-label="Senden" disabled={gesperrt || !text.trim()}><I id="senden" /></button>
      </form>
      )}
    </div>
  );
}
