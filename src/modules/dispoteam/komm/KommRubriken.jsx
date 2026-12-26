// ============================================================
//  08.11.2026 · KOMM-DESIGN-3 — les panneaux de gauche des rubriques de Team,
//  gabarits bellPanel / postPanel / antrPanel / settingsPanel / profilePanel de la
//  maquette (team-app.html), sur les données réelles (kommRubriken.js).
//  Les décisions (Anträge), le fil d'un Postfach et la cible d'une Mitteilung
//  restent sur leurs écrans de prod (`go`) : mêmes droits, mêmes portes.
// ============================================================
import { Fragment, useEffect, useMemo, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL, SCHREIB_BEREICHE, ALLE_PROFILE, ROLE_TOPICS, TOPICS, ansichtenVon } from "../../../lib/roles.js";
import { rechtOderStandard } from "../../../lib/rechteSpeicher.js";
import { DEMO } from "../../../lib/storage.js";
import { statusVon, statusBauen, meinStatusSpeichern, meinStatusAufruf } from "../modern.js";
import { dispoRpc } from "../nachrichtenRepository.js";
import { kommServer } from "../kommServer.js";
import { Ic, Av, AbtAv, PersonAv } from "./kommTeile.jsx";
import { funktionAnzeige } from "../../../lib/funktionen.js";
import "./kommRubriken.css"; import "./kommZiele.css";
import { AVC, avatarFarbe, WALLS, zeileZeit, initialen } from "./kommAnsicht.js";
import { markiertServer, markiertZeile, markiertEntfernen } from "./markiert.js";
import PostfachAktionen from "./PostfachAktionen.jsx"; import { anrufHref } from "../../../lib/kontakt.js";
import { chatAbteilungenFuer, posteingangNachMitarbeiter } from "../../chat/logic.js";
import { statusAusServer, mitteilungZeile, mitteilungenFiltern, MITTEILUNG_FILTER, postZeile, antragZeile, antragPasst, ANTRAG_FILTER, antragRegeln, antraegeNachDienst, aufgabeZeile, profilRechteSatz, anforderungUnterzeile, eigeneAbteilungen, maFuer, eigenAbsenden } from "./kommRubriken.js";
import { TEAM_AUFGABEN_FILTER, teamAufgabenAnsicht } from "../../todo/teamAufgabenAnsicht.js";
import { fuerAbteilungUebernehmen } from "../../todo/teamAufgabe.js";
import { antragEntscheidetWirklich, antragEntscheider } from "../../antraege/logic.js";
import { teamNamen, nameGueltig } from "./teamNamen.js";

const Chips = ({ liste, wert, setWert, zahl = () => 0 }) => (
  <div className="chips">{liste.map(([k, l]) => <button key={k} className="chip" aria-pressed={wert === k} onClick={() => setWert(k)}>{tt(l)}{zahl(k) ? " · " + zahl(k) : ""}</button>)}</div>);

/** Le bas de bellPanel : l'interrupteur des notifications de CET appareil (même chemin que le bandeau).
 *  E11 (KOMM-DESIGN-9) · « Vorschau: Neue Nachricht empfangen » : montre ICI, sans serveur ni envoi, la forme qu'aurait la notification
 *  de la dernière Mitteilung (titre · texte) ; un second clic la referme. Sans Mitteilung, la ligne n'apparaît pas. */
export function PushSchalter({ pushStatus, onAktivieren, onDeaktivieren = null, vorschau = null }) {
  const an = pushStatus === "aktiv";
  const [zeigen, setZeigen] = useState(false);
  return (
    <div className="km-fuss">
      <button type="button" role="switch" aria-checked={an} className="tgl" onClick={an ? onDeaktivieren || undefined : onAktivieren} disabled={an && !onDeaktivieren} title={an && !onDeaktivieren ? tt("Auf diesem Gerät nur in den Systemeinstellungen abschaltbar") : ""} data-anker="team.push.schalter">
        <span className="grow">{tt("Benachrichtigungen auf diesem Gerät")}<br /><small className="km-leise">{an ? tt("Ein") : tt("Aus. Alles sammelt sich hier.")}</small></span>
        <span className="switch" aria-hidden="true" data-an={an ? "1" : undefined} />
      </button>
      {vorschau && <div className="km-vorschau">{tt("Vorschau")}: <button type="button" className="km-vorschau-btn" aria-expanded={zeigen} onClick={() => setZeigen((x) => !x)} data-anker="team.push.vorschau">{tt("Neue Nachricht empfangen")}</button></div>}
      {vorschau && zeigen && <div className="km-vorschau-karte" role="status" data-anker="team.push.vorschau.karte"><b>{vorschau.titel}</b><span>{vorschau.pv}</span></div>}
    </div>);
}

