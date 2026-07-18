// ============================================================
//  BaustellenPostfach — dossier complet d'UNE Baustelle (P6, bonus retenu
//  Wortlaut §30/§96 : « Baustellen-Postfach — tout le dossier d'un chantier
//  (LN, Belege, photos, Ereignisse) au même endroit »). Regroupe AU MÊME
//  ENDROIT : LN, Rechnung, Tankbelege + consommation carburant, matériel,
//  photos, Ereignisse et communication (annonces + contacts de l'équipe).
//
//  LECTURE SEULE (§3.3) — réutilise les données déjà en place (ln, kraftstoff,
//  material, notation, anschläge). Accessible depuis le Baustellenkasten (modal)
//  et comme vue autonome avec sélecteur de chantier pour les profils habilités.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { DAYS_S, dateLabel } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { maByName } from "../../../lib/lohn.js";
import { getFile, downloadDataUrl } from "../../../lib/files.js";
import { sGet } from "../../../lib/storage.js";
import ContactActions from "../../../components/ContactActions.jsx";
import { NOTATION_KEY } from "../../notation/repository.js";
import { stellungnahmenFuerBaustelle } from "../../notation/logic.js";
import { ANSCHLAEGE_KEY, ANSCHLAEGE_QK } from "../../anschlaege/repository.js";
import { alleAnschlaege, istGueltig } from "../../anschlaege/logic.js";
import { usePostfachSidecars } from "../hooks.js";
import {
  postfachBaustellen, baustelleAusKey, postfachLn, postfachKraftstoff,
  postfachMaterial, postfachEreignisse, postfachTeam,
} from "../logic.js";

function Sec({ ic, t, sub, chip, children }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{ic}</span><span className="sec-t">{tt(t)}</span>
        {chip != null && <span className="sec-act">{chip}</span>}</div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>);
}
const eur = (v) => (v == null || v === "") ? "—" : (Math.round(+v * 100) / 100).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

