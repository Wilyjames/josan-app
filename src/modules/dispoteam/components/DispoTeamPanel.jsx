// ============================================================
//  03.11.2026 · DISPO-TEAM — DAS FENSTER : links das Team (wer da ist, wer
//  nicht), rechts das Gespräch mit dem gewählten Kollegen — Nachricht,
//  Anhang, Empfehlung (mit Bezug auf den aktuellen Bildschirm), Lesebestätigung.
//  Das Muster der Maison : `.modal-bg` / `.modal` (Tastenblatt, Datencenter).
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { prepFile, saveFile } from "../../../lib/files.js";
import ChatAnhang from "../../chat/components/ChatAnhang.jsx";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { koordinationRepository } from "../../koordination/repository.js";
import { dispoNachrichtenRepository } from "../repository.js";
import TeamAvatar from "./TeamAvatar.jsx";
import DtIcon from "./DtIcon.jsx";
import PushEinladung from "../../notifications/components/PushEinladung.jsx";
import { queryClient } from "../../../data/queryClient.js";
import { dispoKontenLesen } from "../kontenLeser.js";
import {
  teamListe, teamGruppen, anzeigeName, schnellwahl, leerTitel, offlineHinweis, faden, zuMarkieren, ungelesenJeAbsender,
  gelesenVom, istVon, empfehlungAlsAufgabe, zeitLabel, uhrzeit, em, TEXT_MAX, TITEL_MAX,
  gruppenFiltern, anzeigeArt, aufgabeGueltig, nachrichtAlsAufgabe, antwortOffen, geplant, composerArten, verweisAufloesen, verweisKandidaten, verweisOeffnen,
  FRAGE_STANDARD, ANTWORTEN_MAX, DATEI_ARTEN, VERWEIS_DAZU,
} from "../logic.js";

const neueId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "dm-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const profilLabel = (d) => (d ? tt(DROLE_LABEL[d] || d) : tt("Disposition"));
const wer = (k) => tt(anzeigeName(k, (d) => (d ? DROLE_LABEL[d] || d : "")));   // 06.11 : nie die Adresse

const vorschauText = (v) => (v.mein ? tt("Du") + ": " : "") + (v.art ? tt(v.art) + ": " : "") + (v.inhalt || "");

