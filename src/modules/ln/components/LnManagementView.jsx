// ============================================================
//  LnManagementView — Bereich LN-Management refondu (P4, cahier §13/§14).
//  « le bereicht du lN -management doit etre completement retravaillé ici il
//    est tres superficiel […] bearbeiten a 100% tout les chantiers qui nont
//    pas encore de LN. » Un seul plan de travail « Baustellen ohne LN/RE »,
//    Prüfung (öffnen · akzeptieren · ablehnen motif+note), écrire au Sakra,
//    ligne Ansprechpartner (tel:/mailto:), re-Zuordnung, gestion des fichiers
//    reçus (löschen), Qualité par Sakra, Verlauf « qui a fait quoi ».
//
//  Rétrocompatibilité : lit/écrit la MÊME source que le LNView v1 (state:ln +
//  haken LN/RE du plan). Le LNView v1 reste accessible via l'onglet « Klassisch »
//  (passé en prop `klassisch`) — rien n'est cassé.
// ============================================================
import { useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { DAYS_S, dateLabel } from "../../../lib/dates.js";
import { getFile, downloadDataUrl } from "../../../lib/files.js";
import { LN_STATUS_META } from "../logic.js";
import {
  ABLEHNUNG_GRUENDE, reZuordnungZiele, telHref, mailHref, verlaufMeta, grundLabel,
} from "../management.js";
import { useLnManagement } from "../hooks.js";
import RechnungAbgleich from "./RechnungAbgleich.jsx";
import SakraKanal from "./SakraKanal.jsx";

// Mapping statut v2 → classe wchip (couleurs du design system, styles.js).
const CHIP = { angefordert: "amber", eingereicht: "blue", abgelehnt: "red", akzeptiert: "green" };

// --- Mini-présentiels (mêmes classes que le legacy, module découplé) ---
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
function ContactActions({ tel, mail }) {
  if (!tel && !mail) return null;
  return (<span className="ln-contact">
    {tel && <a className="linkbtn" href={telHref(tel)}>📞 {tel}</a>}
    {mail && <a className="linkbtn" href={mailHref(mail)}>✉ {mail}</a>}
  </span>);
}

export default function LnManagementView(props) {
  const { data, week, wi, updateWeek, lnState = {}, setLnState, msgs, setMsgs, toast,
    akteur = "LN-Management", klassisch, rechnreg = null, drole } = props;
  const [seg, setSeg] = useState("zeitraum");

  const mgmt = useLnManagement(data, week, wi, { lnState, setLnState, updateWeek, msgs, setMsgs, akteur, toast, rechnreg });
  const { bilanz, arbeit, qualitaet, tankbelege, verlauf, boxen = [], boxArbeit = [], boxBilanz = {} } = mgmt;
  const rgBilanz = (mgmt.rechnung && mgmt.rechnung.bilanz) || {};
  // Identité du membre courant pour le Sakra-Kanal (rôle Dispo → écrit comme rôle).
  const mich = { name: akteur, drole: drole || "lnb" };

  // États d'interaction (panneaux inline)
  const [ablehnZiel, setAblehnZiel] = useState(null);   // key ciblée
  const [grundId, setGrundId] = useState(ABLEHNUNG_GRUENDE[0].id);
  const [note, setNote] = useState("");
  const [zuordZiel, setZuordZiel] = useState(null);      // key ciblée
  const [zielKey, setZielKey] = useState("");
  const [schreibZiel, setSchreibZiel] = useState(null);  // key ciblée
  const [schreibTxt, setSchreibTxt] = useState("");
  // P4-Korr : panneau « Manuell zuordnen » d'une Baustellenbox (édition période).
  const [zeitraumZiel, setZeitraumZiel] = useState(null); // box.key ciblée
  const [mVon, setMVon] = useState(null);                 // jour von choisi (index)
  const [mBis, setMBis] = useState(null);                 // jour bis choisi (index)
  const geoeffnet = useRef(new Set());
  const [, bump] = useState(0);

  if (!week) return <div className="empty">{tt("Keine Woche vorhanden.")}</div>;

  const oeffnen = async (e) => {
    if (!e.fileId) return;
    geoeffnet.current.add(e.key); bump((x) => x + 1);
    const f = await getFile(e.fileId);
    if (!f) return toast && toast(tt("Datei nicht gefunden (evtl. gelöscht)"), "err");
    downloadDataUrl(e.fname || "Leistungsnachweis", f.data);
  };
  const mussOeffnen = (e) => e.fileId && !geoeffnet.current.has(e.key);

  const akzeptieren = async (e) => {
    if (mussOeffnen(e)) return toast && toast(tt("Bitte zuerst den Nachweis öffnen"), "warn");
    await mgmt.akzeptieren(e);
  };
  const ablehnenStart = (e) => { setAblehnZiel(e.key); setGrundId(ABLEHNUNG_GRUENDE[0].id); setNote(""); };
  const ablehnenSenden = async (e) => {
    if (mussOeffnen(e)) return toast && toast(tt("Bitte zuerst den Nachweis öffnen"), "warn");
    await mgmt.ablehnen(e, grundId, note.trim());
    setAblehnZiel(null); setNote("");
  };
  const zuordnenStart = (e) => {
    const ziele = reZuordnungZiele(week, e, lnState, data.stammdaten);
    setZuordZiel(e.key); setZielKey(ziele[0] ? ziele[0].key : "");
  };
  const zuordnenSenden = async (e) => {
    const ziele = reZuordnungZiele(week, e, lnState, data.stammdaten);
    const ziel = ziele.find((z) => z.key === zielKey);
    if (!ziel) return toast && toast(tt("Bitte ein Ziel wählen"), "warn");
    await mgmt.neuZuordnen(e, ziel);
    setZuordZiel(null);
  };
  const schreibenStart = (e) => { setSchreibZiel(e.key); setSchreibTxt(""); };
  const schreibenSenden = async (e) => {
    await mgmt.sakraAnschreiben(e, schreibTxt.trim() || undefined);
    setSchreibZiel(null); setSchreibTxt("");
  };
  // P4-Korr : ouverture/validation du panneau « Manuell zuordnen » d'une box.
  const zeitraumManuellStart = (box) => { setZeitraumZiel(box.key); setMVon(box.vonD); setMBis(box.bisD); };
  const zeitraumManuellSenden = async (box) => {
    const von = mVon ?? box.vonD, bis = mBis ?? box.bisD;
    if (von > bis) return toast && toast(tt("Bitte einen gültigen Zeitraum wählen"), "warn");
    await mgmt.boxManuellZuordnen(box, von, bis);
    setZeitraumZiel(null);
  };

  // -------------------- Carte d'un Baustellen-Tag --------------------
  const EintragCard = (e) => {
    const meta = LN_STATUS_META[e.lnStatus] || LN_STATUS_META.angefordert;
    const chip = CHIP[e.lnStatus] || "amber";
    const ziele = zuordZiel === e.key ? reZuordnungZiele(week, e, lnState, data.stammdaten) : [];
    return (
      <div key={e.key} className="ln-card">
        <div className="ln-card-h">
          <span className="ln-card-tag">{tt(DAYS_S[e.d])} {e.dd ? dateLabel(e.dd) : ""}</span>
          <b className="ln-card-t">🛠 {e.title}</b>
          <span className={"wchip " + chip}>{meta.ic} {tt(meta.label)}</span>
          <span className="grow" />
          {e.needsLn && <span className="wchip red">{tt("ohne LN")}</span>}
          {e.needsRe && <span className="wchip amber">{tt("ohne RE")}</span>}
        </div>
        <div className="ln-card-g">
          {e.uhrzeit}{e.kunde ? ` · ${e.kunde}` : ""}{e.anr ? ` · ${e.anr}` : ""}
          {e.statusLabel ? ` · ${e.statusLabel}` : ""}
        </div>

        {/* Sakra + contact */}
        <div className="ln-card-z">
          {e.sakra
            ? <span className="ln-sakra">⭐ {e.sakra}<ContactActions tel={e.sakraTel} mail={e.sakraMail} /></span>
            : <span className="fns">{tt("Kein Sakra — ganzes Team")}: {e.team.join(", ") || "—"}</span>}
        </div>

        {/* Ligne Ansprechpartner du Baustelle (Wortlaut : tel/mail cliquables) */}
        {e.ap && (e.ap.name || e.ap.tel || e.ap.mail) &&
          <div className="ln-card-z ln-ap">
            👤 {tt("Ansprechpartner")} <span className="fns">({tt("Kontakt bei fehlendem LN")})</span>: <b>{e.ap.name || "—"}</b>
            <ContactActions tel={e.ap.tel} mail={e.ap.mail} />
          </div>}

        {/* Bandeau de rejet */}
        {e.lnStatus === "abgelehnt" &&
          <div className="ln-abl">
            ✕ {tt("Abgelehnt")}{e.motiv ? `: ${e.motiv}` : ""}
            {e.anzahlAblehnungen >= 2 && <span className="wchip red" style={{ marginLeft: 8 }}>{e.anzahlAblehnungen}× — {tt("Eskalation")}</span>}
            {e.note && <div style={{ fontWeight: 600, marginTop: 3 }}>„{e.note}“</div>}
          </div>}
        {e.verdachtFalschZugeordnet && e.lnStatus === "eingereicht" &&
          <div className="hint" style={{ color: C.amber }}>↔ {tt("Vom Sakra evtl. falscher Baustelle zugeordnet — ggf. neu zuordnen.")}</div>}

        {/* Fichier reçu */}
        {e.fileId &&
          <div className="ln-card-z">
            <button className="linkbtn" onClick={() => oeffnen(e)}>📎 {e.fname || tt("Nachweis ansehen")}</button>
            {mussOeffnen(e) && <span className="fns" style={{ color: C.amber }}>· {tt("zuerst öffnen")}</span>}
          </div>}

        {/* Actions */}
        <div className="ln-card-actions no-print">
          {e.lnStatus === "eingereicht" && <>
            <button className="btn-mini green" disabled={mussOeffnen(e)} onClick={() => akzeptieren(e)}>✓ {tt("Akzeptieren")}</button>
            <button className="btn-mini red" disabled={mussOeffnen(e)} onClick={() => ablehnenStart(e)}>✕ {tt("Ablehnen")}</button>
            <button className="linkbtn" onClick={() => zuordnenStart(e)}>↔ {tt("Neu zuordnen")}</button>
            <button className="linkbtn del" onClick={() => mgmt.dateiLoeschen(e)}>🗑 {tt("Datei löschen")}</button>
          </>}
          {e.needsLn && e.lnStatus !== "eingereicht" && <>
            <button className="btn-mini" onClick={() => schreibenStart(e)}>📨 {e.sakra ? tt("Sakra anschreiben") : tt("Team anschreiben")}</button>
            <button className="linkbtn" style={{ color: C.green }} onClick={() => mgmt.alsErhalten(e)}>📱 {tt("per WhatsApp erhalten ✓")}</button>
          </>}
          {e.needsRe &&
            <button className="linkbtn" style={{ color: C.green }} onClick={() => mgmt.reSetzen(e, true)}>€ {tt("RE setzen ✓")}</button>}
        </div>

        {/* Panneau : Ablehnen (motif standardisé + note) */}
        {ablehnZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">✕ {tt("Ablehnungsgrund wählen")}</div>
            <select className="inp" value={grundId} onChange={(ev) => setGrundId(ev.target.value)}>
              {ABLEHNUNG_GRUENDE.map((g) => <option key={g.id} value={g.id}>{tt(g.label)}</option>)}
            </select>
            <textarea className="inp" rows={2} placeholder={tt("Notiz an den Sakra (was genau korrigieren?)")}
              value={note} onChange={(ev) => setNote(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini red" onClick={() => ablehnenSenden(e)}>{tt("Ablehnen & benachrichtigen")}</button>
              <button className="linkbtn" onClick={() => setAblehnZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Panneau : Neu zuordnen */}
        {zuordZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">↔ {tt("An welche Baustelle gehört dieser LN?")}</div>
            {ziele.length
              ? <select className="inp" value={zielKey} onChange={(ev) => setZielKey(ev.target.value)}>
                  {ziele.map((z) => <option key={z.key} value={z.key}>
                    {`${tt(DAYS_S[z.d])} ${z.dd ? dateLabel(z.dd) : ""} · ${z.title}${z.hatLn ? " ✓" : ""}`}
                  </option>)}
                </select>
              : <div className="hint">{tt("Keine andere Baustelle in dieser Woche.")}</div>}
            <div className="rowbtns">
              <button className="btn-mini" disabled={!ziele.length} onClick={() => zuordnenSenden(e)}>{tt("Verschieben")}</button>
              <button className="linkbtn" onClick={() => setZuordZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}

        {/* Panneau : Sakra anschreiben */}
        {schreibZiel === e.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">📨 {e.sakra ? `${tt("Nachricht an")} ${e.sakra}` : tt("Nachricht an das Team")}</div>
            <textarea className="inp" rows={2} placeholder={tt("Standard: „LN fehlt — bitte hochladen.“ · oder eigenen Text")}
              value={schreibTxt} onChange={(ev) => setSchreibTxt(ev.target.value)} />
            <div className="rowbtns">
              <button className="btn-mini" onClick={() => schreibenSenden(e)}>{tt("Senden")}</button>
              <button className="linkbtn" onClick={() => setSchreibZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}
      </div>);
  };

  // -------------------- Carte d'une Baustellenbox (Leistungszeitraum) --------------------
  const BoxCard = (box) => {
    const meta = LN_STATUS_META[box.lnStatus] || LN_STATUS_META.angefordert;
    const chip = CHIP[box.lnStatus] || "amber";
    const einTag = box.vonD === box.bisD;
    const zr = einTag
      ? (box.von ? dateLabel(box.von) : "")
      : `${box.von ? dateLabel(box.von) : ""} – ${box.bis ? dateLabel(box.bis) : ""}`;
    const tageOpts = box.zaehlendTage || [];
    const dLabel = (d) => {
      const t = (box.tage || []).find((x) => x.d === d);
      return `${tt(DAYS_S[d])} ${t && t.dd ? dateLabel(t.dd) : ""}`;
    };
    return (
      <div key={box.key} className="ln-card">
        <div className="ln-card-h">
          <span className="ln-card-tag">🗓 {zr}{!einTag ? ` · ${box.anzahlTage} ${tt("Tage")}` : ""}</span>
          <b className="ln-card-t">🛠 {box.title}</b>
          <span className={"wchip " + chip}>{meta.ic} {tt(meta.label)}</span>
          <span className="grow" />
          {box.needsLn && <span className="wchip red">{tt("ohne LN")}</span>}
          {box.needsRe && <span className="wchip amber">{tt("ohne RE")}</span>}
          {box.bestaetigt && box.zuordnungTyp === "manuell" && <span className="wchip blue">{tt("manuell")}</span>}
        </div>
        <div className="ln-card-g">
          {box.uhrzeit}{box.kunde ? ` · ${box.kunde}` : ""}{box.anr ? ` · ${box.anr}` : ""}
        </div>

        <div className="ln-card-z">
          {box.sakra
            ? <span className="ln-sakra">⭐ {box.sakra}<ContactActions tel={box.sakraTel} mail={box.sakraMail} /></span>
            : <span className="fns">{tt("Kein Sakra — ganzes Team")}</span>}
        </div>
        {box.ap && (box.ap.name || box.ap.tel || box.ap.mail) &&
          <div className="ln-card-z ln-ap">
            👤 {tt("Ansprechpartner")} <span className="fns">({tt("Kontakt bei fehlendem LN")})</span>: <b>{box.ap.name || "—"}</b>
            <ContactActions tel={box.ap.tel} mail={box.ap.mail} />
          </div>}

        {/* Statut par jour du Zeitraum */}
        <div className="ln-card-z" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {tageOpts.map((d) => {
            const t = (box.tage || []).find((x) => x.d === d) || {};
            return <span key={d} className={"wchip " + (t.planX ? "green" : "amber")}>
              {tt(DAYS_S[d])} {t.planX ? "✓" : "LN?"}</span>;
          })}
        </div>

        {/* Vorschlag de Leistungszeitraum + 2 actions (Wortlaut) */}
        {box.needsLn &&
          <div className="ln-panel" style={{ borderColor: C.prim }}>
            <div className="ln-panel-t">🗓 {tt("Vorschlag Leistungszeitraum")}: <b>{zr}</b>{!einTag ? ` · ${box.anzahlTage} ${tt("Tage")}` : ""}</div>
            <div className="fns">{tt("Ein LN je Baustellenbox über den ganzen Zeitraum. Vorschlag akzeptieren oder Zeitraum manuell anpassen.")}</div>
            <div className="rowbtns no-print">
              <button className="btn-mini green" onClick={() => mgmt.boxAkzeptieren(box)}>✓ {tt("Vorschlag akzeptieren")}</button>
              <button className="btn-mini" onClick={() => zeitraumManuellStart(box)}>🗓 {tt("Manuell zuordnen")}</button>
            </div>
          </div>}

        {/* Panneau : Manuell zuordnen (édition période) */}
        {zeitraumZiel === box.key &&
          <div className="ln-panel">
            <div className="ln-panel-t">🗓 {tt("Leistungszeitraum anpassen")} — {box.title}</div>
            <div className="rowbtns">
              <label className="fns">{tt("Von")} <select className="inp" value={mVon ?? box.vonD} onChange={(ev) => setMVon(+ev.target.value)}>
                {tageOpts.map((d) => <option key={d} value={d}>{dLabel(d)}</option>)}
              </select></label>
              <label className="fns">{tt("Bis")} <select className="inp" value={mBis ?? box.bisD} onChange={(ev) => setMBis(+ev.target.value)}>
                {tageOpts.map((d) => <option key={d} value={d}>{dLabel(d)}</option>)}
              </select></label>
            </div>
            <div className="rowbtns">
              <button className="btn-mini" onClick={() => zeitraumManuellSenden(box)}>{tt("Zuordnen")}</button>
              <button className="linkbtn" onClick={() => setZeitraumZiel(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}
      </div>);
  };

  return (
    <div className="ln-mgmt">
      {/* KPI-Bandeau */}
      <div className="kpis">
        <Kpi l="Ohne LN" v={bilanz.ohneLn} c={bilanz.ohneLn ? C.red : C.green} />
        <Kpi l="Ohne RE" v={bilanz.ohneRe} c={bilanz.ohneRe ? C.amber : C.green} />
        <Kpi l="Zu prüfen" v={bilanz.zuPruefen} c={bilanz.zuPruefen ? C.blue : C.slate} />
        <Kpi l="Komplett (LN & RE)" v={`${bilanz.komplett}/${bilanz.gesamt}`} c={C.prim} />
      </div>

      <div className="plan-toolbar no-print">
        <div className="seg2 wrap">
          <button className={seg === "zeitraum" ? "on" : ""} onClick={() => setSeg("zeitraum")}>{tt("Ohne LN (Zeitraum)")}
            {boxBilanz.ohneLn > 0 && <span className="seg-badge">{boxBilanz.ohneLn}</span>}</button>
          <button className={seg === "offen" ? "on" : ""} onClick={() => setSeg("offen")}>{tt("Nach Tag")}</button>
          <button className={seg === "rechnung" ? "on" : ""} onClick={() => setSeg("rechnung")}>{tt("Rechnungen")}
            {(rgBilanz.vorschlag > 0 || rgBilanz.manuell > 0) &&
              <span className="seg-badge">{(rgBilanz.vorschlag || 0) + (rgBilanz.manuell || 0)}</span>}</button>
          <button className={seg === "kanal" ? "on" : ""} onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
          <button className={seg === "qualitaet" ? "on" : ""} onClick={() => setSeg("qualitaet")}>{tt("Sakra-Qualität")}</button>
          <button className={seg === "dateien" ? "on" : ""} onClick={() => setSeg("dateien")}>{tt("Dateien")}</button>
          <button className={seg === "verlauf" ? "on" : ""} onClick={() => setSeg("verlauf")}>{tt("Verlauf")}</button>
          {klassisch && <button className={seg === "klassisch" ? "on" : ""} onClick={() => setSeg("klassisch")}>{tt("Klassisch")}</button>}
        </div>
        {(seg === "offen" || seg === "zeitraum") && <button className="btn-dark" onClick={() => mgmt.anmahnen()}>⏰ {tt("Fehlende anmahnen")}</button>}
        {seg === "zeitraum" && <div className="conf-pill">{boxBilanz.komplett}/{boxBilanz.gesamt} {tt("Boxen komplett")}</div>}
        {seg === "offen" && <div className="conf-pill">{bilanz.komplett}/{bilanz.gesamt} {tt("komplett")}</div>}
      </div>

      {/* ---------- File par Baustellenbox : LN sur Leistungszeitraum (P4-Korr) ---------- */}
      {seg === "zeitraum" &&
        <Sec n="06" t={`BAUSTELLEN­BOXEN OHNE LN · ${week.tag}`}
          sub="Jede Baustellenbox trägt EINEN Leistungsnachweis über ihren Leistungszeitraum (von→bis) — wie eine Rechnung. Die App schlägt den Zeitraum vor; annehmen oder manuell anpassen. Beim Akzeptieren wird der LN auf allen Schichten des Zeitraums gesetzt.">
          {boxArbeit.length
            ? boxArbeit.map((box) => BoxCard(box))
            : <div className="okrow">✓ <span>{tt("Alle Baustellenboxen dieser Woche haben ihren LN-Zeitraum zugeordnet.")}</span></div>}
          {boxen.some((b) => b.zaehlt && !b.needsLn) &&
            <details className="ln-done">
              <summary className="fns">{tt("Bereits zugeordnete Boxen anzeigen")}</summary>
              {boxen.filter((b) => b.zaehlt && !b.needsLn).map((box) => BoxCard(box))}
            </details>}
        </Sec>}

      {/* ---------- File de travail « ohne LN/RE » (par jour) ---------- */}
      {seg === "offen" &&
        <Sec n="07" t={`BAUSTELLEN OHNE LN/RE · ${week.tag}`}
          sub="Alle Baustellen-Tage dieser Woche ohne Leistungsnachweis und/oder ohne Rechnungsfreigabe. Prüfen, Sakra anschreiben, Ansprechpartner kontaktieren, neu zuordnen — alles direkt hier.">
          {arbeit.length
            ? arbeit.map((e) => EintragCard(e))
            : <div className="okrow">✓ <span>{tt("Alle Baustellen dieser Woche haben LN und RE.")}</span></div>}
        </Sec>}

      {/* ---------- Rapprochement Rechnung (Vorschlag 1:1 + file manuelle) ---------- */}
      {seg === "rechnung" &&
        <RechnungAbgleich mgmt={mgmt} rechnreg={rechnreg} toast={toast} />}

      {/* ---------- Canal groupe Sakras (Wortlaut §14) ---------- */}
      {seg === "kanal" &&
        <SakraKanal data={data} mich={mich} toast={toast} />}

      {/* ---------- Qualité par Sakra ---------- */}
      {seg === "qualitaet" &&
        <Sec n="★" t="SAKRA-QUALITÄT — ABLEHNQUOTE (ALLE WOCHEN)"
          sub="Anteil abgelehnter Leistungsnachweise je Sakra. Grundlage für die spätere Zuverlässigkeitsnote (P5).">
          {qualitaet.length
            ? <div className="table-scroll"><table className="tbl">
                <thead><tr><th>{tt("Sakra")}</th><th className="r">{tt("LN gesamt")}</th><th className="r">{tt("akzeptiert")}</th>
                  <th className="r">{tt("offen/eingereicht")}</th><th className="r">{tt("abgelehnt")}</th><th className="r">{tt("Ablehnquote")}</th></tr></thead>
                <tbody>{qualitaet.map((s) => {
                  const q = Math.round(s.ablehnQuote * 100);
                  const c = q >= 30 ? C.red : q >= 15 ? C.amber : C.green;
                  return (<tr key={s.name}>
                    <td className="b">{s.name}</td>
                    <td className="r mono">{s.gesamt}</td>
                    <td className="r mono">{s.akzeptiert}</td>
                    <td className="r mono">{s.offen + s.eingereicht}</td>
                    <td className="r mono">{s.abgelehnt}</td>
                    <td className="r"><b style={{ color: c }}>{q}%</b></td>
                  </tr>);
                })}</tbody></table></div>
            : <div className="empty">{tt("Noch keine Leistungsnachweise erfasst.")}</div>}
        </Sec>}

      {/* ---------- Dateien : LN + Tankbelege (bearbeiten & löschen) ---------- */}
      {seg === "dateien" &&
        <Sec n="💾" t="EMPFANGENE DATEIEN — BEARBEITEN & LÖSCHEN"
          sub="Leistungsnachweise und vom Kraftstoff übergebene Tankbelege. „Löschen“ entfernt nur die Datei — Status, Namen und Nachweise bleiben erhalten.">
          <h4 className="ln-h4">{tt("LEISTUNGSNACHWEISE")}</h4>
          {mgmt.liste.filter((e) => e.fileId).length
            ? mgmt.liste.filter((e) => e.fileId).map((e) => (
              <div key={e.key} className="drow">
                <span className="b w150">{e.title}</span>
                <span>{tt(DAYS_S[e.d])} {e.dd ? dateLabel(e.dd) : ""}</span>
                <span className="grow fns">📎 {e.fname || tt("Datei")} · {tt((LN_STATUS_META[e.lnStatus] || {}).label || "")}</span>
                <button className="linkbtn" onClick={() => oeffnen(e)}>⬇ {tt("öffnen")}</button>
                <button className="linkbtn del" onClick={() => mgmt.dateiLoeschen(e)}>🗑 {tt("löschen")}</button>
              </div>))
            : <div className="empty">{tt("Keine LN-Dateien gespeichert.")}</div>}

          <h4 className="ln-h4">{tt("TANKBELEGE (vom Kraftstoff übergeben)")}</h4>
          {tankbelege.length
            ? tankbelege.map((b) => (
              <div key={b.belegId} className="drow">
                <span className="b w150">{b.maName}</span>
                <span className="grow fns">Beleg {b.belegBetrag != null ? b.belegBetrag + " €" : "—"} · {tt(b.status)}</span>
                <button className="linkbtn" onClick={async () => {
                  const f = await getFile(b.dateiId);
                  if (!f) return toast && toast(tt("Datei nicht gefunden"), "err");
                  downloadDataUrl("Tankbeleg", f.data);
                }}>⬇ {tt("öffnen")}</button>
                <button className="linkbtn del" onClick={() => mgmt.tankbelegDateiLoeschen(b)}>🗑 {tt("löschen")}</button>
              </div>))
            : <div className="empty">{tt("Keine Tankbelege mit Datei.")}</div>}
        </Sec>}

      {/* ---------- Verlauf « qui a fait quoi » ---------- */}
      {seg === "verlauf" &&
        <Sec n="⟲" t={`VERLAUF — WER HAT WAS GETAN (${verlauf.length})`}
          sub="Jede Aktion des LN-Managements (Prüfung, Ablehnung, Neu-Zuordnung, Löschung). Einsehbar für Administrator, Geschäftsführung und Teamleiter.">
          {verlauf.length
            ? <div className="ln-verlauf">{verlauf.map((v) => {
                const m = verlaufMeta(v.aktion);
                const d = v.details || {};
                const bau = d.baustelle || d.zielBaustelle || "";
                const extra = [
                  d.wer && `Sakra: ${d.wer}`,
                  d.grundId && `Grund: ${grundLabel(d.grundId)}`,
                  d.note && `„${d.note}“`,
                  d.vonBaustelle && d.zielBaustelle && `${d.vonBaustelle} → ${d.zielBaustelle}`,
                  d.anzahl && v.aktion === "ln_abgelehnt" && `${d.anzahl}× abgelehnt`,
                  d.art === "tankbeleg" && "Tankbeleg",
                ].filter(Boolean).join(" · ");
                return (
                  <div key={v.id} className="ln-vrow">
                    <span className={"wchip " + (m.farbe === "slate" ? "amber" : m.farbe)}>{m.ic}</span>
                    <div className="grow">
                      <b>{tt(m.label)}</b>{bau ? ` · ${bau}` : ""}
                      {extra && <div className="fns">{extra}</div>}
                    </div>
                    <span className="fns">{v.akteur} · {v.ts ? new Date(v.ts).toLocaleString("de-DE") : ""}</span>
                  </div>);
              })}</div>
            : <div className="empty">{tt("Noch keine Aktionen protokolliert.")}</div>}
        </Sec>}

      {/* ---------- Vue classique v1 (inchangée, préservée) ---------- */}
      {seg === "klassisch" && klassisch}
    </div>);
}
