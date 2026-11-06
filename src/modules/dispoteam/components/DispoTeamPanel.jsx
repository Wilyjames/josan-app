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
import {
  teamListe, teamGruppen, anzeigeName, schnellwahl, leerTitel, offlineHinweis, faden, zuMarkieren, ungelesenJeAbsender,
  gelesenVom, istVon, empfehlungAlsAufgabe, zeitLabel, uhrzeit, em, TEXT_MAX, TITEL_MAX,
} from "../logic.js";

const neueId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "dm-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const profilLabel = (d) => (d ? tt(DROLE_LABEL[d] || d) : tt("Disposition"));
const wer = (k) => tt(anzeigeName(k, (d) => (d ? DROLE_LABEL[d] || d : "")));   // 06.11 : nie die Adresse

const vorschauText = (v) => (v.mein ? tt("Du") + ": " : "") + (v.art ? tt(v.art) + ": " : "") + (v.inhalt || "");

function KollegeZeile({ k, an, onWahl }) {
  const v = k.letzte;
  const zeit = v ? zeitLabel(v.ts)
    : k.online ? tt("seit") + " " + uhrzeit(k.seit)
    : (k.zuletzt ? tt("zuletzt") + " " + zeitLabel(k.zuletzt) : tt("noch nie online"));
  return (
    <button type="button" className={"dt-zeile" + (an ? " an" : "") + (k.online ? "" : " dt-aus")} onClick={() => k.email && onWahl(k.email)}
      disabled={!k.email} title={k.email ? undefined : tt("Online, aber nicht im Dispo-Verzeichnis — keine Nachricht möglich")}
      aria-current={an ? "true" : undefined} data-anker={"dispoteam.kollege." + (k.email || k.kennung)}>
      <TeamAvatar email={k.email || k.kennung} name={wer(k)} online={k.online} grau={!k.online} />
      <span className="dt-zeile-text">
        <b className="dt-zeile-name">{wer(k)}</b>
        {v ? <span className={"dt-zeile-profil dt-vorschau" + (k.ungelesen > 0 ? " dt-neu" : "")}>{vorschauText(v)}</span>
          : <span className="dt-zeile-profil">{profilLabel(k.drole)}</span>}
      </span>
      <span className="dt-zeile-rechts">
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
export function TeamListe({ gruppen, gewaehlt, onWahl, suche = "", onSuche = () => {} }) {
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
      <p className="dt-hinweis"><DtIcon name="schloss" groesse={14} />{tt("Nur die Disposition. Jedes Gespräch bleibt zwischen euch beiden.")}</p>
    </div>
  );
}

function Blase({ m, mein, kollege, onVorschau, onAufgabe, onBezug, busy }) {
  const empf = m.art === "empfehlung";
  const gelesen = mein && gelesenVom(m, kollege);
  return (
    <div className={"dt-msg" + (mein ? " dt-mein" : "")} data-anker={"dispoteam.nachricht." + m.id}>
      <div className={"dt-blase" + (empf ? " dt-empf" : "")}>
        {empf && <div className="dt-empf-kopf"><span className="dt-empf-marke"><DtIcon name="empfehlung" groesse={13} />{tt("Empfehlung")}</span>{m.titel && <b className="dt-empf-t">{m.titel}</b>}</div>}
        {m.text && <div className="dt-text">{m.text}</div>}
        {m.dateiId && <div className="dt-anhang"><ChatAnhang dateiId={m.dateiId} name={m.dateiName} tt={tt} onOpen={onVorschau} /></div>}
        {m.bezug && m.bezug.view && <button type="button" className="dt-bezug" onClick={() => onBezug(m.bezug.view)}><DtIcon name="pfeil" groesse={14} />{tt(m.bezug.titel || m.bezug.view)}</button>}
        {empf && !mein && (m.aufgabe && m.aufgabe.id
          ? <div className="dt-aufgabe-ok"><DtIcon name="haken" groesse={14} />{tt("Als Aufgabe übernommen")}</div>
          : <button type="button" className="dt-aufgabe" disabled={busy} onClick={() => onAufgabe(m)}><DtIcon name="plus" groesse={14} />{tt("Als Aufgabe übernehmen")}</button>)}
        {empf && mein && m.aufgabe && m.aufgabe.id && <div className="dt-aufgabe-ok"><DtIcon name="haken" groesse={14} />{tt("Als Aufgabe übernommen")}</div>}
      </div>
      <div className="dt-meta">{zeitLabel(m.ts)}{mein && <span className={"dt-quittung" + (gelesen ? " ok" : "")}>{gelesen ? tt("gelesen") : tt("gesendet")}</span>}</div>
    </div>
  );
}

function Gespraech({ ich, kollege, dispoMsgs, onListe, toast, bezug, go, onZurueck }) {
  const msgs = useMemo(() => faden(dispoMsgs, ich, kollege), [dispoMsgs, ich, kollege]);
  const [art, setArt] = useState("nachricht");
  const [text, setText] = useState("");
  const [titel, setTitel] = useState("");
  const [mitBezug, setMitBezug] = useState(true);
  const [datei, setDatei] = useState(null);
  const [busy, setBusy] = useState(false);
  const [vorschau, setVorschau] = useState(null);
  const dateiRef = useRef(null);
  const endeRef = useRef(null);
  const taRef = useRef(null);
  // Das Feld wächst mit dem Text (eine Zeile bis höchstens sechs) — nie ein Rollbalken für drei Wörter.
  useEffect(() => { const ta = taRef.current; if (!ta) return; ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 144) + "px"; }, [text]);
  const markiert = useRef(new Set());

  // Gelesen beim Öffnen — und für jede Nachricht, die ankommt, solange offen.
  const offen = zuMarkieren(dispoMsgs, ich, kollege).filter((id) => !markiert.current.has(id));
  const offenSchluessel = offen.join(",");
  useEffect(() => {
    if (!offen.length) return;
    offen.forEach((id) => markiert.current.add(id));
    dispoNachrichtenRepository.gelesen({ email: ich.email, kontoId: ich.kontoId }, offen)
      .then((r) => { if (r && r.liste) onListe(r.liste); })
      .catch((e) => { offen.forEach((id) => markiert.current.delete(id)); console.warn("[dispoteam] gelesen", e); });
  }, [offenSchluessel]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (endeRef.current && endeRef.current.scrollIntoView) endeRef.current.scrollIntoView({ block: "end" }); }, [msgs.length]);

  const senden = async () => {
    if (busy) return;
    const t = text.trim();
    if (!t && !datei) { toast && toast(tt("Nachricht eingeben"), "warn"); return; }
    if (art === "empfehlung" && !titel.trim()) { toast && toast(tt("Titel der Empfehlung fehlt"), "warn"); return; }
    setBusy(true);
    try {
      let dateiId = null, dateiName = null;
      if (datei) {
        const pf = await prepFile(datei, 1600);
        dateiId = neueId();
        await saveFile(dateiId, pf);
        dateiName = pf.name || datei.name;
      }
      const r = await dispoNachrichtenRepository.senden({
        id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name, an: [{ email: kollege.email, id: kollege.id }], text: t, art,
        titel: art === "empfehlung" ? titel : "", dateiId, dateiName,
        bezug: art === "empfehlung" && mitBezug && bezug && bezug.view ? bezug : null,
      });
      if (r && r.liste) onListe(r.liste);
      setText(""); setTitel(""); setDatei(null); setArt("nachricht");
      if (dateiRef.current) dateiRef.current.value = "";
    } catch (e) {
      toast && toast(tt((e && e.message) || "Nicht gesendet"), "err");
    } finally { setBusy(false); }
  };

  const aufgabe = async (m) => {
    if (busy) return;
    setBusy(true);
    try {
      const vonProfil = kollege.drole || null;
      const t = await koordinationRepository.todoSpeichern(empfehlungAlsAufgabe(m, { drole: ich.drole, name: ich.name, vonDrole: vonProfil }));
      const r = await dispoNachrichtenRepository.aufgabeVermerken(m.id, t && t.id);
      if (r && r.liste) onListe(r.liste);
      toast && toast(tt("Aufgabe angelegt — unter „Meine Aufgaben“"));
    } catch (e) {
      toast && toast(tt((e && e.message) || "Aufgabe nicht angelegt"), "err");
    } finally { setBusy(false); }
  };

  const onBezug = (view) => { if (typeof go === "function") go(view); };
  const tasten = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); senden(); } };

  return (
    <section className="dt-gespraech" aria-label={tt("Gespräch mit") + " " + wer(kollege)}>
      <header className="dt-g-kopf">
        <button type="button" className="dt-zurueck" onClick={onZurueck} aria-label={tt("Zurück zum Team")}><DtIcon name="zurueck" groesse={20} /></button>
        <TeamAvatar email={kollege.email} name={wer(kollege)} online={kollege.online} groesse="l" />
        <div className="dt-g-wer">
          <b className="dt-g-name">{wer(kollege)}</b>
          <span className="dt-g-status">{profilLabel(kollege.drole)} · {kollege.online
            ? <span className="dt-an-text">{tt("online seit")} {uhrzeit(kollege.seit)}</span>
            : (kollege.zuletzt ? tt("zuletzt") + " " + zeitLabel(kollege.zuletzt) : tt("nicht verbunden"))}</span>
        </div>
      </header>
      <div className="dt-faden" aria-live="polite">
        {msgs.length === 0 && <div className="dt-faden-leer">
          <TeamAvatar email={kollege.email} name={wer(kollege)} online={kollege.online} groesse="xl" />
          <b className="dt-leer-t">{tt("Euer Gespräch beginnt hier")}</b>
          <p>{tt("Schreib das erste Wort, schick eine Datei oder gib eine Empfehlung — nur ihr beide seht dieses Gespräch.")}</p>
        </div>}
        {msgs.map((m) => <Blase key={m.id} m={m} mein={istVon(m, ich)} kollege={kollege}
          onVorschau={setVorschau} onAufgabe={aufgabe} onBezug={onBezug} busy={busy} />)}
        <div ref={endeRef} />
      </div>
      <div className="dt-composer">
        <div className="dt-arten" role="tablist" aria-label={tt("Art")}>
          <button type="button" role="tab" aria-selected={art === "nachricht"} className={"dt-art" + (art === "nachricht" ? " an" : "")} onClick={() => setArt("nachricht")}><DtIcon name="nachricht" groesse={15} />{tt("Nachricht")}</button>
          <button type="button" role="tab" aria-selected={art === "empfehlung"} className={"dt-art" + (art === "empfehlung" ? " an" : "")} onClick={() => setArt("empfehlung")}><DtIcon name="empfehlung" groesse={15} />{tt("Empfehlung")}</button>
        </div>
        {art === "empfehlung" && <>
          <input className="inp dt-titel" maxLength={TITEL_MAX} placeholder={tt("Titel der Empfehlung")} value={titel} onChange={(e) => setTitel(e.target.value)} />
          {bezug && bezug.view && <label className="dt-bezug-wahl"><input type="checkbox" checked={mitBezug} onChange={(e) => setMitBezug(e.target.checked)} /><span>{tt("Bezug auf diesen Bildschirm")}: <b>{tt(bezug.titel || bezug.view)}</b></span></label>}
        </>}
        {datei && <div className="dt-datei-chip"><DtIcon name="datei" groesse={16} /><span className="dt-datei-name">{datei.name}</span><button type="button" className="dt-datei-weg" aria-label={tt("Anhang entfernen")} onClick={() => { setDatei(null); if (dateiRef.current) dateiRef.current.value = ""; }}>×</button></div>}
        {offlineHinweis(kollege) && <p className="dt-offline" data-anker="dispoteam.offline"><span className="dt-punkt-aus" aria-hidden="true" />{tt(offlineHinweis(kollege))}</p>}
        <div className="dt-eingabe">
          <button type="button" className="dt-klammer" title={tt("Datei anhängen")} aria-label={tt("Datei anhängen")} onClick={() => dateiRef.current && dateiRef.current.click()}><DtIcon name="klammer" groesse={20} /></button>
          <input ref={dateiRef} type="file" className="dt-datei-feld" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt" onChange={(e) => setDatei((e.target.files && e.target.files[0]) || null)} />
          <textarea ref={taRef} className="dt-ta" rows={1} maxLength={TEXT_MAX} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={tasten}
            placeholder={art === "empfehlung" ? tt("Was empfiehlst du — und warum?") : tt("Nachricht an") + " " + wer(kollege) + " …"} />
          <button type="button" className="dt-senden" disabled={busy} onClick={senden} data-anker="dispoteam.senden" aria-label={tt("Senden")}><DtIcon name="senden" groesse={18} /><span className="dt-senden-t">{busy ? "…" : tt("Senden")}</span></button>
        </div>
      </div>
      {vorschau && <DateiVorschau file={vorschau} name={vorschau.name} onClose={() => setVorschau(null)} />}
    </section>
  );
}

