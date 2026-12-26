// ============================================================
//  08.11.2026 · LAUF 4 · B2 — le groupe vu par le MA (CH-06, AU-05), sur la PALETTE MA.
//  Composants : .mx-chat · .mx-ch-h · .mx-msgs · .mx-sysm · .mx-bb/.mx-who/.mx-txt/.mx-tm2 ·
//  .mx-acard + .mx-btn · .mx-comp · .mx-scrim + .mx-sheet/.mx-sh-h/.mx-sh-b/.mx-sh-f · .mx-mrow/.mx-av.
//  Ce que la palette ne dit pas : team-b2.css (jetons MA seuls). Données : maGruppeAnsicht.
//  G7 : en Unterweisung le MA lit et confirme ; la saisie est fermée et dit pourquoi.
//  « Gruppe verlassen » : inactif avec son motif tant que la RPC n'est pas là, et en Unterweisung.
// ============================================================
import { Fragment, useEffect, useRef, useState } from "react";
import { teamZitatVon } from "../chat/teamZitate.js";   // 09.11 KOMM-12 · lot ② : répondre à un message précis
import { zuZitat } from "../chat/msgZitat.js";
import { TeamB2Icon as I } from "./teamB2Icons.jsx"; import { UmfrageKarte } from "../chat/components/ChatUmfrage.jsx"; import { umfragenEinordnen } from "./gruppeUmfragen1226.js"; import { uhrzeit } from "./maGruppeAnsicht.js";
import WartendeBlasen from "../chat/components/WartendeBlasen.jsx"; import NachrichtFeld from "../maTeamB1/NachrichtFeld.jsx"; import WaEmoji from "../chat/components/WaEmoji.jsx";   // HOTFIX 10.11 (Proprietaire) : la saisie comme WhatsApp — 🙂 à gauche dans la pilule

export const SCHREIBEN_GRUND = "In einer Unterweisung schreibt nur die Disposition. Du liest und bestätigst."; const SCHREIBEN_VERWALTER = "In dieser Gruppe schreibt die Gruppenverwaltung. Du liest mit.";

