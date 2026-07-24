// ============================================================
//  TeamleiterBereich — écran du profil TEAMLEITER (P5, décision 18.07).
//  « le teamleiter coordonne le travail et s'assure que les objectifs
//   journaliers/hebdomadaires sont TOUS atteints ; s'assure que tous les
//   Anfragen sont répondus … peut recevoir des tâches du GF ET donner des
//   tâches aux profils ; überwacht tout ce qui se passe. »
//  QUATRE menus détaillés, routés par la prop `view` :
//    · koord         — Koordination-Cockpit (Ziele, Eskalationen, Anfragen-Radar)
//    · todosall      — Alle Aufgaben aller Abteilungen + Aufgabe zuweisen
//    · ziele         — Tages-/Wochenziele (« erreicht ? ») + anlegen
//    · ueberwachung  — Überwachung der zugewiesenen Aufgaben (Organisation)
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { isoDay, dateLabel } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { useKoordination } from "../hooks.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import KraftstoffAbweichungen from "../../kraftstoff/components/KraftstoffAbweichungen.jsx";
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { belegFehlt } from "../../kraftstoff/logic.js";
import { nichtPlanbar } from "../../verwaltung/logic.js";
import { lnManagementListe, mgmtBilanz } from "../../ln/management.js";
import {
  KOORD_ROLLEN, TODO_PRIO, TODO_STATUS,
  statusInfo, quelleInfo, prioInfo, istUeberfaellig,
  todosNachRolle, todosSortiert, todoZusammenfassung, ueberwachung,
  zielStatusInfo, zieleDerPeriode, zielFortschritt, eskalationen,
} from "../logic.js";
import { todosKalender, monatVerschieben } from "../../todo/logic.js";
import Kalender from "../../todo/components/Kalender.jsx";

const rolleLabel = (r) => tt(DROLE_LABEL[r] || r);
const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");

// ============================================================
//  Kennzahlen partagées (Anfragen-Radar & Eskalationen) — dérivées des
//  vraies données de la démo (Leitstand, Verwaltung, LN, Todos).
// ============================================================
function useKennzahlen({ ko, week, lnState, mitarbeiter, einstellungen }) {
  const lt = useLeitstand({ enabled: true });
  const vw = useVerwaltung();

  return useMemo(() => {
    const anfragen = lt.anfragen || [];
    const kraftstoffOffen = anfragen.filter((a) => a.status === "eingereicht").length;
    const belegeFehlen = anfragen.filter((a) => belegFehlt(a)).length;
    const npl = nichtPlanbar(mitarbeiter, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, new Date(), einstellungen);
    const lnListe = week ? lnManagementListe(week, lnState || {}) : [];
    const lnBil = mgmtBilanz(lnListe);
    const lnAbgelehnt = lnListe.filter((e) => e.lnStatus === "abgelehnt");
    const todosUeberfaellig = (ko.todos || []).filter((t) => istUeberfaellig(t)).length;
    return {
      kraftstoffOffen, belegeFehlen,
      dokAbgelaufen: npl.length,
      lnOffen: lnBil.ohneLn, lnAbgelehnt,
      todosUeberfaellig,
    };
  }, [einstellungen, lt.anfragen, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, week, lnState, mitarbeiter, ko.todos]);
}