// Ohne Sitzung (kein `ich`) und ohne Gesten (kein `onClose`, `onListe`) malt das
// Fenster sein leeres Team, statt zu fallen — wie die anderen Modulschirme.
const NIEMAND = Object.freeze({ email: "", name: "", drole: "" });
const nichts = () => {};
export default function DispoTeamPanel({ ich = NIEMAND, dispoProfiles, dispoMsgs, praesenz, start = "", onListe = nichts, onClose = nichts, toast, bezug, go }) {
  const ungelesen = useMemo(() => ungelesenJeAbsender(dispoMsgs, ich), [dispoMsgs, ich]);
  const team = useMemo(() => teamListe({ dispoProfiles, praesenz, ich: ich.email, ungelesen }), [dispoProfiles, praesenz, ich.email, ungelesen]);
  const [suche, setSuche] = useState("");
  const alle = useMemo(() => teamGruppen({ team, msgs: dispoMsgs, ich, profilName: profilLabel }), [team, dispoMsgs, ich]);
  const gruppen = useMemo(() => (suche.trim() ? teamGruppen({ team, msgs: dispoMsgs, ich, suche, profilName: profilLabel }) : alle), [alle, team, dispoMsgs, ich, suche]);
  const [gewaehlt, setGewaehlt] = useState(em(start));
  useEffect(() => { if (start) setGewaehlt(em(start)); }, [start]);
  useEffect(() => {
    const f = (e) => { if (e.key === "Escape" && !e.defaultPrevented) onClose(); };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onClose]);
  const kollege = gewaehlt ? [...team.online, ...team.offline].find((k) => k.email === gewaehlt) || null : null;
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
          <aside className="dt-seite"><TeamListe gruppen={gruppen} gewaehlt={gewaehlt} onWahl={setGewaehlt} suche={suche} onSuche={setSuche} /></aside>
          {kollege
            ? <Gespraech key={kollege.email} ich={ich} kollege={kollege} dispoMsgs={dispoMsgs} onListe={onListe} toast={toast} bezug={bezug}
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
