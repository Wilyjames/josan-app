// ============================================================
//  ZWILLING · QV-2 « MEIN TEIL DES NETZES » (M10, 03.12 ; clé client zwilling:qv2_entlastung_1203). Monté par « Meine
//  Ablauf-Schritte » (Mein Tagesbericht) pour un profil Büro HORS Leitung, clé AN seulement (zwillingQv2.qvLesenHier).
//  EN LECTURE : une phrase, trois nombres, « Probleme », « Läuft gerade », les propositions qui attendent la GF. AUCUN bouton.
//  UNE lecture au montage, après le premier rendu, en parallèle : netz_leitstand (le serveur filtre : Einsatzleitung la
//  partie planning, chaque Abteilung ses fonctions ; Büro sans fonction → 42501 → rien n'est montré) et le Stamm (les noms
//  des fonctions ; illisible : les noms lisibles des ids). Une autre erreur (55000 clé serveur éteinte, réseau) : « nicht
//  gelesen », jamais « en ordre ». Rien n'est écrit. Styles : classes existantes (tb-ablauf…) et jetons du thème.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { istFehler, tagesberichtRepository } from "../repository.js"; import { stammFuerNetzLesen } from "../netzLesenStamm.js";   // fix:netz_lesen_ohne_stamm_1213 (Z1, 13.12)
import { netzRepository } from "../netzVorschlaege.js";
import { qvSicht, QV_TEXT } from "../qvLesen.js";

const RAND = Object.freeze({
  gruen: { borderInlineStartColor: "var(--st-ok)" },
  orange: { borderInlineStartColor: "var(--st-warn)" },
  rot: { borderInlineStartColor: "var(--st-gefahr)" },
});
const FARBE = Object.freeze({ gruen: "var(--st-ok)", orange: "var(--st-warn)", rot: "var(--st-gefahr)" });
const S = Object.freeze({
  banner: { display: "grid", gap: "var(--sp-2)", minWidth: 0, padding: "var(--sp-3) var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", overflowWrap: "anywhere" },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)", lineHeight: 1.35 },
  zahlen: { display: "grid", gap: "var(--sp-2)", gridTemplateColumns: "repeat(auto-fit, minmax(72px, 1fr))", minWidth: 0 },
  zahl: { display: "grid", gap: "2px", justifyItems: "start", minWidth: 0 },
  wert: { fontSize: "var(--t-titel)", fontWeight: "var(--fw-zahl)", lineHeight: 1.05, color: "var(--tinte)" },
  klein: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tinte)", lineHeight: 1.45, fontWeight: 600 },
});

/** @param {{ repo?: object, stamm?: object, start?: { leitstand?, funktionen? } | null }} props — `start` : bancs. */
export default function NetzQvLesen({ repo = netzRepository, stamm = tagesberichtRepository, start = null } = {}) {
  // undefined : pas encore lu (rien n'est montré) ; "verboten" : 42501 (Büro sans fonction : rien) ; null : illisible ; sinon la réponse
  const [roh, setRoh] = useState(() => (start && "leitstand" in start ? start.leitstand : undefined));
  const [funktionen, setFunktionen] = useState(() => (start && Array.isArray(start.funktionen) ? start.funktionen : []));
  useEffect(() => {
    if (start) return undefined;
    let lebt = true;
    const lesen = (f) => Promise.resolve().then(f).catch(() => ({ fehler: "x", code: null }));
    Promise.all([lesen(() => repo.leitstand()), lesen(() => stammFuerNetzLesen(stamm))]).then(([l, s]) => {
      if (!lebt) return;
      if (!istFehler(s) && s && Array.isArray(s.funktionen)) setFunktionen(s.funktionen);
      setRoh(istFehler(l) ? (String(l.code || "") === "42501" ? "verboten" : null) : l);
    });
    return () => { lebt = false; };
  }, [repo, stamm, start]);

  if (roh === undefined || roh === "verboten") return null;
  const sicht = qvSicht(roh, { funktionen });
  if (!sicht) {
    return (
      <section className="tb-ablauf" aria-label={tt(QV_TEXT.titel)} data-anker="tagesbericht.netz.qv">
        <p className="tb-hinweis" role="status" data-qv-nicht-gelesen="">{tt(QV_TEXT.nicht_gelesen)}</p>
      </section>);
  }
  const zahl = (wert, text) => <div style={S.zahl}><span style={S.wert}>{wert}</span><span style={S.klein}>{tt(text)}</span></div>;
  const zeilen = (xs, mehr) => (
    <ul className="tb-ablauf-schritte">
      {xs.map((x) => <li key={x.key} className="tb-ablauf-schritt" style={RAND[x.farbe]} data-farbe={x.farbe}>{x.text}</li>)}
      {mehr ? <li className="tb-ablauf-name">{tt(QV_TEXT.weitere)}: {mehr}</li> : null}
    </ul>);
  return (
    <section className="tb-ablauf" aria-label={tt(QV_TEXT.titel)} data-anker="tagesbericht.netz.qv">
      <div className="tb-ablauf-kopf"><h3>{tt(QV_TEXT.titel)}</h3></div>
      <p className="tb-hinweis">{tt(sicht.profil)} {tt(QV_TEXT.nur_lesen)}</p>
      {!sicht.gelesen ? <p className="tb-fehler" role="alert">{tt(QV_TEXT.unvollstaendig)}</p> : null}
      <div style={{ ...S.banner, borderInlineStart: `8px solid ${FARBE[sicht.farbe]}` }} role="status" data-qv="status" data-farbe={sicht.farbe}>
        <p style={S.satz} data-qv-satz="">{tt(sicht.satz)}</p>
        <div style={S.zahlen} aria-hidden="true">
          {zahl(sicht.zahlen.laufend, "Laufend")}
          {zahl(sicht.zahlen.verspaetet, "Verspätet")}
          {zahl(sicht.zahlen.blockiert, "Blockiert")}
        </div>
      </div>
      {sicht.probleme.length ? <><div className="tb-ablauf-name">{tt(QV_TEXT.probleme)} ({sicht.probleme.length + sicht.mehrProbleme})</div>
        {zeilen(sicht.probleme, sicht.mehrProbleme)}</> : null}
      {sicht.laufen.length ? <><div className="tb-ablauf-name">{tt(QV_TEXT.laufen)} ({sicht.laufen.length + sicht.mehrLaufen})</div>
        {zeilen(sicht.laufen, sicht.mehrLaufen)}</> : null}
      {sicht.vorschlaege ? <p className="tb-hinweis" data-qv-vorschlaege="">{tt(sicht.vorschlaege)}</p> : null}
      {sicht.imSoll ? <p className="tb-hinweis" data-qv-imsoll="">{tt(sicht.imSoll)}</p> : null}
    </section>
  );
}