export function MitteilungenPanel({ glocke, jetzt, onOeffnen, pushStatus, onPush, onPushAus = null }) {
  const [f, setF] = useState("alle");
  const zeilen = useMemo(() => (glocke && Array.isArray(glocke.list) ? glocke.list : []).map((n) => mitteilungZeile(n, jetzt)), [glocke, jetzt]);
  const liste = mitteilungenFiltern(zeilen, f);
  return <>
    <div className="lh"><h1>{tt("Benachrichtigungen")}</h1>
      <button className="ib" aria-label={tt("Alle als gelesen markieren")} title={tt("Alle als gelesen markieren")} disabled={!glocke || !zeilen.some((z) => z.ungelesen)}
        onClick={() => glocke && glocke.markAlleGelesen()} data-anker="team.bell.alle"><Ic n="checks" /></button></div>
    <Chips liste={MITTEILUNG_FILTER} wert={f} setWert={setF} />
    <div className="list km-rubrik">{liste.map((z) => (
      <button key={z.id} className={"row " + (z.ungelesen ? "unread" : "")} onClick={() => onOeffnen(z)} data-anker={"team.bell." + z.id}>
        <span className="av" style={{ "--ab": avatarFarbe(z.wer) }}>{z.ini}</span>
        <span className="body"><span className="l"><span className="nm">{z.titel}</span><span className="tm">{tt(z.tm)}</span></span>
          <span className="l"><span className="pv">{z.tags && <span className="km-tag">{tt(z.tags)}: </span>}{z.pvIc && <Ic n={z.pvIc} />}{z.pv}</span>{z.ungelesen && <span className="badge dot" />}</span></span>
      </button>))}
      {!liste.length && <div className="empty-l">{tt(glocke && glocke.fehler ? "Mitteilungen gerade nicht lesbar" : "Keine Mitteilungen")}</div>}</div>
    <PushSchalter pushStatus={pushStatus} onAktivieren={onPush} onDeaktivieren={onPushAus} vorschau={zeilen[0] || null} />
  </>;
}

export function PostfachPanel({ faeden, drole, jetzt, onOeffnen, mitarbeiter = [], nurLesen = true, toast = null, onSchreiben = null, go = null, ansichten = null }) {
  // B4 (KOMM-DESIGN-9) : « ⋮ Aktionen » d'une personne (postfachAktionen.js, 270100 + 270700) ; absent sous Nur-Ansicht (défaut fermé).
  const [akte, setAkte] = useState(null); const [erklAuf, setErklAuf] = useState(false);
  // E3 (KOMM-DESIGN-9) : sous le nom, la fonction de l'homme (Stammdaten : funktion / zweitfunktion), puis ses non-lus (postPanel).
  const funktionVon = (g) => { const m = maFuer(mitarbeiter, g);
    return m ? funktionAnzeige(m.funktion, m.zweitfunktion) : ""; };
  const meine = chatAbteilungenFuer(drole).map((a) => a.label);
  const eigene = eigeneAbteilungen(drole).map((a) => a.label);   // où sonne la cloche (abteilungEmpfaenger), pas un nom de profil
  const gruppen = useMemo(() => posteingangNachMitarbeiter(faeden || []), [faeden]);
  const rolle = DROLE_LABEL[drole] || drole || "";
  const lead = !meine.length ? "Dein Profil " + rolle + " hat kein Abteilungs-Postfach."
    : meine.length > 3 ? "Als " + rolle + " liest du alle Abteilungs-Postfächer. Die Glocke läutet nur bei der zuständigen Abteilung" + (eigene.length ? " (bei dir: " + eigene.join(", ") + ")." : ".")   // E2 : le texte de postPanel
      : "Dein Profil " + rolle + " bekommt die Post an: " + meine.join(", ") + ".";
  const telVon = (g) => { const m = maFuer(mitarbeiter, g); return m && m.tel ? anrufHref(m.tel) : ""; };
  if (akte) return <PostfachAktionen maId={akte.id} wer={akte.wer || akte.id} funktion={funktionVon(akte)} nurLesen={nurLesen} toast={toast} onZurueck={() => setAkte(null)}
    onSchreiben={onSchreiben && akte.id ? () => onSchreiben(akte.id) : null} tel={telVon(akte)} go={go} ansichten={ansichten} />;
  return <>
    <div className="lh"><h1>{tt("Postfach")}</h1></div>
    <div className="pf-role"><span className="sel rolesel"><Ic n="person" /><span>{tt(rolle)}</span></span><small>{tt("Angemeldet als")}</small></div>
    {/* 09.11 KOMM-12 (Proprietaire : « le Postfach doit être mieux intégré ») : le pavé d'explication se replie, comme « Wer entscheidet was? » des Anträge */}
    <p className="rq-lead">{tt("Post der Mitarbeiter an die Abteilungen.")} <button type="button" className="km-post-erkl" aria-expanded={erklAuf} onClick={() => setErklAuf((x) => !x)} data-anker="team.post.erklaerung">{tt(erklAuf ? "Weniger" : "Wer liest mit?")}</button>
      {erklAuf && <span className="rq-hint km-block">{tt(lead)} {tt("Den Posteingang der Mitarbeiter lesen alle Büro-Profile, jede Nachricht mit Thema.")}</span>}</p>
    <div className="list km-rubrik">{gruppen.map((g) => <div key={g.id}>
      <div className="pf-h"><span className="av sm" style={{ "--ab": avatarFarbe(g.wer || g.id) }}>{g.wer ? (/^MA-/.test(g.wer) ? g.wer.replace(/^MA-(\d)$/, "M$1").replace(/^MA-/, "").slice(0, 2).toUpperCase() : initialen(g.wer)) : "?"}{/* rev P057-5 : Vor- und Nachname (DH), wie Anträge und Anfragen */}</span>
        <span className="grow"><b>{g.wer}</b><small>{[funktionVon(g), g.ungelesen ? g.ungelesen + " " + tt("ungelesen") : ""].filter(Boolean).join(" · ")}</small></span>
        {!nurLesen && g.id && <button type="button" className="pf-akte" onClick={() => setAkte(g)} data-anker={"team.post.aktionen." + g.id}><Ic n="dots" />{tt("Aktionen")}</button>}</div>
      {g.faeden.map((f) => { const z = postZeile(f, jetzt); return (
        <button key={z.id} className={"row pf-t km-dienst " + (z.u ? "unread" : "")} style={{ "--c": z.abt.farbe }} onClick={() => onOeffnen(f)} data-anker={"team.post." + z.id}>
          {z.ikone ? <span className="av soft sm" style={{ "--h": z.farbe }}><Ic n={z.ikone} /></span> : <AbtAv ik={z.abt} cls="sm" />}
          <span className="body"><span className="l"><span className="nm">{tt(z.titel)}</span><span className="tm">{tt(z.tm)}</span></span>
            <span className="l"><span className="pv">{z.pv}</span>{z.u > 0 && <span className="badge">{z.u}</span>}</span></span></button>); })}
    </div>)}
      {!gruppen.length && <div className="empty-l">{tt("Keine Post für dieses Profil")}</div>}</div>
  </>;
}

