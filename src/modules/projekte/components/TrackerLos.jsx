// ============================================================
//  T51 · W2b (12.11.2026) — la vue d'un Los du Nachtrag-Tracker (SPEC §2.3, §2.4, §3.1–§3.4).
//  KPI du Los, tableau des positions F…W avec la ligne SUMME, et l'Erfassung des LN avec leur statut
//  (six états), la valeur LN brutto et l'Abweichung RE – LN. Champs saisissables d'un LN :
//  Bemerkung, Rechnung brutto et « Bezahlt von … am » (lnFeldPatch, porte aendern) ; sans droit : lecture.
//  Tout le calcul vient de tracker.js (ba-14). Monté seulement sous read_from["projekte:nachtrag_tracker"] = "an".
//  M40-W2 (06.12, C4-D6a, mission 4 de M3) : sous la clé projekte:ln_zeile_korrigieren_1204 (M10-C5, couche données déjà là) et
//  avec le droit d'écrire, chaque ligne LN se CORRIGE (LN-Nr., LN-Datum, Rechnungs-Nr., Mengen) ou se RETIRE — par la même
//  porte (onSpeichern → aendern → Verlauf du projet), droits inchangés. La correction s'applique sur l'état relu par la porte
//  et refuse d'écrire si la ligne visée n'est plus la même (autre onglet). AUS ou sans droit : l'écran d'hier à l'octet.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useState } from "react"; import DatumFeld from "../../../components/DatumFeld.jsx"; import AbrufRechnungVorschlag from "./AbrufRechnungVorschlag.jsx";
import { tt } from "../../../i18n.js";
import { euro, clean, zahlAusDe } from "../../../lib/format.js";
import { losFarbe } from "../trackerEinstellungen.js";
import { pct1, mengeDe, tagDe, statusKlasse, lnFeldPatch, lnZeileEntfernenPatch } from "../trackerDaten.js"; import { lnZeileKorrigierenAn } from "../trackerSchalter1204.js"; import { lnMengenAusEingabe } from "../eingabe.js"; import { rechnungBezahltAn } from "../../ln/rechnungBezahlt.js";   // M40-W2 C4-D6a : clé, lecture des Mengen · L3 v2 (C12) : AN → « Bezahlt am » se lit dans la Zuordnung
import "./trackerStil.js";   // tracker.css + trackerLoseVergleich.css, posées dans <head> (MAX_ASSETS, train 37)

const St = ({ s }) => (s ? <span className={`trk-st trk-st-${statusKlasse(s)}`}>{tt(s)}</span> : null);
const KPI = [
  ["budget", "Budget netto", (k) => euro(k.budget)], ["bezahltNetto", "Bezahlt netto", (k) => euro(k.bezahltNetto)],
  ["restNetto", "Rest netto", (k) => euro(k.restNetto)], ["restAnteil", "% Rest", (k) => pct1(k.restAnteil)],
  ["status", "Budget-Status", (k) => <St s={k.status} />], ["lnBezahlt", "LN bezahlt", (k) => String(k.lnBezahlt)],
  ["reOffenNetto", "RE offen netto", (k) => euro(k.reOffenNetto)], ["restNachOffenenRE", "Rest n. off. RE", (k) => euro(k.restNachOffenenRE)],
  ["posAlarm", "Pos. Alarm", (k) => String(k.posAlarm)], ["posAchtung", "Pos. Achtung", (k) => String(k.posAchtung)],
  ["ntVorschlagEur", "NT-Vorschlag", (k) => euro(k.ntVorschlagEur)], ["letzterBezahlterLN", "Letzter bez. LN", (k) => (k.letzterBezahlterLN ? tagDe(k.letzterBezahlterLN) : "–")],
  ["monateAbStart", "Monate ab Start", (k) => mengeDe(k.monateAbStart, 1)], ["reOffenAnzahl", "RE offen (Anz.)", (k) => String(k.reOffenAnzahl)],
];
// NM 14.12 (projekte:nachtrag_premium_1213) : en-têtes COURTS du tableau des positions (le libellé entier reste en title et pour
// le lecteur d'écran) — sur deux lignes au plus (PositionenPremium, plus bas).
const KOPF_KURZ = { "Menge gesamt": "Menge ges.", "Betrag gesamt netto": "Betrag ges.", "Menge bezahlt": "Menge bez.", "Betrag bezahlt netto": "Betrag bez.",
  "Rest Betrag netto": "Rest Betrag", "Menge in offenen RE": "in off. RE", "Rest nach offenen RE": "Rest n. RE", "Ø Menge je bez. LN": "Ø je LN",
  "NT-Vorschlag Menge": "NT-Vor\u00adschlag", "NT beantragt (offen)": "NT be\u00adantragt", "Ø Verbrauch / Monat": "Ø / Monat", "Reichweite (Monate)": "Reich\u00adweite",
  "Erschöpft voraussichtl.": "Erschöpft am", "NT-Bedarf bis Projektende": "NT-Bedarf" };
