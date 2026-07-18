// ============================================================
//  RechnungAbgleich — vue du rapprochement Rechnung ↔ Baustelle (P4,
//  cahier §12/§13). Détection auto → Vorschlag 1:1 confirmé ou corrigé par le
//  LN-Manager ; Storno / avoirs / multi-chantiers en file manuelle distincte.
//
//  Rétrocompatibilité : confirmer écrit rechnr + haken RE exactement comme
//  FinanzenView / LNView v1 (source de vérité `week.blocks[bi].rechnr`).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { clean } from "../../../lib/format.js";
import { DAYS_S, dateLabel } from "../../../lib/dates.js";
import { manuellGrundLabel, vorschlagListe, manuellListe, zugeordnetListe, abgelehntListe, offenListe,
  ausgangNummern, baustellenImZeitraum, rechnungZeitraum, zeitraumAlsTage } from "../rechnung.js";
import { wochenTage } from "../management.js";

function Sec({ n, t, sub, children }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{n}</span><span className="sec-t">{tt(t)}</span></div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>);
}
function Kpi({ l, v, c }) {
  return (<div className="kpi"><div className="ka" style={{ background: c || C.ink }} />
    <div className="kpi-row"><div className="kv" style={{ color: c || C.ink }}>{v}</div></div>
    <div className="kl">{tt(l)}</div></div>);
}
const eur = (v) => (v == null || v === "") ? "—" : (Math.round(+v) + " €");