export function AntraegePanel({ antraege, drole, jetzt, onOeffnen, rechte = null, nurAnsicht = false }) {   // 17.11 komm:alle_sehen : `nurAnsicht` = ce profil lit, ne décide ni n'ouvre (onOeffnen ignoré)
  const [f, setF] = useState("todo");
  // `rechte` : la matrice du monde komm (DEV, kommWelt.antragRechte) ; sinon les droits réels de l'écran Rechte.
  const R = useMemo(() => (rechte ? { entscheidet: (d, k) => (rechte[k] || []).includes(d), entscheider: (k) => rechte[k] || [], label: (d) => DROLE_LABEL[d] || d }
    : { entscheidet: antragEntscheidetWirklich, entscheider: (t) => antragEntscheider(t).filter((d) => antragEntscheidetWirklich(d, t)), label: (d) => DROLE_LABEL[d] || d }), [rechte]);
  const regeln = useMemo(() => antragRegeln(drole, R), [drole, R]);   // KOMM-11 (A 09.11) : R sert aussi au rangement par service (antraegeNachDienst)
  // K1 (C.rel-css) : dans la boîte fluide (téléphone court, paysage bas), les règles se replient derrière « Wer entscheidet was? ».
  const [regelnAuf, setRegelnAuf] = useState(false);
  const alle = Array.isArray(antraege) ? antraege.filter((a) => a && a.id && !a.geloescht) : [];
  const gruppen = antraegeNachDienst(alle.filter((a) => antragPasst(a, f)).sort((a, b) => String(b.erstellt || "").localeCompare(String(a.erstellt || ""))), drole, R).map((g) => ({ ...g, zeilen: g.antraege.map((a) => antragZeile(a, jetzt, { drole, rechte }))   /* B17 : le masque « Abwesenheit » suit le DROIT du lecteur (komm:abwesenheit_maske) */ })); const liste = gruppen.flatMap((g) => g.zeilen);
  return <>
    <div className="lh"><h1>{tt("Anträge")}</h1></div>
    <p className="rq-lead">{tt("Angemeldet als")} {tt(DROLE_LABEL[drole] || drole || "")}.{regeln.meine.length ? " " + tt("Du entscheidest:") + " " + regeln.meine.map((x) => tt(x)).join(", ") + "." : ""}{nurAnsicht && <span className="rq-hint km-block" data-anker="team.antr.nur-ansicht">{tt("Nur Ansicht — entscheiden können nur die unten genannten Profile. Urlaub zeigt hier nur den Zeitraum.")}</span>}
      {regeln.regeln.length > 0 && <span className="rq-hint km-block km-regeln" data-auf={regelnAuf ? "ja" : undefined}>{regeln.regeln.join(" · ")}</span>}
      {regeln.regeln.length > 0 && <button type="button" className="km-regeln-btn" aria-expanded={regelnAuf} onClick={() => setRegelnAuf((x) => !x)} data-anker="team.antr.regeln">{tt(regelnAuf ? "Weniger" : "Wer entscheidet was?")}</button>}</p>
    <Chips liste={ANTRAG_FILTER} wert={f} setWert={setF} zahl={(k) => alle.filter((a) => antragPasst(a, k)).length} />
    <div className="list km-rubrik">{gruppen.map((g) => <Fragment key={g.id}>{gruppen.length > 1 && <div className="km-antr-dienst" style={{ "--c": g.ik.farbe }} data-anker={"team.antr.dienst." + g.id}><AbtAv ik={g.ik} cls="xs" /><b>{tt(g.label)}</b><small>{g.zeilen.length}</small></div>}{g.zeilen.map((z) => (
      <button key={z.id} className="row an-row" onClick={onOeffnen && !nurAnsicht ? () => onOeffnen(z) : undefined} aria-disabled={nurAnsicht ? "true" : undefined} title={nurAnsicht ? tt("Nur Ansicht") : undefined} data-anker={"team.antr." + z.id}>
        <span className="an-av"><span className="av" style={{ "--ab": avatarFarbe(z.name) }}>{z.ini}</span><span className="an-t" style={{ "--c": z.typ.c }}><Ic n={z.typ.i} /></span></span>
        <span className="body"><span className="l"><span className="nm">{z.titel}</span><span className="tm">{tt(z.tm)}</span></span>
          <span className="l"><span className="pv">{z.pv}</span><span className={"ast " + z.status.k}>{tt(z.status.l)}</span></span></span></button>))}</Fragment>)}
      {!liste.length && <div className="empty-l">{tt("Nichts in diesem Filter")}</div>}</div>
  </>;
}

