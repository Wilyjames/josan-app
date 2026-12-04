// ============================================================
//  NETZ · T11 « DAS COCKPIT FÜR ALLE » (M10-A10, 04.12 ; clé netz:cockpit_alle_1204). Monté par « Meine Ablauf-Schritte »
//  (Mein Tagesbericht) pour un profil Büro HORS Leitung, clé AN seulement (cockpitAlle.cockpitAlleHier) — à la place de
//  « Mein Teil des Netzes » (QV-2), qu'il contient et complète.
//  EN LECTURE : la phrase d'état du réseau, trois nombres (Heute erledigt · Wartet auf dich · Probleme), « Probleme »,
//  « Läuft gerade » avec l'avancement, les propositions qui attendent la Geschäftsführung. AUCUN bouton, AUCUN lien.
//  UNE lecture au montage, après le premier rendu, en parallèle : netz_cockpit_teil (le serveur filtre : Einsatzleitung la
//  partie planning, chaque Abteilung sa part ; Büro sans fonction → 42501 → rien n'est montré) et le Stamm (les noms des
//  fonctions ; illisible : les noms lisibles des ids). Une autre erreur (55000 clé serveur éteinte, réseau) : « nicht
//  gelesen », jamais « en ordre ». Rien n'est écrit. Styles : classes existantes (tb-ablauf…) et jetons du thème.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { istFehler, tagesberichtRepository } from "../repository.js";
import { cockpitAlleRepository, cockpitTeilSicht, COCKPIT_ALLE_TEXT as T } from "../cockpitAlle.js";

const RAND = Object.freeze({
  gruen: { borderInlineStartColor: "var(--st-ok)" },
  orange: { borderInlineStartColor: "var(--st-warn)" },
  rot: { borderInlineStartColor: "var(--st-gefahr)" },
});
const FARBE = Object.freeze({ ok: "var(--st-ok)", warn: "var(--st-warn)", neutral: "var(--linie)" });
const S = Object.freeze({
  banner: { display: "grid", gap: "var(--sp-2)", minWidth: 0, padding: "var(--sp-3) var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", overflowWrap: "anywhere" },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)", lineHeight: 1.35 },
  zahlen: { display: "grid", gap: "var(--sp-2)", gridTemplateColumns: "repeat(auto-fit, minmax(72px, 1fr))", minWidth: 0 },
  zahl: { display: "grid", gap: "2px", justifyItems: "start", minWidth: 0 },
  wert: { fontSize: "var(--t-titel)", fontWeight: "var(--fw-zahl)", lineHeight: 1.05, color: "var(--tinte)" },
  klein: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45, fontWeight: 600 },
  zeile: { display: "grid", gap: "var(--sp-1)", minWidth: 0, overflowWrap: "anywhere" },
  balken: { display: "block", height: "6px", minWidth: 0, background: "var(--linie)", borderRadius: "var(--r2)", overflow: "hidden" },
  voll: { display: "block", height: "100%", background: "var(--st-ok)" },
});

