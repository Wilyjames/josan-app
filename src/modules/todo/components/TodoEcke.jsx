// ============================================================
//  TodoEcke — le « coin todo » de CHAQUE profil Dispo (P5, Wortlaut 18.07).
//    · VUE CALENDRIER (grille mensuelle, tâches sur le jour de leur deadline)
//      + vue Liste, avec compteurs offen / überfällig / kritisch.
//    · 3 sources visibles côte à côte : 🤖 System-Vorschlag · 📌 Zugewiesen ·
//      ✍️ Selbst. Le profil ajoute ses propres tâches (selbst).
//    · AUTO-Recensement : les Vorschläge dérivés des anomalies (LN/Beleg/
//      Dokument/Bestätigung) qui concernent CE profil sont proposés à
//      l'übernehmen (idempotent).
//    · Réponse à une tâche assignée : « Organisation vorschlagen » (Deadline)
//      → remonte à l'Überwachung du demandeur (Teamleiter/GF). Fil de
//      messages bidirectionnel tout au long.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { isoDay, dateLabel } from "../../../lib/dates.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { useMeineTodos } from "../hooks.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { useUnbestaetigt } from "../../bestaetigung/hooks.js";
import { belegFehlt } from "../../kraftstoff/logic.js";
import { laeuftAbListe } from "../../verwaltung/logic.js";
import { lnManagementListe, arbeitsliste } from "../../ln/management.js";
import {
  TODO_PRIO, statusInfo, quelleInfo, prioInfo, istUeberfaellig,
  todoZusammenfassung, todosSortiert, selbstTodo,
  autoTodos, neueVorschlaege, vorschlaegeFuer, todosKalender, monatVerschieben,
} from "../logic.js";

const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const rolleLabel = (r) => tt(DROLE_LABEL[r] || r);
const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");

// ---------- Auto-Vorschläge live (mêmes anomalies que le cockpit Teamleiter) ----------
function useVorschlaege({ drole, week, lnState, mitarbeiter, todos }) {
  const lt = useLeitstand({ enabled: true });
  const vw = useVerwaltung();
  const ub = useUnbestaetigt(week, {});
  return useMemo(() => {
    const anfragen = lt.anfragen || [];
    const belegeFehlen = anfragen.filter((a) => a.status !== "eingereicht" && belegFehlt(a))
      .map((a) => ({ id: a.id, mitarbeiter: a.mitarbeiter || a.name }));
    const dokAblauf = laeuftAbListe(vw.maDokumente, vw.dokumentTypen, mitarbeiter || [])
      .map((d) => ({ maName: d.maName, typ: d.typName, refId: d.id, tage: d.tage, abgelaufen: d.status === "abgelaufen" }));
    const lnListe = week ? lnManagementListe(week, lnState || {}) : [];
    const lnOffen = arbeitsliste(lnListe).filter((e) => e.needsLn)
      .map((e) => ({ baustelle: e.title, key: e.key, id: e.key }));
    const drafts = autoTodos({
      lnOffen, belegeFehlen, dokAblauf,
      schichtUnbestaetigt: ub.badge || 0,
    });
    return neueVorschlaege(vorschlaegeFuer(drafts, drole), todos || []);
  }, [lt.anfragen, vw.maDokumente, vw.dokumentTypen, week, lnState, mitarbeiter, ub.badge, drole, todos]);
}

// ============================================================
//  Fil de messages d'une tâche
// ============================================================
function Nachrichten({ t, wer, onSend }) {
  const [text, setText] = useState("");
  const liste = t.nachrichten || [];
  const send = async () => {
    if (!text.trim()) return;
    await onSend({ id: t.id, von: wer, text });
    setText("");
  };
  return (
    <div className="td-thread">
      {liste.map((n) => (
        <div key={n.id} className="td-msg">
          <b>{rolleLabel(n.von)}:</b> <span>{n.text}</span>
          <em className="fns"> · {tagLbl(n.ts)}</em>
        </div>
      ))}
      <div className="td-msg-in no-print">
        <input className="inp" placeholder={tt("Nachricht an den/die Auftraggeber:in …")}
          value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") send(); }} />
        <button className="btn-ghost sm" onClick={send}>{tt("Senden")}</button>
      </div>
    </div>
  );
}