/** 08.11 KOMM-DESIGN-6 · aufgPanel de la palette, sur la liste du module Aufgaben (useMeineTodos → koordination, même cache) :
 *  filtres et compteurs = teamAufgabenAnsicht (lot todo) ; « Für meine Abteilung übernehmen » = fuerAbteilungUebernehmen → todoSpeichern
 *  (porte todoFehler). Une ligne ouvre le module (vue `todos`) si le profil l'a. */
export function AufgabenPanel({ todos, ich, jetzt, darfModul = false, go = null, nurLesen = false, toast = null }) {
  const [f, setF] = useState("mir");
  const [laeuft, setLaeuft] = useState(false);
  const wer = useMemo(() => ({ kontoId: (ich && ich.kontoId) || "", drole: (ich && ich.drole) || "" }), [ich]);
  const alle = useMemo(() => (todos && todos.alleTodos) || [], [todos]);
  const ansicht = useMemo(() => teamAufgabenAnsicht(alle, f, wer), [alle, f, wer]);
  const zeilen = useMemo(() => ansicht.zeilen.map((z) => aufgabeZeile(z, alle.find((t) => t.id === z.id), wer, { jetzt, label: (d) => DROLE_LABEL[d] || d })), [ansicht, alle, wer, jetzt]);
  const oeffnen = darfModul && typeof go === "function" ? () => go("todos") : null;
  const uebernehmen = async (id) => {
    const todo = alle.find((x) => x.id === id);
    setLaeuft(true);
    try {
      await todos.todoSpeichern({ ...todo, ...fuerAbteilungUebernehmen(todo, { kontoId: wer.kontoId, name: (ich && ich.name) || "", drole: wer.drole }) });
      if (toast) toast(tt("Übernommen"));
    } catch (e) { if (toast) toast((e && e.message) || tt("Nicht gespeichert")); } finally { setLaeuft(false); }
  };
  return <>
    <div className="lh"><h1>{tt("Aufgaben")}</h1></div>
    <p className="rq-lead">{tt("Dieselbe Liste wie im Modul Aufgaben. Was hier oder im Chat zugewiesen wird, steht in beiden. Aufgaben an eine Abteilung sieht jeder in dieser Abteilung, bis einer sie übernimmt.")}</p>
    <Chips liste={TEAM_AUFGABEN_FILTER.map((x) => [x.k, x.label])} wert={f} setWert={setF} zahl={(k) => ansicht.zaehler[k] || 0} />
    <div className="list km-rubrik" data-anker="team.aufgaben">{zeilen.map((z) => (<div key={z.id} data-anker={"team.aufgabe." + z.id}>
      <button className="row au-prow" onClick={oeffnen || undefined} disabled={!oeffnen} title={!oeffnen ? tt("Diese Aufgabe lässt sich hier nicht öffnen") : ""}>
        <span className="an-av">{z.abtIk ? <AbtAv ik={z.abtIk} cls="sm" /> : <span className="av sm" style={{ "--ab": z.mein ? AVC[0] : avatarFarbe(z.name) }}>{z.ini}</span>}</span>
        <span className="body"><span className="l"><span className="nm">{z.titel}</span><span className="tm">{tt(z.tm)}</span></span>
          <span className="l"><span className="pv">{z.pv}</span><span className={"ast " + z.status.k}>{tt(z.status.l)}</span></span></span></button>
      {!nurLesen && z.uebernehmbar && <button type="button" className="btn sm pri" disabled={laeuft} onClick={() => uebernehmen(z.id)} data-anker={"team.aufgabe.uebernehmen." + z.id}>{tt("Für meine Abteilung übernehmen")}</button>}
    </div>))}
      {todos && todos.laedt && <div className="empty-l" aria-busy="true">{tt("Wird geladen …")}</div>}
      {!(todos && todos.laedt) && !zeilen.length && <div className="empty-l">{tt("Nichts in diesem Filter")}</div>}</div>
  </>;
}

/** B5 (KOMM-DESIGN-9) · « Markierte Nachrichten » (team_markierte_lesen, 270200) : la liste, et « Entfernen » (team_nachricht_entmarkieren).
 *  Sous Nur-Ansicht : rien n'est lu (markiertServer), la liste le dit. Marquer se fait dans le menu d'un message. */