function KollegeZeile({ k, an, onWahl }) {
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
      <TeamAvatar email={k.email || k.kennung} name={wer(k)} online={k.online} grau={!k.online} />
      <span className="dt-zeile-text">
        <b className="dt-zeile-name">{wer(k)}</b>
        {v ? <span className={"dt-zeile-profil dt-vorschau" + (k.ungelesen > 0 ? " dt-neu" : "")}>{vorschauText(v)}</span>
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
export function TeamListe({ gruppen, gewaehlt, onWahl, suche = "", onSuche = () => {}, kontenGrund = null }) {
  const zeile = (k) => <KollegeZeile key={k.email || k.kennung} k={k} an={!!gewaehlt && gewaehlt === k.email} onWahl={onWahl} />;
  const sucht = !!suche.trim();
  let profil = null;
  return (
    <div className="dt-liste" role="list">
      <div className="dt-suche">
        <DtIcon name="suche" groesse={16} />
        <input type="search" className="dt-suche-feld" value={suche} placeholder={tt("Name oder Profil suchen")} aria-label={tt("Im Team suchen")}
          data-anker="dispoteam.suche" onChange={(e) => onSuche(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Escape" && suche) { e.preventDefault(); e.stopPropagation(); onSuche(""); } }} />
      </div>
      <div className="dt-zahl-mobil">{gruppen.zahlOnline} {tt("online")} · {gruppen.zahlTeam} {tt("im Team")}</div>
      {sucht && gruppen.treffer === 0 && <p className="dt-keine">{tt("Niemand gefunden")}</p>}
      {gruppen.gespraeche.length > 0 && <Gruppe name="gespraeche" titel={tt("Gespräche")} zahl={gruppen.gespraeche.length}>{gruppen.gespraeche.map(zeile)}</Gruppe>}
      {(gruppen.online.length > 0 || !sucht) && <Gruppe name="online" titel={tt("Online")} zahl={gruppen.online.length} live={gruppen.zahlOnline > 0}>
        {gruppen.online.length === 0 && <p className="dt-keine">{gruppen.zahlOnline > 0 ? tt("Alle, die online sind, stehen unter « Gespräche ».") : tt("Gerade ist niemand sonst online.")}</p>}
        {gruppen.online.map(zeile)}
      </Gruppe>}
      {gruppen.team.length > 0 && <Gruppe name="team" titel={tt("Team")} zahl={gruppen.team.length}>
        {gruppen.team.map((k) => {
          const p = profilLabel(k.drole);
          const kopf = p !== profil ? <div key={"p:" + p} className="dt-profil-t">{p}</div> : null;
          profil = p;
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
    <button type="button" className={"dt-verweis" + (weg ? " dt-weg" : "")} disabled={weg || !r.ziel} onClick={() => onOeffnen(r.ziel)}
      data-anker={"dispoteam.verweis." + v.typ}>
      <span className="dt-verweis-ic" aria-hidden="true"><DtIcon name={"v-" + v.typ} groesse={18} /></span>
      <span className="dt-verweis-text"><span className="dt-verweis-typ">{tt(VERWEIS_WORT[v.typ] || v.typ)}</span><b>{v.label}</b>
        {weg && <span className="dt-verweis-weg">{tt("nicht mehr vorhanden")}</span>}</span>
      {!weg && r.ziel && <DtIcon name="pfeil" groesse={14} />}
    </button>
  );
}
const VERWEIS_WORT = { baustelle: "Baustelle", schicht: "Schicht", mitarbeiter: "Mitarbeiter", fahrzeug: "Fahrzeug", dokument: "Dokument" };

function Blase({ m, mein, kollege, art, onVorschau, onAufgabe, onBezug, onAntwort, onErledigt, onAbsagen, onVerweis, quellen, busy, jetzt }) {
  const empf = art === "empfehlung";
  const gelesen = mein && gelesenVom(m, kollege);
  const plan = geplant(m, jetzt);
  return (
    <div className={"dt-msg" + (mein ? " dt-mein" : "")} data-anker={"dispoteam.nachricht." + m.id}>
      <div className={"dt-blase" + (empf || art === "aufgabe" ? " dt-empf" : "") + (m.dringend ? " dt-dringend" : "") + (plan ? " dt-geplant" : "")} data-art={art}>
        {m.dringend && <span className="dt-dringend-marke">{tt("Dringend")}</span>}
        {art !== "nachricht" && art !== "empfehlung" && <div className="dt-art-kopf"><DtIcon name={ART_ICON[art]} groesse={13} />{tt(ART_WORT[art])}
          {art === "erinnerung" && m.sichtbarAb && <span className="dt-art-zeit">{plan ? tt("geplant für") + " " : ""}{datumZeit(m.sichtbarAb)}</span>}</div>}
        {empf && <div className="dt-empf-kopf"><span className="dt-empf-marke"><DtIcon name="empfehlung" groesse={13} />{tt("Empfehlung")}</span>{m.titel && <b className="dt-empf-t">{m.titel}</b>}</div>}
        {art === "aufgabe" && <div className="dt-aufgabe-karte"><b className="dt-empf-t">{m.titel}</b>
          {m.faellig && <span className="dt-faellig">{tt("fällig")} {datumZeit(m.faellig)}</span>}</div>}
        {m.text && !(art === "aufgabe" && m.text === m.titel) && !(m.verweis && m.text === "Verweis: " + m.verweis.label) && <div className="dt-text">{m.text}</div>}
        {art === "frage" && <div className="dt-frage" role="group" aria-label={tt("Antworten")}>
          {mein
            ? (m.antwort ? <span className="dt-antwort-ok"><DtIcon name="haken" groesse={14} />{m.antwort.wert} · {uhrzeit(Date.parse(m.antwort.am))}</span>
              : <span className="dt-antwort-wartet">{tt("Noch keine Antwort")}</span>)
            : (m.antworten || []).map((a) => (
              <button key={a} type="button" className={"dt-antwort" + (m.antwort && m.antwort.wert === a ? " an" : "")} aria-pressed={!!(m.antwort && m.antwort.wert === a)}
                disabled={busy || !!(m.antwort && m.antwort.gesehen)} onClick={() => onAntwort(m, a)}>{a}</button>))}
          {!mein && m.antwort && <span className="dt-art-zeit">{m.antwort.gesehen ? tt("gesehen") : tt("änderbar, bis es gesehen wird")}</span>}
        </div>}
        {m.verweis && <VerweisKarte v={m.verweis} quellen={quellen} onOeffnen={onVerweis} />}
        {m.dateiId && <div className="dt-anhang"><ChatAnhang dateiId={m.dateiId} name={m.dateiName} tt={tt} onOpen={onVorschau} /></div>}
        {m.bezug && m.bezug.view && <button type="button" className="dt-bezug" onClick={() => onBezug(m.bezug.view)}><DtIcon name="pfeil" groesse={14} />{tt(m.bezug.titel || m.bezug.view)}</button>}
        {art === "aufgabe" && (m.aufgabe && m.aufgabe.status === "erledigt"
          ? <div className="dt-aufgabe-ok"><DtIcon name="haken" groesse={14} />{tt("erledigt")}</div>
          : mein ? <div className="dt-aufgabe-offen">{m.aufgabe && m.aufgabe.id ? tt("offen") : tt("noch nicht geöffnet")}</div>
          : <label className="dt-erledigt"><input type="checkbox" disabled={busy || !(m.aufgabe && m.aufgabe.id)} checked={false} onChange={() => onErledigt(m)} /><span>{tt("Erledigt")}</span></label>)}
        {empf && !mein && (m.aufgabe && m.aufgabe.id
          ? <div className="dt-aufgabe-ok"><DtIcon name="haken" groesse={14} />{tt("Als Aufgabe übernommen")}</div>
          : <button type="button" className="dt-aufgabe" disabled={busy} onClick={() => onAufgabe(m)}><DtIcon name="plus" groesse={14} />{tt("Als Aufgabe übernehmen")}</button>)}
        {empf && mein && m.aufgabe && m.aufgabe.id && <div className="dt-aufgabe-ok"><DtIcon name="haken" groesse={14} />{tt("Als Aufgabe übernommen")}</div>}
        {plan && mein && <button type="button" className="dt-absagen" disabled={busy} onClick={() => onAbsagen(m)}>{tt("Erinnerung absagen")}</button>}
      </div>
      <div className="dt-meta">{zeitLabel(m.ts)}{mein && !plan && <span className={"dt-quittung" + (gelesen ? " ok" : "")}>{gelesen ? tt("gelesen") : tt("gesendet")}</span>}</div>
    </div>
  );
}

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

function Gespraech({ ich, kollege, dispoMsgs, dispoProfiles, onListe, toast, bezug, go, onZurueck, quellen, onVerweis }) {
  const jetzt = Date.now();
  const msgs = useMemo(() => faden(dispoMsgs, ich, kollege), [dispoMsgs, ich, kollege]);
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
  const dateiRef = useRef(null);
  const endeRef = useRef(null);
  const taRef = useRef(null);
  // 06.11 (Koordination) : ohne geladene Quelle (data, Cache) gibt es keinen Verweis — der Knopf fehlt.
  const verweisMoeglich = !!(quellen && (quellen.data || (quellen.fahrzeuge && quellen.fahrzeuge.length) || (quellen.dokumente && quellen.dokumente.length)));
  const arten = useMemo(() => composerArten(ich.drole).filter((a) => a !== "verweis" || verweisMoeglich), [ich.drole, verweisMoeglich]);
  // Das Feld wächst mit dem Text (eine Zeile bis höchstens sechs) — nie ein Rollbalken für drei Wörter.
  useEffect(() => { const ta = taRef.current; if (!ta) return; ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 144) + "px"; }, [text]);
  const markiert = useRef(new Set());
  const angelegt = useRef(new Set());

  // Gelesen beim Öffnen — und für jede Nachricht, die ankommt, solange offen. 06.11 : auch die Antworten auf meine Fragen.
  const offen = zuMarkieren(dispoMsgs, ich, kollege).filter((id) => !markiert.current.has(id));
  const antwortNeu = msgs.some((m) => antwortOffen(m, ich));
  const offenSchluessel = offen.join(",") + (antwortNeu ? "|a" : "");
  useEffect(() => {
    if (!offen.length && !antwortNeu) return;
    offen.forEach((id) => markiert.current.add(id));
    dispoNachrichtenRepository.gelesen({ email: ich.email, kontoId: ich.kontoId }, offen, kollege)
      .then((r) => { if (r && r.liste) onListe(r.liste); })
      .catch((e) => { offen.forEach((id) => markiert.current.delete(id)); console.warn("[dispoteam] gelesen", e); });
  }, [offenSchluessel]);   // eslint-disable-line react-hooks/exhaustive-deps
  // 06.11 : eine Aufgabe an mich — derselbe Weg wie die Empfehlung (koordinationRepository),
  // und NUR, wenn der Absender sie geben darf ; sonst vermerkt (aufgabe_abgelehnt), nichts angelegt.
  const aufgabenNeu = msgs.filter((m) => m.art === "aufgabe" && !istVon(m, ich) && !(m.aufgabe && m.aufgabe.id) && !angelegt.current.has(m.id));
  useEffect(() => {
    for (const m of aufgabenNeu) {
      angelegt.current.add(m.id);
      if (!aufgabeGueltig(m, dispoProfiles)) { dispoNachrichtenRepository.aufgabeAbgelehnt(m.id).catch(() => {}); continue; }
      koordinationRepository.todoSpeichern(nachrichtAlsAufgabe(m, { drole: ich.drole, name: ich.name, vonDrole: kollege.drole || null, dispoProfiles }))
        .then((t) => dispoNachrichtenRepository.aufgabeVermerken(m.id, t && t.id))
        .then((r) => { if (r && r.liste) onListe(r.liste); })
        .catch((e) => { angelegt.current.delete(m.id); console.warn("[dispoteam] Aufgabe", e); });
    }
  }, [aufgabenNeu.map((m) => m.id).join(",")]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (endeRef.current && endeRef.current.scrollIntoView) endeRef.current.scrollIntoView({ block: "end" }); }, [msgs.length]);

  const zuruecksetzen = () => {
    setText(""); setTitel(""); setDatei(null); setArt("nachricht"); setAntworten([...FRAGE_STANDARD]); setFaelligTag(""); setFaelligZeit("");
    setErinTag(""); setErinZeit(""); setFuerMich(false); setVerweis(null); setMitVerweis(false); setDringend(false);
    if (dateiRef.current) dateiRef.current.value = "";
  };
  const senden = async () => {
    if (busy) return;
    const t = text.trim();
    if (art === "verweis" && !verweis) { toast && toast(tt("Verweis wählen"), "warn"); return; }
    if (!t && !datei && art !== "aufgabe" && art !== "verweis") { toast && toast(tt(art === "frage" ? "Frage eingeben" : "Nachricht eingeben"), "warn"); return; }
    if ((art === "empfehlung" || art === "aufgabe") && !titel.trim()) { toast && toast(tt(art === "aufgabe" ? "Titel der Aufgabe fehlt" : "Titel der Empfehlung fehlt"), "warn"); return; }
    if (art === "erinnerung" && !erinTag) { toast && toast(tt("Zeitpunkt der Erinnerung fehlt"), "warn"); return; }
    setBusy(true);
    try {
      let dateiId = null, dateiName = null;
      if (datei && DATEI_ARTEN.includes(art)) {
        const pf = await prepFile(datei, 1600);
        dateiId = neueId();
        await saveFile(dateiId, pf);
        dateiName = pf.name || datei.name;
      }
      const an = art === "erinnerung" && fuerMich ? [{ email: ich.email, id: ich.kontoId }] : [{ email: kollege.email, id: kollege.id }];
      const r = await dispoNachrichtenRepository.senden({
        id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name, an, text: t, art,
        titel: art === "empfehlung" || art === "aufgabe" ? titel : "", dateiId, dateiName,
        bezug: art === "empfehlung" && mitBezug && bezug && bezug.view ? bezug : null,
        antworten: art === "frage" ? antworten : null,
        faellig: art === "aufgabe" && faelligTag ? faelligTag + (faelligZeit ? "T" + faelligZeit : "T23:59") : "",
        verweis: art === "verweis" || mitVerweis ? verweis : null,
        sichtbarAb: art === "erinnerung" ? erinTag + "T" + (erinZeit || "08:00") : "",
        dringend, kontext: art === "erinnerung" && fuerMich ? kollege.email : "",
      });
      if (r && r.liste) onListe(r.liste);
      // 06.11 (Koordination) : die Aufgabe entsteht BEIM SENDEN, durch den Geber, für den Empfänger
      // (besitzerRolle + besitzerName, quelle « zugewiesen ») — derselbe koordinationRepository-Weg.
      // Scheitert es, legt sie der Empfänger beim Öffnen an (Rückfall unten).
      if (art === "aufgabe" && r && r.nachricht) {
        try {
          const t = await koordinationRepository.todoSpeichern(nachrichtAlsAufgabe(r.nachricht, { drole: kollege.drole, name: wer(kollege),
            vonDrole: ich.drole || null, dispoProfiles }));
          const v = await dispoNachrichtenRepository.aufgabeVermerken(r.nachricht.id, t && t.id);
          if (v && v.liste) onListe(v.liste);
        } catch (e) { console.warn("[dispoteam] Aufgabe beim Senden", e); }
      }
      zuruecksetzen();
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
  const aufgabe = (m) => mit(async () => {
    const t = await koordinationRepository.todoSpeichern(empfehlungAlsAufgabe(m, { drole: ich.drole, name: ich.name, vonDrole: kollege.drole || null }));
    const r = await dispoNachrichtenRepository.aufgabeVermerken(m.id, t && t.id);
    toast && toast(tt("Aufgabe angelegt — unter „Meine Aufgaben“"));
    return r;
  }, "Aufgabe nicht angelegt");
  const onAntwort = (m, wert) => mit(() => dispoNachrichtenRepository.antworten(m.id, wert, { email: ich.email, id: ich.kontoId, name: ich.name }), "Antwort nicht gesendet");
  const onErledigt = (m) => mit(async () => {
    await koordinationRepository.todoStatus({ id: m.aufgabe.id, status: "erledigt", wer: ich.name || null, rolle: ich.drole || null });
    return dispoNachrichtenRepository.aufgabeErledigt(m.id);
  }, "Nicht abgehakt");
  const onAbsagen = (m) => mit(() => dispoNachrichtenRepository.erinnerungAbsagen(m.id, { email: ich.email, id: ich.kontoId }), "Nicht abgesagt");

  const onBezug = (view) => { if (typeof go === "function") go(view); };
  const tasten = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); senden(); } };
  const name = wer(kollege);
  const platzhalter = { nachricht: tt("Nachricht an") + " " + name + " …", frage: tt("Deine Frage an") + " " + name + " …",
    aufgabe: tt("Notiz zur Aufgabe (optional)"), empfehlung: tt("Was empfiehlst du — und warum?"),
    verweis: tt("Ein Wort dazu (optional)"), erinnerung: tt("Woran soll erinnert werden?") }[art];

  return (
    <section className="dt-gespraech" aria-label={tt("Gespräch mit") + " " + name}>
      <header className="dt-g-kopf">
        <button type="button" className="dt-zurueck" onClick={onZurueck} aria-label={tt("Zurück zum Team")}><DtIcon name="zurueck" groesse={20} /></button>
        <TeamAvatar email={kollege.email} name={name} online={kollege.online} groesse="l" />
        <div className="dt-g-wer">
          <b className="dt-g-name">{name}</b>
          <span className="dt-g-status">{profilLabel(kollege.drole)} · {kollege.online
            ? <span className="dt-an-text">{tt("online seit")} {uhrzeit(kollege.seit)}</span>
            : (kollege.zuletzt ? tt("zuletzt") + " " + zeitLabel(kollege.zuletzt) : tt("nicht verbunden"))}</span>
        </div>
      </header>
      <div className="dt-faden" aria-live="polite">
        {msgs.length === 0 && <div className="dt-faden-leer">
          <TeamAvatar email={kollege.email} name={name} online={kollege.online} groesse="xl" />
          <b className="dt-leer-t">{tt("Euer Gespräch beginnt hier")}</b>
          <p>{tt("Schreib das erste Wort, stell eine Frage, verweise auf eine Baustelle oder setz eine Erinnerung — nur ihr beide seht dieses Gespräch.")}</p>
        </div>}
        {msgs.map((m) => <Blase key={m.id} m={m} mein={istVon(m, ich)} kollege={kollege} art={anzeigeArt(m, dispoProfiles)} jetzt={jetzt}
          onVorschau={setVorschau} onAufgabe={aufgabe} onBezug={onBezug} onAntwort={onAntwort} onErledigt={onErledigt} onAbsagen={onAbsagen}
          onVerweis={onVerweis} quellen={quellen} busy={busy} />)}
        <div ref={endeRef} />
      </div>
      {kollege.ehemalig ? <p className="dt-composer dt-nur-lesen" data-anker="dispoteam.nur-lesen">{tt("Nicht mehr in der Disposition — dieses Gespräch ist nur noch zu lesen.")}</p> : <div className="dt-composer">
        <div className="dt-arten" role="tablist" aria-label={tt("Art")} data-anker="dispoteam.arten">
          {arten.map((a) => <button key={a} type="button" role="tab" aria-selected={art === a} className={"dt-art" + (art === a ? " an" : "")}
            onClick={() => setArt(a)} data-anker={"dispoteam.art." + a}><DtIcon name={ART_ICON[a]} groesse={15} />{tt(ART_WORT[a])}</button>)}
        </div>
        {(art === "empfehlung" || art === "aufgabe") && <input className="inp dt-titel" maxLength={TITEL_MAX} placeholder={tt(art === "aufgabe" ? "Titel der Aufgabe" : "Titel der Empfehlung")} value={titel} onChange={(e) => setTitel(e.target.value)} />}
        {art === "empfehlung" && bezug && bezug.view && <label className="dt-bezug-wahl"><input type="checkbox" checked={mitBezug} onChange={(e) => setMitBezug(e.target.checked)} /><span>{tt("Bezug auf diesen Bildschirm")}: <b>{tt(bezug.titel || bezug.view)}</b></span></label>}
        {art === "aufgabe" && <div className="dt-felder"><label>{tt("Fällig am")}<input type="date" className="inp" value={faelligTag} onChange={(e) => setFaelligTag(e.target.value)} /></label>
          <label>{tt("Uhrzeit")}<input type="time" className="inp" value={faelligZeit} disabled={!faelligTag} onChange={(e) => setFaelligZeit(e.target.value)} /></label></div>}
        {art === "frage" && <div className="dt-antworten-edit" data-anker="dispoteam.frage.antworten">
          {antworten.map((a, i) => <input key={i} className="inp" maxLength={40} value={a} aria-label={tt("Antwort") + " " + (i + 1)}
            onChange={(e) => setAntworten(antworten.map((x, j) => (j === i ? e.target.value : x)))} />)}
          {antworten.length < ANTWORTEN_MAX && <button type="button" className="dt-art" onClick={() => setAntworten([...antworten, ""])}><DtIcon name="plus" groesse={14} />{tt("Antwort")}</button>}
          {antworten.length > 2 && <button type="button" className="dt-art" onClick={() => setAntworten(antworten.slice(0, -1))}>−</button>}
        </div>}
        {art === "erinnerung" && <div className="dt-felder"><label>{tt("Am")}<input type="date" className="inp" value={erinTag} onChange={(e) => setErinTag(e.target.value)} /></label>
          <label>{tt("Um")}<input type="time" className="inp" value={erinZeit} onChange={(e) => setErinZeit(e.target.value)} /></label>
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
        <div className="dt-eingabe">
          {DATEI_ARTEN.includes(art) && <button type="button" className="dt-klammer" title={tt("Datei anhängen")} aria-label={tt("Datei anhängen")} onClick={() => dateiRef.current && dateiRef.current.click()}><DtIcon name="klammer" groesse={20} /></button>}
          <input ref={dateiRef} type="file" className="dt-datei-feld" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt" onChange={(e) => setDatei((e.target.files && e.target.files[0]) || null)} />
          <textarea ref={taRef} className="dt-ta" rows={1} maxLength={TEXT_MAX} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={tasten} placeholder={platzhalter} />
          <button type="button" className="dt-senden" disabled={busy} onClick={senden} data-anker="dispoteam.senden" aria-label={tt("Senden")}><DtIcon name="senden" groesse={18} /><span className="dt-senden-t">{busy ? "…" : tt("Senden")}</span></button>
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
export default function DispoTeamPanel({ ich = NIEMAND, dispoProfiles, dispoMsgs, praesenz, start = "", onListe = nichts, onClose = nichts, toast, bezug, go, data = null, konten: kontenVorgabe = undefined }) {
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
  const ungelesen = useMemo(() => ungelesenJeAbsender(dispoMsgs, ich), [dispoMsgs, ich]);
  const team = useMemo(() => teamListe({ dispoProfiles, praesenz, ich: ich.email, ungelesen }), [dispoProfiles, praesenz, ich.email, ungelesen]);
  const [suche, setSuche] = useState("");
  const alle = useMemo(() => teamGruppen({ team, msgs: dispoMsgs, ich, profilName: profilLabel, konten: kontenStand.konten }), [team, dispoMsgs, ich, kontenStand.konten]);
  const gruppen = useMemo(() => gruppenFiltern(alle, suche, profilLabel), [alle, suche]);
  const [gewaehlt, setGewaehlt] = useState(em(start));
  useEffect(() => { if (start) setGewaehlt(em(start)); }, [start]);
  useEffect(() => {
    const f = (e) => { if (e.key === "Escape" && !e.defaultPrevented) onClose(); };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onClose]);
  const kollege = gewaehlt ? [...alle.gespraeche, ...alle.online, ...alle.team, ...alle.ehemalige].find((k) => k.email === gewaehlt) || null : null;
  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={"modal dt-panel" + (kollege ? " dt-mit-faden" : "")} role="dialog" aria-modal="true" aria-label={tt("Dispo-Team")} data-anker="dispoteam.fenster">
        <div className="modal-h dt-panel-h">
          <span className="dt-panel-ic" aria-hidden="true"><DtIcon name="team" groesse={22} /></span>
          <div className="dt-panel-titel"><span className="dt-ueber">{tt("Disposition")}</span><b>{tt("Team & Nachrichten")}</b></div>
          <span className={"dt-panel-zahl" + (team.online.length ? "" : " dt-still")} data-anker="dispoteam.zahl">{team.online.length > 0 && <span className="dt-live" aria-hidden="true" />}{alle.zahlOnline} {tt("online")} · {alle.zahlTeam} {tt("im Team")}</span>
          <button type="button" className="m-x" aria-label={tt("Schließen")} onClick={onClose}>×</button>
        </div>
        <div className="dt-panel-b">
          <aside className="dt-seite"><PushEinladung toast={toast} ruheKey="josan.push.dispoteam.spaeter" ruheTage={7} anker="dispoteam.push" klasse="dt-push"
            titel="Benachrichtigungen auf diesem Gerät aktivieren" satz="" /><TeamListe gruppen={gruppen} gewaehlt={gewaehlt} onWahl={setGewaehlt} suche={suche} onSuche={setSuche} kontenGrund={kontenStand.grund} /></aside>
          {kollege
            ? <Gespraech key={kollege.email} ich={ich} kollege={kollege} dispoMsgs={dispoMsgs} dispoProfiles={dispoProfiles} onListe={onListe} toast={toast} bezug={bezug}
                quellen={quellen} onVerweis={onVerweis}
                go={(v) => { onClose(); if (typeof go === "function") go(v); }} onZurueck={() => setGewaehlt("")} />
            : <div className="dt-wahl-leer">
                <span className="dt-leer-ring dt-leer-gross" aria-hidden="true"><DtIcon name="nachricht" groesse={30} /></span>
                <b className="dt-leer-t">{tt(leerTitel(alle.zahlTeam))}</b>
                <p>{tt("Wähle eine Kollegin oder einen Kollegen, um zu schreiben, eine Datei zu senden oder eine Empfehlung zu geben.")}</p>
                {schnellwahl(alle).length > 0 && <div className="dt-schnell">{schnellwahl(alle).map((k) => (
                  <button key={k.email} type="button" className="dt-schnell-k" onClick={() => setGewaehlt(k.email)}>
                    <TeamAvatar email={k.email} name={wer(k)} online={k.online} groesse="s" /><span>{wer(k)}</span>
                  </button>))}</div>}
              </div>}
        </div>
      </div>
    </div>
  );
}
