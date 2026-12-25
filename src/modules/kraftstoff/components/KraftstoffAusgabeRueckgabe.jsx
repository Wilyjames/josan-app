// ============================================================
//  HOTFIX BUREAU ③ (Proprietaire 11.11 13:45Z) — « Ausgabe / Rückgabe » par JOUR,
//  par SEMAINE et par MOIS (avant : la KW seule). Une période choisie
//  (◀ ▶, « Heute ») et, dedans, le niveau en dessous : un Tag par Baustelle,
//  une Woche par Tag, un Monat par KW — chaque groupe avec son compte.
//  La Rückgabe est rangée au jour où le Beleg est ARRIVÉ (ou l'argent
//  revenu) : `ausgabeRueckgabe.js`. Le composant commun (gemeinsam) ne change
//  pas : il sert aussi à Material.
// ============================================================
import { useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import "../ma-eingang.css";   // zero-responsive (b) : min-width/min-height et largeurs nommées .kar-* (plus de px en ligne)
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { datumDe } from "../../gemeinsam/modulNavigation.js";
import { useZeitOrdnung } from "../ordnungMerken.js";
import { useWechsel } from "../kopfWoche1225.js"; import { arPeriode, periodeVon, periodeVerschieben, zeitLabel } from "../zeitOrdnung.js";

const EINHEITEN = [["tag", "Tag"], ["kw", "Woche"], ["monat", "Monat"]];

function Spalte({ seite, wort, unter, teil, leer }) {
  return (
    <section className="lnp-gruppe kar-spalte" data-ordnung={seite} aria-label={`${tt(wort)} (${teil.anzahl})`}
      style={{ flex: "1 1 340px", padding: "var(--sp-3)", gap: "var(--sp-2)", borderLeft: `3px solid ${seite === "ausgabe" ? "var(--akzent)" : "var(--ok, #2e7d32)"}` }}>
      <div className="lnp-g-kopf" style={{ justifyContent: "space-between" }}>
        <h4 style={{ margin: 0 }}>{`${tt(wort)} (${teil.anzahl})`}</h4>
        {seite === "ausgabe" && teil.offen ? <span className="wchip amber">{`${teil.offen} ${tt("noch nicht zurück")}`}</span> : null}
      </div>
      {unter ? <p className="lnp-hinweis" style={{ margin: 0 }}>{tt(unter)}</p> : null}
      {teil.gruppen.length ? teil.gruppen.map((g) => (
        <div key={g.schluessel} data-ordnung={`${seite}-gruppe`} data-gruppe={g.schluessel}>
          <div className="lnp-g-kopf" style={{ justifyContent: "space-between", marginTop: "var(--sp-1)" }}>
            <b>{g.label}</b><span className="lnp-zahl"><b>{g.anzahl}</b> {tt(g.anzahl === 1 ? "Buchung" : "Buchungen")}</span>
          </div>
          <ul className="lnp-liste">
            {g.eintraege.map((e) => (
              <li key={e.id} className="lnp-zeile" data-ordnung="zeile" data-id={e.id} style={{ gap: "var(--sp-1)" }}>
                <div className="lnp-kopf" style={{ justifyContent: "space-between" }}>
                  <span className="lnp-titel kar-titel">{e.titel}</span>
                  {e.marke && e.marke.text ? <span className={"wchip " + (e.marke.ton || "gold")}>{tt(e.marke.text)}</span> : null}
                </div>
                <div className="lnp-meta" style={{ color: "var(--tx-muted)", fontSize: "var(--fs-xs)" }}>
                  {e.datum ? <span className="lnp-nr">{datumDe(e.datum)}</span> : null}
                  {[e.baustelle, ...(e.meta || [])].filter(Boolean).map((m, i) => <span key={i}>{m}</span>)}
                </div>
              </li>))}
          </ul>
        </div>))
        : <div className="empty" role="status" style={{ padding: "var(--sp-4)" }}>{tt(leer)}</div>}
      {teil.ohneDatum ? <p className="lnp-hinweis" data-anker="kraftstoff.ar-ohne-datum">{`${teil.ohneDatum} ${tt("ohne Eingangsdatum — keinem Zeitraum zugeordnet")}`}</p> : null}
    </section>);
}

export default function KraftstoffAusgabeRueckgabe({ kopf = null, ar, worteVon = () => ({}), status = null, heute = null }) {
  const h = heute || heuteIso();
  const [einheit, setEinheitRoh] = useZeitOrdnung("ausgabe-rueckgabe", "kw");
  const tag = (k) => (k && k.andere ? k.montag : h);   // die Woche im Kopf ; diese Woche : heute
  const [periode, setPeriode] = useState(() => periodeVon(tag(kopf), einheit)); useWechsel(kopf ? kopf.key : "", () => setPeriode(periodeVon(tag(kopf), einheit)));
  const [baustelle, setBaustelle] = useState("");
  const [stand, setStand] = useState("");
  const setEinheit = (e) => { setEinheitRoh(e); setPeriode(periodeVon(tag(kopf), e)); };
  const sicht = useMemo(() => arPeriode(ar, { einheit, periode, baustelle, status: stand }), [ar, einheit, periode, baustelle, stand]);
  const gefiltert = !!(baustelle || stand);
  const worte = worteVon({ baustelle, status: stand });   // sous un filtre, le texte vide ne prétend rien sur la période (ROT #43)
  return (
    <div data-anker="kraftstoff.ausgabe-rueckgabe-zeit">
      <div className="no-print" data-ordnung="leiste" style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "center", marginBottom: "var(--sp-3)" }}>
        <div className="aufg-filter" role="group" aria-label={tt("Zeitraum")} data-anker="kraftstoff.ar-zeitraum">
          {EINHEITEN.map(([id, l]) => <button key={id} type="button" className={"chip-pick" + (einheit === id ? " on" : "")} aria-pressed={einheit === id}
            data-wert={id} onClick={() => setEinheit(id)}>{tt(l)}</button>)}
        </div>
        <div className="aufg-filter" role="group" aria-label={tt("Zeitraum wählen")}>
          <button type="button" className="btn-ghost sm" aria-label={tt("Zurück")} onClick={() => setPeriode(periodeVerschieben(periode, einheit, -1))}>◀</button>
          <b data-anker="kraftstoff.ar-periode" className="kar-periode">{zeitLabel(periode, einheit)}</b>
          <button type="button" className="btn-ghost sm" aria-label={tt("Weiter")} onClick={() => setPeriode(periodeVerschieben(periode, einheit, 1))}>▶</button>
          <button type="button" className="btn-ghost sm" onClick={() => setPeriode(periodeVon(h, einheit))}>{tt("Heute")}</button>
        </div>
        <JosanWahl value={baustelle} aria-label={tt("Baustelle")} className="kar-baustelle" onChange={(e) => setBaustelle(e.target.value)}>
          <option value="">{tt("Alle Baustellen")}</option>
          {sicht.baustellen.map((b) => <option key={b.wert} value={b.wert}>{b.label}</option>)}
        </JosanWahl>
        {status && Array.isArray(status.optionen) && <div className="aufg-filter" role="group" aria-label={tt(status.label)}>   {/* zéro rouge 11.11 : `status` est ici { label, optionen } — un statut nu (« offen ») ne fait plus tomber l'écran */}
          <button type="button" className={"chip-pick" + (!stand ? " on" : "")} aria-pressed={!stand} onClick={() => setStand("")}>{tt("Alle")}</button>
          {status.optionen.map((o) => <button key={o.wert} type="button" className={"chip-pick" + (stand === o.wert ? " on" : "")}
            aria-pressed={stand === o.wert} onClick={() => setStand(o.wert)}>{tt(o.label)}</button>)}
        </div>}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-3)", alignItems: "flex-start" }}>
        <Spalte seite="ausgabe" wort="Ausgabe" unter={worte.ausgabeUnter} teil={sicht.ausgabe}
          leer={gefiltert ? worte.leerAusgabe : "In diesem Zeitraum ist nichts ausgegeben."} />
        <Spalte seite="rueckgabe" wort="Rückgabe" unter={worte.rueckgabeUnter} teil={sicht.rueckgabe}
          leer={gefiltert ? worte.leerRueckgabe : "In diesem Zeitraum ist kein Beleg zurückgekommen."} />
      </div>
    </div>);
}
