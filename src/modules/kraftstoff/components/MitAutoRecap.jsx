// ============================================================
//  MitAutoRecap — Wortlaut 17.07 (Ajouts b/c) : « PLAN DER WOCHE
//  (LESEN) » du profil Kraftstoff = UNIQUEMENT le récapitulatif
//  des Mitarbeiter MIT AUTO — pas tout le planning. Filtrable
//  Tag / Woche / Monat, chaque ligne montre l'Anfrage liée et son
//  Tankbeleg (« chaque anfrage accepter doit avoir son tankbeleg »).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay, DAYS_S, dateLabel, revDate } from "../../../lib/dates.js";
import { mitAutoRecap, istGenehmigt, periodenKey, periodenLabel } from "../logic.js";

const PERIODEN_UI = [["tag", "Tag"], ["woche", "Woche"], ["monat", "Monat"]];

function verschoben(iso, periode, richtung) {
  const d = revDate(iso) || new Date();
  if (periode === "tag") d.setDate(d.getDate() + richtung);
  else if (periode === "woche") d.setDate(d.getDate() + 7 * richtung);
  else d.setMonth(d.getMonth() + richtung, 1);
  return isoDay(d);
}

function AnfrageChips({ z }) {
  const a = z.anfrage;
  if (!a) return <span className="kf-chip grau">{tt("ohne Anfrage")}</span>;
  if (istGenehmigt(a.status))
    return (<>
      <span className="kf-chip gruen">✓ {tt("freigegeben")} {a.betragFreigegeben != null ? euro(a.betragFreigegeben) : ""}</span>
      {z.belegFehlt
        ? <span className="kf-chip rot">🧾 {tt("Beleg fehlt")}</span>
        : <span className="kf-chip grau">🧾 {tt("Beleg da")}</span>}
    </>);
  if (a.status === "eingereicht")
    return <span className="kf-chip orange">{tt("Anfrage eingereicht")}</span>;
  return <span className="kf-chip rot">{tt("Anfrage abgelehnt")}</span>;
}

export default function MitAutoRecap({ weeks, anfragen, startIso }) {
  const [periode, setPeriode] = useState("woche");
  const [anker, setAnker] = useState(
    () => startIso || isoDay(new Date()));

  // Tous les Einsätze « mit Auto » de toutes les semaines — datés.
  const fahrten = useMemo(() => (weeks || []).flatMap((w) =>
    weekEinsaetze(w).filter((e) => e.auto).map((e) => ({
      schichtId: e.id, name: e.name, baustelle: e.baustelle,
      uhrzeit: e.uhrzeit, funktion: e.funktion, tag: e.tag,
      auto: true, zaehlt: e.wirk.zaehlt,
      datumIso: isoDay(dayDate(w.monday, e.tag)) || null,
    }))), [weeks]);

  const { zeilen, summe } = useMemo(
    () => mitAutoRecap({ fahrten, anfragen, periode, ankerIso: anker }),
    [fahrten, anfragen, periode, anker]);

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🗓</span>
        <span className="sec-t">{tt("PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO")}</span></div>
      {/* `sec-b` : la respiration commune a toutes les sections. */}
      <div className="sec-b">
      <div className="kf-per no-print">
        <div className="seg2" role="tablist">
          {PERIODEN_UI.map(([id, l]) => (
            <button key={id} className={periode === id ? "on" : ""} role="tab"
              aria-selected={periode === id} onClick={() => setPeriode(id)}>{tt(l)}</button>
          ))}
        </div>
        <div className="kf-per-nav">
          <button className="btn-ghost sm" aria-label={tt("Zurück")}
            onClick={() => setAnker(verschoben(anker, periode, -1))}>‹</button>
          <b className="kf-per-lbl">{periodenLabel(periodenKey(anker, periode), periode)}</b>
          <button className="btn-ghost sm" aria-label={tt("Weiter")}
            onClick={() => setAnker(verschoben(anker, periode, +1))}>›</button>
        </div>
      </div>

      <div className="kf-recap-sum">
        <span>🚗 <b>{summe.einsaetze}</b> {tt("Einsätze mit Auto")}</span>
        <span>✓ <b>{summe.mitAnfrage}</b> {tt("mit freigegebener Anfrage")} · <b>{euro(summe.freigegeben)}</b></span>
        {summe.belegFehlt > 0 && <span className="rot">🧾 <b>{summe.belegFehlt}</b> {tt("Beleg(e) fehlen")}</span>}
      </div>

      {zeilen.length ? (
        <div className="kf-recap">
          {zeilen.map((z, i) => (
            <div key={z.schichtId + "_" + i} className="kf-recap-z">
              <span className="kf-recap-d">{DAYS_S[z.tag] ? tt(DAYS_S[z.tag]) : ""} {dateLabel(revDate(z.datumIso))}</span>
              <b className="kf-recap-n">{z.name}</b>
              <span className="kf-recap-b">{z.baustelle}</span>
              <span className="kf-recap-u">{z.uhrzeit || "—"}</span>
              <span className="kf-recap-c"><AnfrageChips z={z} /></span>
            </div>
          ))}
        </div>
      ) : <div className="hint">{tt("Keine Auto-Einsätze in diesem Zeitraum.")}</div>}
      <div className="hint">{tt("Nur die Mitarbeiter mit Auto — nicht der ganze Plan. Jede freigegebene Anfrage braucht ihren Tankbeleg; fehlende Belege stehen rot markiert.")}</div>
      </div>
    </section>
  );
}