function MarkiertListe({ nurLesen = true, onZurueck, toast = null }) {
  const [liste, setListe] = useState(undefined);
  const [neu, setNeu] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  useEffect(() => { let weg = false; markiertServer.lesen({ nurLesen }).then((r) => { if (!weg) setListe(r); }, () => { if (!weg) setListe(null); }); return () => { weg = true; }; }, [neu, nurLesen]);
  const entfernen = async (z) => {
    setLaeuft(true);
    try { await markiertEntfernen(z.quelle, z.id, { nurLesen }); setNeu((x) => x + 1); if (toast) toast(tt("Markierung entfernt")); }
    catch (e) { if (toast) toast(tt((e && e.message) || "Nicht gespeichert"), "err"); } finally { setLaeuft(false); }
  };
  return <>
    <div className="lh sub"><button type="button" className="ib" onClick={onZurueck} aria-label={tt("Zurück")} data-anker="team.markiert.zurueck"><Ic n="back" /></button><h1>{tt("Markierte Nachrichten")}</h1></div>
    <div className="list km-rubrik km-flaeche" data-anker="team.markiert">
      {liste === undefined && <div className="empty-l" aria-busy="true">{tt("Wird geladen …")}</div>}
      {liste === null && <div className="empty-l">{tt(nurLesen ? "In der Nur-Ansicht nicht verfügbar" : "Markierte Nachrichten gerade nicht lesbar")}</div>}
      {Array.isArray(liste) && !liste.length && <div className="empty-l"><Ic n="star" /><br />{tt("Halte wichtige Nachrichten fest: im Nachrichtenmenü auf „Markieren“ klicken.")}</div>}
      {Array.isArray(liste) && liste.map((z) => { const r = markiertZeile(z, (t) => tt(zeileZeit(t))); return (
        <div key={r.key} className="sres km-markiert" data-anker={"team.markiert." + r.key}>
          <span className="km-fuell"><small>{r.kopf}</small><span className={r.weg ? "km-leise" : undefined}>{tt(r.text)}</span></span>
          {!nurLesen && <button type="button" className="ib" disabled={laeuft} onClick={() => entfernen(z)} aria-label={tt("Markierung entfernen")} title={tt("Markierung entfernen")} data-anker={"team.markiert.entfernen." + r.key}><Ic n="star" /></button>}
        </div>); })}
    </div>
  </>;
}

export function EinstellungenPanel({ foto = null, name, pushStatus, onPush, onPushAus = null, onArchiv, onProfil, wand, setWand, fadenWand = {}, setFadenWand = null, chats = [], nurLesen = true, toast = null }) {
  const [markiert, setMarkiert] = useState(false);
  const [fadenId, setFadenId] = useState("");   // 09.11 · KOMM-12 (Proprietaire) : le fond d'UNE conversation se choisit ICI, pas dans le fil
  if (markiert) return <MarkiertListe nurLesen={nurLesen} onZurueck={() => setMarkiert(false)} toast={toast} />;
  return <>
    <div className="lh"><h1>{tt("Einstellungen")}</h1></div>
    <div className="list km-rubrik km-flaeche">
      <button className="row" onClick={onProfil}><PersonAv foto={foto} ab={AVC[0]} ini="DU" cls="lg" label={name || "Du"} /><span className="body"><span className="l"><span className="nm">{name || tt("Du")}</span></span><span className="l"><span className="pv">{tt("Verfügbar")}</span></span></span></button>
      <div className="km-einst">
        <button type="button" role="switch" aria-checked={pushStatus === "aktiv"} className="tgl" onClick={pushStatus === "aktiv" ? onPushAus || undefined : onPush} disabled={pushStatus === "aktiv" && !onPushAus} title={pushStatus === "aktiv" && !onPushAus ? tt("Auf diesem Gerät nur in den Systemeinstellungen abschaltbar") : ""} data-anker="team.set.push"><Ic n="bell" /><span className="grow">{tt("Benachrichtigungen")}</span><span className="switch" aria-hidden="true" data-an={pushStatus === "aktiv" ? "1" : undefined} /></button>
        <div><div className="km-einst-kopf"><Ic n="palette" />{tt("Chat-Hintergrund")}</div>
          <div className="wsw">{WALLS.map((w, i) => <button key={w} type="button" style={{ "--c": w }} aria-pressed={wand === w} aria-label={tt("Hintergrund") + " " + (i + 1)} onClick={() => setWand(w)} data-anker={"team.wand." + i} />)}</div>
          {setFadenWand && chats.length > 0 && <div className="km-einst-faden" data-anker="team.set.faden-wand">
            <label className="sel"><Ic n="chats" /><JosanWahl aria-label={tt("Chat wählen")} value={fadenId} onChange={(e) => setFadenId(e.target.value)} data-anker="team.set.faden-wand.chat">
              <option value="">{tt("Hintergrund für einen Chat …")}</option>{chats.map((c) => <option key={c.id} value={c.id}>{c.titel}{fadenWand[c.id] ? " ●" : ""}</option>)}</JosanWahl></label>
            {fadenId && <div className="wsw">{[["", "Standard"], ...WALLS.map((w, i) => [w, tt("Hintergrund") + " " + (i + 1)])].map(([w, l]) => <button key={w || "std"} type="button" className={w ? undefined : "km-wsw-std"} style={w ? { "--c": w } : undefined} aria-pressed={(fadenWand[fadenId] || "") === w} aria-label={tt(l)} title={tt(l)} onClick={() => setFadenWand(fadenId, w)} data-anker={"team.set.faden-wand." + (w ? WALLS.indexOf(w) : "std")} />)}</div>}
          </div>}</div>
        <button type="button" className="tgl" onClick={onArchiv}><Ic n="archive" /><span className="grow">{tt("Archivierte Chats")}</span></button>
        {!nurLesen && <button type="button" className="tgl" onClick={() => setMarkiert(true)} data-anker="team.set.markiert"><Ic n="star" /><span className="grow">{tt("Markierte Nachrichten")}</span></button>}
      </div></div>
  </>;
}

