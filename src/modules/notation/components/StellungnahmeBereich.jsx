// ============================================================
//  StellungnahmeBereich — écran « Notation & Stellungnahme » (P5 §2.6).
//    · Stellungnahme erfassen : Baustelle + Mitarbeiter fautif(s) (Verursacher)
//      → abaisse la note (événement automatique côté repository).
//    · Offene / erledigte Stellungnahmen (mit Verursacher, erledigen).
//    · Noten-Übersicht : note MANUELLE (★ 0–5 Stammdaten) + note OBJECTIVE
//      (0–100 : bestätigt-Quote + Pünktlichkeit) + Gesamt-Zuverlässigkeit.
//      Sichtbar nur für Disposition/Leitung — NIE für den Mitarbeiter (§3.4).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { dateLabel } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js";
import { useNotation } from "../hooks.js";
import {
  noteStufe100, NOTE_FARBE, notationFuerMa, offeneStellungnahmen,
  OBJEKTIV_AKTIONEN, quelleLabel,
} from "../logic.js";

const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");
const maName = (mitarbeiter, id) => (mitarbeiter.find((m) => m.id === id) || {}).name || id;

// Baustellen-Namen der aktuellen Woche (Vorschläge fürs Formular).
function baustellenDerWoche(week) {
  if (!week || !week.blocks) return [];
  const set = new Set();
  week.blocks.forEach((b) => (b.titles || []).forEach((t) => { if (clean(t)) set.add(clean(t)); }));
  return [...set];
}

function NoteChip({ wert, label }) {
  if (wert == null) return <span className="kf-chip grau">{label}: —</span>;
  const st = noteStufe100(wert);
  return <span className={"kf-chip " + (NOTE_FARBE[st] || "grau")}>{label}: {wert}</span>;
}