/** @param {{ meineOffen?: number|null, repo?: object, stamm?: object, start?: { teil?, funktionen? } | null }} props — `start` : bancs. */
export default function NetzCockpitLesen({ meineOffen = null, repo = cockpitAlleRepository, stamm = tagesberichtRepository, start = null } = {}) {
  // undefined : pas encore lu (rien n'est montré) ; "verboten" : 42501 (Büro sans fonction : rien) ; null : illisible ; sinon la réponse
  const [roh, setRoh] = useState(() => (start && "teil" in start ? start.teil : undefined));
  const [funktionen, setFunktionen] = useState(() => (start && Array.isArray(start.funktionen) ? start.funktionen : []));
  useEffect(() => {
    if (start) return undefined;
    let lebt = true;
    const lesen = (f) => Promise.resolve().then(f).catch(() => ({ fehler: "x", code: null }));
    Promise.all([lesen(() => repo.teil()), lesen(() => stamm.stammLesen())]).then(([c, s]) => {
      if (!lebt) return;
      if (!istFehler(s) && s && Array.isArray(s.funktionen)) setFunktionen(s.funktionen);
      setRoh(istFehler(c) ? (String(c.code || "") === "42501" ? "verboten" : null) : c);
    });
    return () => { lebt = false; };
  }, [repo, stamm, start]);

  if (roh === undefined || roh === "verboten") return null;
  const sicht = cockpitTeilSicht(roh, { funktionen, meineOffen });
  if (!sicht) {
    return (
      <section className="tb-ablauf" aria-label={tt(T.titel)} data-anker="tagesbericht.netz.cockpit_alle">
        <p className="tb-hinweis" role="status" data-cockpit-alle-nicht-gelesen="">{tt(T.nicht_gelesen)}</p>
      </section>);
  }
  const zahl = (wert, text, daten) => <div style={S.zahl} data-cockpit-alle-zahl={daten}><span style={S.wert}>{wert}</span><span style={S.klein}>{tt(text)}</span></div>;
  const zeilen = (xs, mehr) => (
    <ul className="tb-ablauf-schritte">
      {xs.map((x) => (
        <li key={x.key} className="tb-ablauf-schritt" style={{ ...S.zeile, ...RAND[x.farbe] }} data-farbe={x.farbe}>
          <span>{x.text}</span>
          {x.gesamt ? <span style={S.klein} data-cockpit-alle-fortschritt="">{tt(x.fortschritt)}</span> : null}
          {x.gesamt ? <span style={S.balken} aria-hidden="true"><span style={{ ...S.voll, width: `${x.anteil}%` }} /></span> : null}
        </li>))}
      {mehr ? <li className="tb-ablauf-name">{tt(T.weitere)}: {mehr}</li> : null}
    </ul>);
  const wartet = sicht.zahlen.wartet === null ? "–" : sicht.zahlen.wartet;
  return (
    <section className="tb-ablauf" aria-label={tt(T.titel)} data-anker="tagesbericht.netz.cockpit_alle">
      <div className="tb-ablauf-kopf"><h3>{tt(T.titel)}</h3></div>
      <p className="tb-hinweis">{tt(sicht.profil)} {tt(T.nur_lesen)}</p>
      {!sicht.gelesen ? <p className="tb-fehler" role="alert">{tt(T.unvollstaendig)}</p> : null}
      <div style={{ ...S.banner, borderInlineStart: `8px solid ${FARBE[sicht.farbe]}` }} role="status" data-cockpit-alle="status" data-status={sicht.status}>
        <p style={S.satz} data-cockpit-alle-satz="">{tt(sicht.satz)}</p>
        <div style={S.zahlen}>
          {zahl(sicht.zahlen.erledigt, T.heute_erledigt, "erledigt")}
          {zahl(wartet, T.wartet, "wartet")}
          {zahl(sicht.zahlen.probleme, T.probleme, "probleme")}
        </div>
        {sicht.zahlen.wartet === null ? <p style={S.klein}>{tt(T.wartet)}: {tt(T.wartet_unbekannt)}</p> : null}
      </div>
      {sicht.probleme.length ? <><div className="tb-ablauf-name">{tt(T.probleme)} ({sicht.probleme.length + sicht.mehrProbleme})</div>
        {zeilen(sicht.probleme, sicht.mehrProbleme)}</> : null}
      {sicht.laufen.length ? <><div className="tb-ablauf-name">{tt(T.laufen)} ({sicht.laufen.length + sicht.mehrLaufen})</div>
        {zeilen(sicht.laufen, sicht.mehrLaufen)}</> : null}
      {sicht.vorschlaege === null ? <p className="tb-hinweis" data-cockpit-alle-vorschlaege="nicht">{tt(T.vorschlaege_nicht)}</p>
        : sicht.vorschlaege.anzahl ? <><div className="tb-ablauf-name" data-cockpit-alle-vorschlaege="">{tt(T.vorschlaege)} ({sicht.vorschlaege.anzahl})</div>
          <ul className="tb-ablauf-schritte">
            {sicht.vorschlaege.zeilen.map((v) => <li key={v.key} className="tb-ablauf-schritt">{v.text}</li>)}
            {sicht.vorschlaege.mehr ? <li className="tb-ablauf-name">{tt(T.weitere)}: {sicht.vorschlaege.mehr}</li> : null}
          </ul></> : null}
      {sicht.imSoll ? <p className="tb-hinweis" data-cockpit-alle-imsoll="">{tt(sicht.imSoll)}</p> : null}
    </section>
  );
}