/** Les statuts « Info » de la palette (ABOUT). « Verfügbar » = pas de statut. */
const INFO = ["Verfügbar", "Auf der Baustelle", "In Besprechung", "Pause", "Nicht stören"];

/** KOMM-12 ⑦c (112500) : un nom affiché dans Team — la ligne, puis « Ändern » ouvre le champ (prénom et nom). Le serveur juge. */
function NameZeile({ wert, sub = "", darf, onSpeichern, anker }) {
  const [auf, setAuf] = useState(false), [txt, setTxt] = useState(""), [busy, setBusy] = useState(false);
  const ok = nameGueltig(txt);
  if (!auf) return <div className="km-namezeile"><span className="t"><b>{wert}</b>{sub && <small>{sub}</small>}</span>
    {darf && <button type="button" className="btn" onClick={() => { setTxt(wert || ""); setAuf(true); }} data-anker={anker}><Ic n="edit" />{tt("Ändern")}</button>}</div>;
  return <form className="km-eigen km-nameform" onSubmit={async (e) => { e.preventDefault(); if (!ok || busy) return; setBusy(true); const r = await onSpeichern(txt); setBusy(false); if (r) setAuf(false); }}>
    <input className="inp thin" value={txt} onChange={(e) => setTxt(e.target.value)} maxLength={80} autoFocus placeholder={tt("Vorname Nachname")} aria-label={tt("Vor- und Nachname")} />
    <button type="submit" className="btn pri" disabled={!ok || busy} title={busy ? tt("Wird gespeichert …") : !ok ? tt("Bitte Vor- und Nachnamen eingeben") : ""}>{tt("Speichern")}</button>
    <button type="button" className="btn" onClick={() => setAuf(false)}>{tt("Abbrechen")}</button></form>;
}

