// ============================================================
//  HOTFIX-FLOTTE · BUCHHALTUNG KRAFTSTOFF — le volet du Bericht.
//  Récapitulatif de TOUTES les dépenses de carburant de la période, avec
//  analyse et export CSV. Lecture seule : la Begründung s'écrit dans la
//  Wochenprognose (onglet Verbrauch), ici on la lit avec son statut.
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import DatumFeld from "../../../components/DatumFeld.jsx";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { heuteIso, anzeigeTag } from "../../../lib/dates.js";
import { downloadText } from "../../../lib/files.js";
import { useWochenPrognosen, useWochenBuch, useFahrzeuge } from "../hooks.js";
import { wochenTage, VERBRAUCH_SCHWELLE_STANDARD } from "../verbrauchSchaetzung.js";
import { AUSGABE_TYP_WORT } from "../wochenPrognose.js";
import { kraftstoffBuchhaltung, buchhaltungCsv, WOCHE_STATUS_WORT as STATUS_WORT } from "../buchhaltung.js"; import { kraftstoffNachBeleg } from "../buchStatistik1225.js";

const zahl = (x) => (x == null ? "—" : String(Math.round(x * 10) / 10).replace(".", ","));
const pz = (x) => (x == null ? "—" : `${x > 0 ? "+" : ""}${zahl(x)} %`);
const DIMENSIONEN = [["jeWoche", "Woche"], ["jeMonat", "Monat"], ["jeMa", "Mitarbeiter"], ["jeBaustelle", "Baustelle"],
  ["jeFahrzeug", "Fahrzeug"], ["jeTyp", "Typ"]];
const minusTage = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); return isNaN(d) ? "" : new Date(d.getTime() - n * 864e5).toISOString().slice(0, 10); };

