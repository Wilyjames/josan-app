// ============================================================
//  VerwaltungBereich — écran du profil VERWALTUNG (P5, PLAN-V2 §7-P5,
//  Wortlaut décision 18.07 : profil administratif RH + coûts véhicules).
//  Cinq menus DÉTAILLÉS, routés par la prop `view` (le sidebar de la
//  Dispo fournit les entrées ; chaque entrée rend son panneau ici) :
//    · dokumente    — Dokumente/Scheine, blocage planbar (J-30/J-7)
//    · schulungen   — Ausbildung/Schulungen (Ablauf + Kosten)
//    · urlaubverw   — Urlaub-Verwaltung (Übertrag verfällt 31.03)
//    · kosten       — Kfz-/PSA-/Verpflegungs-/Ausbildungs-/Leasing-Kosten
//    · medizinisch  — medizinische Unterlagen (Art. 9 DSGVO, accès loggé)
// ============================================================
import { useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { dateLabel } from "../../../lib/dates.js";
import { clean, euro } from "../../../lib/format.js";
import { prepFile, saveFile, getFile, downloadDataUrl } from "../../../lib/files.js";
import { useFuhrpark } from "../../fuhrpark/hooks.js";
import { useVerwaltung } from "../hooks.js";
import {
  DOKUMENT_KATEGORIEN, KOSTEN_KATEGORIEN, KOSTEN_VERTEILUNG,
  kategorieLabel, kostenKategorieLabel, verteilungLabel, statusInfo,
  dokumenteVon, nichtPlanbar, laeuftAbListe, funktionenVon,
  schulungenAngereichert, schulungenKosten,
  urlaubRest, uebertragVerfaelltAm, uebertragGueltig,
  kostenSumme, kostenNachKategorie, kostenLabel, istMedizinisch,
} from "../logic.js";

const tag = (iso) => (iso ? dateLabel(new Date(iso)) : "—");
const zahl = (s) => (clean(String(s)) === "" ? null : parseFloat(String(s).replace(",", ".")));

// Chip statut d'un document/Schulung (gültig/läuft ab/abgelaufen/unbefristet).
function StatusChip({ status, tage }) {
  const st = statusInfo(status);
  return (
    <span className={"kf-chip " + st.farbe}>
      {tt(st.label)}{status === "laeuft_ab" && tage != null ? ` · ${tage} ${tt("Tage")}` : ""}
      {status === "abgelaufen" && tage != null ? ` · ${Math.abs(tage)} ${tt("Tage überfällig")}` : ""}
    </span>
  );
}

// ============================================================
//  1) DOKUMENTE / SCHEINE — registre + blocage planbar
// ============================================================
function DokumenteTab({ vw, mitarbeiter, toast }) {
  const now = new Date();
  const [maId, setMaId] = useState((mitarbeiter[0] && mitarbeiter[0].id) || "");
  const gesperrt = useMemo(() => nichtPlanbar(mitarbeiter, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, now),
    [mitarbeiter, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen]);
  const baldAb = useMemo(() => laeuftAbListe(vw.maDokumente, vw.dokumentTypen, mitarbeiter, now),
    [vw.maDokumente, vw.dokumentTypen, mitarbeiter]);

  return (
    <div className="kf-lt">
      {/* --- Deux radars : non planbar / läuft demnächst ab --- */}
      <div className="vw-grid2">
        <section className="sec">
          <div className="sec-h"><span className="sec-n">🚫</span>
            <span className="sec-t">{tt("WER IST NICHT PLANBAR")} ({gesperrt.length})</span></div>
          <div className="sec-b">
            {!gesperrt.length && <div className="hint">{tt("Alle Mitarbeiter sind planbar — kein Voraussetzungs-Dokument abgelaufen.")}</div>}
            <div className="kf-liste">
              {gesperrt.map((m) => (
                <div key={m.id} className="kf-item rot">
                  <div className="kf-item-h"><b className="kf-item-t">👤 {m.name}</b>
                    <span className="kf-chip rot">{tt("gesperrt")}</span></div>
                  <div className="kf-item-g">🔒 {tt("Abgelaufen")}: {m.gruende.map((g) => g.typName).join(" · ")}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="sec-h"><span className="sec-n">⏳</span>
            <span className="sec-t">{tt("LÄUFT DEMNÄCHST AB")} ({baldAb.length})</span></div>
          <div className="sec-b">
            {!baldAb.length && <div className="hint">{tt("Kein Dokument in der Warnfenster-Zone (J-30/J-7).")}</div>}
            <div className="kf-liste">
              {baldAb.map((d) => (
                <div key={d.id} className={"kf-item " + statusInfo(d.status).farbe}>
                  <div className="kf-item-h">
                    <b className="kf-item-t">{istMedizinisch(d.kategorie) ? "🔒 " : "📄 "}{d.typName}</b>
                    <StatusChip status={d.status} tage={d.tage} />
                  </div>
                  <div className="kf-item-z"><span>👤 {d.maName}</span><span>📅 {tt("bis")} {tag(d.ablaufAm)}</span></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* --- Dokumenttypen : registre par fonction (Scheine requis) --- */}
      <DokumentTypen vw={vw} toast={toast} />

      {/* --- Documents par Mitarbeiter --- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">👤</span>
          <span className="sec-t">{tt("DOKUMENTE JE MITARBEITER")}</span>
          <span className="grow" />
          <div style={{ padding: "0 12px" }}>
            <select className="inp" value={maId} onChange={(e) => setMaId(e.target.value)}>
              {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
        </div>
        <div className="sec-b">
          {maId && <MaDokumente vw={vw} maId={maId} mitarbeiter={mitarbeiter} toast={toast} />}
        </div>
      </section>
    </div>
  );
}

function DokumentTypen({ vw, toast }) {
  const [form, setForm] = useState(null); // null | {id?,name,kategorie,voraussetzungFuerFunktionen[]}
  const alleFunktionen = useMemo(() => {
    const s = new Set();
    Object.values(vw.maFunktionen || {}).forEach((arr) => (arr || []).forEach((f) => s.add(f)));
    (vw.dokumentTypen || []).forEach((t) => (t.voraussetzungFuerFunktionen || []).forEach((f) => s.add(f)));
    return [...s].sort();
  }, [vw.maFunktionen, vw.dokumentTypen]);

  const speichern = async () => {
    try {
      await vw.dokumentTypSpeichern(form);
      toast && toast("✓ " + tt("Dokumenttyp gespeichert"));
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🗂️</span>
        <span className="sec-t">{tt("DOKUMENTTYPEN — REGISTER JE FUNKTION")} ({vw.dokumentTypen.length})</span>
        <span className="grow" />
        {!form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }}
          onClick={() => setForm({ name: "", kategorie: "schein", voraussetzungFuerFunktionen: [] })}>＋ {tt("Typ")}</button>}
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Ein Typ mit Voraussetzungs-Funktion sperrt den Mitarbeiter, sobald das Dokument abläuft (J-30/J-7 Warnung, Sperre bei Ablauf).")}</div>
        {form && (
          <div className="kf-item blau" style={{ marginTop: 10 }}>
            <div className="fp-form">
              <label className="lbl">{tt("Name")} *
                <input className="inp" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label className="lbl">{tt("Kategorie")}
                <select className="inp" value={form.kategorie} onChange={(e) => setForm({ ...form, kategorie: e.target.value })}>
                  {DOKUMENT_KATEGORIEN.map((k) => <option key={k} value={k}>{tt(kategorieLabel(k))}</option>)}
                </select></label>
            </div>
            <div className="lbl" style={{ marginTop: 6 }}>{tt("Voraussetzung für Funktionen (Sperre bei Ablauf)")}</div>
            <div className="vw-chips">
              {alleFunktionen.length === 0 && <span className="hint" style={{ margin: 0 }}>{tt("Noch keine Funktionen erfasst.")}</span>}
              {alleFunktionen.map((f) => {
                const on = (form.voraussetzungFuerFunktionen || []).includes(f);
                return (
                  <button key={f} className={"btn-ghost sm" + (on ? " fp-typ-on" : "")}
                    onClick={() => setForm({ ...form, voraussetzungFuerFunktionen: on
                      ? form.voraussetzungFuerFunktionen.filter((x) => x !== f)
                      : [...(form.voraussetzungFuerFunktionen || []), f] })}>{on ? "✓ " : ""}{f}</button>
                );
              })}
            </div>
            <div className="kf-lt-akt" style={{ marginTop: 10 }}>
              <button className="btn-prim fp-einst-btn" onClick={speichern}>{tt("Speichern")}</button>
              <button className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>
        )}
        <div className="kf-liste" style={{ marginTop: 10 }}>
          {vw.dokumentTypen.map((t) => (
            <div key={t.id} className="kf-item">
              <div className="kf-item-h">
                <b className="kf-item-t">{istMedizinisch(t.kategorie) ? "🔒 " : "📄 "}{t.name}</b>
                <span className="kf-chip grau">{tt(kategorieLabel(t.kategorie))}</span>
                {(t.voraussetzungFuerFunktionen || []).map((f) => <span key={f} className="kf-chip orange">⚠ {f}</span>)}
                <span className="grow" />
                <button className="linkbtn no-print" onClick={() => setForm({ ...t })}>✎ {tt("Bearbeiten")}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function MaDokumente({ vw, maId, mitarbeiter, toast }) {
  const ma = mitarbeiter.find((m) => m.id === maId) || {};
  const fn = funktionenVon(ma, vw.maFunktionen);
  const docs = useMemo(() => dokumenteVon(vw.maDokumente, vw.dokumentTypen, maId, new Date()),
    [vw.maDokumente, vw.dokumentTypen, maId]);
  const [fnEdit, setFnEdit] = useState(false);
  const [fnText, setFnText] = useState(fn.join(", "));
  const [form, setForm] = useState(null);

  const speichernFn = async () => {
    const arr = fnText.split(",").map((s) => clean(s)).filter(Boolean);
    await vw.funktionenSetzen(maId, arr);
    toast && toast("✓ " + tt("Funktionen gespeichert"));
    setFnEdit(false);
  };
  const speichernDok = async () => {
    try {
      await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId });
      toast && toast("✓ " + tt("Dokument gespeichert"));
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const loeschen = async (id) => {
    if (!confirm(tt("Dokument wirklich entfernen?"))) return;
    await vw.dokumentLoeschen(id);
    toast && toast(tt("Dokument entfernt"));
  };

  return (
    <div>
      <div className="kf-item-z" style={{ marginBottom: 8 }}>
        <span>🧩 {tt("Funktionen")}: {fn.length ? fn.join(" · ") : tt("keine")}</span>
        {!fnEdit && <button className="linkbtn no-print" onClick={() => { setFnText(fn.join(", ")); setFnEdit(true); }}>✎ {tt("bearbeiten")}</button>}
      </div>
      {fnEdit && (
        <div className="kf-lt-form no-print" style={{ marginBottom: 10 }}>
          <label className="lbl">{tt("Funktionen (Komma-getrennt, z. B. 100 SiPO, 325 BÜP)")}</label>
          <input className="inp" value={fnText} onChange={(e) => setFnText(e.target.value)} />
          <div className="kf-lt-akt">
            <button className="btn-prim fp-einst-btn" onClick={speichernFn}>{tt("Speichern")}</button>
            <button className="btn-ghost sm" onClick={() => setFnEdit(false)}>{tt("Abbrechen")}</button>
          </div>
        </div>
      )}

      <div className="kf-lt-akt no-print" style={{ marginBottom: 8 }}>
        {!form && <button className="btn-ghost sm" onClick={() => setForm({ typId: (vw.dokumentTypen[0] || {}).id || "", ausgestelltAm: "", ablaufAm: "", notiz: "" })}>＋ {tt("Dokument hinzufügen")}</button>}
      </div>

      {form && (
        <div className="kf-item blau" style={{ marginBottom: 10 }}>
          <div className="fp-form">
            <label className="lbl">{tt("Dokumenttyp")} *
              <select className="inp" value={form.typId} onChange={(e) => setForm({ ...form, typId: e.target.value })}>
                {vw.dokumentTypen.map((t) => <option key={t.id} value={t.id}>{t.name}{istMedizinisch(t.kategorie) ? " 🔒" : ""}</option>)}
              </select></label>
            <label className="lbl">{tt("Ausgestellt am")}
              <input className="inp" type="date" value={form.ausgestelltAm || ""} onChange={(e) => setForm({ ...form, ausgestelltAm: e.target.value })} /></label>
            <label className="lbl">{tt("Ablaufdatum (leer = unbefristet)")}
              <input className="inp" type="date" value={form.ablaufAm || ""} onChange={(e) => setForm({ ...form, ablaufAm: e.target.value })} /></label>
            <label className="lbl">{tt("Notiz")}
              <input className="inp" value={form.notiz || ""} onChange={(e) => setForm({ ...form, notiz: e.target.value })} /></label>
          </div>
          <div className="kf-lt-akt" style={{ marginTop: 8 }}>
            <button className="btn-prim fp-einst-btn" onClick={speichernDok}>{tt("Speichern")}</button>
            <button className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
          </div>
        </div>
      )}

      {!docs.length && <div className="hint">{tt("Noch keine Dokumente für diesen Mitarbeiter.")}</div>}
      <div className="kf-liste">
        {docs.map((d) => (
          <div key={d.id} className={"kf-item " + statusInfo(d.status).farbe}>
            <div className="kf-item-h">
              <b className="kf-item-t">{istMedizinisch(d.kategorie) ? "🔒 " : "📄 "}{d.typName}</b>
              {d.istVoraussetzung && <span className="kf-chip orange" title={tt("Voraussetzung — sperrt bei Ablauf")}>⚠ {tt("Voraussetzung")}</span>}
              <StatusChip status={d.status} tage={d.tage} />
              <span className="grow" />
              {!istMedizinisch(d.kategorie) && <button className="linkbtn no-print" onClick={() => setForm({ ...d })}>✎</button>}
              <button className="linkbtn no-print" onClick={() => loeschen(d.id)}>🗑</button>
            </div>
            <div className="kf-item-z">
              <span>📅 {tt("ausgestellt")}: {tag(d.ausgestelltAm)}</span>
              <span>⏳ {tt("bis")}: {tag(d.ablaufAm)}</span>
            </div>
            {istMedizinisch(d.kategorie) && <div className="kf-item-g">🔒 {tt("Medizinisch — Inhalt nur im Menü „Medizinische Unterlagen“ (protokolliert).")}</div>}
            {d.notiz && !istMedizinisch(d.kategorie) && <div className="kf-item-g">📝 {d.notiz}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
//  2) SCHULUNGEN
// ============================================================
function SchulungenTab({ vw, mitarbeiter, toast }) {
  const [form, setForm] = useState(null);
  const list = useMemo(() => schulungenAngereichert(vw.schulungen, mitarbeiter, new Date()),
    [vw.schulungen, mitarbeiter]);
  const summe = schulungenKosten(vw.schulungen);

  const speichern = async () => {
    try {
      await vw.schulungSpeichern({ ...form, kosten: zahl(form.kosten) });
      toast && toast("✓ " + tt("Schulung gespeichert"));
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const loeschen = async (id) => {
    if (!confirm(tt("Schulung wirklich entfernen?"))) return;
    await vw.schulungLoeschen(id);
    toast && toast(tt("Schulung entfernt"));
  };

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🎓</span>
        <span className="sec-t">{tt("AUSBILDUNG & SCHULUNGEN")} ({list.length})</span>
        <span className="grow" />
        {!form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }}
          onClick={() => setForm({ mitarbeiterId: "", thema: "", datum: "", ablaufAm: "", kosten: "", notiz: "" })}>＋ {tt("Schulung")}</button>}
      </div>
      <div className="sec-b">
        <div className="conf-pill" style={{ display: "inline-block", marginBottom: 10 }}>
          {tt("Kosten gesamt")}: {euro(summe)} · {tt("fließt in die Statistik (Statistiker)")}
        </div>
        {form && (
          <div className="kf-item blau" style={{ marginBottom: 10 }}>
            <div className="fp-form">
              <label className="lbl">{tt("Thema")} *
                <input className="inp" value={form.thema} onChange={(e) => setForm({ ...form, thema: e.target.value })} /></label>
              <label className="lbl">{tt("Mitarbeiter (leer = alle)")}
                <select className="inp" value={form.mitarbeiterId || ""} onChange={(e) => setForm({ ...form, mitarbeiterId: e.target.value })}>
                  <option value="">{tt("— alle / Gruppenschulung —")}</option>
                  {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select></label>
              <label className="lbl">{tt("Datum")}
                <input className="inp" type="date" value={form.datum || ""} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
              <label className="lbl">{tt("Ablaufdatum")}
                <input className="inp" type="date" value={form.ablaufAm || ""} onChange={(e) => setForm({ ...form, ablaufAm: e.target.value })} /></label>
              <label className="lbl">{tt("Kosten (€)")}
                <input className="inp" type="number" step="0.01" min="0" inputMode="decimal" value={form.kosten} onChange={(e) => setForm({ ...form, kosten: e.target.value })} /></label>
              <label className="lbl">{tt("Notiz")}
                <input className="inp" value={form.notiz || ""} onChange={(e) => setForm({ ...form, notiz: e.target.value })} /></label>
            </div>
            <div className="kf-lt-akt" style={{ marginTop: 8 }}>
              <button className="btn-prim fp-einst-btn" onClick={speichern}>{tt("Speichern")}</button>
              <button className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>
        )}
        {!list.length && <div className="hint">{tt("Noch keine Schulungen erfasst.")}</div>}
        <div className="table-scroll">
          <table className="tbl">
            <thead><tr><th>{tt("Thema")}</th><th>{tt("Mitarbeiter")}</th><th>{tt("Datum")}</th><th>{tt("Ablauf")}</th><th className="r">{tt("Kosten")}</th><th /></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td className="b">🎓 {s.thema}{s.notiz ? <span className="kf-item-g"> · {s.notiz}</span> : ""}</td>
                  <td>{s.maName || tt("alle")}</td>
                  <td>{tag(s.datum)}</td>
                  <td>{s.ablaufAm ? <><span>{tag(s.ablaufAm)}</span> <StatusChip status={s.status} tage={s.tage} /></> : "—"}</td>
                  <td className="r">{euro(s.kosten)}</td>
                  <td className="no-print"><button className="linkbtn" onClick={() => setForm({ ...s, kosten: s.kosten })}>✎</button> <button className="linkbtn" onClick={() => loeschen(s.id)}>🗑</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// ============================================================
//  3) URLAUB-VERWALTUNG — Übertrag verfällt 31.03
// ============================================================
function UrlaubTab({ vw, mitarbeiter, toast }) {
  const now = new Date();
  const [edit, setEdit] = useState(null); // maId | null
  const [entwurf, setEntwurf] = useState({});

  const start = (m) => {
    const k = vw.urlaubKonto[m.id] || { anspruch: "", genommen: "", uebertrag: "", jahr: now.getFullYear() };
    setEntwurf({ anspruch: k.anspruch ?? "", genommen: k.genommen ?? "", uebertrag: k.uebertrag ?? "", jahr: k.jahr || now.getFullYear() });
    setEdit(m.id);
  };
  const speichern = async (maId) => {
    try {
      await vw.urlaubSpeichern(maId, {
        anspruch: zahl(entwurf.anspruch) ?? 0, genommen: zahl(entwurf.genommen) ?? 0,
        uebertrag: zahl(entwurf.uebertrag) ?? 0, jahr: +entwurf.jahr || now.getFullYear(),
      });
      toast && toast("✓ " + tt("Urlaubskonto gespeichert"));
      setEdit(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🏖</span>
        <span className="sec-t">{tt("URLAUB-VERWALTUNG")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Wird beim Mitarbeiter angezeigt. Übertrag aus dem Vorjahr verfällt am 31.03.")}</div>
        <div className="table-scroll" style={{ marginTop: 10 }}>
          <table className="tbl">
            <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Anspruch")}</th><th className="r">{tt("Genommen")}</th>
              <th className="r">{tt("Übertrag")}</th><th className="r">{tt("Rest")}</th><th>{tt("Übertrag verfällt")}</th><th /></tr></thead>
            <tbody>
              {mitarbeiter.map((m) => {
                const k = vw.urlaubKonto[m.id] || {};
                const rest = urlaubRest(k);
                const uebGueltig = uebertragGueltig(k, now);
                const inEdit = edit === m.id;
                return (
                  <tr key={m.id}>
                    <td className="b">🏖 {m.name}</td>
                    {inEdit ? <>
                      <td className="r"><input className="inp cell" style={{ width: 60 }} type="number" min="0" value={entwurf.anspruch} onChange={(e) => setEntwurf({ ...entwurf, anspruch: e.target.value })} /></td>
                      <td className="r"><input className="inp cell" style={{ width: 60 }} type="number" min="0" value={entwurf.genommen} onChange={(e) => setEntwurf({ ...entwurf, genommen: e.target.value })} /></td>
                      <td className="r"><input className="inp cell" style={{ width: 60 }} type="number" min="0" value={entwurf.uebertrag} onChange={(e) => setEntwurf({ ...entwurf, uebertrag: e.target.value })} /></td>
                      <td className="r">—</td>
                      <td><input className="inp cell" style={{ width: 76 }} type="number" value={entwurf.jahr} onChange={(e) => setEntwurf({ ...entwurf, jahr: e.target.value })} /></td>
                      <td className="no-print"><button className="linkbtn" onClick={() => speichern(m.id)}>✓ {tt("Speichern")}</button> <button className="linkbtn" onClick={() => setEdit(null)}>✕</button></td>
                    </> : <>
                      <td className="r">{+k.anspruch || 0}</td>
                      <td className="r">{+k.genommen || 0}</td>
                      <td className="r">{+k.uebertrag || 0}{(+k.uebertrag > 0) && <span className={"kf-chip " + (uebGueltig ? "gruen" : "rot")} style={{ marginLeft: 6 }}>{uebGueltig ? tt("gültig") : tt("verfallen")}</span>}</td>
                      <td className="r b" style={{ color: rest < 0 ? "#A2332F" : undefined }}>{rest}</td>
                      <td>{uebertragVerfaelltAm(k.jahr || now.getFullYear()).split("-").reverse().join(".")}</td>
                      <td className="no-print"><button className="linkbtn" onClick={() => start(m)}>✎ {tt("bearbeiten")}</button></td>
                    </>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// ============================================================
//  4) KOSTEN — remontent au Statistiker (P7)
// ============================================================
function KostenTab({ vw, mitarbeiter, toast }) {
  const fp = useFuhrpark();
  const [form, setForm] = useState(null);
  const summe = kostenSumme(vw.kostenPositionen);
  const nachKat = useMemo(() => kostenNachKategorie(vw.kostenPositionen), [vw.kostenPositionen]);
  const fahrzeugName = (id) => {
    const f = (fp.fahrzeuge || []).find((x) => x.id === id);
    return f ? (f.kennzeichen + (f.name ? " · " + f.name : "")) : (id || null);
  };

  const speichern = async () => {
    try {
      await vw.kostenSpeichern({ ...form, betrag: zahl(form.betrag) });
      toast && toast("✓ " + tt("Kostenposition gespeichert"));
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const loeschen = async (id) => {
    if (!confirm(tt("Kostenposition wirklich entfernen?"))) return;
    await vw.kostenLoeschen(id);
    toast && toast(tt("Kostenposition entfernt"));
  };

  const rows = [...vw.kostenPositionen].sort((a, b) => String(b.datum || "").localeCompare(String(a.datum || "")));

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">💶</span>
        <span className="sec-t">{tt("KOSTEN")} ({vw.kostenPositionen.length})</span>
        <span className="grow" />
        {!form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }}
          onClick={() => setForm({ kategorie: "steuern", kategorieFrei: "", bezeichnung: "", betrag: "", datum: "", baustelle: "", fahrzeugId: "", mitarbeiterId: "", verteilungsregel: "pro_kopf_tag" })}>＋ {tt("Kostenposition")}</button>}
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Diese Kosten fließen automatisch in die Statistik (Statistiker) — pro Baustelle oder pauschal verteilt. Leasing-Fahrzeuge kommen aus dem Fuhrpark.")}</div>

        {/* Récap par catégorie */}
        <div className="kf-lt-betraege" style={{ marginTop: 10 }}>
          <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("Gesamt")}</span><b>{euro(summe)}</b></div>
          {Object.entries(nachKat).map(([k, v]) => (
            <div key={k} className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{k.startsWith("frei:") ? k.slice(5) : tt(kostenKategorieLabel(k))}</span><b>{euro(v)}</b></div>
          ))}
        </div>

        {form && (
          <div className="kf-item blau" style={{ margin: "12px 0" }}>
            <div className="fp-form">
              <label className="lbl">{tt("Kategorie")} *
                <select className="inp" value={form.kategorie} onChange={(e) => setForm({ ...form, kategorie: e.target.value })}>
                  {KOSTEN_KATEGORIEN.map((k) => <option key={k} value={k}>{tt(kostenKategorieLabel(k))}</option>)}
                </select></label>
              {form.kategorie === "frei" && <label className="lbl">{tt("Freie Kategorie")} *
                <input className="inp" value={form.kategorieFrei} onChange={(e) => setForm({ ...form, kategorieFrei: e.target.value })} /></label>}
              <label className="lbl">{tt("Bezeichnung")}
                <input className="inp" value={form.bezeichnung} onChange={(e) => setForm({ ...form, bezeichnung: e.target.value })} /></label>
              <label className="lbl">{tt("Betrag (€)")} *
                <input className="inp" type="number" step="0.01" min="0" inputMode="decimal" value={form.betrag} onChange={(e) => setForm({ ...form, betrag: e.target.value })} /></label>
              <label className="lbl">{tt("Datum")}
                <input className="inp" type="date" value={form.datum || ""} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
              <label className="lbl">{tt("Verteilung")}
                <select className="inp" value={form.verteilungsregel} onChange={(e) => setForm({ ...form, verteilungsregel: e.target.value })}>
                  {KOSTEN_VERTEILUNG.map((v) => <option key={v} value={v}>{tt(verteilungLabel(v))}</option>)}
                </select></label>
              <label className="lbl">{tt("Baustelle (optional, für direkte Zuordnung)")}
                <input className="inp" value={form.baustelle} onChange={(e) => setForm({ ...form, baustelle: e.target.value })} /></label>
              <label className="lbl">{tt("Fahrzeug (Leasing/Versicherung — aus Fuhrpark)")}
                <select className="inp" value={form.fahrzeugId || ""} onChange={(e) => setForm({ ...form, fahrzeugId: e.target.value })}>
                  <option value="">{tt("— kein Fahrzeug —")}</option>
                  {(fp.fahrzeuge || []).map((f) => <option key={f.id} value={f.id}>{f.kennzeichen}{f.name ? " · " + f.name : ""}</option>)}
                </select></label>
            </div>
            <div className="kf-lt-akt" style={{ marginTop: 8 }}>
              <button className="btn-prim fp-einst-btn" onClick={speichern}>{tt("Speichern")}</button>
              <button className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>
        )}

        {!rows.length && <div className="hint" style={{ marginTop: 10 }}>{tt("Noch keine Kostenpositionen.")}</div>}
        <div className="table-scroll" style={{ marginTop: 10 }}>
          <table className="tbl">
            <thead><tr><th>{tt("Kategorie")}</th><th>{tt("Bezeichnung")}</th><th>{tt("Zuordnung")}</th><th>{tt("Verteilung")}</th><th>{tt("Datum")}</th><th className="r">{tt("Betrag")}</th><th /></tr></thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className="b">{tt(kostenLabel(p))}</td>
                  <td>{p.bezeichnung || "—"}</td>
                  <td>{p.fahrzeugId ? "🚗 " + fahrzeugName(p.fahrzeugId) : p.baustelle ? "🏗 " + p.baustelle : p.mitarbeiterId ? "👤 " + ((mitarbeiter.find((m) => m.id === p.mitarbeiterId) || {}).name || p.mitarbeiterId) : tt("global")}</td>
                  <td>{tt(verteilungLabel(p.verteilungsregel))}</td>
                  <td>{tag(p.datum)}</td>
                  <td className="r b">{euro(p.betrag)}</td>
                  <td className="no-print"><button className="linkbtn" onClick={() => setForm({ ...p, betrag: p.betrag })}>✎</button> <button className="linkbtn" onClick={() => loeschen(p.id)}>🗑</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// ============================================================
//  5) MEDIZINISCHE UNTERLAGEN — Art. 9 DSGVO, accès LOGGÉ
// ============================================================
function MedizinischTab({ vw, mitarbeiter, toast, akteur }) {
  const now = new Date();
  const fileRef = useRef(null);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const medTypen = vw.dokumentTypen.filter((t) => istMedizinisch(t.kategorie));
  const medById = new Map(mitarbeiter.map((m) => [m.id, m.name]));
  const docs = useMemo(() => {
    const typById = new Map(vw.dokumentTypen.map((t) => [t.id, t]));
    return vw.maDokumente
      .filter((d) => !d.deletedAt && istMedizinisch((typById.get(d.typId) || {}).kategorie))
      .map((d) => ({ ...d, typName: (typById.get(d.typId) || {}).name || "?", maName: medById.get(d.mitarbeiterId) || d.mitarbeiterId }));
  }, [vw.maDokumente, vw.dokumentTypen, mitarbeiter]);

  const oeffnen = async (d) => {
    try {
      const r = await vw.medizinischOeffnen({ dokumentId: d.id, akteur });
      if (r.dateiId) {
        const f = await getFile(r.dateiId);
        if (f && f.data) { downloadDataUrl(r.fname || f.name || "dokument", f.data); }
      }
      toast && toast("🔒 " + tt("Zugriff protokolliert (DSGVO)") + (r.dateiId ? "" : " · " + tt("keine Datei hinterlegt")));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  const filePick = () => fileRef.current && fileRef.current.click();
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f || !form) return;
    setBusy(true);
    try {
      const prep = await prepFile(f);
      const dateiId = "file-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
      await saveFile(dateiId, prep);
      setForm({ ...form, dateiId, fname: prep.name });
      toast && toast("✓ " + tt("Datei angehängt") + ": " + prep.name);
    } catch (err) { toast && toast(tt(err.message), "err"); }
    setBusy(false);
  };
  const speichern = async () => {
    try {
      await vw.dokumentSpeichern({ ...form });
      toast && toast("✓ " + tt("Medizinisches Dokument gespeichert"));
      setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🔒</span>
          <span className="sec-t">{tt("MEDIZINISCHE UNTERLAGEN")} ({docs.length})</span>
          <span className="grow" />
          {!form && medTypen.length > 0 && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }}
            onClick={() => setForm({ mitarbeiterId: (mitarbeiter[0] || {}).id || "", typId: (medTypen[0] || {}).id || "", ausgestelltAm: "", ablaufAm: "", dateiId: null, fname: null, notiz: "" })}>＋ {tt("Hochladen")}</button>}
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Art. 9 DSGVO — besondere Kategorie. Jeder Zugriff auf den Inhalt wird protokolliert. Der Inhalt erscheint nirgendwo sonst in der App.")}</div>
          {medTypen.length === 0 && <div className="hint" style={{ marginTop: 8 }}>{tt("Kein medizinischer Dokumenttyp angelegt — im Menü „Dokumente & Scheine“ einen Typ der Kategorie „Medizinisch“ anlegen.")}</div>}

          {form && (
            <div className="kf-item blau" style={{ margin: "10px 0" }}>
              <div className="fp-form">
                <label className="lbl">{tt("Mitarbeiter")} *
                  <select className="inp" value={form.mitarbeiterId} onChange={(e) => setForm({ ...form, mitarbeiterId: e.target.value })}>
                    {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select></label>
                <label className="lbl">{tt("Dokumenttyp (medizinisch)")} *
                  <select className="inp" value={form.typId} onChange={(e) => setForm({ ...form, typId: e.target.value })}>
                    {medTypen.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select></label>
                <label className="lbl">{tt("Ausgestellt am")}
                  <input className="inp" type="date" value={form.ausgestelltAm || ""} onChange={(e) => setForm({ ...form, ausgestelltAm: e.target.value })} /></label>
                <label className="lbl">{tt("Ablaufdatum")}
                  <input className="inp" type="date" value={form.ablaufAm || ""} onChange={(e) => setForm({ ...form, ablaufAm: e.target.value })} /></label>
              </div>
              <div className="kf-lt-akt" style={{ marginTop: 8 }}>
                <button className="btn-ghost sm" disabled={busy} onClick={filePick}>📎 {form.fname ? form.fname : tt("Datei anhängen")}</button>
                <button className="btn-prim fp-einst-btn" disabled={busy} onClick={speichern}>{tt("Speichern")}</button>
                <button className="btn-ghost sm" disabled={busy} onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
              </div>
              <input ref={fileRef} type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={onFile} />
            </div>
          )}

          {!docs.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Keine medizinischen Dokumente.")}</div>}
          <div className="kf-liste" style={{ marginTop: 10 }}>
            {docs.map((d) => {
              const st = statusInfo(d.ablaufAm ? undefined : "unbefristet");
              return (
                <div key={d.id} className={"kf-item"}>
                  <div className="kf-item-h">
                    <b className="kf-item-t">🔒 {d.typName}</b>
                    <span className="kf-chip grau">👤 {d.maName}</span>
                    {d.ablaufAm && <span className="kf-chip blau">⏳ {tag(d.ablaufAm)}</span>}
                    <span className="grow" />
                    <button className="btn-ghost sm no-print" onClick={() => oeffnen(d)}>🔓 {tt("Öffnen (protokolliert)")}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Zugriffsprotokoll (DSGVO) */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📋</span>
          <span className="sec-t">{tt("ZUGRIFFSPROTOKOLL")} ({vw.medizinischZugriffe.length})</span></div>
        <div className="sec-b">
          {!vw.medizinischZugriffe.length && <div className="hint">{tt("Noch kein protokollierter Zugriff.")}</div>}
          <div className="table-scroll">
            <table className="tbl">
              <thead><tr><th>{tt("Zeitpunkt")}</th><th>{tt("Mitarbeiter")}</th><th>{tt("Zugriff durch")}</th></tr></thead>
              <tbody>
                {vw.medizinischZugriffe.map((z) => (
                  <tr key={z.id}>
                    <td>{new Date(z.ts).toLocaleString("de-DE")}</td>
                    <td>{medById.get(z.mitarbeiterId) || z.mitarbeiterId}</td>
                    <td>{z.akteur}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================
//  Écran — routage par la prop `view`
// ============================================================
export default function VerwaltungBereich({ view, mitarbeiter, toast, akteur }) {
  const vw = useVerwaltung();
  const ma = mitarbeiter || [];
  if (vw.laedt) return <div className="hint">{tt("Wird geladen …")}</div>;

  switch (view) {
    case "schulungen":  return <SchulungenTab vw={vw} mitarbeiter={ma} toast={toast} />;
    case "urlaubverw":  return <UrlaubTab vw={vw} mitarbeiter={ma} toast={toast} />;
    case "kosten":      return <KostenTab vw={vw} mitarbeiter={ma} toast={toast} />;
    case "medizinisch": return <MedizinischTab vw={vw} mitarbeiter={ma} toast={toast} akteur={akteur} />;
    case "dokumente":
    default:            return <DokumenteTab vw={vw} mitarbeiter={ma} toast={toast} />;
  }
}