export function ProfilPanel({ foto = null, name, drole, onKonto, ich = null, dispoProfiles = null, setDispoProfiles = null, toast = null, nurLesen = false, dispoMitglieder = null, onNameNeu = null }) {
  // KOMM-DESIGN-6 · « Info » = MON statut Dispo, le même que DispoTeamPanel (MeinStatus) : lu dans l'annuaire (statusVon), écrit par
  // dispo_status_setzen (20261106150050) — en démo, l'annuaire local. « Verfügbar » efface le statut. Rien d'écrit pour un autre.
  const [lokal, setLokal] = useState(null);
  const [eigen, setEigen] = useState("");
  const sicht = lokal && lokal.basis === dispoProfiles ? lokal.sicht : dispoProfiles;
  // API g : dispo_status_lesen d'abord (mon entrée : `id` = mon compte) ; sans RPC (null), l'annuaire.
  const [server, setServer] = useState(null);
  const [neu, setNeu] = useState(0);
  const tabRunde = useTabellenRunde(/^ma_chat_status$/); useEffect(() => { if (nurLesen) return undefined; let weg = false; kommServer.statusLesen({ nurLesen }).then((r) => { if (!weg) setServer(Array.isArray(r) ? r : null); }, () => {}); return () => { weg = true; }; }, [neu, nurLesen, tabRunde]);
  const ausServer = server && ich ? statusAusServer(server, ich) : undefined;
  const jetzig = ausServer !== undefined ? ausServer : ich ? statusVon(sicht, { email: ich.email, id: ich.kontoId }) : null;
  const aktuell = jetzig ? jetzig.text || "" : "Verfügbar";
  const darf = !!(ich && ich.email && !nurLesen && (DEMO ? typeof setDispoProfiles === "function" : true));
  const setzen = async (text) => {
    const status = text && text !== "Verfügbar" ? statusBauen({ text }) : null;
    try {
      await meinStatusSpeichern(meinStatusAufruf({ dispoProfiles, ich, status, setDispoProfiles, setLokal, rpc: DEMO ? null : dispoRpc }));
      setNeu((x) => x + 1);
      if (toast) toast(tt(status ? "Status gesetzt" : "Status gelöscht")); return true;
    } catch (e) { if (toast) toast(tt((e && e.message) || "Status nicht gespeichert"), "err"); return false; }
  };
  // KOMM-12 ⑦c : mon nom (team_name_setzen, profil null = moi) ; avec sonder.vollzugriff, ceux des autres comptes Dispo.
  const nameDarf = !!(ich && ich.email && !nurLesen);
  const admin = nameDarf && rechtOderStandard("sonder.vollzugriff", drole, ["master", "chefin"]);
  const andereDispo = admin ? (dispoMitglieder || []).filter((x) => x && x.id && String(x.email || "").toLowerCase() !== String(ich.email).toLowerCase())
    .slice().sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "de")) : [];
  // le serveur prend auth.uid() quand profil est null ; la démo a besoin de l'id (mon compte, sinon ma ligne du Ganzes Team).
  const ichM = (dispoMitglieder || []).find((x) => x && ich && String(x.email || "").toLowerCase() === String(ich.email || "").toLowerCase());
  const meineId = (ich && ich.kontoId) || (ichM && ichM.id) || null;
  const nameSpeichern = async (profil, n, selbst = false) => {
    try {
      const r = await teamNamen.setzen(profil, n, { selbst });
      if (onNameNeu) onNameNeu();
      if (toast) toast(tt(r && r.neu === false ? "Name unverändert" : "Name gespeichert"));
      return true;
    } catch (e) {
      const c = e && e.code;
      if (toast) toast(tt(c === "22023" ? "Bitte Vor- und Nachnamen eingeben" : c === "42501" ? "Keine Berechtigung" : "Name nicht gespeichert"), "err");
      return false;
    }
  };
  // KOMM-DESIGN-4 : qui pose des Aushänge, lu dans la matrice (schreiben.anschlaege, SCHREIB_BEREICHE) — l'ordre du standard d'abord.
  const std = (SCHREIB_BEREICHE.anschlaege && SCHREIB_BEREICHE.anschlaege.standard) || [];
  const aushang = ALLE_PROFILE.filter((d) => rechtOderStandard("schreiben.anschlaege", d, ["master", "chefin", "teamleiter", "einsatzleiter", "material", "unterkunft", "verwaltung", "projektmanager"]))   // le repli = le standard du catalogue (banc W4 : littéral, comparé au catalogue)
    .sort((a, b) => (std.indexOf(a) < 0 ? 99 : std.indexOf(a)) - (std.indexOf(b) < 0 ? 99 : std.indexOf(b)));
  // KOMM-DESIGN-6 : « 📢 An ALLE » = tous les sujets (ROLE_TOPICS, l'ancien allTopics) ; Anheften = schreiben.chat_anheften
  // (migration 20261108240000, standard master/chefin/teamleiter) ; Aufgaben zuweisen = todosall de la matrice EN DIRECT (ansichtenVon, comme le menu — N4 13.12, app-A BAS ; avant : la liste du code DISPO_ALLOW).
  const nT = Object.keys(TOPICS).length;
  const gesten = profilRechteSatz([
    ["„📢 An ALLE“", ALLE_PROFILE.filter((d) => (ROLE_TOPICS[d] || []).length === nT)],
    ["Anheften", ALLE_PROFILE.filter((d) => rechtOderStandard("schreiben.chat_anheften", d, ["master", "chefin", "teamleiter"]))],
    ["Aufgaben zuweisen", ALLE_PROFILE.filter((d) => ansichtenVon(d).includes("todosall"))],
  ], (d) => tt(DROLE_LABEL[d] || d));
  return <>
    <div className="lh"><h1>{tt("Profil")}</h1></div>
    <div className="list km-rubrik km-rail">
      <div className="pf-foto">{foto ? <div className="av xl km-av-foto" style={{ "--ab": AVC[0], backgroundImage: "url(" + foto + ")" }} role="img" aria-label={tt("Profilfoto")} data-anker="team.me.foto" /> : <div className="av xl" style={{ "--ab": AVC[0] }}>DU</div>}{/* div : la règle globale .pf-foto>span:first-child (styles.js, 0,2,1) aplatissait l'avatar */}
        <div className="pf-fa"><button type="button" className="btn pri" onClick={onKonto}><Ic n="cam" />{tt(foto ? "Foto ändern" : "Foto hochladen")}</button></div>
        <small>{tt("Dein Foto erscheint in Chats, Listen und Kopfzeilen, überall wo du auftauchst.")}</small></div>
      <div className="rs"><h4>{tt("Dein Name")}</h4>
        <NameZeile wert={name || tt("Du")} sub={tt(DROLE_LABEL[drole] || drole || "")} darf={nameDarf} onSpeichern={(n) => nameSpeichern(meineId, n, true)} anker="team.me.name" />
        <div className="rq-hint km-oben">{tt("So erscheinst du in allen Chats von Team — Vor- und Nachname.")}</div></div>
      {andereDispo.length > 0 && <div className="rs"><h4>{tt("Namen der Disposition")}</h4>
        {andereDispo.map((x) => <NameZeile key={x.id} wert={x.name} sub={tt(DROLE_LABEL[x.drole] || x.drole || "")} darf onSpeichern={(n) => nameSpeichern(x.id, n)} anker={"team.me.namen." + x.id} />)}
        <div className="rq-hint km-oben">{tt("Nur mit vollem Zugriff. Jede Änderung bleibt im Verlauf.")}</div></div>}
      <div className="rs"><h4>{tt("Angemeldet als (Profil)")}</h4><button type="button" className="sel rolesel" onClick={onKonto} data-anker="team.me.profil"><Ic n="person" /><span>{tt(DROLE_LABEL[drole] || drole || "")}</span><Ic n="down" /></button>
        <div className="rq-hint km-oben">{tt("Die Rechte kommen aus der Rechte-Matrix")}{aushang.length ? ": " + tt("Aushänge") + " " + aushang.map((d) => tt(DROLE_LABEL[d] || d)).join(", ") : ""}{gesten ? " · " + gesten : ""}.</div></div>
      <div className="rs"><h4>{tt("Info")}</h4>
        {INFO.concat(INFO.includes(aktuell) || !aktuell ? [] : [aktuell]).map((a) => <button key={a} type="button" className="ri km-ri" disabled={!darf} title={!darf ? tt("Nur lesen") : ""} onClick={() => setzen(a)} data-anker={"team.me.info." + a}>
          <span className="t"><b>{tt(a)}</b></span>{aktuell === a && <span className="km-haken"><Ic n="check" /></span>}</button>)}
        {darf && <form className="km-eigen" onSubmit={(e) => { e.preventDefault(); eigenAbsenden(eigen, setzen, setEigen); }}>
          <input className="inp thin" value={eigen} onChange={(e) => setEigen(e.target.value)} maxLength={80} placeholder={tt("Eigener Text, z. B. Auf BS-021")} aria-label={tt("Eigener Info-Text")} />
          <button type="submit" className="btn pri">{tt("OK")}</button></form>}</div>
      <div className="empty-l km-hinweis">{tt("Dein Team sieht diese Info neben deinem Namen.")}</div>
    </div>
  </>;
}