// 04.12 (M11, M3 tour 2, point 9) : six tuiles clés en tête ; le reste en une ligne de méta discrète (mêmes chiffres)
const KPI_KERN = ["budget", "bezahltNetto", "restNetto", "restAnteil", "reOffenNetto", "ntVorschlagEur"];

function LnFeld({ wert, darf, typ = "text", label, testid, onWert }) {
  const [nein, setNein] = useState("");   // P1 23.12 : la saisie refusée se dit SOUS le champ (le mot en bas du Los était hors de vue)
  if (!darf) return <span>{typ === "date" ? (wert ? tagDe(wert) : "") : wert}</span>;
  if (typ === "date") return <DatumFeld className="inp" aria-label={label} data-testid={testid} defaultValue={wert == null ? "" : String(wert)} style={{ minHeight: 44, maxWidth: 150 }}
    onChange={(e) => { const v = e.target.value; if (v === (wert == null ? "" : String(wert))) return; onWert(v); }} />;
  return <><input className="inp" type={typ} aria-label={label} aria-invalid={nein ? true : undefined} data-testid={testid} defaultValue={wert == null ? "" : String(wert)} style={{ minHeight: 44, maxWidth: typ === "text" ? 200 : 150 }}
    onBlur={async (e) => { const v = e.target.value; if (v === (wert == null ? "" : String(wert))) { setNein(""); return; } setNein((await onWert(v)) || ""); }} />{nein ? <div className="hint" role="alert" data-testid={testid + "-nein"}>{tt(nein)} {tt("Nicht gespeichert.")}</div> : null}</>;
}

const nrKey = (nr) => clean(nr).replace(/\.+$/, "");
const zahlFeld = (v) => (v == null || v === "" ? "" : String(v).replace(".", ","));
const LEER = {};
/** C4-D6a : l'état du formulaire de correction depuis la ligne enregistrée (Mengen : toutes les positions du LV + celles de la ligne). */
function korrekturForm(a, positionen) {
  const m = a && a.mengen && typeof a.mengen === "object" ? a.mengen : LEER;
  const nrs = [...new Set([...(positionen || []).map((p) => nrKey(p && p.nr)).filter(Boolean), ...Object.keys(m).map(nrKey)])];
  return { ln: clean(a && a.ln), datum: clean(a && a.datum), rechnungNr: clean(a && a.rechnungNr), mengen: Object.fromEntries(nrs.map((nr) => [nr, zahlFeld(m[nr])])) };
}
/** C4-D6a : la ligne `index` du Los est-elle encore celle qu'on a ouverte ? Sinon rien n'est écrit (la porte relit l'état frais). */
const gleicheZeile = (vorher) => (x) => JSON.stringify({ ln: x && x.ln, datum: x && x.datum, rechnungNr: x && x.rechnungNr, mengen: x && x.mengen })
  === JSON.stringify({ ln: vorher.ln, datum: vorher.datum, rechnungNr: vorher.rechnungNr, mengen: vorher.mengen });