export default function KraftstoffBuchhaltung({ lt, weeks = [], mitarbeiter = [], preisEurL = null, heute = null }) {
  const h = heute || heuteIso();
  const [von, setVon] = useState(() => minusTage(h, 56));
  const [bis, setBis] = useState(h);
  const [dim, setDim] = useState("jeWoche");
  const imZeitraum = useMemo(() => (weeks || []).filter((w) => {
    const t = wochenTage(w);
    return t.length && (!bis || t[0] <= bis) && (!von || t[6] >= von);
  }), [weeks, von, bis]);
  const { prognosen, regeln, fehler } = useWochenPrognosen({ weeks: imZeitraum, mitarbeiter, preisEurL });
  const buchQ = useWochenBuch();
  const fz = useFahrzeuge();
  const kaputt = !!(fehler || buchQ.isError);   // A6 23.12 : une lecture tombée n'est pas « Wird geladen » (l'écran attendait pour toujours, l'export restait gris sans raison)
  const buch = useMemo(() => {
    if (!lt || (imZeitraum.length && !prognosen) || !buchQ.isSuccess) return null;
    return kraftstoffBuchhaltung({ anfragen: lt.anfragen || [], weeks, klassen: buchQ.data.klassen,
      begruendungen: buchQ.data.begruendungen, fahrzeuge: fz.fahrzeuge || [], prognosen: prognosen || {},
      toleranzProzent: regeln ? regeln.schwelleProzent : VERBRAUCH_SCHWELLE_STANDARD, von, bis });
  }, [lt, weeks, imZeitraum.length, prognosen, buchQ.isSuccess, buchQ.data, fz.fahrzeuge, regeln, von, bis]);
  const exportieren = () => buch && downloadText(`kraftstoff-buchhaltung_${von || "anfang"}_${bis || "heute"}.csv`, "﻿" + buchhaltungCsv(buch), "text/csv;charset=utf-8");
  const an = buch && buch.analyse.anomalien, nachBeleg = useMemo(() => (buch ? kraftstoffNachBeleg(lt, { von, bis }) : null), [buch, lt, von, bis]);
  return (
    <section className="sec" data-anker="kraftstoff.buchhaltung">
      <div className="sec-h"><span className="sec-n">€</span><span className="sec-t">{tt("BUCHHALTUNG KRAFTSTOFF")}</span></div>
      <div className="sec-b">
        <div className="kfv-wahl no-print">
          <label>{tt("Von")} <DatumFeld className="inp" value={von} onChange={(e) => setVon(e.target.value)} /></label>
          <label>{tt("Bis")} <DatumFeld className="inp" value={bis} onChange={(e) => setBis(e.target.value)} /></label>
          <button type="button" className="btn sm" disabled={!buch} title={!buch ? tt(kaputt ? "Die Daten konnten nicht gelesen werden — kein Export." : "Die Daten werden noch geladen — der Export ist gleich möglich.") : ""} onClick={exportieren} data-anker="kraftstoff.buchhaltung-csv">⬇ {tt("CSV exportieren")}</button>
        </div>
        {!buch && <div className="kfv-leer" role={kaputt ? "alert" : "status"}>{tt(kaputt ? "Die Daten konnten nicht gelesen werden. Bitte die Seite neu laden." : "Wird geladen …")}</div>}
        {buch && (<>
          <div className="kfv-schwelle"><b>{tt("Summe")}</b>: {euro(buch.summe.betrag)} · {buch.summe.anzahl} {tt("Anfragen")}{nachBeleg != null && Math.abs(nachBeleg - buch.summe.betrag) > 0.004 ? <span data-anker="kraftstoff.buchhaltung-statistik"> · {tt("nach Tankbelegen und Rückzahlungen")} <b>{euro(nachBeleg)}</b>, {tt("so steht es in der Statistik")}</span> : null}</div>
          <h4>{tt("Wochen — Prognose, Ist, Abweichung, Begründung")}</h4>
          <div className="table-scroll"><table className="tbl" data-anker="kraftstoff.buchhaltung-wochen">
            <thead><tr>
              <th>{tt("KW")}</th><th className="r">{tt("Prognose")}</th><th className="r">{tt("Grenze")}</th>
              <th className="r">{tt(AUSGABE_TYP_WORT.plan)}</th><th className="r">{tt("Punktuell")}</th><th className="r">{tt(AUSGABE_TYP_WORT.nicht_zugeordnet)}</th>
              <th className="r">{tt("Abweichung")}</th><th>{tt("Status")}</th><th>{tt("Begründung")}</th>
            </tr></thead>
            <tbody>
              {buch.wochen.map((w) => (
                <tr key={w.weekTag} data-status={w.status}>
                  <td className="b">{w.weekTag}</td>
                  <td className="r">{w.mitPrognose && !w.nichtBerechnet ? euro(w.soll) : "—"}</td>
                  <td className="r">{w.mitPrognose && !w.nichtBerechnet ? `${euro(w.grenze)} (${zahl(w.toleranzProzent)} %)` : "—"}</td>
                  <td className="r">{euro(w.ist.plan)}</td><td className="r">{euro(w.ist.punktuell)}</td><td className="r">{euro(w.ist.nicht_zugeordnet)}</td>
                  <td className="r">{w.nichtBerechnet ? "—" : `${euro(w.abweichungEur)} · ${pz(w.abweichungPz)}`}</td>
                  <td>{tt(STATUS_WORT[w.status] || w.status)}</td>
                  <td>{w.begruendung ? `${w.begruendung.text} — ${w.begruendung.von || "—"}` : ""}</td>
                </tr>
              ))}
              {!buch.wochen.length && <tr><td colSpan={9}><div className="hint">{tt(leerSatz("Keine Woche im Zeitraum.", QUELLE.kraftstoff))}</div></td></tr>}
            </tbody>
          </table></div>
          <h4>{tt("Aufteilung")}</h4>
          <JosanWahl className="inp" value={dim} aria-label={tt("Aufteilung")} onChange={(e) => setDim(e.target.value)}>
            {DIMENSIONEN.map(([id, l]) => <option key={id} value={id}>{tt(l)}</option>)}
          </JosanWahl>
          <div className="table-scroll"><table className="tbl" data-anker="kraftstoff.buchhaltung-aufteilung">
            <thead><tr><th>{tt(DIMENSIONEN.find((d) => d[0] === dim)[1])}</th><th className="r">n</th><th className="r">{tt("Betrag")}</th>
              <th className="r">km</th><th className="r">{tt("Liter")}</th>
              {dim === "jeFahrzeug" && <><th className="r">€/km</th><th className="r">l/100 km</th></>}</tr></thead>
            <tbody>
              {buch[dim].map((g) => (
                <tr key={g.schluessel}><td className="b">{dim === "jeTyp" ? tt(g.wort) : g.wort}</td><td className="r">{g.anzahl}</td>
                  <td className="r">{euro(g.betrag)}</td><td className="r">{g.km ? zahl(g.km) : "—"}</td><td className="r">{g.liter ? zahl(g.liter) : "—"}</td>
                  {dim === "jeFahrzeug" && <><td className="r">{g.eurProKm == null ? "—" : String(g.eurProKm).replace(".", ",")}</td><td className="r">{zahl(g.l100)}</td></>}</tr>
              ))}
            </tbody>
          </table></div>
          <h4>{tt("Analyse")}</h4>
          <ul className="kf-liste" data-anker="kraftstoff.buchhaltung-analyse">
            {buch.analyse.trend.filter((t) => t.delta != null).map((t) => (
              <li key={t.weekTag}>{`${t.weekTag}: ${euro(t.gesamt)} (${t.delta >= 0 ? "+" : ""}${euro(t.delta)} · ${pz(t.deltaPz)} ${tt("zur Vorwoche")})`}</li>
            ))}
            {buch.analyse.groesste.map((p) => (
              <li key={"g" + p.id}>{`${tt("Große Ausgabe")}: ${euro(p.betrag)} · ${p.name} · ${anzeigeTag(p.datumIso)} · ${tt(AUSGABE_TYP_WORT[p.typ])}`}</li>
            ))}
          </ul>
          <h4>{tt("Auffälligkeiten")}</h4>
          <ul className="kf-liste" data-anker="kraftstoff.buchhaltung-anomalien">
            <li>{`${tt("Wochen über der Toleranz")}: ${zahlOderStrich(an.ueberToleranz.length, QUELLE.kraftstoff)} (${tt("davon offen")}: ${zahlOderStrich(an.offen.length, QUELLE.kraftstoff)})`}</li>
            <li>{`${tt("Mögliche Doppelzahlungen")}: ${an.doppelt.length}`}</li>
            <li>{`${tt("Ausgezahlt ohne Tankbeleg")}: ${an.ohneBeleg.length}`}</li>
            <li>{`${tt(AUSGABE_TYP_WORT.nicht_zugeordnet)}: ${an.nichtZugeordnet.length}`}</li>
          </ul>
        </>)}
      </div>
    </section>
  );
}