/** La ligne « Archiviert » en tête de la liste (chatsPanel). */
export const ArchivZeile = ({ zahl, onClick }) => (
  <button className="arch" onClick={onClick} data-anker="team.archiviert"><Ic n="archive" /><span className="grow">{tt("Archiviert")}</span>{zahl ? <small>{zahl}</small> : null}</button>);

export { Av };

/** Anforderungen (reqPanel de la maquette) sur team_anforderungen_lesen ; le détail et « Neue Anforderung »
 *  restent dans le panneau de prod (DispoAnforderungen), ouvert par une ligne ou par « Verwalten ». */
const ANF_IKONE = { schicht_bestaetigen: "cal", ln_anfordern: "doc", tankbeleg_anfordern: "fuel", verfuegbarkeit_abfragen: "q", aushang_lesebestaetigung: "mega", checkliste: "task", wochenplan_senden: "cal" };
// KOMM-DESIGN-4 (dk-anforderungen) : la couleur de l'icône dit le TYPE, l'échéance a sa pastille (crit / hot / warm / grise).
const ANF_FARBE = { schicht_bestaetigen: "color-mix(in srgb,var(--st-info) 80%,var(--lila))", aushang_lesebestaetigung: "var(--lila)", checkliste: "var(--lila)" };
const ANF_DP = { dringend: "hot", heute_morgen: "warm" };
export function AnforderungenPanel({ lesung, ansicht, onErinnern, onVerwalten, busy = false }) {
  const [f, setF] = useState("alle");
  const a = ansicht(lesung, f);
  const z = a.zaehler || {};
  const n = (a.ueberfaelligIds || []).length;
  const typVon = Object.fromEntries(((lesung && lesung.anforderungen) || []).map((x) => [x.id, x.typ]));
  const quelleVon = Object.fromEntries(((lesung && lesung.anforderungen) || []).map((x) => [x.id, x.quelle || null]));
  const gruppeVon = Object.fromEntries(((lesung && lesung.anforderungen) || []).map((x) => [x.id, (x.faelligkeit && x.faelligkeit.gruppe) || ""]));
  const zeile = (r, erledigt) => (
    <button key={r.id} className="row rq-row" onClick={onVerwalten} data-anker={"team.anf." + r.id}>
      <span className="sh-ic" style={{ "--c": ANF_FARBE[typVon[r.id]] || "var(--tm-gold-mitte)" }}><Ic n={ANF_IKONE[typVon[r.id]] || "task"} /></span>
      <span className="body"><span className="l"><span className="nm">{r.text || tt(r.titel)}</span><span className={"dp " + (erledigt ? "warm" : r.status === "ueberfaellig" ? "crit" : ANF_DP[gruppeVon[r.id]] || "")}>{tt(r.etikett)}</span></span>
        <span className="l"><span className="pv">{anforderungUnterzeile(r, quelleVon[r.id], tt)}</span></span></span></button>);
  return <>
    <div className="lh"><h1>{tt("Anforderungen")}</h1></div>{/* KOMM-DESIGN-4 : la palette n'a pas de « + » ici — « Neu anlegen » passe par le chat (texte ci-dessous) ; une ligne ouvre le panneau de prod */}
    <p className="rq-lead">{tt("Was du von Mitarbeitern brauchst, sortiert nach Frist. Neu anlegen: im Chat über ＋ → „Anforderung an Mitarbeiter“.")}</p>
    <Chips liste={[["alle", "Alle"], ["ueberfaellig", "Überfällig"], ["bald", "Heute & morgen"]]} wert={f} setWert={setF} zahl={(k) => (k === "ueberfaellig" ? z.ueberfaellig || 0 : 0)} />
    {n > 0 && <button type="button" className="rq-all" disabled={busy} onClick={() => onErinnern(a.ueberfaelligIds)} data-anker="team.anf.erinnern"><Ic n="bell" />{tt("Alle Überfälligen erinnern")} ({n})</button>}
    <div className="list km-rubrik">{a.offen.length ? <><div className="secl km-secl">{tt("Offen")} · {a.offen.length}</div>{a.offen.map((r) => zeile(r, false))}</>
      : <div className="empty-l">{tt(lesung ? "Nichts offen in diesem Filter" : "Anforderungen gerade nicht lesbar")}</div>}
      {a.erledigt.length > 0 && <><div className="secl km-secl">{tt("Erledigt")}</div>{a.erledigt.map((r) => zeile(r, true))}</>}</div>
  </>;
}
