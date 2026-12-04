// ============================================================
//  T51 · W2b (12.11.2026) — la vue d'un Los du Nachtrag-Tracker (SPEC §2.3, §2.4, §3.1–§3.4).
//  KPI du Los, tableau des positions F…W avec la ligne SUMME, et l'Erfassung des LN avec leur statut
//  (six états), la valeur LN brutto et l'Abweichung RE – LN. Champs saisissables d'un LN :
//  Bemerkung, Rechnung brutto et « Bezahlt von … am » (lnFeldPatch, porte aendern) ; sans droit : lecture.
//  Tout le calcul vient de tracker.js (ba-14). Monté seulement sous read_from["projekte:nachtrag_tracker"] = "an".
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useState } from "react"; import DatumFeld from "../../../components/DatumFeld.jsx";
import { tt } from "../../../i18n.js";
import { euro, clean } from "../../../lib/format.js";
import { losFarbe } from "../trackerEinstellungen.js";
import { pct1, mengeDe, tagDe, statusKlasse, lnFeldPatch } from "../trackerDaten.js"; import { rechnungBezahltAn } from "../../ln/rechnungBezahlt.js";   // L3 v2 (C12) : AN → « Bezahlt am » se lit dans la Zuordnung
import "./trackerStil.js";   // tracker.css + trackerLoseVergleich.css, posées dans <head> (MAX_ASSETS, train 37)

const St = ({ s }) => (s ? <span className={`trk-st trk-st-${statusKlasse(s)}`}>{tt(s)}</span> : null);
const KPI = [
  ["budget", "Budget netto", (k) => euro(k.budget)], ["bezahltNetto", "Bezahlt netto", (k) => euro(k.bezahltNetto)],
  ["restNetto", "Rest netto", (k) => euro(k.restNetto)], ["restAnteil", "% Rest", (k) => pct1(k.restAnteil)],
  ["status", "Budget-Status", (k) => <St s={k.status} />], ["lnBezahlt", "LN bezahlt", (k) => String(k.lnBezahlt)],
  ["reOffenNetto", "RE offen netto", (k) => euro(k.reOffenNetto)], ["restNachOffenenRE", "Rest n. off. RE", (k) => euro(k.restNachOffenenRE)],
  ["posAlarm", "Pos. Alarm", (k) => String(k.posAlarm)], ["posAchtung", "Pos. Achtung", (k) => String(k.posAchtung)],
  ["ntVorschlagEur", "NT-Vorschlag", (k) => euro(k.ntVorschlagEur)], ["letzterBezahlterLN", "Letzter bez. LN", (k) => (k.letzterBezahlterLN ? tagDe(k.letzterBezahlterLN) : "0")],
  ["monateAbStart", "Monate ab Start", (k) => mengeDe(k.monateAbStart, 1)], ["reOffenAnzahl", "RE offen (Anz.)", (k) => String(k.reOffenAnzahl)],
];
// 04.12 (M11, M3 tour 2, point 9) : six tuiles clés en tête ; le reste en une ligne de méta discrète (mêmes chiffres)
const KPI_KERN = ["budget", "bezahltNetto", "restNetto", "restAnteil", "reOffenNetto", "ntVorschlagEur"];

function LnFeld({ wert, darf, typ = "text", label, testid, onWert }) {
  if (!darf) return <span>{typ === "date" ? (wert ? tagDe(wert) : "") : wert}</span>;
  if (typ === "date") return <DatumFeld className="inp" aria-label={label} data-testid={testid} defaultValue={wert == null ? "" : String(wert)} style={{ minHeight: 44, maxWidth: 150 }}
    onChange={(e) => { const v = e.target.value; if (v === (wert == null ? "" : String(wert))) return; onWert(v); }} />;
  return <input className="inp" type={typ} aria-label={label} data-testid={testid} defaultValue={wert == null ? "" : String(wert)} style={{ minHeight: 44, maxWidth: typ === "text" ? 200 : 150 }}
    onBlur={(e) => { const v = e.target.value; if (v === (wert == null ? "" : String(wert))) return; onWert(v); }} />;
}

export default function TrackerLos({ los = {}, t, rang = 0, param = {}, darf = false, onSpeichern = null }) {
  const [fehler, setFehler] = useState("");
  if (!t) return <div className="hint" data-testid="tracker-los-leer">{tt("Los ohne Tracker-Daten.")}</div>;
  const k = t.kpi; const abrufe = los.abrufe || [];
  const setze = (index, feld) => async (v) => {
    try { setFehler(""); if (onSpeichern) await onSpeichern(lnFeldPatch(los.id, index, feld, feld === "rechnungBrutto" && v !== "" ? Number(String(v).replace(",", ".")) : v)); }
    catch (e) { setFehler(klartextBreit(String((e && e.message) || e))); }
  };
  const anzeigeNr = (nr) => { const p = (los.positionen || []).find((x) => clean(x.nr).replace(/\.+$/, "") === nr); return p ? p.nr : nr; };
  return (
    <div data-testid={`tracker-los-${los.projektNr}`} style={{ borderLeft: `4px solid ${losFarbe(los, rang)}`, paddingLeft: 8 }}>
      <div className="fns"><b>{los.kurz || los.projektNr}</b> · {t.titel} · <span data-testid="trl-c8">{k.text}</span></div>
      <div className="trk-kacheln" data-testid="trl-kpi">
        {KPI.filter(([id]) => KPI_KERN.includes(id)).map(([id, label, f]) => <div key={id} className="trk-kachel" data-testid={`trl-kpi-${id}`}><div className="trk-k-label">{tt(label)}</div><div className="trk-k-wert">{f(k)}</div>{id === "restAnteil" && <div className="trk-k-unter" data-testid="trl-kpi-status"><St s={k.status} /></div>}</div>)}
      </div>
      <div className="fns trl-meta" data-testid="trl-kpi-meta">{KPI.filter(([id]) => !KPI_KERN.includes(id) && id !== "status").map(([id, label, f]) => <span key={id} data-testid={`trl-kpi-${id}`}>{tt(label)} <b className="tnum">{f(k)}</b></span>)}</div>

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
                  <td>{x.ln || "—"}</td>
                  <td><LnFeld darf={darf} wert={a.bemerkung || ""} label={`${tt("Bemerkung")} ${x.ln}`} testid="trl-bemerkung" onWert={setze(x.index, "bemerkung")} /></td>
                  <td className="tnum">{x.datum ? tagDe(x.datum) : ""}</td><td>{x.rechnungNr}</td>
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
      </div>
      {fehler && <div className="hint" role="alert" data-testid="trl-fehler">{tt(fehler)}</div>}
    </div>
  );
}
