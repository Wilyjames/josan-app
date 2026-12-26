// ============================================================
//  08.11.2026 · LAUF 4 · B1-r3 — (b) le FIL OUVERT de l'onglet Team, sur la PALETTE MA
//  (.mx-chat, .mx-ch-h, .mx-msgs, .mx-bm/.mx-bm.me, .mx-who, .mx-bb/.mx-txt/.mx-tm2, .mx-fatt, .mx-comp, .mx-sendb, .mx-ro, .mx-sysm).
//  Les MÊMES portes que ChatFil de prod (MaChatSchichten.jsx), sans recopier de règle :
//   CH-07 chatRepository.alsGelesen(konvId, michId) à l'ouverture et à chaque nouveau message — JAMAIS en Nur-Ansicht ;
//   CH-08 useReaktionen + ReaktionenUnter (gesperrt en Nur-Ansicht / archivé / retiré) ;
//   CH-10 ChatAnhang (pièce jointe ouverte en DateiVorschau) ; l'envoi d'une pièce : prepFile + saveFile, une rédaction = un fichier (R16) ;
//   envoi : konv.senden({ text, dateiId, dateiName, baustelle, sendeSchluessel }, { nurLesen }) + sendeGelungen + brouillonNachSenden.
//  DÉCIDÉ : CRÉER une Umfrage ou un Termin, Korrektur/Zurückziehen et la feuille « Anträge & Belege » restent dans
//  ChatFil de prod, ouvert par « Alle Funktionen » (onVoll) — parce que les recopier ici doublerait des règles
//  (R6, MJ-V2/V3, t-3) ; le plus réversible : rien n'est perdu, la palette porte le fil de tous les jours.
// ============================================================
import { memo, useEffect, useRef, useState } from "react"; import { abteilungWofuer } from "../ma-design/infoSatz.js";
import { useKonversation } from "../chat/hooks.js";
import { chatRepository } from "../chat/repository.js";
import { neuerSendeSchluessel, sendeGelungen, brouillonNachSenden } from "../chat/logic.js"; import { sendeFehlerText } from "../chat/sendeFehler.js";
import { useReaktionen } from "../chat/useReaktionen.js";
import ReaktionenUnter from "../chat/components/Reaktionen.jsx";
import ChatAnhang from "../chat/components/ChatAnhang.jsx";
import WaEmoji from "../chat/components/WaEmoji.jsx";   // HOTFIX 10.11 (Proprietaire) : la saisie comme WhatsApp — 🙂 à gauche dans la pilule
import DateiVorschau from "../../components/DateiVorschau.jsx";
import { prepFile, saveFile } from "../../lib/files.js";
import { MA_ANSICHT_SPERRWORT } from "../../lib/roles.js";
import { activeLocale } from "../../i18n.js";
import I from "./Ikon.jsx";
import NachrichtFeld from "./NachrichtFeld.jsx"; import NachrichtText from "./NachrichtText.jsx";   // MA-13 : *gras*, liens courts, longs messages repliés
import TeamVollbildKnopf from "./TeamVollbild.jsx";
import { namenDesFadens, useChatDiktat } from "../chat/diktat/useChatDiktat.js"; import { ChatDiktatKnopf, ChatDiktatZeile } from "../chat/diktat/ChatDiktat.jsx"; import SpracheAufnahme from "../chat/components/ChatSprache.jsx";   // t-mateam · Team point 3 : le vocal côté Mitarbeiter, dans le fil de Team
import { lesbar } from "../wilyChat1225/post.js"; import SpracheInhalt from "./SpracheInhalt.jsx"; import { teamSpracheSenden } from "./teamSprache.js";
import "./team-sprache.css";
// A5 (23.12) : la carte d'une Umfrage / d'un Termin se touche ICI — avant, la bulle ne montrait que « 📊 Umfrage: … », sans réponse à toucher
// (il fallait deviner « Alle Funktionen »). Mêmes cartes, mêmes crochets que ChatFil ; créer reste dans « Alle Funktionen ».
import { UmfrageKarte } from "../chat/components/ChatUmfrage.jsx"; import { useUmfragen } from "../chat/useUmfragen.js";
import { TerminKarte } from "../chat/components/ChatTermin.jsx"; import { useTermine } from "../chat/useTermine.js";
import { nachAbschlussRest, nachAbschlussText } from "../chat/nachAbschluss.js";   // T11 (12.11) : derrière read_from["chat:nach_abschluss"] = "ein"
import { useTeamEntwurf } from "./teamEntwurf.js"; import { entwurfPerson } from "./entwurfPerson.js";   // AUDIT2-1113 : brouillon par personne (interrupteur)
import { IKONE } from "./teamIkonen.js"; import WartetAufNetz from "../../components/WartetAufNetz.jsx";   // MA-TELEFON 23.12 : la bulle dit qu'elle attend
import { abteilungIkone } from "../../lib/abteilungIkonen.js";
import "./team-kontrast-1111.css";   // W3-ma (M3.css-ma, 11.11) : contraste et cibles — team-b1.css est à sa borne 79/80