function geschuetzt(losId, index, vorher, patches) {
  return (p) => {
    const l = (p.lose || []).find((x) => x && x.id === losId);
    if (!l || !gleicheZeile(vorher)((l.abrufe || [])[index])) throw new Error("Diese LN-Zeile wurde inzwischen geändert. Bitte die Ansicht neu laden.");
    let q = p; for (const f of patches) q = { ...q, ...f(q) };
    return { lose: q.lose };
  };
}

/** NM 14.12 (projekte:nachtrag_premium_1213, AN seulement) : les 22 colonnes du tableau des positions en DEUX tableaux de lecture —
 *  « Stand je Position » (colonnes F…P du tableur, avec la SUMME) et « Offene Rechnungen & Prognose » (Q…W). Mêmes valeurs, mêmes
 *  formats, mêmes classes d'alerte que le tableau d'hier ; rien n'est recalculé. En-têtes courts (le libellé entier en title et
 *  pour le lecteur d'écran) : dès 1280 de large tout est visible sans défilement ; en dessous, chaque tableau défile dans son cadre. */
const KOPF_STAND = ["Position", "Kurztext", "Preis €", "Menge LV", "Menge NT", "Menge gesamt", "Betrag gesamt netto", "Menge bezahlt", "Betrag bezahlt netto", "Rest Menge", "Rest Betrag netto", "% Rest", "Status"];
const KOPF_PROGNOSE = ["Position", "Kurztext", "Menge in offenen RE", "Rest nach offenen RE", "Ø Menge je bez. LN", "NT-Vorschlag Menge", "NT beantragt (offen)", "Ø Verbrauch / Monat", "Reichweite (Monate)", "Erschöpft voraussichtl.", "NT-Bedarf bis Projektende"];
const Kopf = ({ h, r }) => (KOPF_KURZ[h]
  ? <th className={r ? "r" : undefined} title={tt(h)}><span aria-hidden="true">{tt(KOPF_KURZ[h])}</span><span className="trl-p13-sr">{tt(h)}</span></th>
  : <th className={r ? "r" : undefined}>{tt(h)}</th>);
