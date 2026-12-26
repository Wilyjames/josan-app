// ============================================================
//  08.11.2026 · LAUF 4 · B1-r2 — M4 (rejet C.rel-k4) : le fil MA ↔ Disposition de l'onglet Team,
//  le MÊME geste que MaChat de prod (App.jsx, sendDispo) : un message
//  { id, maId, name, from:"ma", topic, text, ts, rd:false, rm:true } ajouté par setMsgs, l'avis
//  GESENDET_AN_STELLE ; à l'ouverture, les messages de la Dispo passent « lus » (rm) SEULEMENT si
//  `quittiert` (maAnsichtLesequittung(viewAs) : faux en vue empruntée). Nur-Ansicht : rien ne part.
//  Composants de chat de la palette : .mx-chat, .mx-ch-h, .mx-msgs, .mx-bm, .mx-bb, .mx-comp, .mx-sendb.
// ============================================================
import { Fragment, useEffect, useMemo, useRef, useState } from "react"; import { zeitOderLeer } from "../../lib/zeitOderLeer.js";
import { TOPICS, msgTopic, MA_ANSICHT_SPERRWORT } from "../../lib/roles.js";
import { dispoNachricht, alsGelesen, themaAbteilung, quittungFaellig, darfAendern, bearbeiten, loeschen, aendernGeste, GESPEICHERT_OFFLINE, offline, dispoSenden, fadenGlockenOffen, glockenLesen } from "./dispoFaden.js"; import { erledigtSiebenAn, problemGlockeWeg } from "../notifications/erledigtSieben1223.js"; import { maNachrichtLaeuten, maNachrichtWeg } from "../notifications/maNachrichtGlocke.js";
import { frage } from "../../lib/frage.js"; import { dossierAuditGefallen } from "../../lib/dossierAudit1219.js";
import { absageZurueckAn, istAbsageNachricht, absageGlockeZurueck } from "../notifications/absageZurueck1124.js";   // n°1065e (clé AUS)
import { abteilungIkone } from "../../lib/abteilungIkonen.js";

const g = abteilungIkone("disposition");
import { GESENDET_AN_STELLE, themenSatz } from "../schale/mitteilung-themen.js"; import { wartetInSchlange } from "../../lib/ehrlicheRueckmeldung.js"; import WartetAufNetz from "../../components/WartetAufNetz.jsx"; import { brouillonNachSenden } from "../chat/logic.js";   // Q8 (13.12) : la file dit la vérité quand le réseau tombe sans que le téléphone le sache
import I from "./Ikon.jsx"; import { activeLocale } from "../../i18n.js";
import NachrichtFeld from "./NachrichtFeld.jsx"; import NachrichtText from "./NachrichtText.jsx";   // MA-13 : le plan de semaine de la Dispo n'arrive plus en pavé brut
import TeamVollbildKnopf from "./TeamVollbild.jsx"; import { useTeamEntwurf } from "./teamEntwurf.js";
import WaEmoji from "../chat/components/WaEmoji.jsx";   // HOTFIX 10.11 (Proprietaire) : la saisie comme WhatsApp — 🙂 à gauche dans la pilule
import JosanWahl from "../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : pas de <select> natif
import { fadenAnhangVon, fadenOrt, ohneDateiname } from "../chat/teamAnhang1225.js"; import TeamAnhang from "../chat/components/TeamAnhang.jsx";   // Z3 25.12. : la photo ou le document que le bureau a envoyé
import { msgZitat, zitatLesen, zuZitat } from "../chat/msgZitat.js"; import { antwortThema, insAbteilungsFach } from "./antwortThema.js";   // 09.11 KOMM-12 : répondre à un message précis
import { lesbar } from "../wilyChat1225/post.js"; import { quittungAuto } from "../../lib/quittungAuto.js"; import "./team-kontrast-1111.css";   // G4.8 : la quittance refusée hors ligne ne boucle plus (komm:quittung_einmal_1130, même ligne : les numéros de ligne restent)   // W3-ma (M3.css-ma, 11.11) : contraste et cibles — team-b1.css est à sa borne 79/80

