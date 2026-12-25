// ============================================================
//  BA-05 E-01 (11.11.2026) — KRAFTSTOFF-POSTFACH (Wortlaut 523 ③, 525).
//  Trois lectures sur une seule liste (`kraftstoffPostfach`, pur) :
//  « Zu bearbeiten » (le plus ancien d'abord), « Nach Woche », « Abdeckung »
//  (une source non chargée dit « nicht geladen », jamais 0). Chaque entrée
//  renvoie à l'onglet du Leitstand qui fait le geste (`onOeffnen(seg)`).
//  Lecture seule : rien n'est écrit d'ici.
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import KopfWocheZeile from "./KopfWocheZeile.jsx"; import { kraftstoffPostfach } from "../kraftstoffPostfach.js";

const LESARTEN = [["offen", "Zu bearbeiten"], ["woche", "Nach Woche"], ["abdeckung", "Abdeckung"]];
const datumDe = (t) => (t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(2, 4)}` : tt("ohne Datum"));

export default function KraftstoffPostfach({ wochenFilter = null, anfragen, zuordnungListe = null, rueckFaelle = null, rueckzahlungen = [], laedt = false, onOeffnen }) {
  const [lesart, setLesart] = useState("offen");
  const pf = useMemo(() => kraftstoffPostfach({ anfragen: laedt ? null : anfragen, zuordnungListe, rueckFaelle, rueckzahlungen }),
    [laedt, anfragen, zuordnungListe, rueckFaelle, rueckzahlungen]); const offene = wochenFilter ? wochenFilter.nur(pf.eintraege, (x) => x.datum) : pf.eintraege;
  const Zeile = (x) => (
    <div key={x.id} className="kf-item" data-anker="kraftstoff.postfach-eintrag" data-art={x.art}>
      <div className="kf-item-h">
        <b className="kf-item-t">{tt(x.titel)}</b>
        <span className="kf-item-g" style={{ margin: 0 }}>{x.wer} · 📅 {datumDe(x.datum)}</span>
        <span className="kf-chip blau">{tt(x.stand)}</span>
        <span className="kf-item-d">{x.betrag != null ? euro(x.betrag) : "—"}</span>
      </div>
      <div className="kf-item-z"><span>{tt("Herkunft")}: {tt(x.herkunft)}</span></div>
      <div className="kf-lt-akt no-print">
        <button type="button" className="btn-ghost sm" data-anker="kraftstoff.postfach-oeffnen" data-wert={x.geste}
          onClick={() => onOeffnen && onOeffnen(x.geste)}>→ {tt("Öffnen")}</button>
      </div>
    </div>
  );
  return (
    <section className="sec" data-anker="kraftstoff.postfach">
      <div className="sec-h"><span className="sec-n">📥</span><span className="sec-t">{tt("Kraftstoff-Postfach")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Alles, was im Kraftstoff auf eine Entscheidung wartet — jede Zeile öffnet die Stelle, an der sie erledigt wird.")}</div>
        <div className="aufg-filter no-print" role="group" aria-label={tt("Ansicht")} data-anker="kraftstoff.postfach-lesart">
          {LESARTEN.map(([id, l]) => <button key={id} type="button" className={"chip-pick" + (lesart === id ? " on" : "")} aria-pressed={lesart === id}
            data-wert={id} onClick={() => setLesart(id)}>{tt(l)}</button>)}
        </div>
        {laedt && <div className="hint">{tt("Wird geladen …")}</div>}
        {!laedt && lesart === "offen" && <KopfWocheZeile filter={wochenFilter} n={offene.length} von={pf.eintraege.length} />}
        {!laedt && lesart === "offen" && (offene.length
          ? <div className="kf-liste">{offene.map(Zeile)}</div>
          : wochenFilter && wochenFilter.an && pf.eintraege.length ? null : <div className="hint" data-anker="kraftstoff.postfach-leer">{tt(leerSatz("Nichts offen — alle geladenen Quellen sind erledigt.", QUELLE.kraftstoff))}</div>)}
        {!laedt && lesart === "woche" && (pf.perioden.length
          ? pf.perioden.map((p) => (
            <div key={p.kw} data-anker="kraftstoff.postfach-woche">
              <div className="kf-k"><b>{p.kw === "ohne Datum" ? tt("ohne Datum") : p.kw}</b> · {p.eintraege.length}</div>
              <div className="kf-liste">{p.eintraege.map(Zeile)}</div>
            </div>))
          : <div className="hint">{tt(leerSatz("Nichts offen — alle geladenen Quellen sind erledigt.", QUELLE.kraftstoff))}</div>)}
        {!laedt && lesart === "abdeckung" && (
          <div className="table-scroll"><table className="tbl" data-anker="kraftstoff.postfach-abdeckung">
            <thead><tr><th>{tt("Quelle")}</th><th>{tt("Offen")}</th><th /></tr></thead>
            <tbody>{pf.quellen.map((q) => (
              <tr key={q.id}><td>{tt(q.label)}</td>
                <td className="tnum">{q.n == null ? <span className="hint">{tt("nicht geladen")}</span> : q.n}</td>
                <td><button type="button" className="linkbtn" onClick={() => onOeffnen && onOeffnen(q.id)}>→ {tt("Öffnen")}</button></td></tr>))}
            </tbody></table></div>)}
      </div>
    </section>
  );
}
