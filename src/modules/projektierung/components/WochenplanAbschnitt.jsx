// ============================================================
//  PROJEKTIERUNG · LA SECTION « WOCHENPLAN » DU DOSSIER OUVERT
//
//  Ordre du propriétaire, 16.11.2026 : « le concept de connexion avec le
//  Wochenplan doit être encore optimisé, mieux établi, poussé à une nouvelle
//  dimension. »
//
//  L'écran ne calcule rien : `bindung()` (wochenplanBindung.js) rend les
//  Schichten liées, leurs écarts, le personnel exigé contre le personnel posé,
//  et ce que le dossier peut écrire dans la Schicht. L'écriture elle-même
//  n'est pas ici : `onWochenplan(patch)` la remet à l'hôte, qui passe par le
//  chemin du Wochenplan. Sans cette prop, aucun bouton d'écriture n'apparaît.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { C } from "../../../styles.js";
import { berlinTag } from "../../../lib/dates.js";
import { bindung, bindungPatch } from "../wochenplanBindung.js";
import { DRINGLICHKEIT_WORT, FELD_WORT, ROLLE_WORT, datumDe, wochenplanText, wochenplanWerte } from "../hinweisTextWochenplan.js";
import PlanungAusSipla from "./PlanungAusSipla.jsx";

const ZUSTAND_WORT = { entwurf: "Entwurf", zur_pruefung: "zur Planprüfung", geprueft: "geprüft", exportiert: "exportiert" };
const LAGE_WORT = { innerhalb: "in der Gültigkeit", vor: "vor der Gültigkeit", nach: "nach der Gültigkeit", rand_vor: "vor dem Inkrafttreten", rand_nach: "nach dem Außerkrafttreten" };
const STUFE_CHIP = { abweichung: "orange", hinweis: "grau", ok: "gruen" };
const STUFE_WCHIP = { abweichung: "red", hinweis: "amber", ok: "green" };
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const sollText = (z) => (z.soll == null ? "?" : `${z.mindestens ? "≥ " : ""}${z.soll}${z.offen ? " + ?" : ""}`);