const SENDEN = "M2 21 23 12 2 3v7l15 2-15 2v7Z";
const KAMERA = "M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM9 2 7.2 4H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3.2L15 2H9Zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10Z";
const ZURUECK = "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z";
const KLAMMER = "M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5Z";
const MEHR = "M6 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z";
const zeit = (ts) => { const d = new Date(ts); return Number.isNaN(+d) ? "" : d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }); };

// LOT M (11.11.2026) — UNE BULLE NE SE REDESSINE QUE SI ELLE CHANGE. Mesuré (scripts/lot-m/ma-onglets-messen.mjs --faden 300,
// téléphone, CPU ×4) : la saisie vit dans TeamFil, donc CHAQUE frappe redessinait les 300 bulles du fil (texte habillé, pièces
// jointes, réactions) — 132 ms par frappe, 21 tâches longues pour 20 lettres. La bulle est la même qu'avant, mot pour mot ; elle est
// seulement gardée tant que son message, ses réactions (rk.von rend la même liste tant que la carte n'a pas bougé), sa barre
// ouverte ou fermée, ses gestes et la langue (spr : tt garde son identité quand la langue change) sont les mêmes. Banc : __tests__/lot-m-fil-frappe.test.jsx
const rkVon = (rk, id) => (typeof rk.von === "function" ? rk.von(id) : null);
const gleicheBulle = (a, b) => a.m === b.m && a.mine === b.mine && a.zu === b.zu && a.tt === b.tt && a.spr === b.spr && a.onOpen === b.onOpen
  && a.um === b.um && a.ter === b.ter && a.rk.aus === b.rk.aus && a.rk.gesten === b.rk.gesten && a.rk.waehlen === b.rk.waehlen
  && rkVon(a.rk, a.m.id) === rkVon(b.rk, b.m.id) && (a.rk.offen === a.m.id) === (b.rk.offen === b.m.id) && a.onWily === b.onWily && a.gewaehlt === b.gewaehlt;