// ============================================================
//  Carte d'une tâche
// ============================================================
function AufgabeKarte({ t, td, wer, toast }) {
  const [orgDeadline, setOrgDeadline] = useState(t.organisationDeadline ? isoDay(new Date(t.organisationDeadline)) : (t.deadline ? isoDay(new Date(t.deadline)) : ""));
  const [threadOpen, setThreadOpen] = useState(false);
  const st = statusInfo(t.status);
  const q = quelleInfo(t.quelle);
  const ueber = istUeberfaellig(t);
  const wrap = async (fn, ok) => {
    try { await fn(); toast && toast("✓ " + tt(ok)); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const zugewiesen = t.quelle === "zugewiesen";
  const anzahlMsg = (t.nachrichten || []).length;
  return (
    <div className={"kf-item " + st.farbe}>
      <div className="kf-item-h">
        <b className="kf-item-t">{q.ic} {t.titel}</b>
        <span className="grow" />
        <span className={"kf-chip " + prioInfo(t.prioritaet).farbe}>{tt(prioInfo(t.prioritaet).label)}</span>
        <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span>
        {ueber && <span className="kf-chip rot">⏰ {tt("überfällig")}</span>}
      </div>
      <div className="kf-item-z">
        <span>{q.ic} {tt(q.label)}{t.zugewiesenVon ? " · " + tt("von") + " " + rolleLabel(t.zugewiesenVon) : ""}</span>
        {t.deadline && <span>📅 {tt("bis")} {tagLbl(t.deadline)}</span>}
        {t.organisationStatus &&
          <span>🗂 {tt("Organisation")}: {tt(t.organisationStatus)}{t.organisationDeadline ? ` (${tagLbl(t.organisationDeadline)})` : ""}</span>}
      </div>
      {t.beschreibung && <div className="kf-item-g">{t.beschreibung}</div>}

      {/* Consigne explicite au profil destinataire (Wortlaut 18.07) */}
      {zugewiesen && !t.organisationStatus && (t.status === "offen" || t.status === "in_arbeit") &&
        <div className="hint" style={{ margin: "6px 0", borderLeft: "3px solid #B45A1B", background: "rgba(180,90,27,.08)" }}>
          📌 {tt("Dir wurde diese Aufgabe zugewiesen. Bitte schlage eine Organisation vor (wie & bis wann) und halte die Frist ein.")}
        </div>}

      {/* Réponse à une tâche assignée : proposer une organisation (Deadline) */}
      {zugewiesen && t.organisationStatus !== "akzeptiert" && (t.status === "offen" || t.status === "in_arbeit") &&
        <div className="td-org no-print">
          <span className="fns">{t.organisationStatus === "vorgeschlagen" ? tt("Organisation aktualisieren") : tt("Organisation vorschlagen")}:</span>
          <input className="inp" type="date" value={orgDeadline} onChange={(e) => setOrgDeadline(e.target.value)} />
          <button className="btn-ghost sm" onClick={() => wrap(
            () => td.todoOrganisation({ id: t.id, organisationDeadline: orgDeadline ? new Date(orgDeadline).toISOString() : null }),
            "Organisation vorgeschlagen — Auftraggeber:in benachrichtigt")}>
            📤 {tt("An Auftraggeber:in melden")}</button>
        </div>}

      <div className="kf-lt-akt no-print">
        {t.status !== "in_arbeit" && t.status !== "erledigt" &&
          <button className="btn-ghost sm" onClick={() => wrap(() => td.todoStatus({ id: t.id, status: "in_arbeit" }), "Aufgabe aktualisiert")}>▶ {tt("In Arbeit")}</button>}
        {t.status !== "erledigt" &&
          <button className="btn-ghost sm" onClick={() => wrap(() => td.todoStatus({ id: t.id, status: "erledigt" }), "Aufgabe erledigt")}>✓ {tt("Erledigt")}</button>}
        {t.status === "erledigt" &&
          <button className="btn-ghost sm" onClick={() => wrap(() => td.todoStatus({ id: t.id, status: "offen" }), "Aufgabe aktualisiert")}>↺ {tt("Wieder öffnen")}</button>}
        {(zugewiesen || anzahlMsg > 0) &&
          <button className="btn-ghost sm" onClick={() => setThreadOpen((o) => !o)}>💬 {tt("Nachrichten")}{anzahlMsg > 0 ? ` (${anzahlMsg})` : ""}</button>}
        {t.quelle === "selbst" &&
          <button className="linkbtn" onClick={() => wrap(() => td.todoLoeschen(t.id), "Aufgabe gelöscht")}>🗑</button>}
      </div>
      {threadOpen && <Nachrichten t={t} wer={wer.rolle} onSend={(a) => wrap(() => td.todoNachricht(a), "Nachricht gesendet")} />}
    </div>
  );
}

// ============================================================
//  Formulaire « Selbst-Aufgabe »
// ============================================================
const LEER = { titel: "", beschreibung: "", prioritaet: "info", deadline: "" };
function SelbstFormular({ wer, onSave, onClose }) {
  const [f, setF] = useState(LEER);
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  return (
    <div className="kf-item blau" style={{ marginBottom: 10 }}>
      <div className="kf-item-h"><b className="kf-item-t">✍️ {tt("Eigene Aufgabe")}</b></div>
      <div className="fp-form">
        <label className="lbl">{tt("Priorität")}
          <select className="inp" value={f.prioritaet} onChange={(e) => patch({ prioritaet: e.target.value })}>
            {TODO_PRIO.map((p) => <option key={p} value={p}>{tt(prioInfo(p).label)}</option>)}
          </select></label>
        <label className="lbl">{tt("Deadline")}
          <input className="inp" type="date" value={f.deadline} onChange={(e) => patch({ deadline: e.target.value })} /></label>
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Titel")} *
          <input className="inp" value={f.titel} onChange={(e) => patch({ titel: e.target.value })} /></label>
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Beschreibung")}
          <textarea className="inp ta" rows={2} value={f.beschreibung} onChange={(e) => patch({ beschreibung: e.target.value })} /></label>
      </div>
      <div className="kf-lt-akt" style={{ marginTop: 8 }}>
        <button className="btn-prim fp-einst-btn" onClick={() => onSave(selbstTodo(f, wer))}>{tt("Hinzufügen")}</button>
        <button className="btn-ghost sm" onClick={onClose}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}

// ============================================================
//  Vue calendrier (grille mensuelle)
// ============================================================
function Kalender({ kal, selIso, onNav, onPick }) {
  return (
    <div className="td-cal">
      <div className="td-cal-h no-print">
        <button className="btn-ghost sm" onClick={() => onNav(-1)}>‹</button>
        <b>{kal.label}</b>
        <button className="btn-ghost sm" onClick={() => onNav(1)}>›</button>
      </div>
      <div className="td-cal-grid">
        {WT.map((w) => <div key={w} className="td-cal-wd">{w}</div>)}
        {kal.wochen.flat().map((z) => {
          const kritisch = z.todos.some((t) => t.prioritaet === "kritisch" && (t.status === "offen" || t.status === "in_arbeit"));
          const cls = ["td-cal-d"];
          if (!z.imMonat) cls.push("aus");
          if (z.heute) cls.push("heute");
          if (z.iso === selIso) cls.push("sel");
          if (z.ueberfaellig) cls.push("ueber");
          else if (kritisch) cls.push("krit");
          else if (z.offen) cls.push("hat");
          return (
            <button key={z.iso} className={cls.join(" ")} onClick={() => onPick(z.iso === selIso ? null : z.iso)}>
              <span className="td-cal-n">{z.tag}</span>
              {z.todos.length > 0 && <span className="td-cal-b">{z.todos.length}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
//  Écran
// ============================================================
export default function TodoEcke({ drole, kontoId, toast, week, lnState, mitarbeiter }) {
  const wer = useMemo(() => ({ rolle: drole, id: kontoId || null }), [drole, kontoId]);
  const td = useMeineTodos(wer);
  const vorschlaege = useVorschlaege({ drole, week, lnState, mitarbeiter, todos: td.alleTodos });
  const [ansicht, setAnsicht] = useState("kalender"); // kalender | liste
  const [form, setForm] = useState(false);
  const [monat, setMonat] = useState(() => ({ jahr: new Date().getFullYear(), monat: new Date().getMonth() }));
  const [selIso, setSelIso] = useState(null);

  const zus = todoZusammenfassung(td.meine);
  const kal = useMemo(() => todosKalender(td.meine, monat), [td.meine, monat]);
  const liste = useMemo(() => {
    if (ansicht === "kalender" && selIso)
      return todosSortiert(td.meine.filter((t) => t.deadline && isoDay(new Date(t.deadline)) === selIso));
    return todosSortiert(td.meine);
  }, [td.meine, ansicht, selIso]);

  const save = async (t) => {
    try { await td.todoSpeichern(t); toast && toast("✓ " + tt("Aufgabe hinzugefügt")); setForm(false); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const uebernehmen = async (d) => {
    try { await td.vorschlagUebernehmen(d); toast && toast("✓ " + tt("Vorschlag übernommen")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };

  if (td.laedt) return <div className="hint">{tt("Wird geladen …")}</div>;

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🗒️</span>
          <span className="sec-t">{tt("MEINE AUFGABEN")} — {rolleLabel(drole)}</span>
          <span className="grow" />
          <div className="td-seg no-print">
            <button className={ansicht === "kalender" ? "on" : ""} onClick={() => setAnsicht("kalender")}>📅 {tt("Kalender")}</button>
            <button className={ansicht === "liste" ? "on" : ""} onClick={() => { setAnsicht("liste"); setSelIso(null); }}>≣ {tt("Liste")}</button>
          </div>
          {!form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} onClick={() => setForm(true)}>＋ {tt("Aufgabe")}</button>}
        </div>
        <div className="sec-b">
          <div className="kf-lt-betraege" style={{ marginBottom: 10 }}>
            <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("offen")}</span><b>{zus.offen}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("überfällig")}</span>
              <b style={{ color: zus.ueberfaellig ? "var(--rot,#b3261e)" : undefined }}>{zus.ueberfaellig}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("kritisch")}</span><b>{zus.kritisch}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("erledigt")}</span><b>{zus.erledigt}</b></div>
          </div>
          {form && <SelbstFormular wer={wer} onSave={save} onClose={() => setForm(false)} />}
          {ansicht === "kalender" &&
            <Kalender kal={kal} selIso={selIso} onPick={setSelIso}
              onNav={(delta) => { setMonat((m) => monatVerschieben(m.jahr, m.monat, delta)); setSelIso(null); }} />}
        </div>
      </section>

      {/* System-Vorschläge (auto-recensement) concernant ce profil */}
      {vorschlaege.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">🤖</span>
            <span className="sec-t">{tt("SYSTEM-VORSCHLÄGE")} ({vorschlaege.length})</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Automatisch aus Anomalien erkannt (LN · Belege · Dokumente · Bestätigungen). Übernehmen, um sie im Kalender zu verfolgen.")}</div>
            <div className="kf-liste" style={{ marginTop: 8 }}>
              {vorschlaege.map((d) => (
                <div key={d.vorschlagKey} className={"kf-item " + prioInfo(d.prioritaet).farbe}>
                  <div className="kf-item-h"><b className="kf-item-t">🤖 {d.titel}</b>
                    <span className="grow" />
                    <span className={"kf-chip " + prioInfo(d.prioritaet).farbe}>{tt(prioInfo(d.prioritaet).label)}</span>
                    <button className="btn-ghost sm no-print" onClick={() => uebernehmen(d)}>＋ {tt("Übernehmen")}</button>
                  </div>
                  {d.beschreibung && <div className="kf-item-g">{d.beschreibung}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>}

      <section className="sec">
        <div className="sec-h"><span className="sec-n">•</span>
          <span className="sec-t">
            {ansicht === "kalender" && selIso ? tt("AUFGABEN AM") + " " + tagLbl(selIso) : tt("ALLE MEINE AUFGABEN")} ({liste.length})</span>
          {ansicht === "kalender" && selIso &&
            <><span className="grow" /><button className="btn-ghost sm no-print" onClick={() => setSelIso(null)}>✕ {tt("Filter")}</button></>}
        </div>
        <div className="sec-b">
          {!liste.length && <div className="hint">{ansicht === "kalender" && selIso ? tt("Keine Aufgabe an diesem Tag.") : tt("Keine Aufgaben — alles erledigt.")}</div>}
          <div className="kf-liste">
            {liste.map((t) => <AufgabeKarte key={t.id} t={t} td={td} wer={wer} toast={toast} />)}
          </div>
        </div>
      </section>
    </div>
  );
}