// 16.11.2026 · « chaque planification commence par le SiPla » : en tête, les
// Sollvorgaben du plan, le geste qui crée une Schicht, et le contrôle de
// chaque Schicht (PlanungAusSipla.jsx). `updateWeek`, `drole`, `akteur`,
// `beispiel` ne servent qu'à ce geste ; sans `updateWeek`, il n'apparaît pas actif.
export function WochenplanAbschnitt({ dossier, plan, haus, data, nurLesen, toast, oeffneZiel, onWochenplan, qualis, heute, updateWeek, drole, akteur, beispiel }) {
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  const tag = heute || berlinTag(new Date());
  const b = useMemo(() => (dossier ? bindung({ dossier, plan, weeks: weeks || [], heute: tag, qualis: Array.isArray(qualis) ? qualis : null, stammdaten: data && data.stammdaten, haus }) : null),
    [dossier, plan, weeks, tag, qualis, data, haus]);
  if (!dossier || !b || !b.nummer) return null;
  const z = b.zaehler;
  const sichtbar = b.schichten;
  const uebernehmen = (auswahl) => {
    const patch = bindungPatch(b, auswahl ? { auswahl } : {});
    if (!patch.eintraege.length) { if (toast) toast(tt("Im Wochenplan ist kein leeres Feld zu füllen.")); return; }
    onWochenplan(patch);
  };
  const felder = b.vorschlag ? Object.entries(b.vorschlag.felder).filter(([, v]) => v) : [];

  return (<>
    <PlanungAusSipla dossier={dossier} plan={plan} haus={haus} data={data} toast={toast} oeffneZiel={oeffneZiel} qualis={qualis} heute={heute}
      updateWeek={updateWeek} drole={drole} akteur={akteur} beispiel={beispiel} />
    <section className="sec" data-anker="projektierung-wochenplan">
      <div className="sec-h"><span className="sec-n">🔗</span><span className="sec-t">{tt("WOCHENPLAN · SCHICHTEN ZU DIESEM PLAN")} ({b.schichten.length})</span>
        {onWochenplan && !nurLesen && z.uebernehmbar > 0 && <div className="sec-act no-print">
          <button className="btn-prim" data-anker="projektierung-wochenplan-alle" onClick={() => uebernehmen(null)}>{tt("In den Wochenplan übernehmen")} ({z.uebernehmbar})</button></div>}
      </div>
      <div className="sec-b">
        {!weeks && <div className="hint" data-anker="projektierung-wochenplan-ohne-daten">{tt("Der Wochenplan ist noch nicht geladen, die Schichten wurden nicht geprüft.")}</div>}
        <div className="kpis" data-anker="projektierung-wochenplan-kennzahlen">
          <div className="kpi"><div className="ka" style={{ background: C.blue }} /><div className="kpi-row"><div className="kv">{z.kommend}</div></div><div className="kl">{tt("Kommende Schichten")}</div></div>
          <div className="kpi"><div className="ka" style={{ background: z.abweichungen ? C.amber : C.green }} /><div className="kpi-row"><div className="kv">{z.abweichungen}</div></div><div className="kl">{tt("Schichten mit Abweichung")}</div></div>
          <div className="kpi"><div className="ka" style={{ background: z.besetzungFehlt || z.qualifikationAbgelaufen ? C.amber : C.green }} /><div className="kpi-row"><div className="kv">{z.besetzungFehlt + z.qualifikationAbgelaufen}</div></div><div className="kl">{tt("Besetzung oder Nachweis offen")}</div></div>
          <div className="kpi"><div className="ka" style={{ background: C.blue }} /><div className="kpi-row"><div className="kv long">{b.naechste ? datumDe(b.naechste.datum) : "–"}</div></div>
            <div className="kl">{tt("Nächste Schicht")}{b.naechste ? ` · ${tt(DRINGLICHKEIT_WORT[b.dringlichkeit])}` : ""}</div></div>
        </div>

        {b.hinweise.map((h) => (
          <div key={h.code} className="hint" data-anker={`projektierung-wochenplan-hinweis-${h.code}`}>
            <span className={`kf-chip ${STUFE_CHIP[h.stufe] || "grau"}`}>{tt(h.stufe === "abweichung" ? "Abweichung" : "Hinweis")}</span>{" "}{tt(wochenplanText(h.code))}{wochenplanWerte(h) ? ` ${wochenplanWerte(h)}` : ""}</div>))}

        {sichtbar.length > 0 && <div className="hint no-print" data-anker="projektierung-wochenplan-fries">
          {sichtbar.map((s) => <span key={s.schluessel} className={`wchip ${s.entfaellt || s.vergangen ? "slate" : STUFE_WCHIP[s.stufe]}`} title={s.baustelle}>{TAGE[s.tag]} {datumDe(s.datum).slice(0, 6)}</span>)}</div>}

        {b.bedarf.rollen.length > 0 && <div className="table-scroll" data-anker="projektierung-wochenplan-bedarf"><table className="tbl"><thead><tr>
          <th>{tt("Personal aus der Projektierung")}</th><th className="r">{tt("Soll je Schicht")}</th><th>{tt("Quelle")}</th></tr></thead>
          <tbody>{b.bedarf.rollen.map((r) => (
            <tr key={r.rolle}><td className="b">{tt(ROLLE_WORT[r.rolle])}</td><td className="r tnum">{sollText({ soll: r.anzahl, mindestens: r.mindestens, offen: r.offen })}</td><td className="fns">{r.quelle}</td></tr>))}
          </tbody></table></div>}

        {sichtbar.length > 0 && <div className="table-scroll" data-anker="projektierung-wochenplan-schichten"><table className="tbl"><thead><tr>
          <th>{tt("Datum")}</th><th>{tt("Uhrzeit")}</th><th>{tt("Baustelle")}</th><th>{tt("Zustand")}</th><th>{tt("Besetzung Ist/Soll")}</th><th>{tt("Abweichungen und Hinweise")}</th><th>{tt("Wochenplan-Felder")}</th><th /></tr></thead>
          <tbody>{sichtbar.map((s) => (
            <tr key={s.schluessel} data-anker="projektierung-wochenplan-schicht">
              <td className="tnum b">{TAGE[s.tag]} {datumDe(s.datum)}</td><td className="tnum">{s.uhrzeit || "—"}</td><td>{s.baustelle}</td>
              <td>
                <span className={`kf-chip ${STUFE_CHIP[s.stufe]}`}>{tt(s.entfaellt ? "entfällt" : s.vergangen ? "vergangen" : s.stufe === "abweichung" ? "Abweichung" : s.stufe === "hinweis" ? "Hinweis" : "in Ordnung")}</span>
                {s.lage && <>{" "}<span className={`kf-chip ${s.lage === "innerhalb" ? "gruen" : "orange"}`}>{tt(LAGE_WORT[s.lage])}</span></>}
                {!s.vergangen && !s.entfaellt && <>{" "}<span className={`kf-chip ${b.geprueft ? "gruen" : "orange"}`}>{tt(ZUSTAND_WORT[b.zustand] || "Entwurf")}</span></>}
              </td>
              <td>{s.besetzung ? s.besetzung.zeilen.map((r) => (
                <div key={r.rolle} className="fns"><span className={`kf-chip ${r.status === "fehlt" ? "orange" : r.status === "gedeckt" ? "gruen" : "grau"}`}>{r.ist}/{sollText(r)}</span>{" "}{tt(ROLLE_WORT[r.rolle])}
                  {r.personen.length > 0 && <>{": "}{r.personen.map((p) => `${p.name}${p.qualifikation === "abgelaufen" ? ` (${tt("Nachweis abgelaufen")})` : ""}`).join(", ")}</>}</div>)) : "—"}</td>
              <td>{s.befunde.length ? s.befunde.map((f, i) => (
                <div key={`${f.code}|${i}`} className="fns"><span className={`kf-chip ${STUFE_CHIP[f.stufe] || "grau"}`}>{tt(f.stufe === "abweichung" ? "Abweichung" : "Hinweis")}</span>{" "}{tt(wochenplanText(f.code))}{wochenplanWerte(f) ? ` ${wochenplanWerte(f)}` : ""}</div>)) : "—"}</td>
              <td>{Object.entries(s.uebernahme.felder).map(([feld, f]) => (
                <div key={feld} className="fns"><span className={`kf-chip ${f.status === "frei" ? "blau" : f.status === "konflikt" ? "orange" : "gruen"}`}>{tt(FELD_WORT[feld])}</span>{" "}
                  {f.status === "frei" ? tt("leer, übernehmbar") : f.status === "konflikt" ? <>{tt("belegt, bleibt unverändert")}: {f.vorhanden}</> : tt("vorhanden")}</div>))}</td>
              <td className="no-print">
                {oeffneZiel && <button className="linkbtn" data-anker="projektierung-wochenplan-schicht-oeffnen" onClick={() => oeffneZiel(s.ziel)}>{tt("Schicht öffnen")}</button>}
                {onWochenplan && !nurLesen && s.uebernahme.uebernehmbar && <>{" "}<button className="linkbtn" data-anker="projektierung-wochenplan-uebernehmen" onClick={() => uebernehmen([s.schluessel])}>{tt("Übernehmen")}</button></>}
              </td></tr>))}
          </tbody></table></div>}

        {felder.length > 0 && <div className="table-scroll" data-anker="projektierung-wochenplan-vorschlag"><table className="tbl"><thead><tr>
          <th>{tt("Feld der Schicht")}</th><th>{tt("Vorschlag aus dem Dossier")}</th></tr></thead>
          <tbody>{felder.map(([feld, wert]) => <tr key={feld}><td className="b">{tt(FELD_WORT[feld])}</td><td>{wert}</td></tr>)}</tbody></table></div>}
        {felder.length > 0 && <div className="hint">{tt("Ein ausgefülltes Feld der Schicht wird nie überschrieben, es wird als belegt angezeigt.")}</div>}
      </div>
    </section>
  </>);
}

export default WochenplanAbschnitt;