function PositionenPremium({ t, param, anzeigeNr }) {
  const pcOf = (p) => (p.gesamt > 0 && p.restAnteil <= param.alarm + 1e-12 ? "trk-rot" : p.gesamt > 0 && p.restAnteil <= param.warn + 1e-12 ? "trk-ocker" : undefined);
  return (<>
    <div className="trl-p13-titel">{tt("Stand je Position")}</div>
    <div className="table-scroll">
      <table className="tbl trk-tbl trl-p13-tbl" data-testid="trl-positionen">
        <thead><tr>{KOPF_STAND.map((h, i) => <Kopf key={h} h={h} r={i > 1 && i !== 12} />)}</tr></thead>
        <tbody>
          {t.positionen.map((p) => { const pc = pcOf(p); return (
            <tr key={p.nr} data-testid={`trl-pos-${p.nr}`}>
              <td className="fns tnum">{anzeigeNr(p.nr)}</td><td>{p.kurztext}</td>
              <td className="r tnum">{euro(p.preis)}</td><td className="r tnum">{mengeDe(p.mengeLV)}</td><td className="r tnum">{mengeDe(p.mengeNT)}</td><td className="r tnum">{mengeDe(p.gesamt)}</td>
              <td className="r tnum">{euro(p.betragGesamt)}</td><td className="r tnum">{mengeDe(p.mengeBezahlt)}</td><td className="r tnum">{euro(p.betragBezahlt)}</td>
              <td className="r tnum">{mengeDe(p.rest)}</td><td className="r tnum">{euro(p.betragRest)}</td>
              <td className={`r tnum ${pc || ""}`} data-testid="trl-rest-anteil">{p.gesamt > 0 ? pct1(p.restAnteil) : "–"}</td><td data-testid="trl-status"><St s={p.status} /></td>
            </tr>); })}
          <tr className="trk-summe" data-testid="trl-summe">
            <td>{tt("SUMME")}</td><td colSpan={5} /><td className="r tnum">{euro(t.summe.betragGesamt)}</td><td /><td className="r tnum">{euro(t.summe.betragBezahlt)}</td><td />
            <td className="r tnum">{euro(t.summe.betragRest)}</td><td className="r tnum">{pct1(t.summe.restAnteil)}</td><td><St s={t.summe.status} /></td>
          </tr>
        </tbody>
      </table>
    </div>
    <div className="trl-p13-titel">{tt("Offene Rechnungen & Prognose")}</div>
    <div className="table-scroll">
      <table className="tbl trk-tbl trl-p13-tbl" data-testid="trl-prognose">
        <thead><tr>{KOPF_PROGNOSE.map((h, i) => <Kopf key={h} h={h} r={i > 1} />)}</tr></thead>
        <tbody>
          {t.positionen.map((p) => (
            <tr key={p.nr} data-testid={`trl-prog-${p.nr}`}>
              <td className="fns tnum">{anzeigeNr(p.nr)}</td><td>{p.kurztext}</td>
              <td className="r tnum">{mengeDe(p.inOffenenRE)}</td><td className="r tnum">{mengeDe(p.restNachOffenenRE)}</td><td className="r tnum">{mengeDe(p.jeBezahltemLN, 2)}</td>
              <td className={`r tnum ${p.ntVorschlag > 0 ? "trk-rot" : ""}`} data-testid="trl-nt-vorschlag">{mengeDe(p.ntVorschlag)}</td><td className="r tnum">{mengeDe(p.ntBeantragt)}</td>
              <td className="r tnum">{mengeDe(p.verbrauch, 4)}</td><td className="r tnum">{p.reichweite == null ? "–" : mengeDe(p.reichweite, 4)}</td>
              <td className={`r tnum ${p.erschoepftVorEnde ? "trk-rot" : ""}`} data-testid="trl-erschoepft">{p.erschoepftAm ? tagDe(p.erschoepftAm) : "–"}</td>
              <td className={`r tnum ${p.ntBedarf > 0 ? "trk-rot" : ""}`} data-testid="trl-nt-bedarf">{mengeDe(p.ntBedarf)}</td>
            </tr>))}
        </tbody>
      </table>
    </div>
  </>);
}