const TeamFilNachricht = memo(function TeamFilNachricht({ m, mine, zu, rk, tt, onOpen, um = null, ter = null, gesten = null, onKarte = null, kvKey, onWily = null, gewaehlt = false, onWahl = null }) {
  return (
    <div data-anker={"ma-team-b1.nachricht." + m.id} className={mine ? "mx-bm me" : "mx-bm"} {...rk.gesten(m.id, zu)}>
      {!mine && <span className="mx-who">{m.vonName}</span>}
      <div className="mx-bb" onClick={onWily && onWahl && lesbar(m, mine) ? () => onWahl((x) => (x === m.id ? null : m.id)) : undefined}>
        {m.dateiId ? <span className="mx-fatt"><ChatAnhang dateiId={m.dateiId} name={m.dateiName} tt={tt} onOpen={onOpen} /></span>
          : (m.dateiName && <span className="mx-fatt"><I d={KLAMMER} />{m.dateiName}</span>)}
        <span className="mx-txt">{m.sprache && m.sprache.id ? <SpracheInhalt m={m} tt={tt} onWily={mine || zu ? null : onWily} /> : m.zurueckgezogen ? tt("Gelöscht")
          : um ? <UmfrageKarte um={um} tt={tt} gesperrt={zu} onWaehlen={gesten.waehlen} onSchliessen={gesten.schliessen} />
          : ter ? <TerminKarte termin={ter} tt={tt} gesperrt={zu} onZusagen={gesten.zusagen} onAbsagen={gesten.absagen} /> : <NachrichtText text={m.text} tt={tt} />}</span>{!zu && onKarte && !um && !ter && (m.umfrageId || m.terminId) ? <button type="button" className="mx-btn line sm" data-anker="ma-team-b1.karte-antworten" onClick={onKarte}>{tt(m.umfrageId ? "Abstimmen" : "Zusagen")}</button> : null}
        <span className="mx-tm2">{mine && <WartetAufNetz schluessel={kvKey} id={m.id} liste="messages" klasse="" />}{zeit(m.ts || m.zeit)}</span>
      </div>
      {onWily && !zu && gewaehlt && lesbar(m, mine) && !m.sprache && !m.umfrageId && !m.terminId && <button type="button" className="mx-mini" onClick={(e) => { e.stopPropagation(); onWily(m); }} data-anker="ma-team.wily-beauftragen">{tt("Wily damit beauftragen")}</button>}
      <ReaktionenUnter rk={rk} id={m.id} tt={tt} gesperrt={zu} />
    </div>
  );
}, gleicheBulle);

