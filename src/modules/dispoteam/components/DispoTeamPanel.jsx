// ============================================================
//  03.11.2026 · DISPO-TEAM — DAS FENSTER : links das Team (wer da ist, wer
//  nicht), rechts das Gespräch mit dem gewählten Kollegen — Nachricht,
//  Anhang, Empfehlung (mit Bezug auf den aktuellen Bildschirm), Lesebestätigung.
//  Das Muster der Maison : `.modal-bg` / `.modal` (Tastenblatt, Datencenter).
// ============================================================
import { memo, Profiler, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import DatumFeld from "../../../components/DatumFeld.jsx"; import ZeitFeld from "../../../components/ZeitFeld.jsx"; // même ligne : les ancres du relevé citent des numéros de ligne
import { DROLE_LABEL } from "../../../lib/roles.js";
import { prepFile, saveFile } from "../../../lib/files.js";
import ChatAnhang from "../../chat/components/ChatAnhang.jsx";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { koordinationRepository } from "../../koordination/repository.js";
import { dispoNachrichtenRepository } from "../repository.js";
import { dispoRpc } from "../nachrichtenRepository.js";
import { DEMO } from "../../../lib/storage.js";
import TeamAvatar from "./TeamAvatar.jsx";
import DtIcon from "./DtIcon.jsx";
import { queryClient } from "../../../data/queryClient.js"; import { nachGesteFrisch } from "../../../lib/glockeFrisch.js";   // Lot 1061-b
import { dispoKontenLesen } from "../kontenLeser.js";
import {
  teamListe, teamGruppen, anzeigeName, schnellwahl, leerTitel, offlineHinweis, faden, zuMarkieren, ungelesenJeAbsender,
  istVon, empfehlungAlsAufgabe, zeitLabel, uhrzeit, em, TEXT_MAX, TITEL_MAX,
  gruppenFiltern, anzeigeArt, antwortOffen, geplant, composerArten, verweisAufloesen, verweisKandidaten, verweisOeffnen,
  FRAGE_STANDARD, ANTWORTEN_MAX, DATEI_ARTEN, VERWEIS_DAZU,
} from "../logic.js";
import { anwesenheit, statusVon, statusBauen, meinStatusSpeichern, meinStatusAufruf, offeneReaktionen, reaktionsMarken, gesehenLesen, gesehenMerken, nurEmojis, zitatBauen, zitatName, mitTagen, schreibtGerade, textTeile, TEAM_FILTER, teamFiltern } from "../modern.js";
import { schreibtMelden } from "../praesenzSpeicher.js";
import { useSchreibt, useSichtbar, useLangDruck, useMinute, leisteOeffnen, leisteTippen, zurueckgenommenIds, useAusstehend, feldHoehe } from "../hooks.js";
import AudioAufnahme from "../audio/AudioAufnahme.jsx";
import AudioBlase from "../audio/AudioBlase.jsx";
import { audioSpeichern } from "../audio/audioSpeichern.js";
import { audioNachricht } from "../audio/vertrag.js";
import { GRUPPE_ID, gruppeHaken, gruppeInfo, gruppeUngelesen } from "../gruppe.js";
import { useDispoGruppe } from "../gruppeSpeicher.js";
import DispoGruppe from "./DispoGruppe.jsx";
import { Haken, Reaktionen, ReaktionsLeiste, EmojiWahl, StatusWahl, StatusText, ZitatKarte } from "./Moderne.jsx";

/** 06.11 · Teil 4 : das Mikrofon in der Eingabe — die Sprachnachricht (Los
 *  dispoteam-audio, src/modules/dispoteam/audio/, relu au tour 2). AN. */
export const AUDIO_AN = true;

const neueId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "dm-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const profilLabel = (d) => (d ? tt(DROLE_LABEL[d] || d) : tt("Disposition"));
const wer = (k) => tt(anzeigeName(k, (d) => (d ? DROLE_LABEL[d] || d : "")));   // 06.11 : nie die Adresse

const vorschauText = (v) => (v.mein ? tt("Du") + ": " : "") + (v.art ? tt(v.art) + ": " : "") + (v.inhalt || (v.art ? "" : tt("Nachricht zurückgenommen")));   // 11.11 (Audit B10) : nie « Du: » ohne etwas dahinter

function KollegeZeile({ k, an, onWahl, status = null, reaktion = null }) {
  const v = k.letzte;
  // 06.11 (Relecture m9) : die gewählte Zeile rollt in den Blick.
  const ref = useRef(null);
  useEffect(() => { if (an && ref.current && ref.current.scrollIntoView) ref.current.scrollIntoView({ block: "nearest" }); }, [an]);
  const zeit = v ? zeitLabel(v.ts)
    : k.online ? tt("seit") + " " + uhrzeit(k.seit)
    : (k.zuletzt ? tt("zuletzt") + " " + zeitLabel(k.zuletzt) : tt("noch nie online"));
  return (
    <button ref={ref} type="button" className={"dt-zeile" + (an ? " an" : "") + (k.online ? "" : " dt-aus") + (k.dringend ? " dt-zeile-dringend" : "") + (k.ehemalig ? " dt-ehemalig" : "")} onClick={() => k.email && onWahl(k.email)}
      disabled={!k.email} title={k.email ? undefined : tt("Online, aber nicht im Dispo-Verzeichnis — keine Nachricht möglich")}
      aria-current={an ? "true" : undefined} data-anker={"dispoteam.kollege." + (k.email || k.kennung)}>
      <TeamAvatar email={k.email || k.kennung} name={wer(k)} online={k.online} grau={!k.online} zustand={k.zustand} />
      <span className="dt-zeile-text">
        <b className="dt-zeile-name">{wer(k)}</b>
        <StatusText status={status} klasse="dt-zeile-status" />
        {reaktion ? <span className="dt-zeile-profil dt-vorschau dt-reaktion-neu" data-anker="dispoteam.reaktion.vorschau">{reaktion} {tt("auf deine Nachricht")}</span>
          : v ? <span className={"dt-zeile-profil dt-vorschau" + (k.ungelesen > 0 ? " dt-neu" : "")}>{vorschauText(v)}</span>
          : <span className="dt-zeile-profil">{profilLabel(k.drole)}</span>}
      </span>
      <span className="dt-zeile-rechts">
        {k.dringend && <span className="dt-dringend-marke">{tt("Dringend")}</span>}
        {k.ungelesen > 0 && <span className="dt-zahl" aria-label={k.ungelesen + " " + tt("ungelesen")}>{k.ungelesen}</span>}
        <span className={"dt-zeile-zeit" + (k.online && !v ? " dt-an-text" : "")}>{zeit}</span>
      </span>
    </button>
  );
}

function Gruppe({ name, titel, zahl, live, children }) {
  return (
    <div className="dt-gruppe" role="group" aria-label={titel} data-anker={"dispoteam.gruppe." + name}>
      <div className="dt-gruppe-t">{live && <span className="dt-live" aria-hidden="true" />}{titel} · {zahl}</div>
      {children}
    </div>
  );
}

// Inhaber (06.11.2026) : « optimise ceci, pour l'instant ça ne prend que ceux
// qui sont online … améliore le concept ». ERSETZT die Vorgabe vom 03.11.
// (« NUR die verbundenen Kollegen der Disposition ») : jetzt die GANZE
// Disposition, in drei Gruppen — « Gespräche » (es gibt einen Faden, neueste
// zuerst), « Online » (verbunden, ohne Faden), « Team » (alle anderen, nach
// Profil). Was bleibt : NUR die Disposition — nie die Mitarbeiter, nie die
// Baustelle, nie die ganze Kartei ; ich selbst nie. Ohne Adresse : sichtbar,
// nicht anschreibbar. Keine neue Abfrage : Register, Präsenz, Nachrichten
// sind schon geladen (logic.js teamGruppen).
/** 06.11 · Die Gruppe « Dispo » : oben angeheftet, mit Pastille (auch stumm). */
function GruppeZeile({ an, onWahl, info, tab = false }) {
  const v = info.letzte;
  return (
    <button type="button" className={"dt-zeile dt-gruppe-zeile" + (an ? " an" : "")} onClick={() => onWahl(GRUPPE_ID)} aria-current={an ? "true" : undefined} data-anker="dispoteam.gruppe.zeile">
      <span className="dt-gruppe-ic" aria-hidden="true"><DtIcon name="team" groesse={22} /></span>
      <span className="dt-zeile-text">
        {/* 07.11 · Team : le même fil (gruppe:dispo, mêmes membres, mêmes droits), sous le nom voulu par Proprietaire. */}
        <b className="dt-zeile-name">{tab ? tt("Ganzes Team") : tt("Dispo")} <span className="dt-gruppe-marke">{tt("Gruppe")}</span></b>
        <span className={"dt-zeile-profil dt-vorschau" + (info.ungelesen > 0 ? " dt-neu" : "")}>{v ? (v.fromName ? v.fromName.split(" ")[0] + ": " : "") + (v.text || v.titel || "") : tab ? tt("Alle in der Disposition sehen alles") : tt("Die ganze Disposition")}</span>
      </span>
      <span className="dt-zeile-rechts">
        {info.ungelesen > 0 && <span className="dt-zahl" aria-label={info.ungelesen + " " + tt("ungelesen")}>{info.ungelesen > 99 ? "99+" : info.ungelesen}</span>}
        {info.stumm && <span className="dt-zeile-zeit" title={tt("stumm")}>🔕</span>}
        {v && <span className="dt-zeile-zeit">{zeitLabel(v.ts)}</span>}
      </span>
    </button>
  );
}

export function TeamListe({ gruppen: alleGruppen, gewaehlt, onWahl, suche = "", onSuche = () => {}, kontenGrund = null, dispoProfiles = null, jetzt, reaktionen = {}, gruppeInfo: gInfo = null, tab = false }) {
  const [filter, setFilter] = useState("alle");
  const { gruppen, mitGruppe } = tab ? teamFiltern(alleGruppen, filter, gInfo) : { gruppen: alleGruppen, mitGruppe: !!gInfo };
  const gefiltert = tab && filter !== "alle";
  const zeile = (k) => <KollegeZeile key={k.email || k.kennung} k={k} an={!!gewaehlt && gewaehlt === k.email} onWahl={onWahl}
    status={dispoProfiles ? statusVon(dispoProfiles, { email: k.email, id: k.id }, jetzt) : null}
    reaktion={reaktionen[(k.id || "").toLowerCase()] || reaktionen[(k.email || "").toLowerCase()] || null} />;
  const sucht = !!suche.trim();
  return (
    <div className="dt-liste" role="list">
      <div className="dt-suche">
        <DtIcon name="suche" groesse={16} />
        <input type="search" className="dt-suche-feld" value={suche} placeholder={tt("Name oder Profil suchen")} aria-label={tt("Im Team suchen")}
          data-anker="dispoteam.suche" onChange={(e) => onSuche(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Escape" && suche) { e.preventDefault(); e.stopPropagation(); onSuche(""); } }} />
      </div>
      {tab && <div className="dt-chips" role="group" aria-label={tt("Chats filtern")}>{TEAM_FILTER.map(([k, l]) => (
        <button key={k} type="button" className="dt-chip" aria-pressed={filter === k} data-anker={"team.filter." + k} onClick={() => setFilter(k)}>{tt(l)}</button>))}</div>}
      <div className="dt-zahl-mobil">{gruppen.zahlOnline} {tt("online")} · {gruppen.zahlTeam} {tt("im Team")}</div>
      {mitGruppe && !suche.trim() && <GruppeZeile an={gewaehlt === GRUPPE_ID} onWahl={onWahl} info={gInfo} tab={tab} />}
      {sucht && gruppen.treffer === 0 && <p className="dt-keine">{tt("Niemand gefunden")}</p>}
      {gefiltert && !sucht && gruppen.treffer === 0 && <p className="dt-keine" data-anker="team.filter.leer">{filter === "ungelesen" ? tt("Alles gelesen.") : tt("Keine Gruppe.")}</p>}
      {gruppen.gespraeche.length > 0 && <Gruppe name="gespraeche" titel={tt("Gespräche")} zahl={gruppen.gespraeche.length}>{gruppen.gespraeche.map(zeile)}</Gruppe>}
      {(gruppen.online.length > 0 || (!sucht && !gefiltert)) && <Gruppe name="online" titel={tt("Online")} zahl={gruppen.online.length} live={gruppen.zahlOnline > 0}>
        {gruppen.online.length === 0 && <p className="dt-keine">{gruppen.zahlOnline > 0 ? tt("Alle, die online sind, stehen unter « Gespräche ».") : tt("Gerade ist niemand sonst online.")}</p>}
        {gruppen.online.map(zeile)}
      </Gruppe>}
      {gruppen.team.length > 0 && <Gruppe name="team" titel={tt("Team")} zahl={gruppen.team.length}>
        {gruppen.team.map((k, i) => {
          const p = profilLabel(k.drole);
          const kopf = i === 0 || p !== profilLabel(gruppen.team[i - 1].drole) ? <div key={"p:" + p} className="dt-profil-t">{p}</div> : null;
          return [kopf, zeile(k)];
        })}
      </Gruppe>}
      {(gruppen.ehemalige || []).length > 0 && <details className="dt-gruppe dt-ehemalige" data-anker="dispoteam.gruppe.ehemalige" open={sucht || undefined}>
        <summary className="dt-gruppe-t">{tt("Ehemalige")} · {gruppen.ehemalige.length}</summary>
        {gruppen.ehemalige.map(zeile)}
      </details>}
      {kontenGrund === "fehler" && <p className="dt-keine" data-anker="dispoteam.konten.ungeprueft">{tt("Aktiv-Stand der Zugänge gerade nicht geprüft — es gilt das Verzeichnis.")}</p>}
      <p className="dt-hinweis"><DtIcon name="schloss" groesse={14} />{tt("Nur die Disposition. Jedes Gespräch bleibt zwischen euch beiden.")}</p>
    </div>
  );
}

const ART_ICON = { nachricht: "nachricht", frage: "frage", aufgabe: "aufgabe", empfehlung: "empfehlung", verweis: "verweis", erinnerung: "uhr" };
const ART_WORT = { nachricht: "Nachricht", frage: "Frage", aufgabe: "Aufgabe", empfehlung: "Empfehlung", verweis: "Verweis", erinnerung: "Erinnerung" };
const datumZeit = (ts) => { const d = new Date(ts); return Number.isNaN(d.getTime()) ? "" : String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + ". " + uhrzeit(d.getTime()); };

/** 06.11.2026 · Die Karte eines Verweises : klickbar zum Ziel ; « nicht mehr vorhanden », wenn das Objekt fehlt. */
function VerweisKarte({ v, quellen, onOeffnen }) {
  const r = verweisAufloesen(v, quellen);
  const weg = r.da === false;
  return (
    <button type="button" className={"dt-verweis" + (weg ? " dt-weg" : "")} disabled={weg || !r.ziel} title={weg ? tt("Nicht mehr vorhanden") : !r.ziel ? tt("Kein Ziel zum Öffnen") : undefined} onClick={() => onOeffnen(r.ziel)}
      data-anker={"dispoteam.verweis." + v.typ}>
      <span className="dt-verweis-ic" aria-hidden="true"><DtIcon name={"v-" + v.typ} groesse={18} /></span>
      <span className="dt-verweis-text"><span className="dt-verweis-typ">{tt(VERWEIS_WORT[v.typ] || v.typ)}</span><b>{v.label}</b>
        {weg && <span className="dt-verweis-weg">{tt("nicht mehr vorhanden")}</span>}</span>
      {!weg && r.ziel && <DtIcon name="pfeil" groesse={14} />}
    </button>
  );
}
const VERWEIS_WORT = { baustelle: "Baustelle", schicht: "Schicht", mitarbeiter: "Mitarbeiter", fahrzeug: "Fahrzeug", dokument: "Dokument" };

// h2-bis (05.11, porté 06.11) · RÜCKWEG — der Absender nimmt seine Nachricht zurück, MIT Grund
// (dispoNachrichtenRepository.zuruecknehmen). Die Blase bleibt, geleert.
function Zuruecknehmen({ m, onZuruecknehmen, busy }) {
  const [offen, setOffen] = useState(false);
  const [grund, setGrund] = useState("");
  if (!offen) return <button type="button" className="dt-zurueck-n" disabled={busy} onClick={() => setOffen(true)}
    data-anker={"dispoteam.zuruecknehmen." + m.id}>{tt("Zurücknehmen")}</button>;
  return (
    <form className="dt-zurueck-form" onSubmit={(e) => { e.preventDefault(); if (grund.trim()) onZuruecknehmen(m, grund.trim()).then((ok) => { if (ok) setOffen(false); }); }}>
      <input className="inp" autoFocus maxLength={200} value={grund} onChange={(e) => setGrund(e.target.value)}
        placeholder={tt("Grund der Rücknahme")} aria-label={tt("Grund der Rücknahme")} data-anker={"dispoteam.zuruecknehmen.grund." + m.id} />
      <button type="submit" className="dt-zurueck-ok" disabled={busy || !grund.trim()}>{tt("Zurücknehmen")}</button>
      <button type="button" className="dt-zurueck-ab" onClick={() => { setOffen(false); setGrund(""); }}>{tt("Abbrechen")}</button>
    </form>
  );
}

/** 07.11 · Team : *gras* _italique_ ~barré~ `code` et @mentions — des nœuds React, jamais de HTML. */
const FORMAT_TAG = { fett: "b", kursiv: "i", durch: "s", code: "code" };
export function TextMitFormat({ text }) {
  return textTeile(text).map((x, i) => {
    if (!x.art) return x.t;
    if (x.art === "erwaehnung") return <span key={i} className="dt-erwaehnung">{x.t}</span>;
    const Tag = FORMAT_TAG[x.art];
    return <Tag key={i}>{x.t}</Tag>;
  });
}

export const Blase = memo(function Blase({ m, mein, kollege, art, ich, lokal = null, h, quellen, busy, jetzt, mitglieder = null, zitatWeg = false }) {
  const { onVorschau, onAufgabe, onBezug, onAntwort, onErledigt, onAbsagen, onVerweis } = h;
  const empf = art === "empfehlung";
  const plan = geplant(m, jetzt);
  const gross = art === "nachricht" && !m.dateiId && !m.zitat && nurEmojis(m.text);
  // 06.11 · Teil 4.4 : Hover (Desktop) oder Appui long (Telefon) → die Schnellwahl der Reaktionen.
  const [leiste, setLeiste] = useState(false);
  const [mehr, setMehr] = useState(false);
  const zu = useCallback(() => setLeiste(false), []); const druck = useLangDruck(() => { leisteOeffnen(zu); setLeiste(true); });   // rev B8 : eine neue Leiste schließt die alte
  const reagierbar = !lokal && !plan;
  const reagieren = (e) => { setLeiste(false); setMehr(false); h.onReagieren(m, e); };
  // h2-bis : zurückgenommen — die Blase bleibt, ohne Inhalt, ohne Reaktionen.
  if (m.zurueckgezogen) return (
    <div className={"dt-msg" + (mein ? " dt-mein" : "")} data-anker={"dispoteam.nachricht." + m.id} data-msg-id={m.id}>
      {mitglieder && !mein && <b className="dt-autor">{m.fromName || tt("Kollege")}</b>}
      <div className="dt-blase dt-zurueckgezogen" data-anker="dispoteam.zurueckgezogen"><i>{tt("Nachricht zurückgenommen")}</i></div>
      <div className="dt-meta">{uhrzeit(m.ts)}</div>
    </div>
  );
  return (
    <div className={"dt-msg" + (mein ? " dt-mein" : "") + (leiste ? " dt-leiste-an" : "")} data-anker={"dispoteam.nachricht." + m.id} data-msg-id={m.id}>
      {reagierbar && <ReaktionsLeiste onWahl={reagieren} onMehr={() => setMehr((x) => !x)} onAntworten={() => { setLeiste(false); h.onAntworten(m); }} />}
      {mehr && <EmojiWahl onWahl={reagieren} onZu={() => setMehr(false)} anker="dispoteam.reagieren.emojis" />}
      <div className={"dt-blase" + (empf || art === "aufgabe" ? " dt-empf" : "") + (m.dringend ? " dt-dringend" : "") + (plan ? " dt-geplant" : "") + (gross ? " dt-gross" : "")} data-art={art}
        {...(reagierbar ? druck : {})}>
        {mitglieder && !mein && <b className="dt-autor" data-anker="dispoteam.gruppe.autor">{m.fromName || tt("Kollege")}</b>}
        {m.zitat && <ZitatKarte z={m.zitat} ich={ich} onZiel={h.onZitat} weg={zitatWeg} />}
        {m.dringend && <span className="dt-dringend-marke">{tt("Dringend")}</span>}
        {art !== "nachricht" && art !== "empfehlung" && art !== "audio" && <div className="dt-art-kopf"><DtIcon name={ART_ICON[art]} groesse={13} />{tt(ART_WORT[art])}
          {art === "erinnerung" && m.sichtbarAb && <span className="dt-art-zeit">{plan ? tt("geplant für") + " " : ""}{datumZeit(m.sichtbarAb)}</span>}</div>}
        {empf && <div className="dt-empf-kopf"><span className="dt-empf-marke"><DtIcon name="empfehlung" groesse={13} />{tt("Empfehlung")}</span>{m.titel && <b className="dt-empf-t">{m.titel}</b>}</div>}
        {art === "aufgabe" && <div className="dt-aufgabe-karte"><b className="dt-empf-t">{m.titel}</b>
          {m.faellig && <span className="dt-faellig">{tt("fällig")} {datumZeit(m.faellig)}</span>}</div>}
        {art === "audio" && <div><AudioBlase audio={m.audio} tt={tt} /></div>}
        {m.text && art !== "audio" && !(art === "aufgabe" && m.text === m.titel) && !(m.verweis && m.text === "Verweis: " + m.verweis.label) && <div className={"dt-text" + (gross ? " dt-text-gross" : "")}>{gross ? m.text : <TextMitFormat text={m.text} />}</div>}
        {art === "frage" && <div className="dt-frage" role="group" aria-label={tt("Antworten")}>
          {mein
            ? (m.antwort ? <span className="dt-antwort-ok"><DtIcon name="haken" groesse={14} />{m.antwort.wert} · {uhrzeit(Date.parse(m.antwort.am))}</span>
              : <span className="dt-antwort-wartet">{tt("Noch keine Antwort")}</span>)
            : (m.antworten || []).map((a) => (
              <button key={a} type="button" className={"dt-antwort" + (m.antwort && m.antwort.wert === a ? " an" : "")} aria-pressed={!!(m.antwort && m.antwort.wert === a)}
                disabled={busy || !!(m.antwort && m.antwort.gesehen)} title={m.antwort && m.antwort.gesehen ? tt("Schon beantwortet") : undefined} onClick={() => onAntwort(m, a)}>{a}</button>))}
          {!mein && m.antwort && <span className="dt-art-zeit">{m.antwort.gesehen ? tt("gesehen") : tt("änderbar, bis es gesehen wird")}</span>}
        </div>}
        {m.verweis && <VerweisKarte v={m.verweis} quellen={quellen} onOeffnen={onVerweis} />}
        {m.dateiId && <div className="dt-anhang"><ChatAnhang dateiId={m.dateiId} name={m.dateiName} tt={tt} onOpen={onVorschau} /></div>}
        {m.bezug && m.bezug.view && <button type="button" className="dt-bezug" onClick={() => onBezug(m.bezug.view)}><DtIcon name="pfeil" groesse={14} />{tt(m.bezug.titel || m.bezug.view)}</button>}
        {art === "aufgabe" && (m.aufgabe && m.aufgabe.status === "erledigt"
          ? <div className="dt-aufgabe-ok"><DtIcon name="haken" groesse={14} />{tt("erledigt")}</div>
          : mein ? <div className="dt-aufgabe-offen">{m.aufgabe && m.aufgabe.id ? tt("offen") : tt("noch nicht geöffnet")}</div>
          : <label className="dt-erledigt"><input type="checkbox" disabled={busy || !(m.aufgabe && m.aufgabe.id)} checked={false} onChange={() => onErledigt(m)} /><span>{tt("Erledigt")}</span></label>)}
        {empf && !mein && !mitglieder && (m.aufgabe && m.aufgabe.id
          ? <div className="dt-aufgabe-ok"><DtIcon name="haken" groesse={14} />{tt("Als Aufgabe übernommen")}</div>
          : <button type="button" className="dt-aufgabe" disabled={busy} onClick={() => onAufgabe(m)}><DtIcon name="plus" groesse={14} />{tt("Als Aufgabe übernehmen")}</button>)}
        {empf && mein && m.aufgabe && m.aufgabe.id && <div className="dt-aufgabe-ok"><DtIcon name="haken" groesse={14} />{tt("Als Aufgabe übernommen")}</div>}
        {plan && mein && <button type="button" className="dt-absagen" disabled={busy} onClick={() => onAbsagen(m)}>{tt("Erinnerung absagen")}</button>}
      </div>
      <Reaktionen m={m} ich={ich} onReagieren={h.onReagieren} />
      <div className="dt-meta">{uhrzeit(m.ts)}{mein && !plan && (mitglieder
          ? <Haken m={m} lokal={lokal} stand={gruppeHaken(m, mitglieder)} info={tt(gruppeInfo(m, mitglieder).text || "Noch niemand sonst in der Gruppe")} onNochmal={() => h.onNochmal(m.id)} />
          : <Haken m={m} kollege={kollege} lokal={lokal} onNochmal={() => h.onNochmal(m.id)} />)}
        {mein && !plan && !lokal && !mitglieder && typeof h.onZuruecknehmen === "function" && <Zuruecknehmen m={m} onZuruecknehmen={h.onZuruecknehmen} busy={busy} />}</div>
    </div>
  );
});

/** Der Wähler eines Verweises : Suche über die geladenen Objekte. */
function VerweisWahl({ quellen, wert, onWahl }) {
  const [q, setQ] = useState("");
  const treffer = useMemo(() => verweisKandidaten(quellen, q, 8), [quellen, q]);
  if (wert) return (
    <div className="dt-verweis-gewaehlt"><span className="dt-verweis-typ">{tt(VERWEIS_WORT[wert.typ])}</span><b>{wert.label}</b>
      <button type="button" className="dt-datei-weg" aria-label={tt("Verweis entfernen")} onClick={() => onWahl(null)}>×</button></div>
  );
  return (
    <div className="dt-verweis-wahl" data-anker="dispoteam.verweis.wahl">
      <input className="inp dt-titel" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tt("Baustelle, Schicht, Mitarbeiter, Fahrzeug, Dokument suchen")} aria-label={tt("Verweis suchen")} />
      {treffer.length > 0 ? <div className="dt-verweis-treffer" role="listbox">{treffer.map((k) => (
        <button key={k.typ + k.id} type="button" role="option" aria-selected="false" className="dt-verweis-option" onClick={() => onWahl(k)}>
          <span className="dt-verweis-typ">{tt(VERWEIS_WORT[k.typ])}</span><span>{k.label}</span></button>))}</div>
        : <p className="dt-keine">{tt("Nichts gefunden — nur, was schon geladen ist.")}</p>}
    </div>
  );
}

/** Der Browser-Banc (__tests__/browser) zählt, wie oft der Faden gemalt wird. In der
 *  App fehlt `window.__dtProfil` : nichts geschieht (und ohne Profiling-Build ruft React das nie). */
const fadenGemessen = (id, phase, dauer) => { try { if (typeof window !== "undefined" && typeof window.__dtProfil === "function") window.__dtProfil(id, phase, dauer); } catch { /* nie den Schirm brechen */ } };

/** 06.11 · Teil 4 : der Faden, MEMOISIERT — eine Taste in der Eingabe malt ihn nicht neu
 *  (Banc : 1000 Nachrichten, 40 Profile, < 16 ms je Taste). */
// Stabile Griffe : jede Funktion ruft die AKTUELLE aus der Ref — gelesen beim Ereignis, nie beim Rendern.
const GRIFFE = ["onVorschau", "onAufgabe", "onBezug", "onAntwort", "onErledigt", "onAbsagen", "onVerweis", "onReagieren", "onAntworten", "onZitat", "onNochmal", "onZuruecknehmen"];
const griffeBauen = (ref) => Object.fromEntries(GRIFFE.map((k) => [k, (...a) => ref.current[k](...a)]));

const FadenListe = memo(function FadenListe({ eintraege, ausstehend, ich, kollege, dispoProfiles, quellen, busy, jetzt, h, konten = null }) { const weg = zurueckgenommenIds(eintraege);
  return <Profiler id="dispoteam.faden" onRender={fadenGemessen}>
    {eintraege.map(({ tag, m }) => [
      tag && <div key={"t:" + m.id} className="dt-tag" role="separator" data-anker="dispoteam.tag"><span>{tt(tag)}</span></div>,
      <Blase key={m.id} m={m} mein={istVon(m, ich)} kollege={kollege} art={anzeigeArt(m, dispoProfiles, konten)} jetzt={jetzt} ich={ich} h={h} quellen={quellen} busy={busy} zitatWeg={!!(m.zitat && weg.has(m.zitat.id))} />,
    ])}
    {ausstehend.map((a) => <Blase key={a.m.id} m={a.m} mein kollege={kollege} art="nachricht" jetzt={jetzt} ich={ich} h={h} quellen={quellen} busy={busy} lokal={a.zustand} />)}
  </Profiler>;
});

function Gespraech({ ich, kollege, dispoMsgs, dispoProfiles, onListe, toast, bezug, go, onZurueck, quellen, onVerweis, onReaktionenGesehen = () => {}, konten = null }) {
  const jetzt = useMinute();   // mineur P4 : avance à la minute
  // M2 (relecture P4) : le fil ne dépend PAS de la présence — un « kollege » stable, par ses champs d'identité.
  const kf = useMemo(() => ({ email: kollege.email, id: kollege.id, kontoId: kollege.kontoId, name: kollege.name, drole: kollege.drole, kennung: kollege.kennung, ehemalig: !!kollege.ehemalig }),
    [kollege.email, kollege.id, kollege.kontoId, kollege.name, kollege.drole, kollege.kennung, kollege.ehemalig]);
  const msgs = useMemo(() => faden(dispoMsgs, ich, kf, jetzt), [dispoMsgs, ich, kf, jetzt]);
  const eintraege = useMemo(() => mitTagen(msgs, jetzt), [msgs, jetzt]);
  // Der Faden ist offen : seine Reaktionen gelten als gesehen (nur dieses Gerät, keine Schreibung).
  const marken = useMemo(() => reaktionsMarken(msgs).join("\n"), [msgs]);
  useEffect(() => { if (marken) onReaktionenGesehen(marken.split("\n")); }, [marken]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [zitat, setZitat] = useState(null);
  const [emojiOffen, setEmojiOffen] = useState(false);
  const [ausstehend, setAusstehend] = useAusstehend(kollege.email || kollege.kennung || "");   // 4.1 : die lokale Warteschlange { m, zustand, eingabe } — rev B2 : je Faden, über den Fadenwechsel hinaus
  const [neuUnten, setNeuUnten] = useState(false);
  const fadenRef = useRef(null);
  const untenRef = useRef(true);
  const signale = useSchreibt();
  const schreibt = schreibtGerade(signale, kollege, { email: ich.email, id: ich.kontoId });
  const [art, setArt] = useState("nachricht");
  const [text, setText] = useState("");
  const [titel, setTitel] = useState("");
  const [mitBezug, setMitBezug] = useState(true);
  const [datei, setDatei] = useState(null);
  const [antworten, setAntworten] = useState([...FRAGE_STANDARD]);
  const [faelligTag, setFaelligTag] = useState("");
  const [faelligZeit, setFaelligZeit] = useState("");
  const [erinTag, setErinTag] = useState("");
  const [erinZeit, setErinZeit] = useState("");
  const [fuerMich, setFuerMich] = useState(false);
  const [verweis, setVerweis] = useState(null);
  const [mitVerweis, setMitVerweis] = useState(false);
  const [dringend, setDringend] = useState(false);
  const [busy, setBusy] = useState(false);
  const [vorschau, setVorschau] = useState(null);
  // 06.11 · Sprachnachricht (audio/BRANCHEMENT.md ①) : während der Aufnahme verschwindet die Eingabe.
  const [audioPhase, setAudioPhase] = useState("bereit");
  const nimmtAuf = ["startet", "nimmt-auf", "stoppt", "fertig"].includes(audioPhase);   // Phasen von AudioAufnahme (BRANCHEMENT.md:25)
  const dateiRef = useRef(null);
  const endeRef = useRef(null);
  const taRef = useRef(null);
  // 06.11 (Koordination) : ohne geladene Quelle (data, Cache) gibt es keinen Verweis — der Knopf fehlt.
  const verweisMoeglich = !!(quellen && (quellen.data || (quellen.fahrzeuge && quellen.fahrzeuge.length) || (quellen.dokumente && quellen.dokumente.length)));
  const arten = useMemo(() => composerArten(ich.drole).filter((a) => a !== "verweis" || verweisMoeglich), [ich.drole, verweisMoeglich]);
  // Das Feld wächst mit dem Text (eine Zeile bis höchstens sechs) — nie ein Rollbalken für drei Wörter.
  useEffect(() => { feldHoehe(taRef.current, 144); }, [text]);   // rev : die Höhe nur, wenn sie sich ändert (kein Layout des Fadens je Taste)
  const markiert = useRef(new Set());

  // Gelesen beim Öffnen — und für jede Nachricht, die ankommt, solange offen. 06.11 : auch die Antworten auf meine Fragen.
  // 06.11 · Teil 4 (perf) : nur, wenn die Liste sich bewegt — nie je Taste.
  const offenAlle = useMemo(() => zuMarkieren(dispoMsgs, ich, kf), [dispoMsgs, ich, kf]);
  const antwortNeu = useMemo(() => msgs.some((m) => antwortOffen(m, ich)), [msgs, ich]);
  // M1 (relecture P4) : onglet caché → rien n'est lu (au plus 2 coches grises) ; au retour visible, lu à ce moment.
  const sichtbar = useSichtbar();
  const offenSchluessel = sichtbar ? offenAlle.join(",") + (antwortNeu ? "|a" : "") : "";
  useEffect(() => {
    const offen = offenAlle.filter((id) => !markiert.current.has(id));   // M3 : la ref se lit dans l'effet
    if (!sichtbar || (!offen.length && !antwortNeu)) return;
    offen.forEach((id) => markiert.current.add(id));
    dispoNachrichtenRepository.gelesen({ email: ich.email, kontoId: ich.kontoId }, offen, kf)
      .then((r) => { if (r && r.liste) onListe(r.liste); })
      .catch((e) => { offen.forEach((id) => markiert.current.delete(id)); console.warn("[dispoteam] gelesen", e); });
  }, [offenSchluessel]);   // eslint-disable-line react-hooks/exhaustive-deps
  // 06.11 (relecture P2C, MJ2) : die Aufgabe entsteht EINMAL, beim Senden, durch den Geber
  // (dispoNachrichtenRepository.senden) — der Empfänger legt nie eine an.
  // 4.5 : unten bleiben, wenn ich unten war (oder selbst schrieb) — sonst « ↓ neue Nachrichten ».
  const zumEnde = () => { if (endeRef.current && endeRef.current.scrollIntoView) endeRef.current.scrollIntoView({ block: "end" }); untenRef.current = true; setNeuUnten(false); };
  const letzteVonMir = msgs.length > 0 && istVon(msgs[msgs.length - 1], ich);
  useEffect(() => { if (untenRef.current || letzteVonMir) zumEnde(); else setNeuUnten(true); }, [msgs.length + ausstehend.length]);   // eslint-disable-line react-hooks/exhaustive-deps
  const onScroll = (e) => {
    const f = e.currentTarget;
    untenRef.current = f.scrollHeight - f.scrollTop - f.clientHeight < 80;
    if (untenRef.current && neuUnten) setNeuUnten(false);
  };

  const zuruecksetzen = () => {
    setText(""); setTitel(""); setDatei(null); setArt("nachricht"); setAntworten([...FRAGE_STANDARD]); setFaelligTag(""); setFaelligZeit("");
    setErinTag(""); setErinZeit(""); setFuerMich(false); setVerweis(null); setMitVerweis(false); setDringend(false); setZitat(null); setEmojiOffen(false);
    if (dateiRef.current) dateiRef.current.value = "";
  };
  // 4.1 : die Nachricht geht SOFORT in die lokale Warteschlange (Uhr) ; scheitert sie, « ! » und « erneut senden ».
  const abschicken = async (eingabe, datei) => {
    const id = eingabe.id;
    setAusstehend((l) => l.map((a) => (a.m.id === id ? { ...a, zustand: "wartet" } : a)));
    try {
      let dateiId = null, dateiName = null;
      if (datei && DATEI_ARTEN.includes(eingabe.art)) {
        const pf = await prepFile(datei, 1600);
        dateiId = eingabe.dateiIdVorab || neueId();
        await saveFile(dateiId, pf);
        dateiName = pf.name || datei.name;
      }
      const r = await dispoNachrichtenRepository.senden({ ...eingabe, dateiId, dateiName });
      if (r && r.liste) onListe(r.liste);
      setAusstehend((l) => l.filter((a) => a.m.id !== id));
      return r;
    } catch (e) {
      setAusstehend((l) => l.map((a) => (a.m.id === id ? { ...a, zustand: "fehler" } : a)));
      toast && toast(tt((e && e.message) || "Nicht gesendet"), "err");
      return null;
    }
  };
  const audioSenden = async (aufnahme) => {   // aufnahme = { blob, mime, dauerMs, pegel } ; ein Fehler zeigt AudioAufnahme selbst
    const meta = await audioSpeichern(aufnahme.blob, aufnahme);
    const a = audioNachricht(meta);
    const r = await dispoNachrichtenRepository.senden({
      id: aufnahme.sendeId || (aufnahme.sendeId = neueId()), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name,   // 11.11 (Audit B4) : dieselbe Aufnahme = dieselbe Id
      an: [{ email: kollege.email, id: kollege.id }], text: a.text, art: a.art, audio: a.audio, dringend, zitat,
    });
    if (r && r.liste) onListe(r.liste);
    setDringend(false); setZitat(null);
    untenRef.current = true;
  };
  const nochmal = (id) => { const a = ausstehend.find((x) => x.m.id === id); if (a) abschicken(a.eingabe, a.datei); };
  const senden = async () => {
    if (busy) return;
    const t = text.trim();
    if (art === "verweis" && !verweis) { toast && toast(tt("Verweis wählen"), "warn"); return; }
    if (!t && (art === "frage" || !(datei && DATEI_ARTEN.includes(art))) && art !== "aufgabe" && art !== "verweis") { toast && toast(tt(art === "frage" ? "Frage eingeben" : "Nachricht eingeben"), "warn"); return; }
    if ((art === "empfehlung" || art === "aufgabe") && !titel.trim()) { toast && toast(tt(art === "aufgabe" ? "Titel der Aufgabe fehlt" : "Titel der Empfehlung fehlt"), "warn"); return; }
    if (art === "frage" && new Set(antworten.map((x) => String(x || "").trim()).filter(Boolean)).size < 2) { toast && toast(tt("Zwei bis vier Antworten"), "warn"); return; }   /* 11.11 (Audit B9) : nie still « Ja / Nein » an Stelle der getippten Antworten */ if (art === "erinnerung" && !erinTag) { toast && toast(tt("Zeitpunkt der Erinnerung fehlt"), "warn"); return; }
    setBusy(true);
    try {
      const an = art === "erinnerung" && fuerMich ? [{ email: ich.email, id: ich.kontoId }] : [{ email: kollege.email, id: kollege.id }];
      const eingabe = {
        id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name, an, text: t, art,
        titel: art === "empfehlung" || art === "aufgabe" ? titel : "", zitat,
        bezug: art === "empfehlung" && mitBezug && bezug && bezug.view ? bezug : null,
        antworten: art === "frage" ? antworten : null,
        faellig: art === "aufgabe" && faelligTag ? faelligTag + (faelligZeit ? "T" + faelligZeit : "T23:59") : "",
        verweis: art === "verweis" || mitVerweis ? verweis : null,
        sichtbarAb: art === "erinnerung" ? erinTag + "T" + (erinZeit || "08:00") : "",
        dringend, kontext: art === "erinnerung" && fuerMich ? kollege.email : "",
        // MJ2 : die Aufgabe für den Empfänger, angelegt vom Geber in senden().
        ...(art === "aufgabe" ? { aufgabeFuer: { drole: kollege.drole, name: wer(kollege), vonDrole: ich.drole || null, dispoProfiles } } : {}),
      };
      const d = datei;
      setAusstehend((l) => [...l, { m: { id: eingabe.id, from: ich.email, fromId: ich.kontoId, text: t || (d ? "📎 " + d.name : titel), ts: new Date().toISOString(), art: art === "nachricht" ? undefined : art }, zustand: "wartet", eingabe, datei: d }]);
      zuruecksetzen();
      untenRef.current = true;
      const r = await abschicken(eingabe, d);
      if (!r) return;
      // 06.11 (relecture P2C, MJ2) : die Aufgabe hat senden() schon angelegt (Geber, einmal).
      if (r.aufgabeFehler) toast && toast(tt("Nachricht gesendet — die Aufgabe wurde nicht angelegt"), "warn");
    } catch (e) {
      toast && toast(tt((e && e.message) || "Nicht gesendet"), "err");
    } finally { setBusy(false); }
  };
  const mit = async (lauf, fehler) => {
    if (busy) return;
    setBusy(true);
    try { const r = await lauf(); if (r && r.liste) onListe(r.liste); }
    catch (e) { toast && toast(tt((e && e.message) || fehler), "err"); }
    finally { setBusy(false); }
  };
  // h2-bis : rendet true, wenn die Rücknahme steht (das Formular schließt sich dann).
  const zuruecknehmen = async (m, grund) => {
    if (busy) return false;
    setBusy(true);
    try {
      const r = await dispoNachrichtenRepository.zuruecknehmen(m.id, { email: ich.email, kontoId: ich.kontoId }, { grund });
      if (r && r.verboten) { toast && toast(tt(r.verboten === "grund" ? "Grund der Rücknahme fehlt" : "Nur der Absender kann zurücknehmen"), "warn"); return false; }
      if (r && r.liste) onListe(r.liste);
      return true;
    } catch (e) {
      toast && toast(tt((e && e.message) || "Nicht zurückgenommen"), "err");
      return false;
    } finally { setBusy(false); }
  };
  const aufgabe = (m) => mit(async () => {
    const t = await koordinationRepository.todoSpeichern(empfehlungAlsAufgabe(m, { drole: ich.drole, name: ich.name, vonDrole: kollege.drole || null }));
    const r = await dispoNachrichtenRepository.aufgabeVermerken(m.id, t && t.id); nachGesteFrisch(["koordination"]);   // Lot 1061-b (AUS : rien)
    toast && toast(tt("Aufgabe angelegt — unter „Meine Aufgaben“"));
    return r;
  }, "Aufgabe nicht angelegt");
  const onAntwort = (m, wert) => mit(() => dispoNachrichtenRepository.antworten(m.id, wert, { email: ich.email, id: ich.kontoId, name: ich.name }), "Antwort nicht gesendet");
  const onErledigt = (m) => mit(async () => {
    await koordinationRepository.todoStatus({ id: m.aufgabe.id, status: "erledigt", wer: ich.name || null, rolle: ich.drole || null }); nachGesteFrisch(["koordination"]);   // Lot 1061-b : TodoEcke / KommRubriken rangent la tâche dans « Erledigt » sans attendre l'écho (AUS : rien)
    return dispoNachrichtenRepository.aufgabeErledigt(m.id, { email: ich.email, id: ich.kontoId });
  }, "Nicht abgehakt");
  const onAbsagen = (m) => mit(() => dispoNachrichtenRepository.erinnerungAbsagen(m.id, { email: ich.email, id: ich.kontoId }), "Nicht abgesagt");

  const onBezug = (view) => { if (typeof go === "function") go(view); };
  const onReagieren = (m, emoji) => mit(() => dispoNachrichtenRepository.reagieren(m.id, emoji, { email: ich.email, id: ich.kontoId, name: ich.name }), "Reaktion nicht gespeichert");
  const onAntworten = (m) => { setZitat(zitatBauen(m)); if (taRef.current) taRef.current.focus(); };
  const onZitat = (id) => {
    const el = fadenRef.current && fadenRef.current.querySelector("[data-msg-id=\"" + String(id).replace(/"/g, "") + "\"]");
    if (!el) { toast && toast(tt("Die Nachricht ist nicht mehr im Gespräch"), "warn"); return; }
    if (el.scrollIntoView) el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.classList.add("dt-blitz");
    setTimeout(() => el.classList.remove("dt-blitz"), 1600);
  };
  // Stabile Griffe für den memoisierten Faden : die Funktionen dahinter wechseln, der Griff nicht.
  const griffe = useRef({});
  useEffect(() => { griffe.current = { onVorschau: (v) => setVorschau(v), onAufgabe: aufgabe, onBezug, onAntwort, onErledigt, onAbsagen, onVerweis, onReagieren, onAntworten, onZitat, onNochmal: nochmal, onZuruecknehmen: zuruecknehmen }; });
  // eslint-disable-next-line react-hooks/refs -- motif « ref à jour » : griffeBauen ne lit la ref qu’à l’événement, jamais au rendu
  const h = useMemo(() => griffeBauen(griffe), []);
  const tippen = (e) => {
    setText(e.target.value);
    if (kollege.id) schreibtMelden(kollege.id);   // 4.5 : höchstens einmal je 3 s
  };
  const emojiEinfuegen = (e) => {
    const ta = taRef.current;
    const a = ta && Number.isInteger(ta.selectionStart) ? ta.selectionStart : text.length;
    const b = ta && Number.isInteger(ta.selectionEnd) ? ta.selectionEnd : text.length;
    setText(text.slice(0, a) + e + text.slice(b));
    setEmojiOffen(false);
    setTimeout(() => { if (ta) { ta.focus(); try { ta.setSelectionRange(a + e.length, a + e.length); } catch { /* jsdom */ } } }, 0);
  };
  const anw = anwesenheit(kollege, jetzt);
  const kStatus = statusVon(dispoProfiles, kollege, jetzt);
  const tasten = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); senden(); } };
  const name = wer(kollege);
  const platzhalter = { nachricht: tt("Nachricht an") + " " + name + " …", frage: tt("Deine Frage an") + " " + name + " …",
    aufgabe: tt("Notiz zur Aufgabe (optional)"), empfehlung: tt("Was empfiehlst du — und warum?"),
    verweis: tt("Ein Wort dazu (optional)"), erinnerung: tt("Woran soll erinnert werden?") }[art];

  return (
    <section className="dt-gespraech" aria-label={tt("Gespräch mit") + " " + name}>
      <header className="dt-g-kopf">
        <button type="button" className="dt-zurueck" onClick={onZurueck} aria-label={tt("Zurück zum Team")}><DtIcon name="zurueck" groesse={20} /></button>
        <TeamAvatar email={kollege.email} name={name} online={kollege.online} groesse="l" zustand={kollege.zustand} />
        <div className="dt-g-wer">
          <b className="dt-g-name">{name}</b>
          <span className="dt-g-status" data-anker="dispoteam.anwesenheit" data-stufe={schreibt ? "schreibt" : anw.stufe}>{profilLabel(kollege.drole)} · {schreibt
            ? <span className="dt-schreibt" data-anker="dispoteam.schreibt">{tt("schreibt")}<span className="dt-punkte" aria-hidden="true"><i /><i /><i /></span></span>
            : <span className={"dt-anw dt-anw-" + anw.stufe}>{tt(anw.text)}</span>}</span>
          <StatusText status={kStatus} klasse="dt-g-statustext" />
        </div>
      </header>
      <div className="dt-faden" aria-live="polite" ref={fadenRef} onScroll={onScroll} onPointerDownCapture={leisteTippen}>
        {msgs.length === 0 && <div className="dt-faden-leer">
          <TeamAvatar email={kollege.email} name={name} online={kollege.online} groesse="xl" />
          <b className="dt-leer-t">{tt("Euer Gespräch beginnt hier")}</b>
          <p>{tt("Schreib das erste Wort, stell eine Frage, verweise auf eine Baustelle oder setz eine Erinnerung — nur ihr beide seht dieses Gespräch.")}</p>
        </div>}
        <FadenListe eintraege={eintraege} ausstehend={ausstehend} ich={ich} kollege={kf} dispoProfiles={dispoProfiles} quellen={quellen} busy={busy} jetzt={jetzt} h={h} konten={konten} />
        <div ref={endeRef} />
      </div>
      {neuUnten && <button type="button" className="dt-neu-unten" onClick={zumEnde} data-anker="dispoteam.neu-unten"><DtIcon name="runter" groesse={14} />{tt("neue Nachrichten")}</button>}
      {kollege.ehemalig ? <p className="dt-composer dt-nur-lesen" data-anker="dispoteam.nur-lesen">{tt("Nicht mehr in der Disposition — dieses Gespräch ist nur noch zu lesen.")}</p> : <div className="dt-composer">
        <div className="dt-arten" role="tablist" aria-label={tt("Art")} data-anker="dispoteam.arten">
          {arten.map((a) => <button key={a} type="button" role="tab" aria-selected={art === a} className={"dt-art" + (art === a ? " an" : "")}
            onClick={() => { setArt(a); if (a !== art) setAudioPhase("bereit"); }} data-anker={"dispoteam.art." + a}><DtIcon name={ART_ICON[a]} groesse={15} />{tt(ART_WORT[a])}</button>)}
        </div>
        {(art === "empfehlung" || art === "aufgabe") && <input className="inp dt-titel" maxLength={TITEL_MAX} placeholder={tt(art === "aufgabe" ? "Titel der Aufgabe" : "Titel der Empfehlung")} value={titel} onChange={(e) => setTitel(e.target.value)} />}
        {art === "empfehlung" && bezug && bezug.view && <label className="dt-bezug-wahl"><input type="checkbox" checked={mitBezug} onChange={(e) => setMitBezug(e.target.checked)} /><span>{tt("Bezug auf diesen Bildschirm")}: <b>{tt(bezug.titel || bezug.view)}</b></span></label>}
        {art === "aufgabe" && <div className="dt-felder"><label>{tt("Fällig am")}<DatumFeld className="inp" value={faelligTag} onChange={(e) => setFaelligTag(e.target.value)} /></label>
          <label>{tt("Uhrzeit")}<ZeitFeld className="inp" value={faelligZeit} disabled={!faelligTag} onChange={(e) => setFaelligZeit(e.target.value)} /></label></div>}
        {art === "frage" && <div className="dt-antworten-edit" data-anker="dispoteam.frage.antworten">
          {antworten.map((a, i) => <input key={i} className="inp" maxLength={40} value={a} aria-label={tt("Antwort") + " " + (i + 1)}
            onChange={(e) => setAntworten(antworten.map((x, j) => (j === i ? e.target.value : x)))} />)}
          {antworten.length < ANTWORTEN_MAX && <button type="button" className="dt-art" onClick={() => setAntworten([...antworten, ""])}><DtIcon name="plus" groesse={14} />{tt("Antwort")}</button>}
          {antworten.length > 2 && <button type="button" className="dt-art" onClick={() => setAntworten(antworten.slice(0, -1))} aria-label={tt("Antwort entfernen")}>−</button>}
        </div>}
        {art === "erinnerung" && <div className="dt-felder"><label>{tt("Am")}<DatumFeld className="inp" value={erinTag} onChange={(e) => setErinTag(e.target.value)} /></label>
          <label>{tt("Um")}<ZeitFeld className="inp" value={erinZeit} onChange={(e) => setErinZeit(e.target.value)} /></label>
          <div className="dt-fuer" role="radiogroup" aria-label={tt("Für wen")}>
            <button type="button" role="radio" aria-checked={!fuerMich} className={"dt-art" + (!fuerMich ? " an" : "")} onClick={() => setFuerMich(false)}>{tt("Für")} {name}</button>
            <button type="button" role="radio" aria-checked={fuerMich} className={"dt-art" + (fuerMich ? " an" : "")} onClick={() => setFuerMich(true)}>{tt("Für mich")}</button>
          </div></div>}
        {(art === "verweis" || mitVerweis) && <VerweisWahl quellen={quellen} wert={verweis} onWahl={setVerweis} />}
        {datei && DATEI_ARTEN.includes(art) && <div className="dt-datei-chip"><DtIcon name="datei" groesse={16} /><span className="dt-datei-name">{datei.name}</span><button type="button" className="dt-datei-weg" aria-label={tt("Anhang entfernen")} onClick={() => { setDatei(null); if (dateiRef.current) dateiRef.current.value = ""; }}>×</button></div>}
        <div className="dt-optionen">
          <label className="dt-dringend-wahl" data-anker="dispoteam.dringend"><input type="checkbox" checked={dringend} onChange={(e) => setDringend(e.target.checked)} /><span>{tt("Dringend")}</span></label>
          {verweisMoeglich && VERWEIS_DAZU.includes(art) && !mitVerweis && <button type="button" className="dt-verweis-dazu" onClick={() => setMitVerweis(true)}><DtIcon name="verweis" groesse={14} />{tt("Verweis anfügen")}</button>}
        </div>
        {offlineHinweis(kollege) && !(art === "erinnerung" && fuerMich) && <p className="dt-offline" data-anker="dispoteam.offline"><span className="dt-punkt-aus" aria-hidden="true" />{tt(offlineHinweis(kollege))}</p>}
        {zitat && <div className="dt-zitat-band" data-anker="dispoteam.zitat.band"><DtIcon name="antworten" groesse={16} />
          <span className="dt-zitat-band-t"><b>{tt("Antwort an")} {zitatName(zitat, ich, name)}</b><span>{zitat.text}</span></span>
          <button type="button" className="dt-datei-weg" aria-label={tt("Antwort abbrechen")} onClick={() => setZitat(null)}>×</button></div>}
        {emojiOffen && <EmojiWahl onWahl={emojiEinfuegen} onZu={() => setEmojiOffen(false)} />}
        <div className="dt-eingabe">
          {AUDIO_AN && art === "nachricht" && <AudioAufnahme tt={tt} onAufnahme={audioSenden} onPhase={setAudioPhase} />}
          {!nimmtAuf && <button type="button" className="dt-klammer" title={tt("Emoji")} aria-label={tt("Emoji")} aria-expanded={emojiOffen} data-anker="dispoteam.emoji" onClick={() => setEmojiOffen((x) => !x)}><DtIcon name="smiley" groesse={20} /></button>}
          {!nimmtAuf && DATEI_ARTEN.includes(art) && <button type="button" className="dt-klammer" title={tt("Datei anhängen")} aria-label={tt("Datei anhängen")} onClick={() => dateiRef.current && dateiRef.current.click()}><DtIcon name="klammer" groesse={20} /></button>}
          <input ref={dateiRef} type="file" className="dt-datei-feld" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt" onChange={(e) => setDatei((e.target.files && e.target.files[0]) || null)} />
          {!nimmtAuf && <textarea ref={taRef} className="dt-ta" rows={1} maxLength={TEXT_MAX} value={text} onChange={tippen} onKeyDown={tasten} placeholder={platzhalter} />}
          {!nimmtAuf && <button type="button" className="dt-senden" disabled={busy} onClick={senden} data-anker="dispoteam.senden" aria-label={tt("Senden")}><DtIcon name="senden" groesse={18} /><span className="dt-senden-t">{busy ? "…" : tt("Senden")}</span></button>}
        </div>
      </div>}
      {vorschau && <DateiVorschau file={vorschau} name={vorschau.name} onClose={() => setVorschau(null)} />}
    </section>
  );
}

// Ohne Sitzung (kein `ich`) und ohne Gesten (kein `onClose`, `onListe`) malt das
// Fenster sein leeres Team, statt zu fallen — wie die anderen Modulschirme.
const NIEMAND = Object.freeze({ email: "", name: "", drole: "" });
const nichts = () => {};
// 06.11.2026 · Die Quellen eines Verweises : `data` (App, schon geladen) und der
// Cache von Fuhrpark und Dokumentregister — gelesen, nie abgefragt.
const ausCache = (key, feld) => { try { const d = queryClient.getQueryData(key); return feld ? (d && Array.isArray(d[feld]) ? d[feld] : null) : (Array.isArray(d) ? d : null); } catch { return null; } };
//  07.11.2026 · m-k : le magasin des marques vues vit dans modern.js (gesehenLesen/gesehenMerken), sans e-mail.
const reaktionenGesehenLesen = () => gesehenLesen();
const reaktionenGesehenMerken = (set) => gesehenMerken(set);

/** 06.11 · Teil 4.3 : mein Status — NUR mein Eintrag in state:dispoprofiles (setDispoProfiles). */
function MeinStatus({ ich, dispoProfiles, setDispoProfiles, toast }) {
  const [offen, setOffen] = useState(false);
  // m7 : en mode serveur, la vue locale de MON statut, posée dès la réponse ; l'annuaire suivant la remplace.
  const [lokal, setLokal] = useState(null);
  const sicht = lokal && lokal.basis === dispoProfiles ? lokal.sicht : dispoProfiles;
  const jetzig = statusVon(sicht, { email: ich.email, id: ich.kontoId });
  const speichern = async (wahl) => {
    const status = wahl ? statusBauen(wahl) : null;
    try {
      // Nur MEIN Eintrag — statusSpeichern weist alles andere ab, bevor geschrieben wird.
      const ok = await meinStatusSpeichern(meinStatusAufruf({ dispoProfiles, ich, status, setDispoProfiles, setLokal, rpc: DEMO ? null : dispoRpc }));
      setOffen(false);
      if (ok !== false) toast && toast(tt(status ? "Status gesetzt" : "Status gelöscht"));
    } catch (e) { toast && toast(tt((e && e.message) || "Status nicht gespeichert"), "err"); }
  };
  return (
    <div className="dt-mein-status">
      <button type="button" className="dt-mein-status-k" onClick={() => setOffen((x) => !x)} aria-expanded={offen} data-anker="dispoteam.status.mein">
        {jetzig ? <StatusText status={jetzig} /> : <span className="dt-status-leer"><DtIcon name="smiley" groesse={16} />{tt("Status setzen")}</span>}
      </button>
      {offen && <StatusWahl jetzig={jetzig} onSpeichern={speichern} onZu={() => setOffen(false)} />}
    </div>
  );
}

export default function DispoTeamPanel({ ich = NIEMAND, dispoProfiles, dispoMsgs, praesenz, start = "", onListe = nichts, onClose = nichts, toast, bezug, go, data = null, konten: kontenVorgabe = undefined, setDispoProfiles = null, modus = "fenster" , seiteKopf = null, seiteInhalt = null, seiteFuss = null}) {
  // Nur die Tranchen, die ein Verweis liest — kein Memo auf `data` im Ganzen (Koordination 06.11).
  const weeks = data && data.weeks, mitarbeiter = data && data.stammdaten && data.stammdaten.mitarbeiter;
  const quellen = useMemo(() => ({ data: weeks || mitarbeiter ? { weeks, stammdaten: { mitarbeiter } } : null,
    fahrzeuge: ausCache(["fuhrpark", "uebersicht"], "fahrzeuge"), dokumente: ausCache(["dokumentregister"]) }), [weeks, mitarbeiter]);
  // 06.11 (Relecture M3) : wer ist noch aktiv — EINE Lesung je Öffnen ; ohne sie gilt das Verzeichnis.
  const [kontenStand, setKontenStand] = useState(() => (kontenVorgabe !== undefined ? { konten: kontenVorgabe, grund: null } : { konten: null, grund: null }));
  useEffect(() => {
    if (kontenVorgabe !== undefined) return undefined;
    let lebt = true;
    dispoKontenLesen().then((r) => { if (lebt) setKontenStand(r); }, () => { if (lebt) setKontenStand({ konten: null, grund: "fehler" }); });
    return () => { lebt = false; };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const onVerweis = (ziel) => { if (ziel && verweisOeffnen(ziel)) onClose(); };
  // « 👍 auf deine Nachricht » in der Liste, bis der Faden offen war (nur dieses Gerät).
  const [gesehen, setGesehen] = useState(() => reaktionenGesehenLesen());
  const reaktionen = useMemo(() => offeneReaktionen(dispoMsgs, ich, gesehen), [dispoMsgs, ich, gesehen]);
  const onReaktionenGesehen = (l) => setGesehen((alt) => { if (l.every((x) => alt.has(x))) return alt; const neu = new Set([...alt, ...l]); reaktionenGesehenMerken(neu); return neu; });
  const ungelesen = useMemo(() => ungelesenJeAbsender(dispoMsgs, ich), [dispoMsgs, ich]);
  const team = useMemo(() => teamListe({ dispoProfiles, praesenz, ich: ich.email, ungelesen }), [dispoProfiles, praesenz, ich.email, ungelesen]);
  const [suche, setSuche] = useState("");
  const alle = useMemo(() => teamGruppen({ team, msgs: dispoMsgs, ich, profilName: profilLabel, konten: kontenStand.konten }), [team, dispoMsgs, ich, kontenStand.konten]);
  const gruppen = useMemo(() => gruppenFiltern(alle, suche, profilLabel), [alle, suche]);
  const [gewaehlt, setGewaehlt] = useState(em(start));
  const [startAlt, setStartAlt] = useState(start);   // M3 : état dérivé pendant le rendu, pas d'effet
  if (start !== startAlt) { setStartAlt(start); if (start) setGewaehlt(em(start)); }
  useEffect(() => {
    if (modus === "tab") return undefined;   // 07.11 · Team : un onglet ne se ferme pas
    const f = (e) => { if (e.target && e.target.closest && e.target.closest("textarea,.dt-composer input")) return; if (e.key === "Escape" && !e.defaultPrevented) onClose(); };   // 11.11 (Audit B12) : Escape im Entwurf schließt das Fenster nicht
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onClose, modus]);
  // 06.11 · Gruppe « Dispo »
  const jetzt = useMinute();   // mineur P4 : statut expiré, sans attendre
  const gruppe = useDispoGruppe();
  const gInfo = useMemo(() => (gruppe.bereit ? { ungelesen: gruppeUngelesen(gruppe.nachrichten, { email: ich.email, id: ich.kontoId }),
    letzte: gruppe.nachrichten[gruppe.nachrichten.length - 1] || null, stumm: gruppe.stumm } : null), [gruppe, ich.email, ich.kontoId]);
  const inGruppe = gewaehlt === GRUPPE_ID && !!gInfo;
  const kollege = gewaehlt && !inGruppe ? [...alle.gespraeche, ...alle.online, ...alle.team, ...alle.ehemalige].find((k) => k.email === gewaehlt) || null : null;
  const tab = modus === "tab";
  const koerper = (
        <div className="dt-panel-b">
          <aside className="dt-seite">
            {typeof setDispoProfiles === "function" && ich.email && <MeinStatus ich={ich} dispoProfiles={dispoProfiles} setDispoProfiles={setDispoProfiles} toast={toast} />}
            {tab && seiteKopf}
            {/* 08.11.2026 · KOMM-2 : un panneau du rail de Team remplace la liste (la conversation ouverte reste montée). */}
            {tab && seiteInhalt ? seiteInhalt
              : <TeamListe gruppen={gruppen} gewaehlt={gewaehlt} onWahl={setGewaehlt} suche={suche} onSuche={setSuche} kontenGrund={kontenStand.grund} dispoProfiles={dispoProfiles} reaktionen={reaktionen} gruppeInfo={gInfo} jetzt={jetzt} tab={tab} />}
            {/* 08.11.2026 · KOMM K1 : dans Team, le bandeau des notifications (tête) et les Gruppen (pied) vivent DANS la liste. */}
            {tab && seiteFuss}</aside>
          {inGruppe
            ? <DispoGruppe ich={ich} gruppe={gruppe} dispoProfiles={dispoProfiles} toast={toast} Blase={Blase} audioAn={AUDIO_AN} VerweisWahl={VerweisWahl} quellen={quellen} onVerweis={onVerweis} onZurueck={() => setGewaehlt("")} />
            : kollege
            ? <Gespraech key={kollege.email} ich={ich} kollege={kollege} dispoMsgs={dispoMsgs} dispoProfiles={dispoProfiles} onListe={onListe} toast={toast} bezug={bezug}
                quellen={quellen} onVerweis={onVerweis} onReaktionenGesehen={onReaktionenGesehen} konten={kontenStand.konten}
                go={(v) => { onClose(); if (typeof go === "function") go(v); }} onZurueck={() => setGewaehlt("")} />
            : <div className="dt-wahl-leer">
                <span className="dt-leer-ring dt-leer-gross" aria-hidden="true"><DtIcon name="nachricht" groesse={30} /></span>
                <b className="dt-leer-t">{tt(leerTitel(alle.zahlTeam))}</b>
                <p>{tt("Wähle eine Kollegin oder einen Kollegen, um zu schreiben, eine Datei zu senden oder eine Empfehlung zu geben.")}</p>
                {schnellwahl(alle).length > 0 && <div className="dt-schnell">{schnellwahl(alle).map((k) => (
                  <button key={k.email} type="button" className="dt-schnell-k" onClick={() => setGewaehlt(k.email)}>
                    <TeamAvatar email={k.email} name={wer(k)} online={k.online} groesse="s" zustand={k.zustand} /><span>{wer(k)}</span>
                  </button>))}</div>}
              </div>}
        </div>
  );
  if (tab) return (
    <section className={"dt-panel dt-tab" + (kollege || inGruppe ? " dt-mit-faden" : "")} aria-label={tt("Team")} data-anker="team.chat">
      <div className="dt-panel-h dt-tab-h">
        <span className="dt-panel-ic" aria-hidden="true"><DtIcon name="team" groesse={22} /></span>
        <div className="dt-panel-titel"><span className="dt-ueber">{tt("Kommunikation")}</span><b>{tt("Team")}</b></div>
        <span className={"dt-panel-zahl" + (team.online.length ? "" : " dt-still")}>{team.online.length > 0 && <span className="dt-live" aria-hidden="true" />}{alle.zahlOnline} {tt("online")} · {alle.zahlTeam} {tt("im Team")}</span>
      </div>
      {koerper}
    </section>
  );
  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={"modal dt-panel" + (kollege || inGruppe ? " dt-mit-faden" : "")} role="dialog" aria-modal="true" aria-label={tt("Dispo-Team")} data-anker="dispoteam.fenster">
        <div className="modal-h dt-panel-h">
          <span className="dt-panel-ic" aria-hidden="true"><DtIcon name="team" groesse={22} /></span>
          <div className="dt-panel-titel"><span className="dt-ueber">{tt("Disposition")}</span><b>{tt("Team & Nachrichten")}</b></div>
          <span className={"dt-panel-zahl" + (team.online.length ? "" : " dt-still")} data-anker="dispoteam.zahl">{team.online.length > 0 && <span className="dt-live" aria-hidden="true" />}{alle.zahlOnline} {tt("online")} · {alle.zahlTeam} {tt("im Team")}</span>
          <button type="button" className="m-x" aria-label={tt("Schließen")} onClick={onClose}>×</button>
        </div>
        {koerper}
      </div>
    </div>
  );
}