const SENDEN = "M2 21 23 12 2 3v7l15 2-15 2v7Z";
const tagVon = (ts) => { const d = new Date(ts); return Number.isNaN(+d) ? "" : d.toDateString(); };
const tagWort = (ts, jetzt) => { const d = new Date(ts); if (Number.isNaN(+d)) return ""; const h = new Date(jetzt); const g = new Date(h); g.setDate(g.getDate() - 1);   // mod-mateam 3 : hier au calendrier, pas « − 24 h » (changement d'heure)
  return d.toDateString() === h.toDateString() ? "Heute" : d.toDateString() === g.toDateString() ? "Gestern" : d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" }); };
const ZURUECK = "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z";

export default function DispoFaden({ me, name, msgs = [], setMsgs = null, toast = () => {}, tt = (s) => s, nurLesen = false, quittiert = true, topic: t0 = "allgemein", onZurueck = () => {}, onAbteilung = null, vb = null, glocke = null, onWily = null }) {
  const maId = me && me.id; const [txt, setTxt] = useTeamEntwurf(nurLesen || !maId ? null : "dispo:" + maId);   // t-mateam PR-ma-c-06
  const [topic, setTopic] = useState(t0);
  const [ed, setEd] = useState(null);   // G1 : { id, text } du message en cours de modification
  const [zitat, setZitat] = useState(null); const [gewaehlt, setGewaehlt] = useState(null);   // 09.11 : la réponse en cours ; la bulle touchée
  const box = useRef(null); const eingabe = useRef(null); const quitt = useRef(null);
  const [jetzt, setJetzt] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setJetzt(new Date()), 30000); return () => clearInterval(t); }, []);   // la fenêtre de 30 min se ferme d'elle-même
  const spr = activeLocale();
  useEffect(() => {
    if (setMsgs && quittungFaellig({ quittiert, maId, msgs })) quittungAuto(quitt, "dispo:" + maId, msgs, alsGelesen(msgs, maId, true), () => setMsgs((p) => alsGelesen(p, maId, true)));
  }, [msgs, maId, quittiert, setMsgs]);
  // nuit 1121 (M8.ma) : la cloche « Neue Mitteilung » des messages lus se solde avec la quittance — en tâche de fond, sous interrupteur (dispoFaden.js)
  const glockeListe = glocke && glocke.list; const glockeLesen = glocke && glocke.markGelesen; const glockeVersucht = useRef(null);
  useEffect(() => {
    if (!glockeVersucht.current) glockeVersucht.current = new Set();
    glockenLesen(fadenGlockenOffen({ quittiert, nurLesen, maId, msgs, liste: glockeListe }), glockeLesen, glockeVersucht.current);
  }, [msgs, maId, quittiert, nurLesen, glockeListe, glockeLesen]);
  const faden = (msgs || []).filter((m) => m && m.maId === maId).sort((a, b) => String(a.ts).localeCompare(String(b.ts))); const msgsGefallen = dossierAuditGefallen(["state:msgs"]); const anzahl = faden.length; useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [anzahl, maId]);   // fix:dossier_audit_1219 : state:msgs tombé (sGet, repli []) ≠ « Noch keine Nachrichten » ; AUS : aucune clé suivie · MA-TELEFON 23.12 : le fil s'ouvre sur le dernier message et suit celui qu'on écrit
  const abt = themaAbteilung(topic);
  const sendet = useRef(false);   // t-mateam PR-ma-c-02 : verrou pendant l'attente du verdict
  const senden = async () => {
    if (nurLesen) return toast(tt(MA_ANSICHT_SPERRWORT), "warn");
    // CH-03 : le Thema a son Abteilung → son fil, brouillon prérempli (rien n'est écrit ici)
    if (abt && onAbteilung && insAbteilungsFach({ abt, zitat, zitatThema: zitat && zitat.thema, topic })) { onAbteilung({ abteilungId: abt, label: TOPICS[topic], text: txt.trim() }); setTxt(""); return; }   // L7 (C47) : une réponse dans le Thema de son message reste ici (clé AUS)
    const n = dispoNachricht({ me, name, topic, text: txt, zitat });
    if (!n || !setMsgs) return; if (sendet.current) return toast(tt("Die vorige Nachricht geht noch raus. Dein Text bleibt stehen, bitte gleich noch einmal senden."), "warn");
    // t-mateam PR-ma-c-02 : le verdict d'abord — sur refus le texte reste, et un seul « NICHT gespeichert »
    await dispoSenden({ n, setMsgs, sperre: sendet, nachher: () => {
      maNachrichtLaeuten(n);   // A5 : cloche à l'Einsatzleitung (glocke:ma_nachricht_buero_1223, AUS : rien)
      setTxt((jetzt) => brouillonNachSenden(n.text, jetzt)); setZitat((z) => (z === zitat ? null : z));   // MA-TELEFON 23.12 : ce qui a été tapé pendant l'envoi reste, il était effacé sans être parti
      toast(themenSatz(offline() || wartetInSchlange("state:msgs") ? GESPEICHERT_OFFLINE : GESENDET_AN_STELLE, TOPICS[topic]));   // rev-mateam P007-4 · Q8 (13.12) : en file = « Gespeichert … sobald wieder Netz », jamais « Gesendet »
    } });
  };
  const mitWily = !!onWily, wily = (m, i) => { const thema = antwortThema(m, { themaAbteilung }); setGewaehlt(null); onWily({ text: m.text, dispo: true, von: tt("Disposition"), am: m.ts || null, vorher: faden.slice(Math.max(0, i - 12), i).map((x) => ({ text: x.text, von: x.from === "ma" ? name : "", am: x.ts || null })), chat: tt("Disposition"), senden: !thema ? null : async (t) => { const n = setMsgs && dispoNachricht({ me, name, topic: thema, text: t, zitat: msgZitat(m, name) }); return !!n && (await dispoSenden({ n, setMsgs, nachher: () => maNachrichtLaeuten(n) })) === true; } }); };   // team:wily_aus_chat_1225 : das Ergebnis geht als Antwort auf diese Nachricht, wie von Hand
  const antworten = (m) => { const z = msgZitat(m, name); if (!z) return; const th = antwortThema(m, { themaAbteilung }); setZitat({ ...z, thema: msgTopic(m) }); setGewaehlt(null); if (th) setTopic(th); if (eingabe.current) eingabe.current.focus(); };   // L7 (C47) : AUS = la règle d'hier (antwortThema)
  // G1 : même règle que l'ancien MaChat — OK enregistre (ou refuse au-delà de 30 min, texte gardé), 🗑 demande d'abord
  const speichern = () => {
    if (nurLesen || !ed || !setMsgs) return;
    // mod-mateam 3 : verdict sur les messages affichés (pas dans l'updater, que React peut différer)
    const r = aendernGeste(msgs, setMsgs, (p) => bearbeiten(p, ed.id, ed.text));
    if (r.ok) setEd(null); else if (r.grund) toast(tt(r.grund), "warn");
  };
  const weg = async (m) => {
    if (nurLesen || !setMsgs) return;
    if (!(await frage({ titel: tt("Diese Nachricht löschen?"), text: String(m.text || "").slice(0, 140) }))) return;
    // n°1065e (glocke:absage_zurueckziehen_1124, AUS) : une Absage supprimée retire sa cloche chez l'Einsatzleitung, après le verdict
    const absage = (absageZurueckAn() || erledigtSiebenAn()) && istAbsageNachricht(m); const merk = {};
    const r = aendernGeste(msgs, absage ? (u) => (merk.urteil = setMsgs(u)) : setMsgs, (p) => loeschen(p, m.id));
    if (!r.ok && r.grund) toast(tt(r.grund), "warn");
    if (r.ok && zitat && zitat.id === m.id) setZitat(null);   // mod-mateam 3 : on ne répond pas à un message qu'on vient de supprimer
    if (r.ok) { maNachrichtWeg([m]); problemGlockeWeg(m); }
    if (r.ok && absage) void absageGlockeZurueck(m, { an: true, urteil: merk.urteil });
  };
  return (
    <div className="mx-chat mx-team-dispo" data-anker="ma-team-b1.dispo" style={{ "--c": g.farbe }}>
      <div className="mx-ch-h">
        <button type="button" className="mx-ib0" aria-label={tt("Zurück")} onClick={onZurueck}><I d={ZURUECK} /></button>
        {/* FIX-TEAM 09.11 (ordre de Proprietaire : une émoticône par Abteilung, plus d'initiales) : la Disposition de la table partagée */}
        <span className="mx-cav lg" data-ikone={g.motiv} style={{ "--c": g.farbe }}><I d={g.pfad} /></span>
        <span className="mx-tx"><b>{tt("Disposition")}</b><small>{tt(TOPICS[topic])}</small></span>
        {vb && <TeamVollbildKnopf {...vb} tt={tt} stelle="fil" />}
      </div>
      <div className="mx-msgs" ref={box}>
        {/* LOT M (11.11.2026) : taper dans la saisie (txt), changer de Thema ou poser une citation ne redessine plus les bulles —
            la liste est gardée tant que rien de ce qu'une bulle lit n'a changé (messages, modification en cours, bulle touchée,
            minute des 30 min, droits, langue). Les gestes des bulles ne lisent que cela. Banc : __tests__/lot-m-dispo-frappe.test.jsx */}
        {useMemo(() => (faden.length ? faden.map((m, i) => (
          <Fragment key={m.id}>
          {/* 09.11 (Proprietaire : « plus premium ») : un séparateur par jour, et « Disposition » une fois par série, pas sur chaque bulle */}
          {tagVon(m.ts) !== (i ? tagVon(faden[i - 1].ts) : "") && <div className="mx-tag-trenner" data-anker="ma-team-b1.dispo-tag">{tagWort(m.ts, jetzt)}</div>}
          <div className={m.from === "ma" ? "mx-bm me mx-me" : "mx-bm"} data-m={m.id}>
            {m.from === "dispo" && (i === 0 || faden[i - 1].from !== "dispo" || tagVon(faden[i - 1].ts) !== tagVon(m.ts)) && <span className="mx-who">{tt("Disposition")}</span>}
            <div className="mx-bb" onClick={!nurLesen && !(ed && ed.id === m.id) ? () => setGewaehlt((x) => (x === m.id ? null : m.id)) : undefined}>
              {zitatLesen(m.zitat) && <button type="button" className="mx-zitat" onClick={(e) => { e.stopPropagation(); zuZitat(box.current, m.zitat.id); }} data-anker="ma-team-b1.dispo-zitat"><b>{zitatLesen(m.zitat).name}</b><span>{zitatLesen(m.zitat).text}</span></button>}
              {ed && ed.id === m.id ? (
                <span className="mx-txt" data-anker="ma-team-b1.dispo-ed">
                  <input value={ed.text} aria-label={tt("Nachricht bearbeiten")} onChange={(e) => setEd({ id: m.id, text: e.target.value })}
                    onKeyDown={(e) => { if (e.key === "Enter") speichern(); }} />
                  <button type="button" className="mx-mini" data-a="w-dispo-ok" onClick={speichern}>{tt("OK")}</button>
                  <button type="button" className="mx-mini" data-a="w-dispo-ed-zu" aria-label={tt("Abbrechen")} onClick={() => setEd(null)}>{"✕"}</button>
                </span>
              ) : <span className="mx-txt">{fadenAnhangVon(m.anhang) && <TeamAnhang ort={fadenOrt(maId)} id={m.anhang.id} a={m.anhang} toast={toast} />}<NachrichtText text={ohneDateiname(m.text, fadenAnhangVon(m.anhang))} tt={tt} />{m.edit && <i>{` (${tt("bearbeitet")})`}</i>}</span>}
              <span className="mx-tm2">{m.from === "ma" && <WartetAufNetz schluessel="state:msgs" id={m.id} klasse="" />}{[tt(TOPICS[msgTopic(m)]), zeitOderLeer(m.ts, (d) => d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }))].filter(Boolean).join(" · ")}</span>
              {!nurLesen && setMsgs && !(ed && ed.id === m.id) && msgZitat(m, name) && <button type="button" className="mx-mini mx-antw" data-zeigen={gewaehlt === m.id ? "ja" : undefined} data-a="w-dispo-antw" data-v={m.id}
                onClick={(e) => { e.stopPropagation(); antworten(m); }} data-anker="ma-team-b1.dispo-antworten">{"↩ "}{tt("Antworten")}</button>}
              {onWily && !nurLesen && lesbar(m, m.from === "ma") && <button type="button" className="mx-mini mx-antw" data-zeigen={gewaehlt === m.id ? "ja" : undefined} onClick={(e) => { e.stopPropagation(); wily(m, i); }} data-anker="ma-team.wily-beauftragen">{tt("Wily damit beauftragen")}</button>}
              {!nurLesen && darfAendern(m, jetzt) && !(ed && ed.id === m.id) && (
                <span className="mx-acts" data-anker="ma-team-b1.dispo-aendern">
                  <button type="button" className="mx-mini" data-a="w-dispo-ed" data-v={m.id} onClick={() => setEd({ id: m.id, text: m.text })}>{"✎ "}{tt("Bearbeiten")}</button>
                  <button type="button" className="mx-mini" data-a="w-dispo-del" data-v={m.id} onClick={() => weg(m)}>{"🗑 "}{tt("Löschen")}</button>
                </span>)}
            </div>
          </div>
          </Fragment>
        )) : <div className="mx-sysm">{msgsGefallen ? tt("Nachrichten nicht gelesen.") : tt("Noch keine Nachrichten mit der Disposition.")}</div>),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- faden vient de msgs et maId ; antworten, speichern et weg ne lisent que ces dépendances
        [msgs, msgsGefallen, maId, ed, gewaehlt, jetzt, nurLesen, setMsgs, name, tt, toast, spr, mitWily])}
      </div>
      {!nurLesen && faden.some((m) => m.from === "ma") && <div className="mx-sysm" data-anker="ma-team-b1.dispo-frist">{"✎ "}{tt("Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.")}</div>}
      {!nurLesen && abt && onAbteilung && insAbteilungsFach({ abt, zitat, zitatThema: zitat && zitat.thema, topic }) && <div className="mx-sysm" data-anker="ma-team-b1.dispo-abteilung">{tt("Geht an die Abteilung")} {tt(TOPICS[topic])}</div>}
      {nurLesen ? <div className="mx-ro">{tt(MA_ANSICHT_SPERRWORT)}</div> : (
        <>{zitat && <div className="mx-antw-band" data-anker="ma-team-b1.dispo-zitat-band"><span className="mx-tx"><b>{tt("Antwort an")} {zitat.name}</b><small>{zitat.text}</small></span>
          <button type="button" className="mx-mini" aria-label={tt("Antwort abbrechen")} onClick={() => setZitat(null)}>{"✕"}</button></div>}
        <div className="mx-comp mx-wa-comp">
          <WaEmoji onWahl={(x) => { setTxt((t) => t + x); if (eingabe.current) eingabe.current.focus(); }} />
          <JosanWahl className="mx-team-thema" value={topic} onChange={(e) => setTopic(e.target.value)} aria-label={tt("Thema")}>
            {Object.entries(TOPICS).map(([k, l]) => <option key={k} value={k}>{tt(l)}</option>)}
          </JosanWahl>
          <NachrichtFeld ref={eingabe} value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); } }} placeholder={tt("Nachricht")} aria-label={tt("Nachricht an die Disposition")} />
          <button type="button" className="mx-sendb" onClick={senden} aria-label={tt("Senden")}><I d={SENDEN} /></button>
        </div></>
      )}
    </div>
  );
}
