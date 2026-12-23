/* eslint-disable react-hooks/exhaustive-deps -- T36 : même régime qu’App.jsx (ligne 1), le corps de MsgsView y est identique */
// ============================================================
// T36 · W3 (train 38, M3.gf38) — l'écran « Mitteilungen » (Dispo ↔ MA), SORTI d'App.jsx à comportement ÉGAL.
// Le corps de la fonction est octet pour octet celui d'App.jsx l.13650–13845 (@e3803489d3, a/train38-1113) ; chaque nom libre
// se résout vers la même source. Preuves : src/__tests__/t36/e1-msgs-*, e2-msgs-*.
// Avatar, Empty, I et SchwarzesBrett restent déclarés dans App.jsx et en sont importés (cycle ESM sain : rien n'est lu à
// l'évaluation du module). App.jsx importe cet écran à la l.13650 et le réexporte à la l.13651.
// ============================================================
import { maNachrichtWeg } from "../notifications/maNachrichtGlocke.js"; import React from "react";
import { activeLocale, tt } from "../../i18n.js";
import { anrufHref } from "../../lib/kontakt.js";
import { clean, formatTel, uid } from "../../lib/format.js";
import { frage } from "../../lib/frage.js";
import { isSakraFn } from "../../lib/lohn.js";
import { DROLE_LABEL, DROLE_ORDER, TOPICS, TOPIC_C, darfSchreiben, msgTopic } from "../../lib/roles.js";
import { akteurPerson, verlaufAkteur } from "../../lib/verlauf.js";
import { dispoLeser } from "../anschlaege/logic.js";
import { chatRepository } from "../chat/repository.js";
import { pultAntwortSenden, pultAntwortZiel, pultFadenInhaber } from "../chat/pultAntwort.js";
import JosanWahl from "../gemeinsam/JosanWahl.jsx"; import MsgsZwillingPanel from "../zwillingRegler/verhalten/MsgsZwilling.jsx"; import { AnfrageAufgabenZwilling } from "../zwillingRegler/verhalten/AufgabenZwilling.jsx";
import { mitteilungGlockenId, mitteilungNotif } from "../notifications/ereignisse.js";
import { notificationsRepository } from "../notifications/repository.js";
import { INVITE_AN_MITARBEITER, themenSatz } from "../schale/mitteilung-themen.js";
import { sortiereChatListe } from "./chatListe.js";
import { ChatLeer, MaTon } from "./components/MitteilungenChatTeile.jsx";
import { eigeneNachricht } from "./eigeneNachricht.js"; import { quittungAuto } from "../../lib/quittungAuto.js";   // A3-app-T5-03, sous interrupteur AUS · G4.8 : la quittance refusée hors ligne ne boucle plus (komm:quittung_einmal_1130, même ligne : les numéros de ligne restent)
import { Avatar, Empty, I, SchwarzesBrett } from "../../legacy/App.jsx";
const {useEffect,useRef,useState}=React;

