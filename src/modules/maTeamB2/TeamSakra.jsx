// ============================================================
//  08.11.2026 · LAUF 4 · B2 — le Sakra-Kanal vu par le MA (CH-05, LN-01), sur la PALETTE MA.
//  Composants : .mx-chat · .mx-ch-h · .mx-msgs · .mx-sysm · .mx-bb/.mx-who/.mx-txt/.mx-tm2 · .mx-comp.
//  Épinglé, pastille du jour, lieu : team-b2.css (jetons MA seuls). Données : maSakraAnsicht.
//  Le Sakra écrit au canal ; en viewAs (nurLesen) rien ne part et la saisie dit pourquoi.
// ============================================================
import { Fragment, useRef, useState } from "react"; import { lesbar } from "../wilyChat1225/post.js"; import "../wilyChat1225/sakraKnopf.css";
import { TeamB2Icon as I } from "./teamB2Icons.jsx"; import TeamAnhang from "../chat/components/TeamAnhang.jsx"; import { FADEN_SAKRA, ohneDateiname } from "../chat/teamAnhang1225.js";   // Z3 25.12. : photo et document dans le canal
import NachrichtFeld from "../maTeamB1/NachrichtFeld.jsx"; import WaEmoji from "../chat/components/WaEmoji.jsx";   // HOTFIX 10.11 (Proprietaire) : la saisie comme WhatsApp — 🙂 à gauche dans la pilule
// MA-13 · 09.11.2026 : le MÊME rendu de message que les autres fils de Team MA
import NachrichtText from "../maTeamB1/NachrichtText.jsx"; import WartendeBlasen from "../chat/components/WartendeBlasen.jsx"; import { sakraWarten } from "../ln/sakraWarten1226.js";

export const NUR_LESEN_SENDEN = "Nur lesen: Aus dieser Ansicht wird nichts gesendet.";

export default function TeamSakra({ ansicht: a, text = "", laeuft = false, hinweis = null, nurLesen = false, nurMitlesen = null,
  wartend = [], datei = null, onDatei = null, onText = () => {}, onSenden = () => {}, onZurueck = undefined, onWily = null }) {
  const wahl = useRef(null), [gewaehlt, setGewaehlt] = useState(null);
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
        {a.nachrichten.map((n) => { const wz = !!onWily && !nurLesen && lesbar(n, n.mein); return (   /* 25.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) */
          <Fragment key={n.id}>
            {n.tag && <div className="mx-sysm">{n.tag}</div>}
            <div className={"mx-bm" + (n.mein ? " me mx-me" : "")} data-mid={n.id}>
              {!n.mein && n.erste && <div className="mx-who" style={{ color: n.farbe }}>{n.wer}{n.rolle && <small>{" · " + n.rolle}</small>}</div>}
              <div className="mx-bb" onClick={wz ? () => setGewaehlt((x) => (x === n.id ? null : n.id)) : undefined}>
                <span className="mx-txt">{(n.anhaenge || []).map((x) => <TeamAnhang key={x.id} ort={FADEN_SAKRA} id={x.id} a={x} />)}<NachrichtText text={ohneDateiname(n.text, (n.anhaenge || [])[0])} /></span>
                {n.bezug && <span className="mx-b2-ort"><I id="ort" />{n.bezug}</span>}
                <span className="mx-tm2">{n.zeit}</span>
                {wz && <button type="button" className="mx-mini mx-antw" data-zeigen={gewaehlt === n.id ? "ja" : undefined} onClick={(e) => { e.stopPropagation(); setGewaehlt(null); onWily(n); }} data-anker="ma-team.wily-beauftragen">{"Wily damit beauftragen"}</button>}
              </div>
            </div>
          </Fragment>); })}
        <WartendeBlasen zeilen={wartend} liste={sakraWarten} />{hinweis && <div className="mx-b2-grund" role="status">{hinweis}</div>}
      </div>
      {nurLesen ? (
        <div className="mx-ro" role="note" title={NUR_LESEN_SENDEN}><I id="schloss" />{"Nur lesen · aus dieser Ansicht wird nichts gesendet"}</div>
      ) : nurMitlesen ? <div className="mx-ro" role="note" data-anker="team.sakra.nur-mitlesen"><I id="schloss" />{nurMitlesen}</div> : (
      <>{datei && <div className="tanh-band" data-anker="team.sakra.anhang.band"><span><b>{"Anhang"}</b> <small>{datei.name}</small></span>
        <button type="button" aria-label="Anhang entfernen" disabled={laeuft} onClick={() => onDatei(null)}>{"✕"}</button></div>}
      <form className="mx-comp mx-wa-comp" onSubmit={(e) => { e.preventDefault(); if ((text.trim() || datei) && !nurLesen) onSenden(text); }}>
        <WaEmoji gesperrt={gesperrt} onWahl={(x) => onText(String(text || "") + x)} />
        <NachrichtFeld value={text} onChange={(e) => onText(e.target.value)} disabled={gesperrt} aria-label="Nachricht"
          title={nurLesen ? NUR_LESEN_SENDEN : undefined} placeholder={nurLesen ? "Nur lesen" : "Nachricht"} />
        {onDatei && <><button type="button" className="mx-ib0 mx-wa-klammer" aria-label="Foto oder Dokument anhängen" title="Foto oder Dokument anhängen" disabled={gesperrt} onClick={() => wahl.current && wahl.current.click()} data-anker="team.sakra.anhang"><I id="klammer" /></button>
          <input ref={wahl} type="file" hidden data-anker="team.sakra.datei" onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) onDatei(f); e.target.value = ""; }} /></>}
        <button type="submit" className="mx-sendb" aria-label="Senden" disabled={gesperrt || !(text.trim() || datei)}><I id="senden" /></button>
      </form></>
      )}
    </div>
  );
}
