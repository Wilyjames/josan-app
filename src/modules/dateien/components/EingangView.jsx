// ============================================================
//  EingangView — réception des fichiers classés (P6, Wortlaut §25).
//  « tout les profils disposition recoivent tout mais classés ». Chaque profil
//  Dispo voit les fichiers de SON domaine (klassifikation) ; master/chefin/
//  teamleiter voient tout, regroupé. Statut de suivi neu → in_bearbeitung →
//  bearbeitet → archiviert ; actions archiver / (soft-)löschen / öffnen.
//
//  Le LN-Management garde EN PLUS sa version étendue (« Speicher ») — cet
//  Eingang générique est le socle commun à tous les profils Dispo.
// ============================================================
import { useState } from "react";
import { tt, activeLocale } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { getFile } from "../../../lib/files.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { useEingang } from "../hooks.js";
import {
  klassMeta, statusMeta, DATEI_STATUS_META, klassifikationenFuer, ALLES_ROLLEN,
} from "../logic.js";

function Sec({ n, t, sub, actions, children }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{n}</span><span className="sec-t">{tt(t)}</span>
        {actions && <span className="sec-act">{actions}</span>}</div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>);
}
function Kpi({ l, v, c }) {
  return (<div className="kpi"><div className="ka" style={{ background: c || C.ink }} />
    <div className="kpi-row"><div className="kv" style={{ color: c || C.ink }}>{v}</div></div>
    <div className="kl">{tt(l)}</div></div>);
}

function StatusChip({ status }) {
  const m = statusMeta(status);
  return <span className={"wchip " + m.chip}>{m.ic} {tt(m.label)}</span>;
}

