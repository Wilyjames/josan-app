// ============================================================
//  08.11.2026 · LAUF 4 · B1-r2 — M4 (rejet C.rel-k4) : le fil MA ↔ Disposition de l'onglet Team,
//  le MÊME geste que MaChat de prod (App.jsx, sendDispo) : un message
//  { id, maId, name, from:"ma", topic, text, ts, rd:false, rm:true } ajouté par setMsgs, l'avis
//  GESENDET_AN_STELLE ; à l'ouverture, les messages de la Dispo passent « lus » (rm) SEULEMENT si
//  `quittiert` (maAnsichtLesequittung(viewAs) : faux en vue empruntée). Nur-Ansicht : rien ne part.
//  Composants de chat de la palette : .mx-chat, .mx-ch-h, .mx-msgs, .mx-bm, .mx-bb, .mx-comp, .mx-sendb.
// ============================================================
import { useEffect, useState } from "react";
import { TOPICS, msgTopic, MA_ANSICHT_SPERRWORT } from "../../lib/roles.js";
import { dispoNachricht, alsGelesen, themaAbteilung, quittungFaellig } from "./dispoFaden.js";
import { GESENDET_AN_STELLE, themenSatz } from "../schale/mitteilung-themen.js";
import I from "./Ikon.jsx";
import JosanWahl from "../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : pas de <select> natif

const SENDEN = "M2 21 23 12 2 3v7l15 2-15 2v7Z";
const ZURUECK = "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z";

export default function DispoFaden({ me, name, msgs = [], setMsgs = null, toast = () => {}, tt = (s) => s, nurLesen = false, quittiert = true, topic: t0 = "allgemein", onZurueck = () => {}, onAbteilung = null }) {
  const [txt, setTxt] = useState("");
  const [topic, setTopic] = useState(t0);
  const maId = me && me.id;
  useEffect(() => {
    if (setMsgs && quittungFaellig({ quittiert, maId, msgs })) setMsgs((p) => alsGelesen(p, maId, true));
  }, [msgs, maId, quittiert, setMsgs]);
  const faden = (msgs || []).filter((m) => m && m.maId === maId).sort((a, b) => String(a.ts).localeCompare(String(b.ts)));
  const abt = themaAbteilung(topic);
  const senden = () => {
    if (nurLesen) return toast(tt(MA_ANSICHT_SPERRWORT), "warn");
    // CH-03 : le Thema a son Abteilung → son fil, brouillon prérempli (rien n'est écrit ici)
    if (abt && onAbteilung) { onAbteilung({ abteilungId: abt, label: TOPICS[topic], text: txt.trim() }); setTxt(""); return; }
    const n = dispoNachricht({ me, name, topic, text: txt });
    if (!n || !setMsgs) return;
    setMsgs((p) => [...(p || []), n]);
    setTxt("");
    toast(themenSatz(GESENDET_AN_STELLE, TOPICS[topic]));
  };
  return (
    <div className="mx-chat mx-team-dispo" data-anker="ma-team-b1.dispo">
      <div className="mx-ch-h">
        <button type="button" className="mx-ib0" aria-label={tt("Zurück")} onClick={onZurueck}><I d={ZURUECK} /></button>
        <span className="mx-cav t lg mx-team-c-ok">{"DI"}</span>
        <span className="mx-tx"><b>{tt("Disposition")}</b><small>{tt(TOPICS[topic])}</small></span>
      </div>
      <div className="mx-msgs">
        {faden.length ? faden.map((m) => (
          <div key={m.id} className={m.from === "ma" ? "mx-bm me mx-me" : "mx-bm"}>
            {m.from === "dispo" && <span className="mx-who">{tt("Disposition")}</span>}
            <div className="mx-bb"><span className="mx-txt">{m.text}</span>
              <span className="mx-tm2">{tt(TOPICS[msgTopic(m)])} · {new Date(m.ts).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span></div>
          </div>
        )) : <div className="mx-sysm">{tt("Noch keine Nachrichten mit der Disposition.")}</div>}
      </div>
      {!nurLesen && abt && onAbteilung && <div className="mx-sysm" data-anker="ma-team-b1.dispo-abteilung">{tt("Geht an die Abteilung")} {tt(TOPICS[topic])}</div>}
      {nurLesen ? <div className="mx-ro">{tt(MA_ANSICHT_SPERRWORT)}</div> : (
        <div className="mx-comp">
          <JosanWahl className="mx-team-thema" value={topic} onChange={(e) => setTopic(e.target.value)} aria-label={tt("Thema")}>
            {Object.entries(TOPICS).map(([k, l]) => <option key={k} value={k}>{tt(l)}</option>)}
          </JosanWahl>
          <input value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") senden(); }} placeholder={tt("Nachricht an die Disposition")} aria-label={tt("Nachricht an die Disposition")} />
          <button type="button" className="mx-sendb" onClick={senden} aria-label={tt("Senden")}><I d={SENDEN} /></button>
        </div>
      )}
    </div>
  );
}