// ---------- Formular ----------
const LEER = { baustelle: "", betreff: "", text: "", verursacher: [] };
function Formular({ week, mitarbeiter, akteur, onSave, onClose }) {
  const [f, setF] = useState(LEER);
  const vorschlaege = useMemo(() => baustellenDerWoche(week), [week]);
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  const toggleV = (id) => setF((x) => ({ ...x,
    verursacher: x.verursacher.includes(id) ? x.verursacher.filter((v) => v !== id) : [...x.verursacher, id] }));
  return (
    <div className="kf-item blau" style={{ marginBottom: 10 }}>
      <div className="kf-item-h"><b className="kf-item-t">📝 {tt("Stellungnahme erfassen")}</b></div>
      <div className="fp-form">
        <label className="lbl">{tt("Baustelle")} *
          <input className="inp" list="st-baustellen" value={f.baustelle} onChange={(e) => patch({ baustelle: e.target.value })} />
          <datalist id="st-baustellen">{vorschlaege.map((b) => <option key={b} value={b} />)}</datalist>
        </label>
        <label className="lbl">{tt("Betreff")} *
          <input className="inp" value={f.betreff} onChange={(e) => patch({ betreff: e.target.value })} /></label>
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Beschreibung")}
          <textarea className="inp ta" rows={2} value={f.text} onChange={(e) => patch({ text: e.target.value })} /></label>
      </div>
      <div className="st-verursacher">
        <span className="lbl" style={{ margin: 0 }}>{tt("Verursacher (Mitarbeiter) — senkt die Note")}</span>
        <div className="st-chips no-print">
          {(mitarbeiter || []).map((m) => (
            <button key={m.id} className={"team-pill" + (f.verursacher.includes(m.id) ? " on" : "")}
              onClick={() => toggleV(m.id)}>{f.verursacher.includes(m.id) ? "✓ " : ""}{m.name}</button>
          ))}
        </div>
      </div>
      <div className="kf-lt-akt" style={{ marginTop: 8 }}>
        <button className="btn-prim fp-einst-btn" onClick={() => onSave({ ...f, erstelltVon: akteur })}>{tt("Speichern")}</button>
        <button className="btn-ghost sm" onClick={onClose}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}

export default function StellungnahmeBereich({ toast, akteur = "einsatzleiter", mitarbeiter = [], week }) {
  const no = useNotation();
  const [form, setForm] = useState(false);
  const offen = useMemo(() => offeneStellungnahmen(no.stellungnahmen), [no.stellungnahmen]);
  const erledigt = useMemo(() => (no.stellungnahmen || []).filter((s) => s.status === "erledigt"), [no.stellungnahmen]);
  const noten = useMemo(() => (mitarbeiter || [])
    .map((m) => ({ m, n: notationFuerMa(no.bewertungEreignisse, m.id) }))
    .filter((x) => x.n.gesamt != null || x.n.objektiv != null)
    .sort((a, b) => (a.n.gesamt ?? 999) - (b.n.gesamt ?? 999)), [mitarbeiter, no.bewertungEreignisse]);

  const save = async (s) => {
    try { await no.stellungnahmeSpeichern(s); toast && toast("✓ " + tt("Stellungnahme gespeichert")); setForm(false); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const erledigen = async (id) => {
    try { await no.stellungnahmeStatus({ id, status: "erledigt" }); toast && toast("✓ " + tt("Stellungnahme erledigt")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  // Composante objective (LN verspätet / Tankbeleg fehlt / Dokument spät) — baisse
  // la note de fiabilité de façon transparente (Wortlaut §2.6, note de fiabilité).
  const objektivBuchen = async (mId, a) => {
    try {
      await no.bewertungHinzufuegen({ mitarbeiterId: mId, quelle: a.quelle, delta: a.delta,
        notiz: quelleLabel(a.quelle), erstelltVon: akteur });
      toast && toast("✓ " + tt(quelleLabel(a.quelle)) + " (" + a.delta + ")");
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  if (no.laedt) return <div className="hint">{tt("Wird geladen …")}</div>;

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📝</span>
          <span className="sec-t">{tt("STELLUNGNAHMEN")} ({offen.length} {tt("offen")})</span>
          <span className="grow" />
          {!form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} onClick={() => setForm(true)}>＋ {tt("Erfassen")}</button>}
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Ein Fehlverhalten auf einer Baustelle festhalten und dem/den Verursacher(n) zuordnen — das senkt die Note und mahnt bei der Planung dieser Baustelle.")}</div>
          {form && <Formular week={week} mitarbeiter={mitarbeiter} akteur={akteur} onSave={save} onClose={() => setForm(false)} />}
          {!offen.length && !form && <div className="hint" style={{ marginTop: 8 }}>{tt("Keine offenen Stellungnahmen.")}</div>}
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {offen.map((s) => (
              <div key={s.id} className="kf-item rot">
                <div className="kf-item-h"><b className="kf-item-t">📝 {s.betreff}</b>
                  <span className="grow" /><span className="kf-chip grau">{s.baustelle}</span>
                  <span className="kf-chip orange">{tt("offen")}</span></div>
                {s.text && <div className="kf-item-g">{s.text}</div>}
                <div className="kf-item-z">
                  <span>👤 {tt("Verursacher")}: {(s.verursacher || []).map((id) => maName(mitarbeiter, id)).join(", ") || "—"}</span>
                  <span>📅 {tagLbl(s.createdAt)}</span>
                </div>
                <div className="kf-lt-akt no-print">
                  <button className="btn-ghost sm" onClick={() => erledigen(s.id)}>✓ {tt("Erledigt")}</button>
                  <button className="linkbtn" onClick={() => no.stellungnahmeLoeschen(s.id)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">★</span>
          <span className="sec-t">{tt("NOTEN-ÜBERSICHT")} ({noten.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Nur für Disposition & Leitung sichtbar — nie für den Mitarbeiter (§3.4 DSGVO). Objektive Note = Bestätigungs-Quote + Pünktlichkeit + LN-Termintreue + Tankbelege + Dokumente.")}</div>
          {!noten.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Noch keine Bewertungen.")}</div>}
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {noten.map(({ m, n }) => {
              const gruende = Object.entries(n.abzuege || {}).filter(([, d]) => d < 0);
              return (
              <div key={m.id} className={"kf-item " + (NOTE_FARBE[noteStufe100(n.gesamt)] || "grau")}>
                <div className="kf-item-h"><b className="kf-item-t">{m.name}</b>
                  <span className="grow" />
                  <NoteChip wert={n.objektiv} label={tt("objektiv")} />
                  <NoteChip wert={n.gesamt} label={tt("gesamt")} />
                  {n.stellungnahmen > 0 && <span className="kf-chip rot">📝 {n.stellungnahmen}</span>}
                </div>
                {gruende.length > 0 && (
                  <div className="kf-item-z" style={{ flexWrap: "wrap", gap: 4 }}>
                    {gruende.map(([q, d]) => (
                      <span key={q} className="kf-chip grau" style={{ fontSize: 11 }}>{tt(quelleLabel(q))}: {d}</span>
                    ))}
                  </div>
                )}
                <div className="kf-lt-akt no-print" style={{ flexWrap: "wrap", gap: 4 }}>
                  {OBJEKTIV_AKTIONEN.map((a) => (
                    <button key={a.quelle} className="btn-ghost sm" title={tt(quelleLabel(a.quelle)) + " (" + a.delta + ")"}
                      onClick={() => objektivBuchen(m.id, a)}>{a.ic} {tt(a.label)} {a.delta}</button>
                  ))}
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {erledigt.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">✓</span>
            <span className="sec-t">{tt("ERLEDIGT")} ({erledigt.length})</span></div>
          <div className="sec-b"><div className="kf-liste">
            {erledigt.map((s) => (
              <div key={s.id} className="kf-item gruen">
                <div className="kf-item-h"><b className="kf-item-t">{s.betreff}</b>
                  <span className="grow" /><span className="kf-chip grau">{s.baustelle}</span>
                  <span className="kf-chip gruen">{tt("erledigt")}</span></div>
              </div>
            ))}
          </div></div>
        </section>}
    </div>
  );
}
