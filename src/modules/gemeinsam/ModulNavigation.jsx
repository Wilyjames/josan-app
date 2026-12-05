// ============================================================
//  <ModulNavigation> — LA TÊTE COMMUNE DES MODULES.
//
//  INHABER-AUFTRAG 30.10.2026 (~22:55 Paris) : « le module matériel doit
//  être retravaillé et ordonné.. pareil pour le module Leistungsnachweis et
//  Unterkunft.. il doit avoir un système de navigation, de recherche et de
//  filtre … Baustelle par Baustelle … Kalenderwoche par Kalenderwoche ».
//  Quatre modules, UNE tête, pour que l'app soit d'un seul tenant.
//
//  EMPLOI (le module garde ses données, sa logique et ses groupes) :
//
//    const nav = useModulNavigation("material", { standard: { gruppe: "baustelle", kw: "heute" } });
//    const liste = nav.treffer(buchungen, ["artikel", "baustelle", "ma"], { datum: "am" });
//    const gruppen = nav.gruppieren(liste, "baustelle", { ohne: "Ohne Baustelle" });
//    <ModulNavigation nav={nav}
//      suche="Artikel, Baustelle, Mitarbeiter suchen"           // true = « Suchen … »
//      filter={[{ id: "art", label: "Buchung", optionen: ["Ausgabe", "Rückgabe"] },
//               { id: "baustelle", label: "Baustelle", optionen: optionenAus(buchungen, "baustelle"), mehrfach: true }]}
//      gruppen={[{ id: "baustelle", label: "Baustelle" }, { id: "kw", label: "KW" }, { id: "keine", label: "Keine" }]}
//      kw onKw={(k) => …}                                        // ◀ KW nn ▶ · Heute
//      zaehler={{ treffer: liste.length, gesamt: buchungen.length, einheit: ["Buchung", "Buchungen"] }}
//      leer="Keine Buchung in dieser Auswahl." />
//    {gruppen.map((g) => <ModulGruppe key={g.schluessel} schluessel={g.schluessel} titel={g.label}
//                          anzahl={g.anzahl} einheit={["Buchung", "Buchungen"]}>…</ModulGruppe>)}
//
//  FORME : au bureau, recherche + chips de filtre + regroupement + KW +
//  compteur d'un coup d'œil. Sous 560 px (téléphone, 390 px) la tête tient
//  sur UNE ligne — champ, « ⚙ Filter · n », × — et les filtres passent dans
//  un Sheet (role=dialog) ouvert au toucher, fermé par « Fertig ».
//
//  RÈGLES DE LA MAISON TENUES ICI : seulement des classes existantes
//  (.fsearch*, .chip-pick, .aufg-filter, .aufg-f-z, .wm-*, .empty*,
//  .card/.ze-gruppe) — styles.js ne gagne pas une ligne ; aucune liste
//  native (clause 459) ; aucun hook dans le composant : tout l'état vit
//  dans `nav`, ce qui le rend jouable au banc sans DOM.
// ============================================================
import { tt } from "../../i18n.js"; import { usePasstPlatzhalter } from "../../lib/feldPassung.js"; import { blattFokus } from "./blattFokus.js"; import { gemI } from "./emojiGemeinsam.jsx";   // M12 lot 5 : ui:emoji_gemeinsam_1205 (AUS : la loupe d'hier)
import { kwLabel, kwVon, kwVerschieben, zahlDe, zaehlerText, einheitFuer, optionenNorm } from "./modulNavigation.js";

const ZEILE = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)", margin: "var(--sp-2) 0 0" };

function istGewaehlt(wert, w) { return Array.isArray(wert) ? wert.includes(w) : String(wert ?? "") === w; }

