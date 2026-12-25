// ============================================================
//  <Ordnungsleiste>, <AusgabeRueckgabe>, <MaAnfragen> — DIE ORDNUNG DER
//  MODULE, aus einer Hand (LN, Kraftstoff, Material ; Unterkunft folgt).
//
//  Inhaber, 31.10.2026 (~09:12Z, laut Auftrag des Koordinators) :
//  « on doit bien différencier le Ausgabe et le Rückgabe. Ça doit être bien
//  dit et bien différencié. Et ça doit être par Baustelle. … Ausgabe d'un
//  côté, Rückgabe de l'autre. … Tout doit être trié par Kalenderwoche. »
//  ~09:30Z : « on doit rapidement voir les requirements qui viennent des
//  Mitarbeiter dans ces modules-là. »
//
//  WAS HIER STEHT, und nur das : die Darstellung. Geordnet wird in
//  `ordnung.js` (rein, eigene Bank) ; KW-Schalter, Suche und Merkzustand sind
//  die der gemeinsamen Navigation (`useModulNavigation`, `KwSchalter`).
//  Das Modul gibt seine Einträge schon gelesen und in dieser Form :
//    { id, baustelle, datum, titel, meta?: [..], marke?: { text, ton }, offen? }
//  ton ∈ gold | blue | green | amber | red (die Farben von `.wchip`).
//
//  FORM : am Rechner zwei Spalten nebeneinander, links Ausgabe, rechts
//  Rückgabe, die Zahl steht im Titel. Unter 560 px (Telefon) zwei Reiter
//  « Ausgabe (n) » / « Rückgabe (n) » über die ganze Breite ; die Leiste
//  stapelt sich. Nur bestehende Klassen (styles.js bleibt zeilengleich),
//  Abstände und Farben aus den Hausjetons (--sp-*, --akzent, --st-info …).
//  Geschrieben wird hier nichts, kein Recht wird gelesen oder geändert.
// ============================================================
import { useMemo, useState } from "react"; import { zahlOderStrich } from "../../lib/planUngelesen.js";
import { tt } from "../../i18n.js";
import JosanWahl from "./JosanWahl.jsx";
import { KwSchalter } from "./ModulNavigation.jsx";
import { zahlDe, datumDe } from "./modulNavigation.js";
import { ausgabeRueckgabe, anfragenNachBaustelleUndKw } from "./ordnung.js";

const LEISTE = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-3)", minWidth: 0 };
const SPALTEN = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "var(--sp-4)", alignItems: "start", marginTop: "var(--sp-4)" };
const SPALTE = (farbe) => ({ borderTop: `3px solid ${farbe}`, padding: "var(--sp-3)", gap: "var(--sp-3)" });
const KOPF = { display: "flex", alignItems: "baseline", gap: "var(--sp-2)", flexWrap: "wrap", minWidth: 0 };
const TITEL = { margin: 0, fontSize: "var(--fs-lg)", fontWeight: 800, color: "var(--tinte)", letterSpacing: ".01em" };
const FARBE = { ausgabe: "var(--akzent)", rueckgabe: "var(--st-info)" };

/** Die Ordnungsleiste : KW ◀ ▶ « Diese KW » mit Zeitraum, Baustellen-Auswahl,
 *  wahlweise Status und Typ. Der Zustand lebt in `nav` (useModulNavigation). */