const zeit = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleString(activeLocale(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
};

export default function EingangView(props) {
  const { drole = "master", data, lnState = {}, antraege = [], qualis = [], lohn = [], toast } = props;
  const weeks = (data && data.weeks) || [];
  const sd = (data && data.stammdaten) || null;

  const eg = useEingang({ drole, lnState, antraege, qualis, lohn, sd, weeks });
  const { bilanz, gruppen, geloescht } = eg;

  const [filter, setFilter] = useState("offen"); // offen | alle | archiviert | geloescht
  const [nurKlass, setNurKlass] = useState(""); // filtre domaine (vide = tous)
  const [vorschau, setVorschau] = useState(null);

  const sichtbar = (d) => {
    if (filter === "offen") return d.status === "neu" || d.status === "in_bearbeitung";
    if (filter === "archiviert") return d.status === "archiviert";
    if (filter === "alle") return d.status !== "geloescht";
    return true;
  };

  const oeffnen = async (d) => {
    if (!d.fileId) return toast && toast(tt("Keine Datei hinterlegt"), "warn");
    const f = await getFile(d.fileId);
    if (!f) return toast && toast(tt("Datei nicht gefunden (evtl. gelöscht)"), "err");
    setVorschau({ ...f, name: f.name || d.name || "Datei" });
  };
  const wer = DROLE_LABEL[drole] || "Disposition";
  const setzen = async (d, status) => {
    await eg.statusSetzen(d.id, status, wer);
    const m = DATEI_STATUS_META[status];
    toast && toast(`${d.name} — ${tt(m ? m.label : status)}`);
  };
  const wiederherstellen = async (d) => { await eg.wiederherstellen(d.id, wer); toast && toast(tt("Wiederhergestellt")); };

  const alleGruppen = filter === "geloescht"
    ? (geloescht.length ? [{ klassifikation: "__del", meta: { label: "Gelöschte Dateien", ic: "🗑" }, dateien: geloescht }] : [])
    : gruppen
        .map((g) => ({ ...g, dateien: g.dateien.filter(sichtbar) }))
        .filter((g) => (!nurKlass || g.klassifikation === nurKlass) && g.dateien.length);

  const empfangen = klassifikationenFuer(drole);
  const global = ALLES_ROLLEN.includes(drole);

  const DateiRow = (d, del = false) => (
    <div key={d.id} className="drow">
      <span className="b w150">{d.titel || d.name}</span>
      {!del && <StatusChip status={d.status} />}
      <span className="grow fns">
        📎 {d.name}{d.maName ? ` · ${d.maName}` : ""}{d.createdAt ? ` · ${zeit(d.createdAt)}` : ""}
      </span>
      <button className="linkbtn" onClick={() => oeffnen(d)}>⬇ {tt("öffnen")}</button>
      {del
        ? <button className="linkbtn" style={{ color: C.green }} onClick={() => wiederherstellen(d)}>↩ {tt("Wiederherstellen")}</button>
        : <>
            {d.status !== "in_bearbeitung" && d.status !== "bearbeitet" &&
              <button className="linkbtn" onClick={() => setzen(d, "in_bearbeitung")}>◐ {tt("In Bearbeitung")}</button>}
            {d.status !== "bearbeitet" &&
              <button className="linkbtn" style={{ color: C.green }} onClick={() => setzen(d, "bearbeitet")}>✓ {tt("Bearbeitet")}</button>}
            {d.status !== "archiviert" &&
              <button className="linkbtn" onClick={() => setzen(d, "archiviert")}>📦 {tt("Archivieren")}</button>}
            <button className="linkbtn del" onClick={() => setzen(d, "geloescht")}>🗑 {tt("Löschen")}</button>
          </>}
    </div>);

  return (
    <div className="ln-mgmt">
      {vorschau && <DateiVorschau file={vorschau} onClose={() => setVorschau(null)} />}
      <div className="kpis">
        <Kpi l="Neu" v={bilanz.neu} c={bilanz.neu ? C.blue : C.slate} />
        <Kpi l="In Bearbeitung" v={bilanz.in_bearbeitung} c={bilanz.in_bearbeitung ? C.amber : C.slate} />
        <Kpi l="Bearbeitet" v={bilanz.bearbeitet} c={C.green} />
        <Kpi l="Archiviert" v={bilanz.archiviert} c={C.slate} />
      </div>

      <div className="plan-toolbar no-print">
        <div className="seg2 wrap">
          <button className={filter === "offen" ? "on" : ""} onClick={() => setFilter("offen")}>
            {tt("Zu erledigen")}{bilanz.offen > 0 && <span className="seg-badge">{bilanz.offen}</span>}</button>
          <button className={filter === "alle" ? "on" : ""} onClick={() => setFilter("alle")}>{tt("Alle")}</button>
          <button className={filter === "archiviert" ? "on" : ""} onClick={() => setFilter("archiviert")}>{tt("Archiv")}</button>
          <button className={filter === "geloescht" ? "on" : ""} onClick={() => setFilter("geloescht")}>
            {tt("Gelöscht")}{geloescht.length > 0 && <span className="seg-badge">{geloescht.length}</span>}</button>
        </div>
        {global && filter !== "geloescht" &&
          <div className="seg2 wrap">
            <button className={!nurKlass ? "on" : ""} onClick={() => setNurKlass("")}>{tt("Alle Bereiche")}</button>
            {gruppen.map((g) => (
              <button key={g.klassifikation} className={nurKlass === g.klassifikation ? "on" : ""}
                onClick={() => setNurKlass(g.klassifikation)}>{g.meta.ic} {tt(g.meta.label)}</button>))}
          </div>}
      </div>

      <Sec n="📥" t={global ? "EINGANG — ALLE BEREICHE (KLASSIFIZIERT)" : `EINGANG — ${wer.toUpperCase()}`}
        sub={global
          ? "Alle empfangenen Dateien, nach Bereich klassifiziert. Jede Datei wird verfolgt: neu → in Bearbeitung → bearbeitet → archiviert. „Löschen“ ist reversibel (Papierkorb)."
          : "Dateien deines Bereichs — automatisch klassifiziert empfangen. Verfolge jede Datei und archiviere oder lösche, sobald sie bearbeitet ist."}>
        {!empfangen.length
          ? <div className="empty">{tt("Für dieses Profil sind keine Dateibereiche vorgesehen.")}</div>
          : alleGruppen.length
            ? alleGruppen.map((g) => (
                <div key={g.klassifikation} style={{ marginBottom: 14 }}>
                  <h4 className="ln-h4">{g.meta.ic} {tt(g.meta.label)} <span className="fns">({g.dateien.length})</span></h4>
                  {g.dateien.map((d) => DateiRow(d, g.klassifikation === "__del"))}
                </div>))
            : <div className="okrow">✓ <span>{filter === "offen"
                ? tt("Nichts zu erledigen — alle empfangenen Dateien sind bearbeitet.")
                : tt("Keine Dateien in dieser Ansicht.")}</span></div>}
      </Sec>

      {!global && empfangen.length > 0 &&
        <div className="hint" style={{ marginTop: 8 }}>
          {tt("Dieser Eingang zeigt nur die Bereiche deines Profils")}: {empfangen.map((k) => `${klassMeta(k).ic} ${tt(klassMeta(k).label)}`).join(" · ")}.
        </div>}
    </div>);
}