export default function TeamFil({ aktiv, name, michId, tt = (s) => s, nurLesen = false, onZurueck = () => {}, onVoll = null, onDirekt = null, repo = chatRepository, vb = null, onWily = null }) {
  const { schicht, art, abteilung, partner } = aktiv;
  // T11 : EIN, un fil terminé s'écrit encore N jours (bandeau « noch X Tage ») ; AUS, nachAbschlussRest rend null : `archiviert` = aktiv.archiviert
  const nachRest = aktiv.archiviert ? nachAbschlussRest(aktiv.konvId) : null;
  const archiviert = !!aktiv.archiviert && !(nachRest != null && nachRest >= 0);
  const konv = useKonversation(aktiv.konvId, michId, { michName: name });
  const rk = useReaktionen(aktiv.konvId, { aus: !aktiv.konvId, stand: konv.list.length, ichName: name, nurLesen });   // CH-08
  const [txt, setTxt] = useTeamEntwurf(nurLesen ? null : "konv:" + aktiv.konvId + entwurfPerson(michId), aktiv.vorlage || "");   // t-mateam PR-ma-c-06 : le brouillon survit au changement d'onglet
  const [anhang, setAnhang] = useState(null);
  const [busy, setBusy] = useState(false);
  const [vorschau, setVorschau] = useState(null);
  const [hinweis, setHinweis] = useState(null);
  const schluesselRef = useRef(null);
  const anhangRef = useRef(null);
  const dateiRef = useRef(null); const kameraRef = useRef(null);
  const endRef = useRef(null); const feldRef = useRef(null); const dikt = useChatDiktat({ setText: setTxt, feld: () => feldRef.current, faden: aktiv.konvId, mitarbeiter: true, namen: () => namenDesFadens(aktiv, name) });
  // t-mateam · Team point 3 : la prise vocale (SpracheAufnahme) ; pendant la prise, la saisie s'efface (comme ChatFil)
  const spracheIdRef = useRef(null); const [sprachPhase, setSprachPhase] = useState("bereit");
  const nimmtAuf = ["startet", "nimmt-auf", "stoppt", "fertig"].includes(sprachPhase);
  const spracheSenden = (e) => teamSpracheSenden(e, { aktiv, konv, nurLesen, archiviert, idRef: spracheIdRef });
  const anzahl = konv.list.length; const spr = activeLocale();
  // A5 : lues seulement si le fil porte une Umfrage / un Termin (sinon aucune requête) ; un refus se dit sous le fil
  const objektFehler = (e) => setHinweis("fehler:" + (e && e.code === "42501" ? "Dafür fehlt die Berechtigung." : "Das hat nicht geklappt — bitte erneut versuchen."));
  const um = useUmfragen(aktiv.konvId, { aus: !konv.list.some((m) => m.umfrageId), stand: anzahl, ichName: name, nurLesen, onFehler: objektFehler });
  const ter = useTermine(aktiv.konvId, { aus: !konv.list.some((m) => m.terminId), stand: anzahl, ichName: name, nurLesen, onFehler: objektFehler });
  const gesten = { waehlen: um.waehlen, schliessen: um.schliessen, zusagen: ter.zusagen, absagen: ter.absagen };
  // CH-07 : la quittance de lecture — comme ChatFil, absorbée si le serveur la refuse ; jamais en Nur-Ansicht
  useEffect(() => { if (nurLesen) return; repo.alsGelesen(aktiv.konvId, michId).catch((e) => console.warn("[team] alsGelesen", e)); }, [aktiv.konvId, michId, anzahl, nurLesen, repo]);
  useEffect(() => { const e = endRef.current; if (e && e.parentElement) e.parentElement.scrollTop = e.parentElement.scrollHeight; }, [anzahl]);

  const senden = async () => {
    const t = txt.trim();
    if (nurLesen || (!t && !anhang) || archiviert || busy) return;
    setBusy(true);
    if (!schluesselRef.current) schluesselRef.current = neuerSendeSchluessel(aktiv.konvId, michId);
    try {
      let dateiId = null, dateiName = null;
      if (anhang) {
        if (!anhangRef.current) {
          const pf = await prepFile(anhang, 1600);
          const neuId = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "chat-" + Date.now();
          await saveFile(neuId, pf);
          anhangRef.current = { dateiId: neuId, dateiName: pf.name };
        }
        ({ dateiId, dateiName } = anhangRef.current);
      }
      const r = await konv.senden({ text: t, dateiId, dateiName,
        baustelle: art === "abteilung" ? (abteilung && abteilung.label) || "" : (schicht && schicht.baustelle) || "",
        sendeSchluessel: schluesselRef.current }, { nurLesen });
      const v = sendeGelungen(r);
      if (v.gesendet) {
        setTxt((jetzt) => brouillonNachSenden(t, jetzt));
        setAnhang((jetzt) => (jetzt === anhang ? null : jetzt));
        setHinweis(null); schluesselRef.current = null; anhangRef.current = null;
      } else setHinweis(v.grund === "archiviert" ? "archiviert" : "nurLesen");
    } catch (e) { console.warn("[team] senden", e); setHinweis("fehler:" + sendeFehlerText(e)); }   // audit2 F3 : l'échec se dit sous le fil, le brouillon reste
    setBusy(false);
  };

  // FIX-TEAM 09.11 (B1) : un fil « direkt » porte le nom du collègue, sous-titre « Privat · <Baustelle> »
  const titel = art === "abteilung" ? (abteilung && abteilung.label) || "" : art === "direkt" ? (partner && partner.name) || "" : (schicht && schicht.baustelle) || "";
  // 25.12 (ZWILLING-SMART-4, team:wily_aus_chat_1225) : même porte que la saisie, sa propre clé d'envoi ; la fonction garde son identité, les bulles ne se redessinent pas
  const wilyRuf = useRef(null); const [gewaehlt, setGewaehlt] = useState(null);
  const [wily] = useState(() => (m) => { if (wilyRuf.current) wilyRuf.current(m); });
  useEffect(() => { wilyRuf.current = (m) => { const i = konv.list.indexOf(m), schluessel = neuerSendeSchluessel(aktiv.konvId, michId); onWily({ text: m.text, von: m.vonName || "", am: m.ts || m.zeit || null, vorher: konv.list.slice(Math.max(0, i - 12), Math.max(0, i)).map((x) => ({ text: x.text, von: x.vonName || "", am: x.ts || null })), chat: titel, ...(art === "abteilung" || art === "direkt" ? {} : { an: { zahl: null } }),
    senden: async (t) => sendeGelungen(await konv.senden({ text: t, dateiId: null, dateiName: null, baustelle: art === "abteilung" ? (abteilung && abteilung.label) || "" : (schicht && schicht.baustelle) || "", sendeSchluessel: schluessel }, { nurLesen })).gesendet === true }); }; });
  const gesperrt = nurLesen || !!archiviert;
  // FIX-TEAM 09.11 : l emoticone de l Abteilung (table partagee src/lib/abteilungIkonen.js) dans l en-tete du fil
  // FIX-TEAM 09.11 (A 01:32Z, finesse) : la Baustelle (et le fil privé) ont aussi leur disque plein, comme dans la liste —
  // avant, une maison pâle sur fond pâle, presque invisible (clair et sombre).
  const g = art === "abteilung" ? abteilungIkone((abteilung && abteilung.id) || "")
    : { farbe: art === "direkt" ? "var(--mx-team-alle)" : "var(--mx-team-bau)", pfad: art === "direkt" ? IKONE.gruppe : IKONE.bau, motiv: art === "direkt" ? "Privat" : "Baustelle" };
  return (
    <div className="mx-chat mx-team-fil" data-anker="ma-team-b1.fil" data-konv={aktiv.konvId} style={{ "--c": g.farbe }}>
      <div className="mx-ch-h">
        <button type="button" className="mx-ib0" data-a="w-back" aria-label={tt("Zurück")} onClick={onZurueck}><I d={ZURUECK} /></button>
        <span className="mx-cav" data-ikone={g.motiv} style={{ "--c": g.farbe }}><I d={g.pfad} /></span>
        <span className="mx-tx"><b>{titel}</b><small>{art === "abteilung" ? tt(abteilungWofuer(abteilung && abteilung.id)) : art === "direkt" ? [tt("Privat"), schicht && schicht.baustelle].filter(Boolean).join(" · ") : tt("Baustellen-Chat")}</small></span>
        {vb && <TeamVollbildKnopf {...vb} tt={tt} stelle="fil" />}
        {onVoll && <button type="button" className="mx-ib0" data-a="w-voll" aria-label={tt("Alle Funktionen")} title={tt("Alle Funktionen")} onClick={onVoll}><I d={MEHR} /></button>}
      </div>
      {/* FIX-TEAM 09.11 · AUDIT B1 (A 00:35Z) : les pastilles d'équipe de l'ancien fil (MaChatSchichten « Privat schreiben ») —
          un collègue = un fil privat (onDirekt → chatRepository.direktOeffnen). Absentes en Nur-Ansicht et sur un fil archivé. */}
      {art === "gruppe" && onDirekt && !gesperrt && schicht && (schicht.team || []).length > 0 && (
        <div className="mx-tseg mx-team-kollegen" data-anker="ma-team-b1.kollegen" aria-label={tt("Privat schreiben")}>
          {schicht.team.map((n) => (
            <button key={n} type="button" data-a="w-direkt" data-v={n} title={tt("Privat schreiben")} onClick={() => onDirekt(schicht, n)}>
              <span aria-hidden="true">{"✉"}</span>{String(n).split(" ")[0]}
            </button>))}
        </div>)}
      <div className="mx-msgs">
        {anzahl ? konv.list.map((m) => {
          const mine = m.vonId ? m.vonId === michId : (!!name && m.vonName === name);   // S099-4 : l'id tranche, le nom n'est qu'un repli
          return <TeamFilNachricht key={m.id} m={m} mine={mine} zu={gesperrt || !!m.zurueckgezogen} rk={rk} tt={tt} spr={spr} onOpen={setVorschau}
            um={m.umfrageId ? um.von(m.umfrageId) : null} ter={m.terminId ? ter.von(m.terminId) : null} gesten={gesten} onKarte={onVoll} kvKey={"chat:konv:" + aktiv.konvId} onWily={onWily && !gesperrt ? wily : null} gewaehlt={gewaehlt === m.id} onWahl={onWily && !gesperrt ? setGewaehlt : null} />;
        }) : konv.gefallen ? <div className="mx-tempty" data-anker="ma-team-b1.fil-nicht-gelesen"><b>{tt("Nachrichten nicht gelesen.")}</b></div> : konv.laedt ? <div className="mx-sysm" role="status">{tt("Wird geladen …")}</div> : /* fix:dossier_audit_1219 · FIX-TEAM 09.11 (Proprietaire : fil Einsatzleitung vide, « c'est ça ici pour écrire ? ») : l'état vide de la palette (.mx-tempty), qui montre où écrire */
          <div className="mx-tempty" data-anker="ma-team-b1.fil-leer"><I d={IKONE[art === "abteilung" ? "gruppe" : "bau"]} /><b>{tt("Noch keine Nachrichten")}</b>
            {!gesperrt && <small>{tt("Schreib unten die erste Nachricht") + (titel ? " an " + titel : "") + (/\.$/.test(titel || "") ? "" : ".")}</small>}</div>}
        <span ref={endRef} />
      </div>
      {!archiviert && nachRest != null && <div className="mx-sysm" data-anker="ma-team-b1.nach-abschluss">{tt(nachAbschlussText(nachRest))}</div>}
      {archiviert ? <div className="mx-ro">{tt("Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen).")}</div>
        : nurLesen ? <div className="mx-ro">{tt(MA_ANSICHT_SPERRWORT)}</div> : (<>
          {hinweis && <div className="mx-sysm" role="alert">{tt(hinweis === "archiviert" ? "Dieser Chat ist archiviert." : hinweis.startsWith("fehler:") ? hinweis.slice(7) : MA_ANSICHT_SPERRWORT)}</div>}
          {anhang && <div className="mx-file mx-team-anhang"><I d={KLAMMER} /><span>{anhang.name}</span>
            <button type="button" className="mx-ib0" aria-label={tt("Anhang entfernen")} onClick={() => { setAnhang(null); anhangRef.current = null; }}>{"×"}</button></div>}
          <ChatDiktatZeile d={dikt} text={txt} /><div className={"mx-comp mx-wa-comp" + (nimmtAuf ? " mx-team-spricht" : "")}>
            {!nimmtAuf && <WaEmoji onWahl={(x) => setTxt((t) => t + x)} />}
            <input ref={kameraRef} type="file" accept="image/*" capture="environment" hidden data-a="w-kamera-datei"
              onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) { setAnhang(f); anhangRef.current = null; schluesselRef.current = null; } }} />
            <input ref={dateiRef} type="file" accept="image/*,application/pdf" hidden
              onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f) { setAnhang(f); anhangRef.current = null; schluesselRef.current = null; } }} />
            {!nimmtAuf && <button type="button" className="mx-ib0 mx-wa-klammer" data-a="w-anhang" aria-label={tt("Anhängen")} onClick={() => dateiRef.current && dateiRef.current.click()}><I d={KLAMMER} /></button>}
            {!nimmtAuf && !txt.trim() && <button type="button" className="mx-ib0 mx-wa-kamera" data-a="w-kamera" aria-label={tt("Kamera")} onClick={() => kameraRef.current && kameraRef.current.click()}><I d={KAMERA} /></button>}
            {!nimmtAuf && <NachrichtFeld ref={feldRef} value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); senden(); } }}
              placeholder={tt("Nachricht")} aria-label={tt("Nachricht")} />}{!nimmtAuf && <ChatDiktatKnopf d={dikt} zu={busy} />}
            {/* t-mateam · Team point 3 : le micro tant que rien n'est tapé ni joint (un message = un texte OU un vocal) ; pendant la prise, sa barre seule */}
            {(nimmtAuf || (!txt.trim() && !anhang)) && <SpracheAufnahme tt={tt} onSenden={spracheSenden} onPhase={setSprachPhase} />}
            {!nimmtAuf && <button type="button" className="mx-sendb" data-a="w-senden" aria-label={tt("Senden")} disabled={busy || (!txt.trim() && !anhang)} onClick={senden}><I d={SENDEN} /></button>}
          </div>
        </>)}
      {vorschau && <DateiVorschau file={vorschau} name={vorschau.name} onClose={() => setVorschau(null)} />}
    </div>
  );
}