export function Ordnungsleiste({ nav, baustellen = [], status = null, typ = null, onKw, zaehler = null }) {
  if (!nav) return null;
  const f = nav.filter || {};
  return (
    <div className="no-print" data-ordnung="leiste" style={{ ...LEISTE, flexDirection: nav.schmal ? "column" : "row", alignItems: nav.schmal ? "stretch" : "center" }}>
      <div className="wm-head" style={{ margin: 0, flexWrap: "wrap", borderBottom: 0, paddingBottom: 0 }}>
        <KwSchalter nav={nav} onKw={onKw} heuteText="Diese KW" />
      </div>
      <div style={{ minWidth: nav.schmal ? 0 : 240, flex: nav.schmal ? "1 1 auto" : "0 1 280px" }} data-ordnung="baustelle">
        <JosanWahl value={f.baustelle || ""} aria-label={tt("Baustelle")} style={{ width: "100%" }}
          onChange={(e) => nav.setFilter("baustelle", e.target.value)}>
          <option value="">{tt("Alle Baustellen")}</option>
          {baustellen.map((b) => <option key={b.wert} value={b.wert}>{`${b.label} · ${zahlDe(b.anzahl)}`}</option>)}{/* audit 11.11 : la Baustelle gardée en filtre mais sans entrée se DIT (sinon « — wählen — » sur un écran vide) */ typeof f.baustelle === "string" && f.baustelle && !baustellen.some((b) => b.wert === f.baustelle) ? <option value={f.baustelle}>{`${f.baustelle} · ${zahlDe(0)}`}</option> : null}
        </JosanWahl>
      </div>
      {[status, typ].filter(Boolean).map((def) => (
        <div key={def.id} className="aufg-filter" role="group" aria-label={tt(def.label)} data-ordnung={def.id}
          style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "center" }}>
          <button type="button" className={"chip-pick" + (!f[def.id] ? " on" : "")} aria-pressed={!f[def.id]}
            onClick={() => nav.setFilter(def.id, "")}>{tt("Alle")}</button>
          {def.optionen.map((o) => (
            <button key={o.wert} type="button" className={"chip-pick" + (f[def.id] === o.wert ? " on" : "")}
              aria-pressed={f[def.id] === o.wert} onClick={() => nav.setFilter(def.id, f[def.id] === o.wert ? "" : o.wert)}>
              {tt(o.label)}</button>))}
        </div>))}
      {zaehler != null && <span className="wm-found" style={{ marginLeft: nav.schmal ? 0 : "auto", alignSelf: nav.schmal ? "flex-start" : "center" }}>{zaehler}</span>}
    </div>);
}

/** Eine Zeile : was, wann, Marke. Das Modul kann `zeile` selbst geben. */
function StandardZeile({ e }) {
  return (
    <li className="lnp-zeile" data-ordnung="zeile" data-id={e.id} style={{ gap: "var(--sp-1)" }}>
      <div className="lnp-kopf" style={{ justifyContent: "space-between" }}>
        <span className="lnp-titel" style={{ minHeight: 0 }}>{e.titel}</span>
        {e.marke && e.marke.text ? <span className={"wchip " + (e.marke.ton || "gold")}>{tt(e.marke.text)}</span> : null}
      </div>
      <div className="lnp-meta" style={{ color: "var(--tx-muted)", fontSize: "var(--fs-xs)" }}>
        {e.datum && !e.ohneDatum ? <span className="lnp-nr">{datumDe(e.datum)}</span> : null}
        {(e.meta || []).filter(Boolean).map((m, i) => <span key={i}>{i || (e.datum && !e.ohneDatum) ? "· " : ""}{m}</span>)}
      </div>
      {e.aktion ? (
        <div className="lnp-akt"><button type="button" className="btn-ghost" onClick={e.aktion.onClick}>{tt(e.aktion.label)}</button></div>) : null}
    </li>);
}

function Gruppen({ gruppen, zeile, einheit }) {
  return gruppen.map((g) => (
    <div key={g.schluessel} className="lnp-gruppe" data-ordnung="baustelle-gruppe" data-baustelle={g.schluessel}
      style={{ background: "var(--flaeche)", boxShadow: "none" }}>
      <div className="lnp-g-kopf" style={{ justifyContent: "space-between" }}>
        <h5 style={{ fontSize: "var(--fs-md)" }}>{g.label}</h5>
        <span className="lnp-zahl"><b>{zahlDe(g.anzahl)}</b>{tt(g.anzahl === 1 ? einheit[0] : einheit[1])}</span>
      </div>
      <ul className="lnp-liste">
        {g.eintraege.map((e) => (zeile ? zeile(e) : <StandardZeile key={e.id} e={e} />))}
      </ul>
    </div>));
}