function FilterReihe({ nav, f }) {
  const wert = nav.filter ? nav.filter[f.id] : undefined;
  const opts = optionenNorm(f.optionen);
  const alleAn = Array.isArray(wert) ? wert.length === 0 : wert == null || wert === "";
  return (
    <div className="aufg-filter" role="group" aria-label={f.label} data-filter={f.id} style={ZEILE}>
      <span className="lbl">{tt(f.label)}</span>
      <button type="button" className={"chip-pick" + (alleAn ? " on" : "")} aria-pressed={alleAn}
        onClick={() => nav.setFilter(f.id, f.mehrfach ? [] : "")}>{tt("Alle")}</button>
      {opts.map((o) => {
        const an = istGewaehlt(wert, o.wert);
        return (
          <button key={o.wert} type="button" className={"chip-pick" + (an ? " on" : "")} aria-pressed={an}
            onClick={() => (f.mehrfach ? nav.setFilter(f.id, o.wert, { mehrfach: true }) : nav.setFilter(f.id, an ? "" : o.wert))}>
            <span>{o.label}</span>
            {o.anzahl != null && <span className="aufg-f-z">{zahlDe(o.anzahl)}</span>}
          </button>);
      })}
    </div>);
}

function GruppenReihe({ nav, gruppen }) {
  return (
    <div className="aufg-filter" role="group" aria-label={tt("Gruppieren nach")} data-filter="gruppe" style={ZEILE}>
      <span className="lbl">{tt("Gruppieren nach")}</span>
      {gruppen.map((g) => {
        const an = nav.gruppe === g.id;
        return (
          <button key={g.id} type="button" className={"chip-pick" + (an ? " on" : "")} aria-pressed={an}
            onClick={() => nav.setGruppe(g.id)}>{tt(g.label)}</button>);
      })}
    </div>);
}

export function KwSchalter({ nav, onKw, heuteText = "Heute" }) { // K1-AUSGABE-RUECKGABE : auch einzeln (Ordnungsleiste), Knopf-Wort wählbar (« Diese KW »)
  const k = nav.kw || kwVon(new Date());
  const label = kwLabel(k);
  const heute = kwVon(new Date());
  const istHeute = !!heute && heute.jahr === k.jahr && heute.kw === k.kw;
  const geh = (fn, neu) => { fn(); if (onKw) onKw(neu); };
  const schritt = (n) => kwVerschieben(k, n);
  return (
    <span className="wm-navi" role="group" aria-label={tt("Kalenderwoche")} data-modnav="kw" style={{ marginLeft: 0 }}>
      <button type="button" className="wm-navi-knopf" aria-label={tt("Vorige Woche")} title={tt("Vorige Woche")}
        onClick={() => geh(() => nav.kwSchritt(-1), schritt(-1))}>◀</button>
      <span className="wm-kw">{`KW ${k.kw}`}</span>
      <button type="button" className="wm-navi-knopf" aria-label={tt("Nächste Woche")} title={tt("Nächste Woche")}
        onClick={() => geh(() => nav.kwSchritt(1), schritt(1))}>▶</button>
      <button type="button" className="wm-navi-knopf" aria-pressed={istHeute} disabled={istHeute}
        title={istHeute ? tt("Die laufende Woche wird schon gezeigt") : tt("Zur laufenden Woche")}
        onClick={() => geh(() => nav.kwHeute(), heute)}>{tt(heuteText)}</button>
      <span className="wm-range">{label.split(" · ")[1] || ""}</span>
    </span>);
}

/**
 * La tête commune : recherche, filtres en chips, regroupement, KW, compteur,
 * état vide. Sans état propre : tout vient de `nav` (useModulNavigation).
 */