// ============================================================
//  ① Koordination-Cockpit
// ============================================================
function KoordCockpit({ ko, kz, istErreichbar, goto }) {
  const zTag = zielFortschritt(zieleDerPeriode(ko.ziele, "tag", new Date().toISOString()));
  const zWoche = zielFortschritt(zieleDerPeriode(ko.ziele, "woche", new Date().toISOString()));
  const tz = todoZusammenfassung(ko.todos);
  const esk = eskalationen({
    lnAbgelehnt2x: kz.lnAbgelehnt, bestaetigungOffen: 0,
    belegeFehlen: kz.belegeFehlen, dokAbgelaufen: kz.dokAbgelaufen,
    kraftstoffOffen: kz.kraftstoffOffen, todosUeberfaellig: kz.todosUeberfaellig,
  });
  const anfragenAlleBeantwortet = kz.kraftstoffOffen === 0 && kz.lnOffen === 0;

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🎯</span>
          <span className="sec-t">{tt("KOORDINATION — LAGE HEUTE")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Läuft alles reibungslos? Ziele erreicht, alle Anfragen beantwortet, keine Eskalation offen.")}</div>
          <div className="kf-lt-betraege" style={{ marginTop: 10 }}>
            <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("Ziele heute")}</span>
              <b>{zTag.erreicht}/{zTag.gesamt}{zTag.quote != null ? ` · ${zTag.quote}%` : ""}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Ziele Woche")}</span>
              <b>{zWoche.erreicht}/{zWoche.gesamt}{zWoche.quote != null ? ` · ${zWoche.quote}%` : ""}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("Aufgaben offen")}</span>
              <b>{tz.offen}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("überfällig")}</span>
              <b style={{ color: tz.ueberfaellig ? "var(--rot,#b3261e)" : undefined }}>{tz.ueberfaellig}</b></div>
          </div>
          <div style={{ marginTop: 12 }}>
            {anfragenAlleBeantwortet
              ? <div className="okrow">✓ <span>{tt("Alle Anfragen sind beantwortet — nichts offen.")}</span></div>
              : <div className="warnrow" style={{ borderLeftColor: "#B45A1B" }}>
                  {tt("Nicht alle Anfragen beantwortet")}: {kz.kraftstoffOffen} {tt("Kraftstoff")} · {kz.lnOffen} {tt("LN offen")}</div>}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">🚨</span>
          <span className="sec-t">{tt("ESKALATIONEN & RADAR")} ({esk.length})</span></div>
        <div className="sec-b">
          {!esk.length && <div className="okrow">✓ <span>{tt("Keine Eskalation — alles im grünen Bereich.")}</span></div>}
          <div className="kf-liste">
            {esk.map((e, i) => (
              <div key={i} className={"kf-item " + e.schwere}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{e.ic} {tt(e.text)}</b>
                  <span className="grow" />
                  {e.ziel && istErreichbar(e.ziel) &&
                    <button className="btn-ghost sm no-print" onClick={() => goto(e.ziel)}>{tt("Öffnen")}</button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================
//  ② Alle Aufgaben — todos aller Abteilungen + zuweisen
// ============================================================
const LEER_TODO = { besitzerRolle: "", titel: "", beschreibung: "", prioritaet: "wichtig", deadline: "" };

function AufgabeFormular({ start, onSave, onClose, akteur }) {
  const [f, setF] = useState(start);
  const [busy, setBusy] = useState(false);
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  const save = async () => {
    setBusy(true);
    try {
      await onSave({
        ...f, titel: clean(f.titel), beschreibung: clean(f.beschreibung) || null,
        deadline: f.deadline ? new Date(f.deadline).toISOString() : null,
        quelle: "zugewiesen", zugewiesenVon: akteur,
      });
      onClose();
    } catch { /* toast en amont */ } finally { setBusy(false); }
  };
  return (
    <div className="kf-item blau" style={{ marginBottom: 10 }}>
      <div className="kf-item-h"><b className="kf-item-t">📌 {tt("Aufgabe zuweisen")}</b></div>
      <div className="fp-form">
        <label className="lbl">{tt("An Abteilung")} *
          <select className="inp" value={f.besitzerRolle} onChange={(e) => patch({ besitzerRolle: e.target.value })}>
            <option value="">{tt("— wählen —")}</option>
            {KOORD_ROLLEN.map((r) => <option key={r} value={r}>{rolleLabel(r)}</option>)}
          </select></label>
        <label className="lbl">{tt("Priorität")}
          <select className="inp" value={f.prioritaet} onChange={(e) => patch({ prioritaet: e.target.value })}>
            {TODO_PRIO.map((p) => <option key={p} value={p}>{tt(prioInfo(p).label)}</option>)}
          </select></label>
        <label className="lbl">{tt("Deadline")}
          <input className="inp" type="date" value={f.deadline || ""} onChange={(e) => patch({ deadline: e.target.value })} /></label>
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Titel")} *
          <input className="inp" value={f.titel} onChange={(e) => patch({ titel: e.target.value })} /></label>
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Beschreibung")}
          <textarea className="inp ta" rows={2} value={f.beschreibung} onChange={(e) => patch({ beschreibung: e.target.value })} /></label>
      </div>
      <div className="kf-lt-akt" style={{ marginTop: 8 }}>
        <button className="btn-prim fp-einst-btn" disabled={busy} onClick={save}>{tt("Zuweisen")}</button>
        <button className="btn-ghost sm" disabled={busy} onClick={onClose}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}

function AufgabeZeile({ t, ko, toast }) {
  const st = statusInfo(t.status);
  const q = quelleInfo(t.quelle);
  const ueber = istUeberfaellig(t);
  const setStatus = async (status) => {
    try { await ko.todoStatus({ id: t.id, status }); toast && toast("✓ " + tt("Aufgabe aktualisiert")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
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
      </div>
      {t.beschreibung && <div className="kf-item-g">{t.beschreibung}</div>}
      <div className="kf-lt-akt no-print">
        {t.status !== "in_arbeit" && t.status !== "erledigt" &&
          <button className="btn-ghost sm" onClick={() => setStatus("in_arbeit")}>▶ {tt("In Arbeit")}</button>}
        {t.status !== "erledigt" &&
          <button className="btn-ghost sm" onClick={() => setStatus("erledigt")}>✓ {tt("Erledigt")}</button>}
        {t.status === "erledigt" &&
          <button className="btn-ghost sm" onClick={() => setStatus("offen")}>↺ {tt("Wieder öffnen")}</button>}
        <button className="linkbtn" onClick={() => ko.todoLoeschen(t.id)}>🗑</button>
      </div>
    </div>
  );
}

function AlleAufgaben({ ko, toast, akteur }) {
  const [form, setForm] = useState(null);
  const [fRolle, setFRolle] = useState("");
  const [fStatus, setFStatus] = useState("");
  const [ansicht, setAnsicht] = useState("liste");   // liste | kalender (Frist de tous les profils)
  const [monat, setMonat] = useState(() => ({ jahr: new Date().getFullYear(), monat: new Date().getMonth() }));
  const [selIso, setSelIso] = useState(null);
  const gefiltert = useMemo(() => (ko.todos || []).filter((t) =>
    (!fRolle || t.besitzerRolle === fRolle) && (!fStatus || t.status === fStatus)), [ko.todos, fRolle, fStatus]);
  const gruppen = useMemo(() => todosNachRolle(gefiltert), [gefiltert]);
  // Calendrier des Frist de TOUS les profils (filtrés) — Wortlaut 18.07.
  const kal = useMemo(() => todosKalender(gefiltert, monat), [gefiltert, monat]);
  const tagListe = useMemo(() => (selIso
    ? todosSortiert(gefiltert.filter((t) => t.deadline && isoDay(new Date(t.deadline)) === selIso))
    : []), [gefiltert, selIso]);
  const tz = todoZusammenfassung(ko.todos);
  const save = async (t) => {
    try { await ko.todoSpeichern(t); toast && toast("✓ " + tt("Aufgabe zugewiesen")); }
    catch (e) { toast && toast(tt(e.message), "err"); throw e; }
  };
  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📋</span>
          <span className="sec-t">{tt("ALLE AUFGABEN — ALLE ABTEILUNGEN")}</span>
          <span className="grow" />
          <div className="td-seg no-print">
            <button className={ansicht === "kalender" ? "on" : ""} onClick={() => setAnsicht("kalender")}>📅 {tt("Kalender")}</button>
            <button className={ansicht === "liste" ? "on" : ""} onClick={() => { setAnsicht("liste"); setSelIso(null); }}>≣ {tt("Liste")}</button>
          </div>
          {!form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }}
            onClick={() => setForm({ ...LEER_TODO })}>＋ {tt("Aufgabe zuweisen")}</button>}
        </div>
        <div className="sec-b">
          <div className="kf-lt-betraege" style={{ marginBottom: 10 }}>
            <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("gesamt")}</span><b>{tz.gesamt}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("offen")}</span><b>{tz.offen}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("erledigt")}</span><b>{tz.erledigt}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("überfällig")}</span><b>{tz.ueberfaellig}</b></div>
          </div>
          {form && <AufgabeFormular start={form} onSave={save} onClose={() => setForm(null)} akteur={akteur} />}
          <div className="kf-lt-form no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <select className="inp" style={{ maxWidth: 200 }} value={fRolle} onChange={(e) => setFRolle(e.target.value)}>
              <option value="">{tt("alle Abteilungen")}</option>
              {KOORD_ROLLEN.map((r) => <option key={r} value={r}>{rolleLabel(r)}</option>)}
            </select>
            <select className="inp" style={{ maxWidth: 160 }} value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
              <option value="">{tt("alle Status")}</option>
              {TODO_STATUS.map((s) => <option key={s} value={s}>{tt(statusInfo(s).label)}</option>)}
            </select>
          </div>
          {ansicht === "kalender" &&
            <Kalender kal={kal} selIso={selIso} onPick={setSelIso}
              onNav={(delta) => { setMonat((m) => monatVerschieben(m.jahr, m.monat, delta)); setSelIso(null); }} />}
          {ansicht === "liste" && !gruppen.length && <div className="hint">{tt("Keine Aufgaben.")}</div>}
        </div>
      </section>

      {ansicht === "kalender" && selIso &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">•</span>
            <span className="sec-t">{tt("AUFGABEN AM")} {tagLbl(selIso)} ({tagListe.length})</span>
            <span className="grow" />
            <button className="btn-ghost sm no-print" onClick={() => setSelIso(null)}>✕ {tt("Filter")}</button>
          </div>
          <div className="sec-b">
            {!tagListe.length && <div className="hint">{tt("Keine Aufgabe an diesem Tag.")}</div>}
            <div className="kf-liste">
              {tagListe.map((t) => (
                <div key={t.id}>
                  <div className="fns" style={{ margin: "2px 0 0" }}>{rolleLabel(t.besitzerRolle)}</div>
                  <AufgabeZeile t={t} ko={ko} toast={toast} />
                </div>
              ))}
            </div>
          </div>
        </section>}

      {ansicht === "liste" && gruppen.map((g) => (
        <section className="sec" key={g.rolle}>
          <div className="sec-h"><span className="sec-n">•</span>
            <span className="sec-t">{rolleLabel(g.rolle)} ({g.liste.length})</span>
            <span className="grow" />
            {g.offen > 0 && <span className="kf-chip orange">{g.offen} {tt("offen")}</span>}
            {g.ueberfaellig > 0 && <span className="kf-chip rot">{g.ueberfaellig} {tt("überfällig")}</span>}
          </div>
          <div className="sec-b"><div className="kf-liste">
            {g.liste.map((t) => <AufgabeZeile key={t.id} t={t} ko={ko} toast={toast} />)}
          </div></div>
        </section>
      ))}
    </div>
  );
}