function Spalte({ seite, wort, teil, zeile, einheit, unter, leer }) {
  return (
    <section className="lnp-gruppe" data-ordnung={seite} aria-label={`${tt(wort)} (${teil.anzahl})`} style={SPALTE(FARBE[seite])}>
      <div style={KOPF}>
        <h4 style={TITEL} data-ordnung={`${seite}-titel`}>{`${tt(wort)} (${zahlOderStrich(zahlDe(teil.anzahl))})`}</h4>
        {seite === "ausgabe" && teil.offen ? <span className="wchip amber">{`${zahlDe(teil.offen)} ${tt("noch nicht zurück")}`}</span> : null}{seite === "ausgabe" && teil.offenAndereKw > 0 ? <span className="wchip amber" data-anker="ar-offen-andere-kw">{`${zahlDe(teil.offenAndereKw)} ${tt("aus anderen Wochen noch nicht zurück")}`}</span> : null}   {/* FAUTE-A2-partiels-17 */}
      </div>
      {unter ? <p className="lnp-hinweis" style={{ marginTop: "calc(-1 * var(--sp-2))" }}>{tt(unter)}</p> : null}
      {teil.gruppen.length
        ? <Gruppen gruppen={teil.gruppen} zeile={zeile} einheit={einheit} />
        : <div className="empty" role="status" style={{ padding: "var(--sp-4)" }}>{tt(leer)}</div>}
    </section>);
}

/**
 *  Ausgabe ↔ Rückgabe, je Baustelle, für die gewählte KW.
 *  worte = { ausgabe, rueckgabe, ausgabeUnter, rueckgabeUnter, leerAusgabe, leerRueckgabe }
 */
export function AusgabeRueckgabe({ nav, ausgabe = [], rueckgabe = [], worte = {}, einheit = ["Eintrag", "Einträge"],
  zeile = null, status = null, typ = null, onKw, seiteStart = "ausgabe" }) {
  const zustand = { kw: nav && nav.kw, baustelle: nav && nav.filter && nav.filter.baustelle, status: nav && nav.filter && nav.filter.status, typ: nav && nav.filter && nav.filter.typ };
  const ar = useMemo(() => ausgabeRueckgabe({ ausgabe, rueckgabe }, zustand),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ausgabe, rueckgabe, zustand.kw, zustand.baustelle, zustand.status, zustand.typ]);
  const [seite, setSeite] = useState(seiteStart);
  if (!nav) return null;
  const w = { ausgabe: "Ausgabe", rueckgabe: "Rückgabe", leerAusgabe: "Keine Ausgabe in dieser Woche.", leerRueckgabe: "Keine Rückgabe in dieser Woche.", ...worte };
  const spalteA = <Spalte seite="ausgabe" wort={w.ausgabe} teil={ar.ausgabe} zeile={zeile} einheit={einheit} unter={w.ausgabeUnter} leer={w.leerAusgabe} />;
  const spalteR = <Spalte seite="rueckgabe" wort={w.rueckgabe} teil={ar.rueckgabe} zeile={zeile} einheit={einheit} unter={w.rueckgabeUnter} leer={w.leerRueckgabe} />;
  return (
    <div data-ordnung="ausgabe-rueckgabe" data-modul={nav.modulId}>
      <Ordnungsleiste nav={nav} baustellen={ar.baustellen} status={status} typ={typ} onKw={onKw}
        zaehler={`${zahlOderStrich(zahlDe(ar.ausgabe.anzahl))} ${tt(w.ausgabe)} · ${zahlOderStrich(zahlDe(ar.rueckgabe.anzahl))} ${tt(w.rueckgabe)}`} />
      {nav.schmal ? (
        <>
          <div className="seg2 wide" role="tablist" aria-label={tt("Ausgabe oder Rückgabe")} style={{ marginTop: "var(--sp-3)" }}>
            {[["ausgabe", w.ausgabe, ar.ausgabe.anzahl], ["rueckgabe", w.rueckgabe, ar.rueckgabe.anzahl]].map(([id, wort, n]) => (
              <button key={id} type="button" role="tab" aria-selected={seite === id} className={seite === id ? "on" : ""}
                data-ordnung={`reiter-${id}`} onClick={() => setSeite(id)} style={{ minHeight: "var(--tap)" }}>
                {`${tt(wort)} (${zahlOderStrich(zahlDe(n))})`}</button>))}
          </div>
          <div style={{ marginTop: "var(--sp-3)" }}>{seite === "ausgabe" ? spalteA : spalteR}</div>
        </>
      ) : (
        <div style={SPALTEN}>{spalteA}{spalteR}</div>
      )}
    </div>);
}