export default function TeamGruppe({ ansicht: a, infoOffen = false, laeuft = null, hinweis = null,
  onZurueck = undefined, onInfo = undefined, onInfoZu = undefined, onBestaetigen = () => {},
  verlassenHinweis = null, onVerlassen = undefined, nurLesen = false, text = "", onText = null, onSenden = null, sendet = false, zitat = null, onZitat = null, wartend = [], onWily = null, umfragen = null, onWaehlen = null }) {
  const box = useRef(null); const eingabe = useRef(null); const [gewaehlt, setGewaehlt] = useState(null);
  // 18.11 1129i (c) (M6) : la cloche ouvrait le groupe en HAUT (messages anciens). Comme le fil à deux (TeamFil.jsx), la
  // liste défile d'elle-même jusqu'au dernier message — à l'ouverture et à chaque nouveau ; la liste seule, pas la page.
  const anzahl = a ? a.nachrichten.length + wartend.length : 0; const gid = a ? a.id : null; const ordnung = umfragenEinordnen(a ? a.nachrichten : [], umfragen), uZahl = umfragen instanceof Map ? umfragen.size : 0;
  const umfrage = (u) => <div key={"u" + u.id} className="mx-bm mx-b2-umf" data-anker="team.ma.gruppe.umfrage">{u.vonName && !u.eigene && <div className="mx-who">{u.vonName}</div>}<div className="mx-bb"><UmfrageKarte um={u} gesperrt={nurLesen} onWaehlen={onWaehlen} /><span className="mx-tm2">{uhrzeit(u.am)}</span></div></div>;
  useEffect(() => { const e = box.current; if (e) e.scrollTop = e.scrollHeight; }, [anzahl, gid, uZahl]);
  if (!a) return null;
  const kann = !!(onZitat && a.schreiben && onSenden && !nurLesen);
  return (
    <div className="mx-chat mx-team mx-team-gruppe" data-anker="team.ma.gruppe">
      <div className="mx-ch-h">
        <button type="button" className="mx-ib0" aria-label="Zurück" onClick={onZurueck}><I id="zurueck" /></button>
        {a.bild ? <span className="mx-cav lg mx-b2-cav-bild" data-anker="team.ma.gruppe.bild"><img src={a.bild} alt={a.name} /></span>
          : <span className="mx-cav lg mx-b2-c-muted"><I id="gruppe" /></span>}
        <span className="mx-tx"><b>{a.name}</b><small>{a.untertitel}</small></span>
        <button type="button" className="mx-ib0" aria-label="Info zur Gruppe" data-a="w-ginfo" onClick={onInfo}><I id="info" /></button>
      </div>
      <div className="mx-msgs" ref={box}>
        {a.typ === "unterweisung" && <div className="mx-sysm"><I id="schloss" />{"Gruppe der Disposition. Alle Mitglieder sehen diese Nachrichten."}</div>}
        {a.nachrichten.map((n, i) => (
          <Fragment key={n.id}>
            {n.tag && <div className="mx-sysm">{n.tag}</div>}
            {i === 0 && a.beitritt && <div className="mx-sysm"><I id="info" />{a.beitritt}</div>}
            {(ordnung.vor.get(n.id) || []).map(umfrage)}
            {(() => { const zv = kann && !n.unterweisung ? teamZitatVon({ id: n.id, wer: n.name, text: n.text, zurueckgezogen: n.zurueckgezogen }) : null, wz = !!onWily && !nurLesen && n.wer !== "Du" && !n.unterweisung && !n.zurueckgezogen && !!String(n.text || "").trim();   /* 25.12 (ZWILLING-SMART-4) : Wily fragen geht auch, wo man nur liest ; zurückschreiben nicht (senden : null) */ return (
            <div className={"mx-bm" + (n.wer === "Du" ? " me mx-me" : "")} data-mid={n.id} data-m={n.id}>
              {n.wer !== "Du" && <div className="mx-who">{n.wer}</div>}
              <div className="mx-bb" onClick={zv || wz ? () => setGewaehlt((x) => (x === n.id ? null : n.id)) : undefined}>
                {n.zitat && <button type="button" className="mx-zitat" data-weg={n.zitat.weg ? "ja" : undefined} onClick={(e) => { e.stopPropagation(); zuZitat(box.current, n.zitat.id); }} data-anker="team.ma.gruppe.zitat"><b>{n.zitat.name}</b><span>{n.zitat.text}</span></button>}
                {n.zurueckgezogen ? (
                  <span className="mx-txt"><i>{"Nachricht zurückgezogen"}</i></span>
                ) : n.unterweisung ? (
                  <div className="mx-acard">
                    <b>{n.titel}</b>
                    {n.rest && <small>{n.rest}</small>}
                    <small>{a.name}</small>
                    {n.knopf && !nurLesen && (
                      <button type="button" className="mx-btn sm pri" data-a="w-todo" data-v={n.id} disabled={laeuft === n.id}
                        onClick={() => onBestaetigen(n.id)}><I id="haken" />{"Gelesen & verstanden"}</button>
                    )}
                    {n.bestaetigt && <span className="mx-okl"><I id="haken" />{"Gelesen & verstanden · bestätigt"}</span>}
                  </div>
                ) : (
                  <span className="mx-txt">{n.text}</span>
                )}
                <span className="mx-tm2">{n.zeit}</span>
                {zv && <button type="button" className="mx-mini mx-antw" data-zeigen={gewaehlt === n.id ? "ja" : undefined} data-anker="team.ma.gruppe.antworten"
                  onClick={(e) => { e.stopPropagation(); onZitat(zv); setGewaehlt(null); if (eingabe.current) eingabe.current.focus(); }}>{"↩ Antworten"}</button>}
                {wz && <button type="button" className="mx-mini mx-antw" data-zeigen={gewaehlt === n.id ? "ja" : undefined} onClick={(e) => { e.stopPropagation(); setGewaehlt(null); onWily(n); }} data-anker="ma-team.wily-beauftragen">{"Wily damit beauftragen"}</button>}
              </div>
            </div>); })()}
          </Fragment>
        ))}
        {ordnung.ende.map(umfrage)}
        <WartendeBlasen zeilen={wartend} />
        {hinweis && <div className="mx-b2-grund" role="status">{hinweis}</div>}
      </div>
      {a.schreiben ? (
        // FIX-TEAM 09.11 · AUDIT B2 : la saisie écrit vraiment (gruppenServer.senden, comme l'ancien TeamGruppen) ;
        // fermée seulement sans geste branché ou en Nur-Ansicht.
        <>{zitat && onZitat && <div className="mx-antw-band" data-anker="team.ma.gruppe.zitat.band"><span className="mx-tx"><b>{"Antwort an "}{zitat.name}</b><small>{zitat.text}</small></span>
          <button type="button" className="mx-mini" aria-label="Antwort abbrechen" onClick={() => onZitat(null)}>{"✕"}</button></div>}
        <div className="mx-comp mx-wa-comp" data-anker="team.ma.gruppe.schreiben">
          <NachrichtFeld ref={eingabe} aria-label="Nachricht" placeholder="Nachricht" value={text} disabled={!onSenden || nurLesen}
            onChange={(e) => onText && onText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && onSenden) { e.preventDefault(); onSenden(); } }} />
          <WaEmoji gesperrt={!onSenden || nurLesen} onWahl={(x) => { if (onText) onText(String(text || "") + x); if (eingabe.current) eingabe.current.focus(); }} />
          <button type="button" className="mx-sendb" aria-label="Senden" data-a="w-gsend" disabled={!onSenden || nurLesen || sendet || !String(text).trim()}
            onClick={() => onSenden && onSenden()}><I id="senden" /></button>
        </div></>
      ) : (
        <div className="mx-ro" role="note" title={a.typ === "unterweisung" ? SCHREIBEN_GRUND : SCHREIBEN_VERWALTER}><I id="schloss" />{a.typ === "unterweisung" ? "Nur lesen · Unterweisung" : "Nur lesen · hier schreibt die Gruppenverwaltung"}</div>
      )}
      {infoOffen && <div className="mx-scrim on" onClick={onInfoZu} />}
      {infoOffen && (
        <div className="mx-sheet on" role="dialog" aria-modal="true" aria-label="Info" data-a="sheet">
          <div className="mx-sh-h">
            {a.bild ? <span className="mx-cav lg mx-b2-cav-bild" data-anker="team.ma.gruppe.bild"><img src={a.bild} alt={a.name} /></span>
          : <span className="mx-cav lg mx-b2-c-muted"><I id="gruppe" /></span>}
            <span><b>{a.name}</b><small>{a.infoUntertitel} · {a.mitgliederZahl}</small></span>
            <button type="button" className="mx-x" aria-label="Schließen" onClick={onInfoZu}><I id="zu" /></button>
          </div>
          <div className="mx-sh-b">
            <div>
              {a.mitglieder.map((m, i) => (
                <div className="mx-sub" key={m.id || i}>
                  <span className={"mx-cav t " + (m.ich ? "mx-b2-c-ich" : "mx-b2-c-info")}>{m.kuerzel}</span>
                  <span className="mx-tx"><b>{m.name}</b>{m.rolle && <small>{m.rolle}</small>}</span>
                </div>
              ))}
            </div>
            {verlassenHinweis && <div className="mx-b2-grund" role="status">{verlassenHinweis}</div>}
          </div>
          <div className="mx-sh-f">
            <button type="button" className="mx-btn line mx-b2-gefahr" data-a="w-gleave" data-v={a.id}
              aria-disabled={!a.verlassen.aktiv} title={a.verlassen.aktiv ? undefined : a.verlassen.grund} onClick={onVerlassen}>{"Gruppe verlassen"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