// Vignette d'une photo — charge le binaire à la demande (data-URL).
function FotoThumb({ fileId, name, note }) {
  const [url, setUrl] = useState(null);
  useEffect(() => { let a = true; getFile(fileId).then((f) => { if (a) setUrl(f && f.data); }); return () => { a = false; }; }, [fileId]);
  return (
    <button className="pf-foto" title={name} onClick={() => url && downloadDataUrl(name || "Foto", url)}
      style={{ border: "none", background: "none", padding: 0, cursor: url ? "pointer" : "default", textAlign: "left" }}>
      <div style={{ width: 120, height: 84, borderRadius: 10, overflow: "hidden", background: C.lineSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {url ? <img src={url} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span className="fns">📷</span>}
      </div>
      <div className="fns" style={{ maxWidth: 120, marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
      {note && <div className="fns" style={{ maxWidth: 120, color: C.slate, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{note}</div>}
    </button>);
}

const EREIGNIS_C = { ok: C.green, warn: C.amber, info: C.slate };

export default function BaustellenPostfach(props) {
  const { data, lnState = {}, toast, embedded = false, onClose } = props;
  const weeks = (data && data.weeks) || [];
  const sd = (data && data.stammdaten) || null;
  const rechnreg = props.rechnreg || null;

  const baustellen = useMemo(() => postfachBaustellen(weeks), [weeks]);
  const [sel, setSel] = useState(props.baustelleKey || (baustellen[0] && baustellen[0].key) || "");
  const kasten = useMemo(() => baustelleAusKey(weeks, sel), [weeks, sel]);
  const week = kasten ? weeks[kasten.wi] : null;

  const { fuelreq, tbZuordnung, fotos } = usePostfachSidecars();
  const notationQ = useQuery({ queryKey: ["notation", "raw"], queryFn: () => sGet(NOTATION_KEY, { stellungnahmen: [] }) });
  const anschlaegeQ = useQuery({ queryKey: ANSCHLAEGE_QK, queryFn: () => sGet(ANSCHLAEGE_KEY, { items: [] }) });

  const einsaetze = useMemo(() => (week ? weekEinsaetze(week) : []), [week]);
  const ln = useMemo(() => (week && kasten ? postfachLn(week, kasten.bi, lnState) : null), [week, kasten, lnState]);
  const kraftstoff = useMemo(() => postfachKraftstoff(fuelreq, kasten, tbZuordnung, sd && +sd.verbrauch), [fuelreq, kasten, tbZuordnung, sd]);
  const material = useMemo(() => (week && kasten ? postfachMaterial(week, kasten.bi) : []), [week, kasten]);
  const stellung = useMemo(() => stellungnahmenFuerBaustelle((notationQ.data && notationQ.data.stellungnahmen) || [], kasten && kasten.title), [notationQ.data, kasten]);
  const ereignisse = useMemo(() => (week && kasten ? postfachEreignisse(week, kasten.bi, stellung) : []), [week, kasten, stellung]);
  const team = useMemo(() => (kasten ? postfachTeam(week, kasten.bi, einsaetze) : []), [kasten, week, einsaetze]);
  const kFotos = (kasten && (fotos || {})[kasten.key]) || [];
  const anschlaege = useMemo(() =>
    alleAnschlaege(anschlaegeQ.data).filter((a) => istGueltig(a)).slice(0, 5),
    [anschlaegeQ.data]);

  // Rechnung : n° du Kasten + lignes du Registre correspondantes (par Nr ou A-Nr).
  const rechnungen = useMemo(() => {
    const rows = (rechnreg && rechnreg.rows) || [];
    const nr = clean(kasten && kasten.rechnr);
    const anrs = new Set((kasten && kasten.anrs) || []);
    return rows.filter((r) => {
      if (nr && clean(r.nr) === nr) return true;
      const rAnrs = String(r.anr || "").split(/[,;]/).map((x) => clean(x));
      return rAnrs.some((a) => a && anrs.has(a));
    });
  }, [rechnreg, kasten]);

  const dl = async (fileId, name) => {
    if (!fileId) return toast && toast(tt("Keine Datei"), "warn");
    const f = await getFile(fileId);
    if (!f) return toast && toast(tt("Datei nicht gefunden (evtl. gelöscht)"), "err");
    downloadDataUrl(name || "Datei", f.data);
  };

  if (!baustellen.length)
    return <div className="empty">{tt("Keine Baustelle vorhanden.")}</div>;

  const zeitraum = kasten
    ? (kasten.von && kasten.bis
        ? (kasten.von.getTime() === kasten.bis.getTime() ? dateLabel(kasten.von) : `${dateLabel(kasten.von)} – ${dateLabel(kasten.bis)}`)
        : "")
    : "";

  const body = (
    <div className="ln-mgmt">
      {/* Sélecteur de Baustelle (masqué quand ouvert pour une Baustelle précise) */}
      {!props.baustelleKey &&
        <div className="plan-toolbar no-print">
          <label className="fns" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            🗂 {tt("Baustelle")}
            <select className="inp" value={sel} onChange={(e) => setSel(e.target.value)} style={{ minWidth: 260 }}>
              {baustellen.map((b) => (
                <option key={b.key} value={b.key}>
                  {b.title}{b.von ? ` · ${dateLabel(b.von)}` : ""}{b.kunde ? ` · ${b.kunde}` : ""}
                </option>))}
            </select>
          </label>
          {embedded && onClose && <button className="btn-ghost" style={{ marginLeft: "auto" }} onClick={onClose}>✕ {tt("Schließen")}</button>}
        </div>}

      {!kasten ? <div className="empty">{tt("Baustelle nicht gefunden.")}</div> : <>
        {/* ---------- Kopf ---------- */}
        <div className="ln-card" style={{ borderColor: C.prim }}>
          <div className="ln-card-h">
            <b className="ln-card-t" style={{ fontSize: 17 }}>🛠 {kasten.title}</b>
            {ln && <span className={"wchip " + (ln.komplett ? "green" : "amber")}>{ln.komplett ? "✓ " + tt("LN & RE komplett") : tt("offen")}</span>}
            <span className="grow" />
            {kasten.rechnr && <span className="wchip blue">🧾 {kasten.rechnr}</span>}
          </div>
          <div className="ln-card-g">
            {[kasten.kunde, kasten.addr, (kasten.anrs || []).join(", "), zeitraum].filter(Boolean).join(" · ")}
          </div>
          {team.length > 0 &&
            <div className="ln-card-z" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
              {team.map((m) => {
                const ma = maByName(sd, m.name);
                return (
                  <span key={m.name} className="team-pill" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    👷 {m.name}{m.funktion ? <em className="fns" style={{ fontStyle: "normal" }}> · {m.funktion}</em> : null}
                    <ContactActions name={m.name} tel={(ma && ma.tel) || ""} mail={(ma && ma.email) || ""} size="sm" showLabel={false} />
                  </span>);
              })}
            </div>}
        </div>

        {/* ---------- Leistungsnachweise + Rechnung ---------- */}
        <Sec ic="✅" t="LEISTUNGSNACHWEISE & RECHNUNG"
          chip={ln ? <span className={"wchip " + (ln.komplett ? "green" : "amber")}>{tt("ohne LN")}: {ln.ohneLn} · {tt("ohne RE")}: {ln.ohneRe}</span> : null}
          sub="Jeder Einsatztag: Leistungsnachweis (LN) und Rechnungsfreigabe (RE). Der zugeordnete Rechnungs-Beleg steht unten.">
          {ln && ln.tage.length
            ? <div className="table-scroll"><table className="tbl">
                <thead><tr><th>{tt("Tag")}</th><th>{tt("A-Nr.")}</th><th>{tt("Status")}</th>
                  <th className="r">LN</th><th className="r">RE</th><th>{tt("Datei")}</th></tr></thead>
                <tbody>{ln.tage.map((t) => (
                  <tr key={t.d}>
                    <td className="b">{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</td>
                    <td className="mono">{t.anr || "—"}</td>
                    <td className="fns">{t.status || "—"}</td>
                    <td className="r"><span style={{ color: t.ln ? C.green : C.red, fontWeight: 800 }}>{t.ln ? "✓" : "—"}</span></td>
                    <td className="r"><span style={{ color: t.re ? C.green : C.amber, fontWeight: 800 }}>{t.re ? "✓" : "—"}</span></td>
                    <td>{t.lnDatei ? <button className="linkbtn" onClick={() => dl(t.lnDatei, t.lnName || "Leistungsnachweis")}>📎 {tt("öffnen")}</button> : <span className="fns">—</span>}</td>
                  </tr>))}</tbody></table></div>
            : <div className="empty">{tt("Keine Einsatztage.")}</div>}

          <h4 className="ln-h4">{tt("RECHNUNG")}</h4>
          {rechnungen.length
            ? rechnungen.map((r, i) => (
                <div key={r.nr || i} className="drow">
                  <span className="b w150">🧾 {r.nr || "—"}</span>
                  <span className="fns">{r.anr || ""}{r.kunde ? ` · ${r.kunde}` : ""}</span>
                  <span className="grow" />
                  <span className="mono">{eur(r.brutto != null ? r.brutto : r.betrag)}</span>
                  {r.status && <span className="wchip blue">{r.status}</span>}
                </div>))
            : <div className="fns">{kasten.rechnr
                ? tt("Rechnungs-Nr. am Kasten hinterlegt — keine Registerzeile gefunden.")
                : tt("Noch keine Rechnung zugeordnet.")}</div>}
        </Sec>

        {/* ---------- Kraftstoff & Tankbelege ---------- */}
        <Sec ic="⛽" t="KRAFTSTOFF & TANKBELEGE"
          chip={<span className="wchip blue">{eur(kraftstoff.betrag)}</span>}
          sub="Genehmigte Kraftstoff-Anfragen dieser Baustelle (aus den Fahrten „mit Auto“) und die zugeordneten Tankbelege.">
          <div className="kpis">
            <div className="kpi"><div className="ka" style={{ background: C.prim }} /><div className="kpi-row"><div className="kv">{Math.round(kraftstoff.km)} km</div></div><div className="kl">{tt("Strecke")}</div></div>
            {kraftstoff.hatLiter && <div className="kpi"><div className="ka" style={{ background: C.blue }} /><div className="kpi-row"><div className="kv">{(Math.round(kraftstoff.liter * 10) / 10)} L</div></div><div className="kl">{tt("Verbrauch")}</div></div>}
            <div className="kpi"><div className="ka" style={{ background: C.amber }} /><div className="kpi-row"><div className="kv">{eur(kraftstoff.betrag)}</div></div><div className="kl">{tt("Kosten")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: C.slate }} /><div className="kpi-row"><div className="kv">{kraftstoff.belege.length}</div></div><div className="kl">{tt("Tankbelege")}</div></div>
          </div>
          {kraftstoff.belege.length
            ? kraftstoff.belege.map((b) => (
                <div key={b.belegId} className="drow">
                  <span className="b w150">⛽ {b.maName || "—"}</span>
                  <span className="mono">{eur(b.belegBetrag)}</span>
                  <span className="grow fns">{b.note ? "📝 „" + b.note + "“" : (b.fahrt || "")}</span>
                  {b.dateiId && <button className="linkbtn" onClick={() => dl(b.dateiId, "Tankbeleg")}>📎 {tt("öffnen")}</button>}
                </div>))
            : <div className="fns">{tt("Keine Tankbelege diesem Kasten zugeordnet.")}</div>}
        </Sec>

        {/* ---------- Material ---------- */}
        <Sec ic="📦" t="MATERIAL" chip={<span className="wchip slate">{material.length}</span>}
          sub="Das vom Einsatzleiter je Tag geplante Material — mit Menge, Status und Standort.">
          {material.length
            ? <div className="table-scroll"><table className="tbl">
                <thead><tr><th>{tt("Tag")}</th><th>{tt("Material")}</th><th className="r">{tt("Menge")}</th><th>{tt("Status")}</th><th>{tt("Standort")}</th></tr></thead>
                <tbody>{material.map((m, i) => (
                  <tr key={i}><td className="b">{tt(DAYS_S[m.d])} {m.dd ? dateLabel(m.dd) : ""}</td>
                    <td>{m.name || "—"}</td><td className="r mono">{m.menge || "—"}</td>
                    <td className="fns">{m.status || "—"}</td><td className="fns">{m.standort || "—"}</td></tr>))}</tbody></table></div>
            : <div className="fns">{tt("Kein Material geplant.")}</div>}
        </Sec>

        {/* ---------- Fotos ---------- */}
        <Sec ic="📷" t="FOTOS" chip={<span className="wchip slate">{kFotos.length}</span>}
          sub="Baustellen-Fotos — Zustand, Sicherung, Lieferungen. Zum Öffnen anklicken.">
          {kFotos.length
            ? <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                {kFotos.map((f) => <FotoThumb key={f.id} fileId={f.fileId} name={f.name} note={f.note} />)}
              </div>
            : <div className="fns">{tt("Noch keine Fotos.")}</div>}
        </Sec>

        {/* ---------- Ereignisse ---------- */}
        <Sec ic="⟲" t="EREIGNISSE" chip={<span className="wchip slate">{ereignisse.length}</span>}
          sub="Status der Einsatztage und Stellungnahmen — chronologisch.">
          {ereignisse.length
            ? <div className="ln-verlauf">{ereignisse.map((e, i) => (
                <div key={i} className="ln-vrow">
                  <span className="wchip" style={{ background: C.lineSoft, color: EREIGNIS_C[e.art] || C.slate }}>{e.art === "ok" ? "✓" : e.art === "warn" ? "⚠" : "•"}</span>
                  <div className="grow"><b>{e.text}</b></div>
                  <span className="fns">{e.dd ? dateLabel(e.dd) : ""}</span>
                </div>))}</div>
            : <div className="fns">{tt("Keine besonderen Ereignisse.")}</div>}
        </Sec>

        {/* ---------- Kommunikation ---------- */}
        <Sec ic="💬" t="KOMMUNIKATION" sub="Aushänge (Schwarzes Brett) und Kontakte des Teams für diese Baustelle.">
          {anschlaege.length
            ? anschlaege.map((a) => (
                <div key={a.id} className="drow">
                  <span className="b w150">📌 {a.titel || tt("Aushang")}</span>
                  <span className="grow fns">{a.text || ""}</span>
                  <span className="fns">{a.von || ""}{a.ts ? " · " + dateLabel(new Date(a.ts)) : ""}</span>
                </div>))
            : <div className="fns">{tt("Keine aktuellen Aushänge.")}</div>}
          {team.length > 0 &&
            <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 8 }}>
              {team.map((m) => {
                const ma = maByName(sd, m.name);
                return <ContactActions key={m.name} name={m.name} tel={(ma && ma.tel) || ""} mail={(ma && ma.email) || ""} size="sm" />;
              })}
            </div>}
        </Sec>
      </>}
    </div>);

  if (embedded) {
    return (
      <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose && onClose()}>
        <div className="modal" style={{ maxWidth: 820, width: "94vw", maxHeight: "90vh", overflow: "auto" }}>
          <div className="modal-h"><span className="antrag-ic" style={{ background: C.prim }}>🗂</span>
            <b>{tt("Baustellen-Postfach")}</b>
            <button className="m-x" onClick={onClose}>×</button></div>
          {body}
        </div>
      </div>);
  }
  return body;
}