/** « Neue Anfragen von Mitarbeitern (N) » : was Mitarbeiter eingereicht haben
 *  und noch niemand entschieden hat, geordnet nach Baustelle und KW. Die
 *  Baustellen-Wahl der Leiste gilt auch hier ; die KW nicht — eine offene
 *  Anfrage aus der Vorwoche darf nicht verschwinden. */
export function MaAnfragen({ nav, anfragen = [], titel = "Neue Anfragen von Mitarbeitern", leer = "Keine neue Anfrage von Mitarbeitern.", zeile = null, einheit = ["Anfrage", "Anfragen"] }) {
  const bs = nav && nav.filter ? nav.filter.baustelle : "";
  const gruppen = useMemo(() => anfragenNachBaustelleUndKw(anfragen, { baustelle: bs }), [anfragen, bs]);
  const n = gruppen.reduce((s, g) => s + g.anzahl, 0);
  const [auf, setAuf] = useState(true);
  return (
    <section className="lnp-gruppe" data-ordnung="ma-anfragen" style={{ borderLeft: "var(--ma-eingang-rand, 3px solid var(--akzent))", padding: "var(--sp-3)", gap: "var(--sp-2)", marginBottom: "var(--sp-4)" }}>
      <button type="button" className="lnp-g-kopf" aria-expanded={auf} onClick={() => setAuf(!auf)}
        style={{ justifyContent: "space-between", background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit", textAlign: "left", minHeight: "var(--tap)" }}>
        <h4 style={{ ...TITEL, fontSize: "var(--fs-md)" }} data-ordnung="ma-anfragen-titel">{`${tt(titel)} (${zahlDe(n)})`}</h4>
        <span aria-hidden="true" style={{ color: "var(--tx-muted)" }}>{auf ? "▾" : "▸"}</span>
      </button>
      {auf && (n
        ? gruppen.map((g) => (
          <div key={g.schluessel} data-ordnung="ma-anfragen-baustelle" data-baustelle={g.schluessel}>
            <div className="lnp-g-kopf" style={{ justifyContent: "space-between", marginTop: "var(--sp-1)" }}>
              <h5 style={{ fontSize: "var(--fs-sm)" }}>{g.label}</h5>
              <span className="lnp-zahl"><b>{zahlDe(g.anzahl)}</b>{tt(g.anzahl === 1 ? einheit[0] : einheit[1])}</span>
            </div>
            {g.wochen.map((wo) => (
              <div key={wo.kw || "ohne"} data-ordnung="ma-anfragen-kw" data-kw={wo.kw}>
                <p className="lnp-hinweis" style={{ margin: "var(--sp-1) 0", fontWeight: 700 }}>{wo.label}</p>
                <ul className="lnp-liste">{wo.eintraege.map((e) => (zeile ? zeile(e) : <StandardZeile key={e.id} e={e} />))}</ul>
              </div>))}
          </div>))
        : <p className="lnp-hinweis" role="status">{tt(leer)}</p>)}
    </section>);
}

export default AusgabeRueckgabe;