export function MsgsView({data,msgs,setMsgs,toast,topics,drole,dispoProfiles,pultFaden=null,michId=null,michName=""}){
  const[editId,setEditId]=useState(null);const[editTxt,setEditTxt]=useState("");
  // Test final 10.08 · S-127 — DÉFAUT n°51 : UNE LISTE VIDE VOULAIT DIRE
  // « TOUT ». `ROLE_TOPICS.statistiker` vaut `[]` — le cahier dit qu'il ne
  // reçoit AUCUN sujet de Mitarbeiter. Le repli lisait cette liste vide comme
  // « pas de restriction » et lui ouvrait les six sujets : mesuré à l'écran, le
  // Statistiker lisait le fil privé de FINALTEST-MA-01, arrêt maladie compris.
  //
  // `undefined` (rôle inconnu du catalogue) et `[]` (rôle qui n'a droit à rien)
  // ne sont PAS la même chose. Seul le premier mérite un repli — et il l'a
  // déjà, à l'endroit qui construit `topics` (`ROLE_TOPICS[drole] || tous`).
  const allowed=Array.isArray(topics)?topics:Object.keys(TOPICS);
  const ohneThemen=allowed.length===0;
  const vis=(m)=>allowed.includes(msgTopic(m));
  const mas=data.stammdaten.mitarbeiter;
  const[sel,setSel]=useState("");   // r363.8 · N1 : plus de pré-sélection muette du PREMIER homme du registre — sans choix conscient, rien ne part
  const[txt,setTxt]=useState("");const pultInhaber=pultFadenInhaber(pultFaden,mas);useEffect(()=>{if(pultInhaber&&pultInhaber.maId)setSel(pultInhaber.maId);},[pultInhaber&&pultInhaber.konvId,pultInhaber&&pultInhaber.maId]);   // r363.8 : un fil d'Abteilung ouvert au-dessus → la sélection suit SON propriétaire, jamais « le premier du registre »
  const[topic,setTopic]=useState(allowed[0]||"allgemein");
  const[q,setQ]=useState("");
  const[fTopic,setFTopic]=useState("");
  const[mobV,setMobV]=useState("list");
  const endRef=useRef();
  const visF=(m)=>vis(m)&&(!fTopic||msgTopic(m)===fTopic);
  const unreadOf=(id)=>msgs.filter(m=>m.maId===id&&m.from==="ma"&&!m.rd&&visF(m)).length;
  const unreadTopic=(t)=>msgs.filter(m=>m.from==="ma"&&!m.rd&&msgTopic(m)===t).length;
  const lastOf=(id)=>msgs.filter(x=>x.maId===id&&visF(x)).reduce((a,b)=>(!a||String(b.ts)>String(a.ts))?b:a,undefined);
  const list=sortiereChatListe(mas
    .filter(m=>!q||m.name.toLowerCase().includes(q.toLowerCase()))
    .map(m=>({m,u:unreadOf(m.id),last:lastOf(m.id)}))
    .filter(x=>!fTopic||x.last)
    );   // Inhaber 04.11 : wer Nachrichten hat, steht oben (chatListe.js)
  const thread=msgs.filter(m=>m.maId===sel&&vis(m)).sort((a,b)=>a.ts.localeCompare(b.ts));
  const selMa=mas.find(m=>m.id===sel);
  const quittRef=useRef(null);useEffect(()=>{if(!sel)return;if(mobV!=="thread"&&typeof window!=="undefined"&&typeof window.matchMedia==="function"&&window.matchMedia("(max-width:820px)").matches)return;/* R33 · Etappe 3 : am Telefon zeigt die Listen-Ansicht keinen Faden — nichts als gelesen markieren, was nicht gezeigt wurde */
    if(msgs.some(m=>m.maId===sel&&m.from==="ma"&&!m.rd&&vis(m))){maNachrichtWeg(msgs.filter(m=>m.maId===sel&&m.from==="ma"&&!m.rd&&vis(m)));const gelesen=m=>(m.maId===sel&&m.from==="ma"&&vis(m)?{...m,rd:true}:m);   /* G4.8 : sous komm:quittung_einmal_1130, une quittance refusée (hors ligne) ne se rejoue pas en boucle ; AUS = comme avant */
      quittungAuto(quittRef,"msgs:"+sel,msgs,msgs.map(gelesen),()=>setMsgs(p=>(p||[]).map(gelesen)));}
  },[sel,msgs,mobV]);
  useEffect(()=>{const b=endRef.current&&endRef.current.parentElement;if(b)b.scrollTop=b.scrollHeight;},[thread.length,sel]);   // Inhaber 04.11 : nur der Faden rollt ans Ende, nicht die ganze Seite (scrollIntoView zog die Seite mit)
  // 04.09.2026 (20 h 05) — PROPRIETAIRE : « les profils ne reçoivent pas de
  // notifications centrales quand ils reçoivent les messages ». Le même tort
  // vivait ici, dans l'autre sens : une Mitteilung écrite au Mitarbeiter
  // n'allumait AUCUNE cloche chez lui — il ne l'apprenait qu'en ouvrant
  // l'onglet. Le payload vient de `mitteilungNotif` (id déterministe par
  // message × personne : un renvoi ne sonne pas deux fois), et l'émission est
  // best-effort — un message écrit ne se dé-écrit pas parce qu'une cloche est
  // tombée.
  const laeute=(liste)=>{const n=(liste||[]).filter(Boolean);
    if(n.length)notificationsRepository.sendeAlle(n).catch(e=>console.warn("[msgs] notification",e));};
  const send=async()=>{const t=clean(txt);const ziel=pultAntwortZiel({pultFaden,sel,mitarbeiter:mas});if(t&&ziel.weg==="faden"){pultAntwortSenden({ziel,text:t,vonId:michId,vonName:michName,drole,schreibRechte:(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null,chat:chatRepository}).then(r=>{if(r&&!r.verboten&&!r.leer){setTxt("");}else toast&&toast(tt("Die Nachricht konnte nicht gesendet werden."),"err");}).catch(e=>{console.warn("[msgs] pult-antwort",e);toast&&toast(tt("Die Nachricht konnte nicht gesendet werden."),"err");});return;}   // r363.8 : fil d'Abteilung ouvert → la réponse va dans CE fil (chat:konv), à son propriétaire ; rien dans state:msgs
    if(!t)return;if(!sel){toast&&toast(tt("Bitte MA wählen"),"warn");return;}const ma=mas.find(m=>m.id===sel);
    const mid=uid();
    const ok=await setMsgs(p=>[...(p||[]),{id:mid,maId:sel,name:ma?.name||"",from:"dispo",von:akteurPerson(verlaufAkteur())||DROLE_LABEL[drole]||"Disposition",topic,text:t,ts:new Date().toISOString(),rd:true,rm:false}]);if(ok===false)return;   // PR-gf-c-11 : sur la valeur fraîche ; refus → ni cloche ni champ vidé
    laeute([mitteilungNotif(sel,{msgId:mid,text:t,von:akteurPerson(verlaufAkteur())||DROLE_LABEL[drole]||"Disposition",thema:TOPICS[topic]||""})]);
    setTxt("");};
  const broadcast=async()=>{const t=clean(txt);
    if(!t)return toast(tt("Erst unten den Text eingeben — er geht an ALLE Mitarbeiter"),"warn");
    // Écrire à TOUTE la maison ne se reprend pas : la boîte relit le message
    // et exige le mot. C'est l'acte que le journal a nommé en premier.
    if(!await frage({titel:tt("An ALLE Mitarbeiter senden?"),
      text:`${mas.length} ${tt("Mitarbeiter erhalten diese Mitteilung")} (${tt(TOPICS[topic])}).`,
      details:`„${t}"\n\n${tt("Eine gesendete Mitteilung kann nicht zurückgenommen werden.")}`,
      wort:tt("SENDEN"),okLabel:tt("Senden")}))return;
    const now=new Date().toISOString();
    const neue=mas.map(m=>({id:uid(),maId:m.id,name:m.name,from:"dispo",von:akteurPerson(verlaufAkteur())||DROLE_LABEL[drole]||"Disposition",topic,text:t,ts:now,rd:true,rm:false}));
    const ok=await setMsgs(p=>[...(p||[]),...neue]);if(ok===false)return;   // PR-gf-c-11 : un message arrivé pendant la question reste ; cloche et toast après le verdict
    // Une diffusion à TOUTE la maison sans cloche n'atteignait activement
    // personne : chacun devait ouvrir l'onglet pour la découvrir.
    laeute(neue.map(m=>mitteilungNotif(m.maId,{msgId:m.id,text:t,von:m.von,thema:TOPICS[topic]||""})));
    setTxt("");toast(`Broadcast an ${mas.length} Mitarbeiter gesendet`);};
  const allTopics=allowed.length===Object.keys(TOPICS).length;
  // ============================================================
  //  05.09.2026, scénario terrain S72 — LE BRETT NE SE DÉCIDE PLUS PAR
  //  `allTopics`. Mesuré à l'écran : sous Einsatzleitung, la section SCHWARZES
  //  BRETT se monte, et ni le champ « Titel » ni le bouton « Veröffentlichen »
  //  n'y paraissent — parce que `darfVerwalten` valait `allTopics`, c'est-à-dire
  //  « ce profil lit-il les SIX fils de messagerie, dont celui de la PAIE ? ».
  //  Deux questions sans rapport, une seule réponse. Le droit de publier au
  //  Brett est désormais un domaine de la matrice (`SCHREIB_BEREICHE.anschlaege`,
  //  roles.js) : lisible dans le tableau des Schreibrechte, réglable par la
  //  Geschäftsführung, et relu à l'identique par la porte du module.
  //  `allTopics` garde sa seule vraie charge : le bandeau des sujets et le
  //  bouton « 📢 An ALLE » (une diffusion dans les fils, pas un Aushang).
  // ============================================================
  const brettRechte=(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null;
  const dayKey=(ts)=>new Date(ts).toLocaleDateString(activeLocale(),{weekday:"long",day:"2-digit",month:"2-digit"});
  let lastDay="";
  return(<div className="rf-komm rf-komm-msgs"><MsgsZwillingPanel msgs={msgs} mitarbeiter={mas} weeks={data.weeks} sichtbar={vis} oeffnen={(id)=>{setSel(id);setMobV("thread");}}/><AnfrageAufgabenZwilling msgs={msgs} mitarbeiter={mas} weeks={data.weeks} sichtbar={vis} drole={drole} schreibRechte={brettRechte} toast={toast}/>
    {!allTopics&&<div className="mc-themen">
      {tt("Sichtbare Themen für deine Rolle:")} {allowed.map(t=>tt(TOPICS[t])).join(" · ")}.</div>}
    <div className="msg-toolbar mc-filter no-print">
      <button className={"tchip"+(fTopic===""?" on":"")} onClick={()=>setFTopic("")}>{tt("Alle")}</button>
      {allowed.map(t=>{const u=unreadTopic(t);
        return(<button key={t} className={"tchip"+(fTopic===t?" on":"")} style={{"--tc":TOPIC_C[t]}} onClick={()=>setFTopic(fTopic===t?"":t)}>
          <i style={{"--tc":TOPIC_C[t]}}/>{tt(TOPICS[t])}{u>0&&<b className="tchip-n">{u}</b>}</button>);})}
      <span className="grow"/>
      {allTopics&&<button className="btn-ghost sm" onClick={broadcast}>{tt("📢 An ALLE")}</button>}
    </div>
    {/* P6 : Schwarzes Brett refondé (Anschläge ciblés + Lesebestätigung).
        La direction (allTopics = Master/GF/Teamleiter) veröffentlicht & löscht. */}
    {/* Test final 11.08 · DÉFAUT n°54 — LA LECTURE ÉTAIT ENREGISTRÉE PAR RÔLE.
        L'identifiant du lecteur valait `drole:einsatzleiter` : le MÊME pour
        toute personne portant ce profil. Un avis lu par un seul Einsatzleiter
        s'affichait donc « gelesen ✓ » chez TOUS les autres — l'observation de
        Proprietaire : un avis marqué lu sans que personne (de ces personnes-là)
        n'ait cliqué. Côté Mitarbeiter l'identité était déjà la bonne (`me.id`),
        d'où l'asymétrie qui a masqué le défaut si longtemps.
        `dpAvatarId(email)` est la clé PAR PERSONNE déjà employée ailleurs dans
        l'app. Les anciennes lectures `drole:*` ne correspondent plus : un
        Dispo qui « avait lu » reverra l'avis comme non lu. C'est le bon sens du
        risque — on redemande une lecture au lieu d'en inventer une. */}
    {/* `account` n'existe PAS dans ce composant — ma première version l'a
        utilisé et a blanchi l'écran en production (ReferenceError). L'acteur
        de session, lui, est global et déjà la source d'identité du Verlauf :
        c'est LUI qui nomme chaque acte, donc c'est lui qui doit nommer une
        lecture. Repli sur le rôle uniquement hors session. */}
    <SchwarzesBrett leser={(()=>{const a=verlaufAkteur();const n=(a&&a.name)||"";const dl=dispoLeser({email:(a&&a.email)||"",name:n,drole},{dispoProfile:dispoProfiles});/* R3.3 Signatur je Person : d:E-Mail, alte d:Vorname nur wenn eindeutig */
      return {istDispo:true,drole,id:dl.id,frueher:dl.frueher,
        name:(n&&!/\S+@\S+/.test(n)?n:"")||DROLE_LABEL[drole]||"Disposition",/* AUD-D07-G2-008 : jamais l'adresse de connexion comme auteur */
        // S72 : les surcharges voyagent avec le lecteur — la porte du module
        // pose la MÊME question que cette ligne, avec les mêmes réglages.
        schreibRechte:brettRechte};})()}
      darfVerwalten={darfSchreiben("anschlaege",drole,brettRechte)} gesamtMitarbeiter={data.stammdaten.mitarbeiter.length} toast={toast}
      empfaengerQuellen={{mitarbeiter:data.stammdaten.mitarbeiter,
        droles:["master",...DROLE_ORDER],istSakra:(m)=>isSakraFn(m&&m.funktion),
        // S62 : l'annuaire des accès Disposition — il ne CHOISIT personne (la
        // Zielgruppe reste seule à dire qui est visé), il apprend seulement
        // sous quelle clé chaque bureau signe. Sans lui, « Erinnern »
        // relancerait un profil qui vient de confirmer sa lecture.
        dispoProfile:dispoProfiles}}/>
    {/* n°51 : un profil sans aucun sujet ne reçoit pas une liste vide en
        silence — on lui DIT pourquoi. Le Schwarzes Brett au-dessus et le
        Showroom restent ses canaux ; les fils des Mitarbeiter ne le sont pas. */}
    {ohneThemen
      ? <div className="sec" data-anker="statistiker-mitteilungen" data-wert={drole}><div className="sec-b"><div className="hint">
          {tt("Für dieses Profil sind keine Mitarbeiter-Themen freigegeben — die Mitteilungen der Mitarbeiter laufen über die zuständigen Profile. Aushänge am Schwarzen Brett und der Showroom stehen dir offen.")}
        </div></div></div>
      : <>
    <div className={"msgs-layout m-"+mobV}>
    <div className="msgs-list mc-liste">
      <div className="mc-suche"><input className="inp msearch" type="search" aria-label={tt("Mitarbeiter suchen")} placeholder={tt("Mitarbeiter suchen …")} value={q} onChange={e=>setQ(e.target.value)}/></div><div className="mc-leute">
      {list.map(({m,u,last})=>(
        <button key={m.id} className={"msgs-item"+(sel===m.id?" on":"")} disabled={!!pultInhaber} title={pultInhaber?tt("Antwort geht in den Faden von")+" "+pultInhaber.name:undefined} onClick={()=>{setSel(m.id);setMobV("thread");}}>
          <MaTon name={m.name}><Avatar id={m.id} name={m.name} size={36}/></MaTon>
          <span className="mi-body"><b>{m.name}{u>0?" •":""}</b>
            {last&&<em title={last?last.text:undefined}>{last?(last.from==="dispo"?"Du: ":"")+last.text:""}</em>}</span>
          <span className="mi-meta">
            {last&&<time>{new Date(last.ts).toLocaleDateString(activeLocale(),{day:"2-digit",month:"2-digit"})}</time>}
            {last&&<i className="mi-dot" style={{"--tc":TOPIC_C[msgTopic(last)]}}/>}
            {u>0&&<i className="badge">{u}</i>}</span>
        </button>))}
      {!list.length&&<div className="hint mc-keine">{tt("Keine Treffer.")}</div>}
    </div></div>
    <div className={"msg-thread"+(!sel&&!pultInhaber?" mc-ohne-wahl":"")}>{!sel&&!pultInhaber?<ChatLeer anzahl={mas.length}/>:<>
      <div className="thread-head">
        <button className="msg-back" onClick={()=>setMobV("list")} aria-label={tt("Zurück zur Liste")}>‹</button>
        {selMa&&<><MaTon name={selMa.name}><Avatar id={selMa.id} name={selMa.name} size={36}/></MaTon>
          <div className="th-info">
            <b className="th-name">{selMa.name}</b>
            <span className="th-meta">{selMa.tel?(anrufHref(selMa.tel)?<a href={anrufHref(selMa.tel)} title={tt("Anrufen")}>📞 {formatTel(selMa.tel)}</a>:formatTel(selMa.tel)):tt("kein Telefon")} · {thread.length} {tt("Nachrichten")}</span>
          </div></>}
      </div>
      <div className="bubbles">
        {thread.length?thread.map(m=>{const mine=m.from==="dispo";
          const frisch=mine&&eigeneNachricht({from:m.from,von:m.von},drole)&&(new Date()-new Date(m.ts))<30*60000;   /* A3-app-T5-03 : sous komm:nur_eigene_nachrichten="an", seul l'auteur ; AUS = comme avant */
          const dk=dayKey(m.ts);const showDay=dk!==lastDay;lastDay=dk;
          return(<React.Fragment key={m.id}>
          {showDay&&<div className="day-sep"><span>{dk}</span></div>}
          <div className={"bub"+(mine?" me":"")} data-anker="unterkunft-msgs" data-id={m.id} data-wert={msgTopic(m)}>
          <div className="bub-who">{mine?(m.von||tt("Disposition")):m.name}</div>
          {editId===m.id
            ?<span className="ist-form ed"><textarea className="inp cell chat-ta-ed" rows={2} value={editTxt} onChange={e=>setEditTxt(e.target.value)}/>
              <button className="linkbtn" onClick={()=>{const t=clean(editTxt);if(!t)return;setMsgs(p=>(p||[]).map(x=>x.id===m.id?{...x,text:t,edit:new Date().toISOString()}:x));setEditId(null);}}>OK</button>
              <button className="linkbtn" aria-label={tt("Abbrechen")} onClick={()=>setEditId(null)}>✕</button></span>
            :<div className="bub-t">{m.text}{m.edit&&<i className="fns" style={{fontSize:"var(--fs-3xs)"}}> ({tt("bearbeitet")})</i>}</div>}
          <div className="bub-m"><i className="topic-chip" style={{"--tc":TOPIC_C[msgTopic(m)]}}>{tt(TOPICS[msgTopic(m)])}</i>{new Date(m.ts).toLocaleTimeString(activeLocale(),{hour:"2-digit",minute:"2-digit"})}
            {frisch&&editId!==m.id&&<span className="msg-editbar"><button className="linkbtn" style={{marginLeft:8,fontSize:"var(--fs-xxs)"}} onClick={()=>{setEditId(m.id);setEditTxt(m.text);}}>✎ {tt("bearbeiten")}</button>
              <button className="linkbtn del" style={{fontSize:"var(--fs-xxs)"}} onClick={async()=>{if(await frage({titel:tt("Diese Nachricht löschen?"),text:String(m.text||"").slice(0,140)})){const ok=await setMsgs(p=>(p||[]).filter(x=>x.id!==m.id));const gid=ok===false?null:mitteilungGlockenId(m);if(gid)notificationsRepository.zurueckziehenAlle([gid]).catch(e=>console.warn("[msgs] Glocke der gelöschten Mitteilung",e));}}}>🗑 {tt("löschen")}</button></span>}</div>
          </div></React.Fragment>);}):<Empty quelle="state:msgs">{tt("Noch keine Nachrichten — schreib die erste.")}</Empty>}
        <div ref={endRef}/>
      </div>
      <div className="chat-input big no-print">
        <textarea className="inp chat-ta" rows={3} placeholder={pultInhaber?tt("Antwort geht in den Faden von")+" "+pultInhaber.name+" …":(sel?themenSatz(INVITE_AN_MITARBEITER,TOPICS[topic]):tt("Bitte MA wählen"))} value={txt}
          onChange={e=>setTxt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}/>
        <div className="chat-send-row">
          {allowed.length>1&&<JosanWahl className="inp tsel" value={topic} onChange={e=>setTopic(e.target.value)}>
            {allowed.map(t=><option key={t} value={t}>{tt(TOPICS[t])}</option>)}</JosanWahl>}
          <span className="grow"/>
          <button className="btn-prim sendbtn" aria-label={tt("Senden")} title={tt("Senden")} onClick={send}>{I.send}</button>
        </div>
      </div>
      {pultInhaber?<div className="chat-note" role="status">↪ {tt("Antwort geht in den Faden von")} {pultInhaber.name}</div>:(!sel?<div className="chat-note" role="status">{tt("Bitte MA wählen")}</div>:null)}<div className="chat-note">✎ {tt("Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.")}</div>
    </>}</div>
    </div>
    </>}
  </div>);
}