export default function ModulNavigation({ nav, suche = true, filter = [], gruppen = [], kw = false, onKw,
  zaehler, leer, kinder = null }) {
  const [suchFeld, suchPh, suchTitel] = usePasstPlatzhalter(typeof suche === "string" ? suche : tt("Suchen …"), tt("Suchen …")); // r363.6 (O1) : am Telefon die Kurzform, der lange Text im title
  if (!nav) return null;
  const id = `modnav-${nav.modulId || "modul"}-filter`;
  const hatFacetten = (filter && filter.length > 0) || (gruppen && gruppen.length > 0);
  const n = nav.aktiveFilter || 0;
  const etwasAktiv = n > 0 || !!String(nav.suche || "").trim();
  const platzhalter = typeof suche === "string" ? suche : tt("Suchen …");
  const facetten = (
    <>
      {(filter || []).map((f) => <FilterReihe key={f.id} nav={nav} f={f} />)}
      {gruppen && gruppen.length > 0 && <GruppenReihe nav={nav} gruppen={gruppen} />}
      {kinder}
    </>);
  const leerZeigen = leer != null && zaehler && Number(zaehler.treffer) === 0;
  return (
    <div className="fsearch modnav no-print" data-modnav="kopf" data-modul={nav.modulId}>
      {suche !== false && (
        <div className="fsearch-bar" role="search">
          <span className="fsearch-ic" aria-hidden="true">{gemI("🔍")}</span>
          <input type="search" value={nav.suche || ""} placeholder={suchPh} aria-label={platzhalter} ref={suchFeld} title={suchTitel}
            onChange={(e) => nav.setSuche(e.target.value)} />
          {nav.schmal && hatFacetten && (
            <button type="button" className={"fsearch-fbtn" + (nav.sheetOffen || n ? " on" : "")}
              aria-label={tt("Filter") + (n ? `, ${n} ${tt("aktiv")}` : "")}
              aria-expanded={!!nav.sheetOffen} aria-controls={nav.sheetOffen ? id : undefined}
              onClick={() => nav.setSheetOffen(!nav.sheetOffen)}>⚙ {tt("Filter")}{n ? ` · ${n}` : ""}</button>)}
          {etwasAktiv && (
            <button type="button" className="fsearch-x" aria-label={tt("Suche und Filter zurücksetzen")}
              title={tt("Zurücksetzen")} onClick={() => nav.zuruecksetzen()}>×</button>)}
        </div>)}
      {hatFacetten && !nav.schmal && <div id={id}>{facetten}</div>}
      {hatFacetten && nav.schmal && nav.sheetOffen && (
        <div className="fsearch-facets" id={id} role="dialog" aria-modal="true" aria-label={tt("Filter")} ref={blattFokus}
          style={{ flexDirection: "column", alignItems: "stretch" }}>
          {facetten}
          <button type="button" className="btn-ghost" data-modnav="fertig" onClick={() => nav.setSheetOffen(false)}>{tt("Fertig")}</button>
        </div>)}
      {(kw || zaehler) && (
        <div className="wm-head" style={{ margin: "var(--sp-2) 0 0" }}>
          {kw && <KwSchalter nav={nav} onKw={onKw} />}
          {zaehler && <span className="wm-found" aria-live="polite">{zaehlerText(zaehler)}</span>}
        </div>)}
      {leerZeigen && (
        <div className="empty" role="status" style={{ marginTop: "var(--sp-3)" }}>
          <span className="empty-ic" aria-hidden="true">🔎</span>
          {typeof leer === "string" ? tt(leer) : leer}
          {etwasAktiv && <span className="empty-grund">{tt("Suche oder Filter schließen alles aus.")}</span>}
          {etwasAktiv && (
            <button type="button" className="btn-ghost" style={{ marginTop: "var(--sp-2)" }}
              onClick={() => nav.zuruecksetzen()}>{tt("Filter zurücksetzen")}</button>)}
        </div>)}
    </div>);
}

/** Une groupe (Baustelle, KW, …) avec son nom et son compteur, à la forme de la maison. */
export function ModulGruppe({ schluessel, titel, anzahl = 0, einheit = ["Eintrag", "Einträge"], children = null }) {
  return (
    <section className="card ze-gruppe" data-gruppe={schluessel ?? titel} data-modnav="gruppe">
      <div className="card-kopf ze-gruppe-kopf">
        <span className="ze-gruppe-name">{titel}</span>
        <span className="n">{`${zahlDe(anzahl)} ${einheitFuer(anzahl, einheit)}`.trim()}</span>
      </div>
      {children}
    </section>);
}