export default function TrackerLos({ los = {}, t, rang = 0, param = {}, darf = false, onSpeichern = null, premium = false }) {   // NM 14.12 : premium = projekte:nachtrag_premium_1213 (lu par NachtragModellPanel), mise en page seule
  const [fehler, setFehler] = useState("");
  const [korr, setKorr] = useState(null);   // C4-D6a : { index, form, loeschen } — la ligne ouverte
  if (!t) return <div className="hint" data-testid="tracker-los-leer">{tt("Los ohne Tracker-Daten.")}</div>;
  const k = t.kpi; const abrufe = los.abrufe || [];
  const setze = (index, feld) => async (v) => {
    try { setFehler(""); if (onSpeichern) await onSpeichern(lnFeldPatch(los.id, index, feld, feld === "rechnungBrutto" && v !== "" ? (zahlAusDe(v) ?? NaN) : v)); }   // P1 23.12 : « 1.250 » entrait comme 1,25 €, « 1.250,50 » était refusé
    catch (e) { const f = klartextBreit(String((e && e.message) || e)); setFehler(f); return f; }
    return "";
  };
  const korrAn = !!(darf && onSpeichern && lnZeileKorrigierenAn());
  const oeffnen = (index) => { setFehler(""); setKorr({ index, form: korrekturForm(abrufe[index], los.positionen), loeschen: false }); };
  const feld = (f, v) => setKorr((k) => (k ? { ...k, form: { ...k.form, [f]: v } } : k));
  const menge = (nr, v) => setKorr((k) => (k ? { ...k, form: { ...k.form, mengen: { ...k.form.mengen, [nr]: v } } } : k));
  const korrigieren = async () => {
    if (!korr) return;
    const a = abrufe[korr.index] || {}; const f = korr.form;
    try {
      setFehler("");
      const gelesen = lnMengenAusEingabe(f.mengen);
      if (gelesen.ungueltig.length) throw new Error(`Mengen: Positionen und Zahlen ≥ 0. (${gelesen.ungueltig.join(", ")})`);
      const patches = [];
      for (const k of ["ln", "datum", "rechnungNr"]) if (clean(f[k]) !== clean(a[k])) patches.push(lnFeldPatch(los.id, korr.index, k, f[k]));
      const alt = Object.fromEntries(Object.entries(a.mengen || LEER).filter(([, z]) => +z).map(([nr, z]) => [nrKey(nr), +z]));
      const norm = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
      if (norm(gelesen.mengen) !== norm(alt)) patches.push(lnFeldPatch(los.id, korr.index, "mengen", gelesen.mengen));
      if (!patches.length) { setKorr(null); return; }
      const ok = await onSpeichern(geschuetzt(los.id, korr.index, a, patches));
      if (ok !== false) setKorr(null);
    } catch (e) { setFehler(klartextBreit(String((e && e.message) || e))); }
  };
  const entfernen = async () => {
    if (!korr) return;
    try {
      setFehler("");
      const ok = await onSpeichern(geschuetzt(los.id, korr.index, abrufe[korr.index] || {}, [lnZeileEntfernenPatch(los.id, korr.index)]));
      if (ok !== false) setKorr(null);
    } catch (e) { setFehler(klartextBreit(String((e && e.message) || e))); }
  };
  const korrLn = korr ? (abrufe[korr.index] || {}).ln || `LN ${korr.index + 1}` : "";
  const anzeigeNr = (nr) => { const p = (los.positionen || []).find((x) => clean(x.nr).replace(/\.+$/, "") === nr); return p ? p.nr : nr; };
  return (
    <div data-testid={`tracker-los-${los.projektNr}`} className={premium ? "trl-p13" : undefined} style={premium ? undefined : { borderLeft: `4px solid ${losFarbe(los, rang)}`, paddingLeft: 8 }}>
      <div className={premium ? "fns trl-p13-kopf" : "fns"}>{premium && <span className="trl-p13-punkt" aria-hidden="true" style={{ background: losFarbe(los, rang) }} />}<b>{los.kurz || los.projektNr}</b> · {t.titel} · <span data-testid="trl-c8">{k.text}</span></div>
      <div className="trk-kacheln" data-testid="trl-kpi">
        {KPI.filter(([id]) => KPI_KERN.includes(id)).map(([id, label, f]) => <div key={id} className="trk-kachel" data-testid={`trl-kpi-${id}`}><div className="trk-k-label">{tt(label)}</div><div className="trk-k-wert">{f(k)}</div>{id === "restAnteil" && <div className="trk-k-unter" data-testid="trl-kpi-status"><St s={k.status} /></div>}</div>)}
      </div>
      <div className="fns trl-meta" data-testid="trl-kpi-meta">{KPI.filter(([id]) => !KPI_KERN.includes(id) && id !== "status").map(([id, label, f]) => <span key={id} data-testid={`trl-kpi-${id}`}>{tt(label)} <b className="tnum">{f(k)}</b></span>)}</div>
      {k.prognoseVerlauf || k.prognoseBasis ? <div className="fns" role="note" data-verlauf-ehrlich={k.prognoseVerlauf ? "kein" : "basis"} data-testid="trl-verlauf">{tt((k.prognoseVerlauf || k.prognoseBasis).text)}</div> : null}{/* Z1 V394 (13.12) : clé zwilling:verlauf_ehrlich_1213 (AUS : rien) */}

      {premium ? <PositionenPremium t={t} param={param} anzeigeNr={anzeigeNr} /> : (
      <div className="table-scroll">
        <table className="tbl trk-tbl" data-testid="trl-positionen">
          <thead><tr>
            {["Position", "Kurztext", "Preis €", "Menge LV", "Menge NT", "Menge gesamt", "Betrag gesamt netto", "Menge bezahlt", "Betrag bezahlt netto", "Rest Menge", "Rest Betrag netto", "% Rest", "Status",
              "Menge in offenen RE", "Rest nach offenen RE", "Ø Menge je bez. LN", "NT-Vorschlag Menge", "NT beantragt (offen)", "Ø Verbrauch / Monat", "Reichweite (Monate)", "Erschöpft voraussichtl.", "NT-Bedarf bis Projektende"]
              .map((h, i) => <th key={h} className={i > 1 && i !== 12 ? "r" : undefined}>{tt(h)}</th>)}
          </tr></thead>
          <tbody>
            {t.positionen.map((p) => {
              const pc = p.gesamt > 0 && p.restAnteil <= param.alarm + 1e-12 ? "trk-rot" : p.gesamt > 0 && p.restAnteil <= param.warn + 1e-12 ? "trk-ocker" : undefined;
              return (
                <tr key={p.nr} data-testid={`trl-pos-${p.nr}`}>
                  <td className="fns tnum">{anzeigeNr(p.nr)}</td><td>{p.kurztext}</td>
                  <td className="r tnum">{euro(p.preis)}</td><td className="r tnum">{mengeDe(p.mengeLV)}</td><td className="r tnum">{mengeDe(p.mengeNT)}</td><td className="r tnum">{mengeDe(p.gesamt)}</td>
                  <td className="r tnum">{euro(p.betragGesamt)}</td><td className="r tnum">{mengeDe(p.mengeBezahlt)}</td><td className="r tnum">{euro(p.betragBezahlt)}</td>
                  <td className="r tnum">{mengeDe(p.rest)}</td><td className="r tnum">{euro(p.betragRest)}</td>
                  <td className={`r tnum ${pc || ""}`} data-testid="trl-rest-anteil">{p.gesamt > 0 ? pct1(p.restAnteil) : "–"}</td><td data-testid="trl-status"><St s={p.status} /></td>
                  <td className="r tnum">{mengeDe(p.inOffenenRE)}</td><td className="r tnum">{mengeDe(p.restNachOffenenRE)}</td><td className="r tnum">{mengeDe(p.jeBezahltemLN, 2)}</td>
                  <td className={`r tnum ${p.ntVorschlag > 0 ? "trk-rot" : ""}`} data-testid="trl-nt-vorschlag">{mengeDe(p.ntVorschlag)}</td><td className="r tnum">{mengeDe(p.ntBeantragt)}</td>
                  <td className="r tnum">{mengeDe(p.verbrauch, 4)}</td><td className="r tnum">{p.reichweite == null ? "–" : mengeDe(p.reichweite, 4)}</td>
                  <td className={`r tnum ${p.erschoepftVorEnde ? "trk-rot" : ""}`} data-testid="trl-erschoepft">{p.erschoepftAm ? tagDe(p.erschoepftAm) : "–"}</td>
                  <td className={`r tnum ${p.ntBedarf > 0 ? "trk-rot" : ""}`} data-testid="trl-nt-bedarf">{mengeDe(p.ntBedarf)}</td>
                </tr>
              );
            })}
            <tr className="trk-summe" data-testid="trl-summe">
              <td>{tt("SUMME")}</td><td colSpan={5} /><td className="r tnum">{euro(t.summe.betragGesamt)}</td><td /><td className="r tnum">{euro(t.summe.betragBezahlt)}</td><td />
              <td className="r tnum">{euro(t.summe.betragRest)}</td><td className="r tnum">{pct1(t.summe.restAnteil)}</td><td><St s={t.summe.status} /></td><td colSpan={9} />
            </tr>
          </tbody>
        </table>
      </div>
      )}

      <div className="sec-t" style={{ marginTop: 12 }}>{tt("Erfassung (Leistungsnachweise)")}</div>
      <div className="table-scroll">
        <table className="tbl trk-tbl" data-testid="trl-erfassung">
          <thead><tr>
            <th>{tt("LN-Nr.")}</th><th>{tt("Leistungszeitraum / Bemerkung")}</th><th>{tt("LN-Datum")}</th><th>{tt("Rechnungs-Nr.")}</th>
            <th className="r">{tt("Rechnung brutto")}</th><th>{tt("Bezahlt am")}</th><th>{tt("Status")}</th><th className="r">{tt("LN-Wert brutto")}</th><th className="r">{tt("Abweichung RE – LN")}</th>
          </tr></thead>
          <tbody>
            {t.ln.map((x) => {
              if (!x.status) return null;
              const a = abrufe[x.index] || {};
              return (
                <tr key={x.index} data-testid={`trl-ln-${x.index}`}>
                  <td>{korrAn ? <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}><span>{x.ln || "—"}</span>
                    <button type="button" className="btn-ghost sm" style={{ minHeight: 44, whiteSpace: "nowrap" }} data-testid={`trl-korrigieren-${x.index}`}
                      aria-label={`${tt("LN-Zeile korrigieren")} ${x.ln || ""}`.trim()} aria-expanded={!!korr && korr.index === x.index} onClick={() => oeffnen(x.index)}>{tt("Korrigieren")}</button></div> : (x.ln || "—")}</td>
                  <td><LnFeld darf={darf} wert={a.bemerkung || ""} label={`${tt("Bemerkung")} ${x.ln}`} testid="trl-bemerkung" onWert={setze(x.index, "bemerkung")} /></td>
                  <td className="tnum">{x.datum ? tagDe(x.datum) : ""}</td><td>{x.rechnungNr}{darf && onSpeichern && !x.rechnungNr && <AbrufRechnungVorschlag a={a} losId={los.id} onLos={(f) => onSpeichern((p) => ({ lose: (p.lose || []).map((l) => (l && l.id === los.id ? f(l) : l)) }))} />}</td>
                  <td className="r tnum">{darf ? <LnFeld darf typ="text" wert={a.rechnungBrutto == null ? "" : String(a.rechnungBrutto).replace(".", ",")} label={`${tt("Rechnung brutto")} ${x.ln}`} testid="trl-brutto" onWert={setze(x.index, "rechnungBrutto")} /> : (x.rechnungBrutto ? euro(x.rechnungBrutto) : "")}</td>
                  <td>{rechnungBezahltAn() ? <span className="fns" data-testid="trl-bezahlt-am-zuordnung" title={tt("Zahlungseingang aus der Rechnungszuordnung (LN-Management)")}>{x.bezahltAm ? tagDe(x.bezahltAm) : "—"}</span> : <LnFeld darf={darf} typ="date" wert={a.bezahltAm || ""} label={`${tt("Bezahlt am")} ${x.ln}`} testid="trl-bezahlt-am" onWert={setze(x.index, "bezahltAm")} />}</td>
                  <td data-testid="trl-ln-status"><span className={`trk-st trk-st-${x.status === "Bezahlt" ? "ok" : x.status === "RE offen" ? "achtung" : "alarm"}`}>{tt(x.status)}</span>
                    {x.status === "RE offen" && x.validiert && <div className="fns" data-testid="trl-validiert-offen">{tt("validiert, nicht bezahlt")}</div>}
                    {x.bezahltZukunft && <div className="fns" data-testid="trl-zahlung-zukunft">{tt("Zahlung erst am")} {tagDe(x.bezahltAm)}</div>}</td>
                  <td className="r tnum">{x.wertBrutto == null ? "" : euro(x.wertBrutto)}</td>
                  <td className={`r tnum ${x.abweichungSignal ? "trk-rot" : ""}`} data-testid="trl-abweichung">{x.abweichung == null ? "" : euro(x.abweichung)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>{rechnungBezahltAn() && t.ln.some((x) => x.status === "RE offen") && <div className="fns" data-testid="trl-zahlung-wo">{tt("Den Zahlungseingang trägt das LN-Management unter Leistungsnachweise, Abrechnung, Rechnungen ein; er erscheint dann hier.")}</div>}
      {korrAn && korr && (
        <div className="trl-korr" data-testid="trl-korrektur" style={{ border: "1px solid var(--linie)", borderRadius: "var(--r-m, 14px)", background: "var(--flaeche)", padding: "12px 14px", marginTop: 12, minWidth: 0 }}>
          <div className="sec-t" style={{ marginTop: 0 }}>{tt("LN-Zeile korrigieren")}: {korrLn}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 12px", marginTop: 8 }}>
            <label className="f2" style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>{tt("LN-Nr.")}
              <input className="inp" data-testid="trl-korr-ln" value={korr.form.ln} style={{ minHeight: 44, maxWidth: 220 }} onChange={(e) => feld("ln", e.target.value)} /></label>
            <label className="f2" style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>{tt("LN-Datum")}
              <DatumFeld className="inp" data-testid="trl-korr-datum" value={korr.form.datum} style={{ minHeight: 44, width: "100%", minWidth: 210, maxWidth: 260 }} onChange={(e) => feld("datum", e.target.value)} /></label>
            <label className="f2" style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>{tt("Rechnungs-Nr.")}
              <input className="inp" data-testid="trl-korr-rechnung" value={korr.form.rechnungNr} style={{ minHeight: 44, maxWidth: 220 }} onChange={(e) => feld("rechnungNr", e.target.value)} /></label>
          </div>
          <div className="fns" style={{ marginTop: 10 }}>{tt("Mengen je Position (leer oder 0 = keine Menge)")}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8, marginTop: 6 }}>
            {Object.keys(korr.form.mengen).map((nr) => (
              <label key={nr} className="fns tnum" style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>{anzeigeNr(nr)}
                <input className="inp" inputMode="decimal" data-testid={`trl-korr-menge-${nr}`} aria-label={`${tt("Menge")} ${nr}`} value={korr.form.mengen[nr]} style={{ minHeight: 44 }} onChange={(e) => menge(nr, e.target.value)} /></label>))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 12 }}>
            {!korr.loeschen && <>
              <button type="button" className="btn-prim" style={{ minHeight: 44 }} data-testid="trl-korr-speichern" onClick={korrigieren}>{tt("Korrektur speichern")}</button>
              <button type="button" className="btn-ghost" style={{ minHeight: 44 }} data-testid="trl-korr-abbrechen" onClick={() => { setFehler(""); setKorr(null); }}>{tt("Abbrechen")}</button>
              <button type="button" className="btn-ghost" style={{ minHeight: 44, marginLeft: "auto" }} data-testid="trl-korr-entfernen" onClick={() => setKorr((k) => (k ? { ...k, loeschen: true } : k))}>{tt("Zeile entfernen")}</button>
            </>}
            {korr.loeschen && <>
              <span role="status" data-testid="trl-korr-frage" style={{ flex: "1 1 220px" }}>{tt("Diese LN-Zeile wirklich aus dem Los entfernen?")} {tt("Die Änderung steht im Verlauf des Projekts.")}</span>
              <button type="button" className="btn-ghost" style={{ minHeight: 44 }} data-testid="trl-korr-entfernen-ja" onClick={entfernen}>{tt("Ja, entfernen")}</button>
              <button type="button" className="btn-ghost" style={{ minHeight: 44 }} data-testid="trl-korr-entfernen-nein" onClick={() => setKorr((k) => (k ? { ...k, loeschen: false } : k))}>{tt("Nein")}</button>
            </>}
          </div>
        </div>
      )}
      {fehler && <div className="hint" role="alert" data-testid="trl-fehler">{tt(fehler)}</div>}
    </div>
  );
}
