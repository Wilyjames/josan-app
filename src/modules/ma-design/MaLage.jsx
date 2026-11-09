// ============================================================
//  09.11.2026 · MA-DESIGN-2c (A 00:35Z, AUDIT DE PARITÉ, « gêne ») — « DEINE LAGE » DANS HEUTE PALETTE.
//
//  L'ancien Heute (LageMitarbeiter.jsx, panneau repliable « Deine Lage · Heute, 7 und 30 Tage ») montrait, par
//  horizon, les Schichten, ce qui reste ouvert (Kompass) et les Nachweise qui expirent, puis le compte de chaque
//  dimension (cliquable). MaHeuteTor lisait ces données sans les rendre : le panneau avait disparu. Il revient ici,
//  replié par défaut, à l'habit de la palette (carte, rangées, jetons) — mêmes données, mêmes ancres, même geste.
// ============================================================
import { tt } from "../../i18n.js";
import { LAGE_STAND, OHNE_QUELLE } from "../../lib/smart/lageMitarbeiter.js";

const MAX_PUNKTE = 3;
const deDatum = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : String(v || ""); };

function Horizont({ h }) {
  const zahlen = [];
  if (h.stand !== LAGE_STAND.NICHT_GELESEN && h.stand !== LAGE_STAND.LEER) {
    zahlen.push(`${h.schichten} ${tt(h.schichten === 1 ? "Schicht" : "Schichten")}`);
    if (h.kompass.gelesen || h.unbestaetigt) zahlen.push(`${h.offen ?? h.kompass.punkte.length} ${tt("offen")}`);
    if (!h.kompass.gelesen) zahlen.push(`${tt("Kompass")} · ${tt("nicht gemessen")}`);
    if (!h.nachweise.gelesen) zahlen.push(`${tt("Vorschau")} · ${tt("nicht gemessen")}`);
    else if (h.nachweise.liste.length) zahlen.push(`${h.nachweise.liste.length} ${tt(h.nachweise.liste.length === 1 ? "Nachweis läuft ab" : "Nachweise laufen ab")}`);
  }
  const punkte = h.stand === LAGE_STAND.NICHT_GELESEN || h.stand === LAGE_STAND.LEER ? [] : [
    ...h.kompass.punkte.slice(0, MAX_PUNKTE).map((p) => ({ k: "p" + p.id, t: tt(p.text || ""), o: p.baustelle || "", anker: "lage-ma-punkt" })),
    ...h.nachweise.liste.slice(0, MAX_PUNKTE).map((d, i) => ({ k: "n" + ((d && d.id) || i), t: tt((d && d.stueck && d.stueck.name) || "Nachweis"),
      o: d && d.stueck && d.stueck.gueltigBis ? `${tt("gültig bis")} ${deDatum(d.stueck.gueltigBis)}` : tt("Datum unbekannt"), anker: "lage-ma-nachweis" })),
  ];
  const mehr = h.stand === LAGE_STAND.OFFEN && h.kompass.punkte.length > MAX_PUNKTE ? h.kompass.punkte.length - MAX_PUNKTE : 0;
  return (
    <li className="mx-q-lage-h" data-anker="lage-ma-horizont" data-horizont={h.id}>
      <span className="mx-q-lage-hk"><b>{tt(h.wort)}</b>
        <small>{h.stand === LAGE_STAND.NICHT_GELESEN ? tt("nicht gemessen") : h.stand === LAGE_STAND.LEER ? tt("Nichts offen") : zahlen.join(" · ")}</small></span>
      {punkte.length ? <ul className="mx-q-lage-p">{punkte.map((p) => <li key={p.k} data-anker={p.anker}>{p.t}{p.o ? <span>{" · "}{p.o}</span> : null}</li>)}
        {mehr ? <li className="mx-q-lage-mehr">+{mehr}</li> : null}</ul> : null}
    </li>);
}

export default function MaLage({ lage = null, dimensionen = [], onDimension = null, imBlatt = false }) {
  if (!lage || !Array.isArray(lage.horizonte)) return null;
  const tabelle = new Map((Array.isArray(dimensionen) ? dimensionen : []).map((d) => [d && d.id, d]));
  const dims = (lage.dimensionen || []).filter((d) => d.gemessen || d.grund !== OHNE_QUELLE);
  const gruende = new Map();
  for (const d of lage.dimensionen || []) {
    if (d.gemessen || d.grund === OHNE_QUELLE) continue;
    const t = tabelle.get(d.id); const l = gruende.get(d.grund) || []; l.push(t && t.wort ? tt(t.wort) : d.id); gruende.set(d.grund, l);
  }
  const inhalt = (
      <section data-anker="lage-ma">
        <ul className="mx-q-lage-hz">{lage.horizonte.map((h) => <Horizont key={h.id} h={h} />)}</ul>
        {dims.length ? <ul className="mx-q-lage-d" aria-label={tt("Deine Lage")}>
          {dims.map((d) => {
            const t = tabelle.get(d.id) || null; const wort = t && t.wort ? tt(t.wort) : d.id;
            const z = <><span>{wort}</span>{d.gemessen ? <b>{d.anzahl}</b> : <em>{tt("nicht gemessen")}</em>}</>;
            return (<li key={d.id} data-anker="lage-ma-dimension" data-dimension={d.id} title={d.gemessen ? (t && t.satz ? tt(t.satz) : "") : tt(d.grund || "")}>
              {typeof onDimension === "function" && d.gemessen
                ? <button type="button" data-anker="lage-ma-dimension-oeffnen" onClick={() => onDimension(d.id)}>{z}</button> : z}</li>);
          })}</ul> : null}
        {[...gruende.entries()].map(([g, namen]) => <p key={g} className="mx-q-lage-g" data-anker="lage-ma-grund">{namen.join(", ")}{" · "}{tt(g || "nicht gemessen")}</p>)}
      </section>);
  // Au téléphone, dans la feuille ouverte par le menu de l'en-tête : le contenu seul, déplié.
  if (imBlatt) return <div className="mx-q-lage mx-q-lage-blatt" data-anker="start.ma.mehr">{inhalt}</div>;
  return (
    <details className="mx-card mx-q-lage" data-anker="start.ma.mehr">
      <summary><span className="mx-q-lage-t"><b>{tt("Deine Lage")}</b><small>{tt("Heute, 7 und 30 Tage")}</small></span>
        <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></summary>
      {inhalt}
    </details>);
}