// ============================================================
//  ③ Ziele — Tages-/Wochenziele (« erreicht ? »)
// ============================================================
const LEER_ZIEL = { periode: "tag", datum: isoDay(new Date()), titel: "", beschreibung: "", rolle: "" };

function ZielBlock({ titel, ziele, p, setStatus, loeschen }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🎯</span>
        <span className="sec-t">{tt(titel)} ({ziele.length})</span>
        <span className="grow" />
        {p.quote != null && <span className={"kf-chip " + (p.quote >= 100 ? "gruen" : p.quote >= 50 ? "orange" : "rot")}>{p.erreicht}/{p.gesamt} · {p.quote}%</span>}
      </div>
      <div className="sec-b">
        {!ziele.length && <div className="hint">{tt("Noch keine Ziele in diesem Zeitraum.")}</div>}
        <div className="kf-liste">
          {ziele.map((z) => {
            const si = zielStatusInfo(z.status);
            return (
              <div key={z.id} className={"kf-item " + si.farbe}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{si.ic} {z.titel}</b>
                  <span className="grow" />
                  {z.rolle && <span className="kf-chip grau">{rolleLabel(z.rolle)}</span>}
                  <span className={"kf-chip " + si.farbe}>{tt(si.label)}</span>
                </div>
                {z.beschreibung && <div className="kf-item-g">{z.beschreibung}</div>}
                <div className="kf-item-z"><span>📅 {tagLbl(z.datum)}</span></div>
                <div className="kf-lt-akt no-print">
                  {z.status !== "erreicht" && <button className="btn-ghost sm" onClick={() => setStatus(z.id, "erreicht")}>✓ {tt("erreicht")}</button>}
                  {z.status !== "verfehlt" && <button className="btn-ghost sm" onClick={() => setStatus(z.id, "verfehlt")}>✗ {tt("verfehlt")}</button>}
                  {z.status !== "offen" && <button className="btn-ghost sm" onClick={() => setStatus(z.id, "offen")}>↺ {tt("offen")}</button>}
                  <button className="linkbtn" onClick={() => loeschen(z.id)}>🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ZieleTab({ ko, toast }) {
  const [form, setForm] = useState(null);
  const heute = new Date().toISOString();
  const tagZiele = zieleDerPeriode(ko.ziele, "tag", heute);
  const wochenZiele = zieleDerPeriode(ko.ziele, "woche", heute);
  const pTag = zielFortschritt(tagZiele);
  const pWoche = zielFortschritt(wochenZiele);

  const save = async () => {
    try {
      await ko.zielSpeichern({ ...form, titel: clean(form.titel), beschreibung: clean(form.beschreibung) || null, rolle: form.rolle || null });
      toast && toast("✓ " + tt("Ziel gespeichert")); setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const setStatus = async (id, status) => {
    try { await ko.zielStatus({ id, status }); } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">＋</span>
          <span className="sec-t">{tt("ZIELE — TAG & WOCHE")}</span>
          <span className="grow" />
          {!form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} onClick={() => setForm({ ...LEER_ZIEL })}>＋ {tt("Ziel anlegen")}</button>}
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Der Teamleiter sorgt dafür, dass die Tages- und Wochenziele erreicht werden — hier festhalten und abhaken.")}</div>
          {form && (
            <div className="kf-item blau" style={{ marginTop: 10 }}>
              <div className="fp-form">
                <label className="lbl">{tt("Periode")}
                  <select className="inp" value={form.periode} onChange={(e) => setForm({ ...form, periode: e.target.value })}>
                    <option value="tag">{tt("Tag")}</option><option value="woche">{tt("Woche")}</option>
                  </select></label>
                <label className="lbl">{tt("Datum")} *
                  <input className="inp" type="date" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
                <label className="lbl">{tt("Abteilung (optional)")}
                  <select className="inp" value={form.rolle} onChange={(e) => setForm({ ...form, rolle: e.target.value })}>
                    <option value="">{tt("— alle —")}</option>
                    {KOORD_ROLLEN.map((r) => <option key={r} value={r}>{rolleLabel(r)}</option>)}
                  </select></label>
                <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Titel")} *
                  <input className="inp" value={form.titel} onChange={(e) => setForm({ ...form, titel: e.target.value })} /></label>
                <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Beschreibung")}
                  <textarea className="inp ta" rows={2} value={form.beschreibung} onChange={(e) => setForm({ ...form, beschreibung: e.target.value })} /></label>
              </div>
              <div className="kf-lt-akt" style={{ marginTop: 8 }}>
                <button className="btn-prim fp-einst-btn" onClick={save}>{tt("Speichern")}</button>
                <button className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
              </div>
            </div>
          )}
        </div>
      </section>
      <ZielBlock titel="TAGESZIELE HEUTE" ziele={tagZiele} p={pTag} setStatus={setStatus} loeschen={ko.zielLoeschen} />
      <ZielBlock titel="WOCHENZIELE" ziele={wochenZiele} p={pWoche} setStatus={setStatus} loeschen={ko.zielLoeschen} />
    </div>
  );
}

// ============================================================
//  ④ Überwachung — avancée des tâches ASSIGNÉES (Organisation)
// ============================================================
function UeberwachungTab({ ko, toast }) {
  const liste = useMemo(() => ueberwachung(ko.todos), [ko.todos]);
  const akzeptieren = async (id) => {
    try { await ko.todoOrganisationAkzeptieren({ id }); toast && toast("✓ " + tt("Organisation akzeptiert")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (
    <>
    {/* Wortlaut 19.07 : écarts Vorschlag ≠ gesendet côté Kraftstoff — visibles
        par Teamleitung, GF & Administrator (tous ont la vue Überwachung). */}
    <KraftstoffAbweichungen toast={toast} />
    {/* Wortlaut #22 : Überwachung COMPLÈTE — l'état de TOUTES les Abteilungen
        d'un coup d'œil (offen / überfällig / kritisch / erledigt), pas
        seulement les tâches assignées. */}
    {(() => {
      const jetzt = new Date();
      const proRolle = new Map();
      for (const t of (ko.todos || [])) {
        const r = t.besitzerRolle || "—";
        const z = proRolle.get(r) || { offen: 0, ueberfaellig: 0, kritisch: 0, erledigt: 0 };
        if (t.status === "erledigt") z.erledigt++;
        else { z.offen++;
          if (t.deadline && new Date(t.deadline) < jetzt) z.ueberfaellig++;
          if (t.prioritaet === "kritisch") z.kritisch++; }
        proRolle.set(r, z);
      }
      const zeilen = [...proRolle.entries()].sort((a, b) => (b[1].ueberfaellig - a[1].ueberfaellig) || (b[1].offen - a[1].offen));
      return (
        <section className="sec">
          <div className="sec-h"><span className="sec-n">🏢</span>
            <span className="sec-t">{tt("ÜBERWACHUNG — ALLE ABTEILUNGEN")} ({zeilen.length})</span></div>
          <div className="sec-b">
            {!zeilen.length && <div className="hint">{tt("Noch keine Aufgaben in den Abteilungen.")}</div>}
            {zeilen.length > 0 && <div className="table-scroll" style={{ maxHeight: 300, overflowY: "auto" }}><table className="tbl">
              <thead><tr><th>{tt("Abteilung")}</th><th className="r">{tt("offen")}</th><th className="r">{tt("überfällig")}</th><th className="r">{tt("kritisch")}</th><th className="r">{tt("erledigt")}</th></tr></thead>
              <tbody>{zeilen.map(([r, z]) => (<tr key={r}>
                <td className="b">{rolleLabel(r)}</td>
                <td className="r mono">{z.offen}</td>
                <td className="r mono" style={{ color: z.ueberfaellig ? "#A2332F" : undefined, fontWeight: z.ueberfaellig ? 800 : 400 }}>{z.ueberfaellig}</td>
                <td className="r mono">{z.kritisch}</td>
                <td className="r mono">{z.erledigt}</td>
              </tr>))}</tbody></table></div>}
          </div>
        </section>
      );
    })()}
    <section className="sec">
      <div className="sec-h"><span className="sec-n">👁️</span>
        <span className="sec-t">{tt("ÜBERWACHUNG — ZUGEWIESENE AUFGABEN")} ({liste.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Fortschritt der Aufgaben, die zugewiesen wurden: die Abteilung schlägt eine Organisation (Deadline) vor, du akzeptierst — und überwachst bis alles erledigt ist.")}</div>
        {!liste.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Keine zugewiesenen Aufgaben.")}</div>}
        <div className="kf-liste" style={{ marginTop: 10 }}>
          {liste.map((t) => {
            const st = statusInfo(t.status);
            return (
              <div key={t.id} className={"kf-item " + st.farbe}>
                <div className="kf-item-h">
                  <b className="kf-item-t">📌 {t.titel}</b>
                  <span className="grow" />
                  <span className="kf-chip grau">{rolleLabel(t.besitzerRolle)}</span>
                  <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span>
                  {t.ueberfaellig && <span className="kf-chip rot">⏰ {tt("überfällig")}</span>}
                </div>
                {t.beschreibung && <div className="kf-item-g">{t.beschreibung}</div>}
                <div className="kf-item-z">
                  {t.deadline && <span>📅 {tt("Deadline")}: {tagLbl(t.deadline)}</span>}
                  {t.organisationStatus
                    ? <span>🗂 {tt("Organisation")}: {tt(t.organisationStatus)}{t.organisationDeadline ? ` (${tagLbl(t.organisationDeadline)})` : ""}</span>
                    : <span style={{ color: "#B45A1B" }}>⏳ {tt("Organisation noch nicht vorgeschlagen")}</span>}
                </div>
                {t.organisationStatus === "vorgeschlagen" &&
                  <div className="kf-lt-akt no-print">
                    <button className="btn-prim fp-einst-btn" onClick={() => akzeptieren(t.id)}>✓ {tt("Organisation akzeptieren")}</button>
                  </div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
    </>
  );
}

// ============================================================
//  Écran — routage par la prop `view`
// ============================================================
export default function TeamleiterBereich({ view, toast, akteur = "teamleiter", mitarbeiter, week, lnState, einstellungen = null, istErreichbar = () => false, goto = () => {} }) {
  const ko = useKoordination();
  const kz = useKennzahlen({ ko, week, lnState, mitarbeiter: mitarbeiter || [], einstellungen });
  if (ko.laedt) return <div className="hint">{tt("Wird geladen …")}</div>;

  switch (view) {
    case "todosall":     return <AlleAufgaben ko={ko} toast={toast} akteur={akteur} />;
    case "ziele":        return <ZieleTab ko={ko} toast={toast} />;
    case "ueberwachung": return <UeberwachungTab ko={ko} toast={toast} />;
    case "koord":
    default:             return <KoordCockpit ko={ko} kz={kz} istErreichbar={istErreichbar} goto={goto} />;
  }
}