export default function RechnungAbgleich({ mgmt, rechnreg, week, toast }) {
  const { rechnung, rechnungBestaetigen, rechnungManuellZuordnen, rechnungAufheben, rechnungZeitraumZuordnen,
    rechnungEinzelZuordnen, rechnungVorschlagAblehnen, rechnungVorschlagWiederherstellen } = mgmt;
  const { eintraege, bilanz } = rechnung || { eintraege: [], bilanz: {} };
  const [pickFor, setPickFor] = useState(null); // key ciblée pour la sélection manuelle
  const [pickNr, setPickNr] = useState("");
  // Rechnung per Leistungszeitraum (§88) : Nr aus Ausgang + von/bis über die Woche.
  // Section IMMER sichtbar (nicht mehr eingeklappt) : Nr direkt aus dem Ausgang,
  // Von/Bis = Einsatzzeitraum der Rechnung (vorbelegt) oder manuell.
  const [zrNr, setZrNr] = useState(() => {
    const a = ausgangNummern(rechnreg);
    return a[0] ? clean(a[0].nr) : "";
  });
  const [zrVon, setZrVon] = useState(null);
  const [zrBis, setZrBis] = useState(null);
  // Contrôle unique (Wortlaut §116) : le Manager choisit ENSEMBLE Rechnung +
  // Baustelle + Leistungszeitraum. Deux modes partagent la même Nr. + Von/Bis :
  //   'einzel' → une seule Baustelle (choisie au sélecteur) ;
  //   'alle'   → toutes les Baustellen dont un jour tombe dans le Zeitraum (§88).
  const [zrModus, setZrModus] = useState("einzel");
  const [zrBst, setZrBst] = useState(null); // bi de la Baustelle ciblée (mode einzel)

  const alleRows = ((rechnreg && rechnreg.rows) || []);
  const vorschlaege = vorschlagListe(eintraege);
  const manuelle = manuellListe(eintraege);
  const zugeordnet = zugeordnetListe(eintraege);
  const abgelehnt = abgelehntListe(eintraege);
  const offen = offenListe(eintraege);
  const wTage = week ? wochenTage(week) : [];
  const ausgang = ausgangNummern(rechnreg);

  // Einsatzzeitraum der gewählten Rechnung (aus der Ausgangstabelle gelesen).
  const zrRow = alleRows.find((r) => clean(r.nr) === clean(zrNr)) || null;
  const zrInfo = rechnungZeitraum(zrRow); // { hat, von, bis }
  // Fällt der Leistungszeitraum der Rechnung in die angezeigte Woche? Nur dann
  // sind Von/Bis wirklich vorbelegt; sonst muss der Manager die Woche wechseln.
  const zrMapped = zrInfo.hat ? zeitraumAlsTage(week, zrInfo.von, zrInfo.bis) : null;

  // PRÉ-REMPLISSAGE : dès qu'une Rechnung est choisie, si elle porte un
  // Leistungszeitraum → Von/Bis vorbelegt (auf die Woche gemappt) ; sonst →
  // Vorgabe = ganze Woche, der Manager wählt manuell.
  useEffect(() => {
    const row = alleRows.find((r) => clean(r.nr) === clean(zrNr));
    const zr = rechnungZeitraum(row);
    if (zr.hat) {
      const t = zeitraumAlsTage(week, zr.von, zr.bis);
      if (t) { setZrVon(t.vonD); setZrBis(t.bisD); return; }
    }
    setZrVon(wTage[0] ? wTage[0].d : null);
    setZrBis(wTage.length ? wTage[wTage.length - 1].d : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zrNr, week]);

  const covered = (zrVon != null && zrBis != null) ? baustellenImZeitraum(week, zrVon, zrBis) : [];

  // Baustellen der Woche für den Baustellen-Selektor (Modus 'einzel'). Reihenfolge
  // wie im Kasten (nach bi). Jede eintraege-Zeile trägt bi/title/tage/rechnr/klasse.
  const alleBaustellen = eintraege.slice().sort((a, b) => a.bi - b.bi);
  const zrBstEintrag = alleBaustellen.find((e) => e.bi === zrBst) || null;
  // Deckt die gewählte Baustelle Tage im gewählten Leistungszeitraum ab? (sonst
  // wäre die Zuordnung leer → Button gesperrt + Hinweis).
  const einzelTage = (zrBstEintrag && zrVon != null && zrBis != null)
    ? (zrBstEintrag.tage || []).filter((d) => d >= Math.min(zrVon, zrBis) && d <= Math.max(zrVon, zrBis))
    : [];

  // Vorgabe der Baustelle (Modus 'einzel') : erste Baustelle der Woche, sobald
  // vorhanden und noch nichts gewählt.
  useEffect(() => {
    if (zrBst == null && alleBaustellen.length) setZrBst(alleBaustellen[0].bi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alleBaustellen.length]);

  const startPick = (e) => {
    setPickFor(e.key);
    const first = (e.kandidaten && e.kandidaten[0]) || null;
    setPickNr(first ? clean(first.nr) : "");
  };
  const sendPick = async (e) => {
    if (!pickNr) return toast && toast(tt("Bitte eine Rechnung wählen"), "warn");
    const row = alleRows.find((r) => clean(r.nr) === clean(pickNr));
    await rechnungManuellZuordnen(e, clean(pickNr), row ? row.eingNetto : null);
    setPickFor(null); setPickNr("");
  };
  const sendZeitraum = async () => {
    if (!zrNr) return toast && toast(tt("Bitte eine Rechnung aus dem Ausgang wählen"), "warn");
    if (zrVon == null || zrBis == null) return toast && toast(tt("Bitte einen Zeitraum wählen"), "warn");
    const row = alleRows.find((r) => clean(r.nr) === clean(zrNr));
    await rechnungZeitraumZuordnen(clean(zrNr), row ? row.eingNetto : null, zrVon, zrBis);
  };
  // Contrôle unique (Wortlaut §116) : Rechnung + EINE Baustelle + Leistungszeitraum.
  const sendEinzel = async () => {
    if (!zrNr) return toast && toast(tt("Bitte eine Rechnung aus dem Ausgang wählen"), "warn");
    if (zrBst == null) return toast && toast(tt("Bitte eine Baustelle wählen"), "warn");
    if (zrVon == null || zrBis == null) return toast && toast(tt("Bitte einen Zeitraum wählen"), "warn");
    const row = alleRows.find((r) => clean(r.nr) === clean(zrNr));
    await rechnungEinzelZuordnen(zrBst, clean(zrNr), row ? row.eingNetto : null, zrVon, zrBis);
  };

  // Sélecteur : d'abord les candidats de la Baustelle, puis tout le registre.
  const optionsFor = (e) => {
    const kandNr = new Set((e.kandidaten || []).map((r) => clean(r.nr)));
    const kand = (e.kandidaten || []);
    const rest = alleRows.filter((r) => !kandNr.has(clean(r.nr)));
    return { kand, rest };
  };

  if (!rechnreg || !rechnreg.stand)
    return <div className="hint">{tt("Noch kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen. Ohne Register kann keine Rechnung automatisch erkannt werden.")}</div>;

  const RowOpt = (r) => (
    <option key={r.nr} value={clean(r.nr)}>
      {`Nr. ${r.nr} · ${eur(r.eingNetto)} · ${r.kunde || "—"} · ${r.status || "—"}${r.baustelle ? " · " + r.baustelle : ""}`}
    </option>);

  return (
    <div className="ln-mgmt">
      {/* ---------- Contrôle UNIQUE de Zuordnung (Wortlaut §116) — TOUT EN HAUT ----
          « il doit pouvoir choisir un rechnung et choisir le baustelle et choisir
          le Leistungszeitraum ». Le Manager choisit ENSEMBLE : (1) la Rechnung
          (Nr. immer aus der Ausgangstabelle, nie von Hand), (2) den Leistungszeitraum
          (Von/Bis, vorbelegt wenn die Rechnung einen trägt) et (3) das Ziel —
          entweder EINE Baustelle (Selektor) oder ALLE Baustellen im Zeitraum (§88).
          Steht bewusst VOR den KPI, damit es beim Öffnen sofort sichtbar ist. */}
      <Sec n="🎯" t="RECHNUNG ZUORDNEN — RECHNUNG · BAUSTELLE · LEISTUNGSZEITRAUM"
        sub="Ein einziges Steuerpanel: Rechnung (aus der Ausgangstabelle), Leistungszeitraum (Von/Bis) und Ziel gemeinsam wählen — eine Baustelle oder alle Baustellen im Zeitraum. Trägt die Rechnung einen Leistungszeitraum, sind Von/Bis vorbelegt. Zuordnen setzt Nr. + RE-Haken.">
        <div className="ln-panel" style={{ borderColor: C.prim }}>
          {/* (1) Rechnung — immer aus dem Ausgang */}
          <div className="ln-panel-t">① {tt("Rechnung aus dem Ausgang")}</div>
          {ausgang.length
            ? <select className="inp" value={zrNr} onChange={(ev) => setZrNr(ev.target.value)}>
                <option value="">{tt("— Rechnungs-Nr. aus dem Ausgang —")}</option>
                {ausgang.map((r) => {
                  const zr = rechnungZeitraum(r);
                  return <option key={r.nr} value={clean(r.nr)}>
                    {`Nr. ${r.nr} · ${eur(r.eingNetto)} · ${r.kunde || "—"}${r.baustelle ? " · " + r.baustelle : ""}${zr.hat ? ` · 🗓 ${dateLabel(zr.von)}–${dateLabel(zr.bis)}` : ""}`}
                  </option>;
                })}
              </select>
            : <div className="hint">{tt("Kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen.")}</div>}

          {/* (2) Leistungszeitraum — vorbelegt (in dieser Woche), außerhalb der
              Woche, oder gar keiner → manuell */}
          {zrNr && (zrInfo.hat
            ? (zrMapped
                ? <div className="fns" style={{ color: C.green, margin: "6px 0" }}>
                    🗓 {tt("Einsatzzeitraum lt. Rechnung")}: <b>{dateLabel(zrInfo.von)} – {dateLabel(zrInfo.bis)}</b> · {tt("Von/Bis vorbelegt")}
                  </div>
                : <div className="fns" style={{ color: C.amber, margin: "6px 0" }}>
                    🗓 {tt("Einsatzzeitraum lt. Rechnung")}: <b>{dateLabel(zrInfo.von)} – {dateLabel(zrInfo.bis)}</b> · {tt("liegt außerhalb dieser Woche — Woche wechseln oder manuell wählen")}
                  </div>)
            : <div className="fns" style={{ color: C.amber, margin: "6px 0" }}>
                ⚠ {tt("Kein Zeitraum in der Rechnung — bitte manuell wählen")}
              </div>)}

          <div className="ln-panel-t" style={{ marginTop: 4 }}>② {tt("Leistungszeitraum")}</div>
          <div className="rowbtns">
            <label className="fns">{tt("Von")} <select className="inp" value={zrVon ?? ""} onChange={(ev) => setZrVon(+ev.target.value)}>
              {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
            </select></label>
            <label className="fns">{tt("Bis")} <select className="inp" value={zrBis ?? ""} onChange={(ev) => setZrBis(+ev.target.value)}>
              {wTage.map((t) => <option key={t.d} value={t.d}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</option>)}
            </select></label>
          </div>

          {/* (3) Ziel : eine Baustelle ODER alle im Zeitraum (Modus-Umschalter) */}
          <div className="ln-panel-t" style={{ marginTop: 6 }}>③ {tt("Ziel")}</div>
          <div className="rowbtns no-print" style={{ marginBottom: 6 }}>
            <button className={"btn-mini" + (zrModus === "einzel" ? " green" : "")} onClick={() => setZrModus("einzel")}>
              🏗 {tt("Eine Baustelle")}</button>
            <button className={"btn-mini" + (zrModus === "alle" ? " green" : "")} onClick={() => setZrModus("alle")}>
              🗂 {tt("Alle Baustellen im Zeitraum")}</button>
          </div>

          {zrModus === "einzel"
            ? <>
                <select className="inp" value={zrBst ?? ""} onChange={(ev) => setZrBst(ev.target.value === "" ? null : +ev.target.value)}>
                  <option value="">{tt("— Baustelle wählen —")}</option>
                  {alleBaustellen.map((e) => (
                    <option key={e.key} value={e.bi}>
                      {`🏗 ${e.title}${e.rechnr ? ` · Nr. ${e.rechnr}` : ""} · ${e.tage.length} ${tt("Tage")}`}
                    </option>))}
                </select>
                <div className="fns" style={{ margin: "6px 0" }}>
                  {zrBstEintrag
                    ? (einzelTage.length
                        ? <span style={{ color: C.green }}>✓ {zrBstEintrag.title} · {einzelTage.length} {tt("Tage im Zeitraum")}</span>
                        : <span style={{ color: C.amber }}>⚠ {tt("Diese Baustelle liegt nicht im gewählten Zeitraum")}</span>)
                    : <span>{tt("Bitte eine Baustelle wählen")}</span>}
                </div>
                <div className="rowbtns no-print">
                  <button className="btn-mini green" disabled={!zrNr || zrBst == null || !einzelTage.length} onClick={sendEinzel}>
                    ✓ {tt("Rechnung dieser Baustelle zuordnen")}</button>
                </div>
              </>
            : <>
                <div className="fns" style={{ margin: "2px 0 4px" }}>{tt("Betroffene Baustellen")} ({covered.length}):</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {covered.length
                    ? covered.map((c) => <span key={c.key} className="wchip blue">🏗 {c.title} · {c.gedeckteTage.length} {tt("Tage")}</span>)
                    : <span className="fns">{tt("Keine Baustelle in diesem Zeitraum")}</span>}
                </div>
                <div className="rowbtns no-print" style={{ marginTop: 6 }}>
                  <button className="btn-mini green" disabled={!zrNr || !covered.length} onClick={sendZeitraum}>
                    ✓ {tt("Nr. allen zuordnen")} ({covered.length})</button>
                </div>
              </>}
        </div>
      </Sec>

      {/* KPI kompakt UNTER dem Steuerpanel (Übersicht, nicht mehr im Weg). */}
      <div className="kpis">
        <Kpi l="Zugeordnet" v={`${bilanz.zugeordnet || 0}/${bilanz.gesamt || 0}`} c={C.green} />
        <Kpi l="Vorschläge (1:1)" v={bilanz.vorschlag || 0} c={bilanz.vorschlag ? C.blue : C.slate} />
        <Kpi l="Manuell (Storno/Sammel)" v={bilanz.manuell || 0} c={bilanz.manuell ? C.amber : C.green} />
        <Kpi l="Abgelehnt" v={bilanz.abgelehnt || 0} c={bilanz.abgelehnt ? C.slate : C.green} />
        <Kpi l="Ohne Rechnung" v={bilanz.offen || 0} c={bilanz.offen ? C.amber : C.green} />
      </div>

      {/* ---------- Vorschläge 1:1 à confirmer ---------- */}
      <Sec n="€" t={`AUTOMATISCHE VORSCHLÄGE 1:1 — BESTÄTIGEN (${vorschlaege.length})`}
        sub="Aus dem Rechnungsausgang automatisch erkannt (A-Nr. / Kunde). Bestätigen setzt die Rechnungs-Nr. am Kasten und den RE-Haken auf der Baustelle — oder korrigieren.">
        {vorschlaege.length ? vorschlaege.map((e) => (
          <div key={e.key} className="rg-card vorschlag">
            <div className="rg-h">
              <b className="rg-t">🏗 {e.title}</b>
              <span className="wchip blue">{e.vorschlag.konfidenz === "hoch" ? tt("A-Nr. exakt") : tt("Kunde/Name")}</span>
              <span className="grow" />
              <span className="wchip amber">{tt("zu bestätigen")}</span>
            </div>
            <div className="rg-g">{e.anrs.join(", ") || tt("ohne A-Nr.")}{e.kunden.length ? " · " + e.kunden.join(", ") : ""}</div>
            <div className="rg-vs">
              <span className="rg-num">Nr. {e.vorschlag.nr}</span>
              <b>{eur(e.vorschlag.betrag)}</b>
              <span className="fns">{e.vorschlag.kunde || ""} · {e.vorschlag.status || "—"}</span>
            </div>
            <div className="rg-actions no-print">
              <button className="btn-mini green" onClick={() => rechnungBestaetigen(e)}>✓ {tt("Bestätigen & RE setzen")}</button>
              <button className="linkbtn" onClick={() => startPick(e)}>↔ {tt("Andere Rechnung wählen")}</button>
              <button className="linkbtn del" onClick={() => rechnungVorschlagAblehnen(e)}>✕ {tt("Vorschlag ablehnen")}</button>
            </div>
            {pickFor === e.key && renderPick(e)}
          </div>
        )) : <div className="okrow">✓ <span>{tt("Keine offenen Vorschläge — alles zugeordnet oder in der manuellen Liste.")}</span></div>}
      </Sec>

      {/* ---------- Vorschläge refusés (abgelehnt) ---------- */}
      {abgelehnt.length > 0 &&
        <Sec n="✕" t={`ABGELEHNTE VORSCHLÄGE (${abgelehnt.length})`}
          sub="Vom LN-Management abgelehnte Zuordnungs-Vorschläge. Nichts wurde zugeordnet. Jederzeit manuell zuordnen oder wieder als Vorschlag aufnehmen.">
          {abgelehnt.map((e) => (
            <div key={e.key} className="rg-card abgelehnt">
              <div className="rg-h">
                <b className="rg-t">🏗 {e.title}</b>
                <span className="grow" />
                {e.vorschlag && e.vorschlag.nr && <span className="wchip slate">Nr. {e.vorschlag.nr}</span>}
                <span className="wchip slate">{tt("abgelehnt")}</span>
              </div>
              <div className="rg-g">{e.anrs.join(", ") || tt("ohne A-Nr.")}{e.kunden.length ? " · " + e.kunden.join(", ") : ""}</div>
              <div className="fns" style={{ color: C.slate }}>
                ✕ {tt("Vorschlag abgelehnt")}{e.abgelehntVon ? ` · ${e.abgelehntVon}` : ""}
              </div>
              <div className="rg-actions no-print">
                <button className="btn-mini" onClick={() => startPick(e)}>€ {tt("Rechnung zuordnen …")}</button>
                <button className="linkbtn" onClick={() => rechnungVorschlagWiederherstellen(e)}>↩ {tt("Wieder als Vorschlag")}</button>
              </div>
              {pickFor === e.key && renderPick(e)}
            </div>
          ))}
        </Sec>}

      {/* ---------- File manuelle ---------- */}
      <Sec n="✋" t={`MANUELLE ZUORDNUNG — STORNO · SAMMEL · MEHRDEUTIG (${manuelle.length})`}
        sub="Kein automatisches 1:1 möglich (stornierte Rechnung, Sammelrechnung über mehrere Baustellen, Gutschrift oder mehrere Treffer). Hier ordnet das LN-Management manuell zu.">
        {manuelle.length ? manuelle.map((e) => (
          <div key={e.key} className="rg-card manuell">
            <div className="rg-h">
              <b className="rg-t">🏗 {e.title}</b>
              <span className="grow" />
              {e.rechnr && <span className="wchip red">Nr. {e.rechnr}</span>}
              <span className="wchip amber">{tt("manuell")}</span>
            </div>
            <div className="rg-g">{e.anrs.join(", ") || tt("ohne A-Nr.")}{e.kunden.length ? " · " + e.kunden.join(", ") : ""}</div>
            <div className="rg-man">⚠ {tt(manuellGrundLabel(e.manuellGrund))}</div>
            <div className="rg-actions no-print">
              <button className="btn-mini" onClick={() => startPick(e)}>€ {tt("Rechnung zuordnen …")}</button>
              {e.rechnr && <button className="linkbtn del" onClick={() => rechnungAufheben(e)}>✕ {tt("Zuordnung aufheben")}</button>}
            </div>
            {pickFor === e.key && renderPick(e)}
          </div>
        )) : <div className="okrow">✓ <span>{tt("Nichts in der manuellen Liste.")}</span></div>}
      </Sec>

      {/* ---------- Déjà zugeordnet ---------- */}
      <Sec n="✓" t={`ZUGEORDNET (${zugeordnet.length})`}
        sub="Baustellen mit bestätigter Rechnung. RE-Haken fehlt? Hier nachsetzen.">
        {zugeordnet.length ? zugeordnet.map((e) => (
          <div key={e.key} className="drow">
            <span className="b w150">{e.title}</span>
            <span className="wchip green" style={{ fontFamily: "ui-monospace" }}>Nr. {e.rechnr}</span>
            <span className="grow fns">{e.imRegister ? `${eur(e.betrag)} · ${tt("im Register")}` : tt("nicht im Register")}
              {e.bestaetigt && e.zrec ? ` · ${e.zrec.manuell ? tt("manuell") : tt("bestätigt")} · ${e.zrec.von}` : ""}</span>
            {e.reGesetzt ? <span className="wchip green">RE ✓</span>
              : <span className="wchip amber">{tt("RE fehlt")}</span>}
            <button className="linkbtn del" onClick={() => rechnungAufheben(e)}>✕ {tt("aufheben")}</button>
          </div>
        )) : <div className="empty">{tt("Noch keine bestätigten Rechnungen.")}</div>}
      </Sec>

      {/* ---------- Sans facture au registre ---------- */}
      {offen.length > 0 &&
        <Sec n="○" t={`OHNE RECHNUNG IM REGISTER (${offen.length})`}
          sub="Für diese Baustellen liegt (noch) keine Rechnung im Ausgang. Sobald sie erscheint, wird sie hier automatisch vorgeschlagen — oder manuell zuordnen.">
          {offen.map((e) => (
            <div key={e.key} className="drow">
              <span className="b w150">{e.title}</span>
              <span className="grow fns">{e.anrs.join(", ") || tt("ohne A-Nr.")}{e.kunden.length ? " · " + e.kunden.join(", ") : ""}</span>
              <button className="linkbtn" onClick={() => startPick(e)}>€ {tt("manuell zuordnen …")}</button>
            </div>
          ))}
          {offen.map((e) => pickFor === e.key && <div key={e.key + "-p"} className="rg-card offen">{renderPick(e)}</div>)}
        </Sec>}
    </div>);

  // Panneau de sélection manuelle d'une Rechnung.
  function renderPick(e) {
    const { kand, rest } = optionsFor(e);
    return (
      <div className="ln-panel">
        <div className="ln-panel-t">€ {tt("Rechnung für")} {e.title} {tt("wählen")}</div>
        <div className="rg-pick">
          <select className="inp" value={pickNr} onChange={(ev) => setPickNr(ev.target.value)}>
            <option value="">{tt("— Rechnung wählen —")}</option>
            {kand.length > 0 && <optgroup label={tt("Vorschläge (passt zur Baustelle)")}>{kand.map(RowOpt)}</optgroup>}
            {rest.length > 0 && <optgroup label={tt("Alle Rechnungen")}>{rest.map(RowOpt)}</optgroup>}
          </select>
          <button className="btn-mini" onClick={() => sendPick(e)}>{tt("Zuordnen & RE setzen")}</button>
          <button className="linkbtn" onClick={() => { setPickFor(null); setPickNr(""); }}>{tt("Abbrechen")}</button>
        </div>
      </div>);
  }
}
