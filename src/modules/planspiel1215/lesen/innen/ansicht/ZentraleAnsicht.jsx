// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — E6 : LA VUE DU QUARTIER « AUTOPILOT / VERNETZUNG » (clé planspiel:quartier_autopilot_1218, AUS).
//  Rend la sortie de lesen/zentrale.js#lesenZentrale, en lecture seule :
//   · sans `auswahl` : DEUX bandes séparées, jamais mêlées — « Eingestellt » (ce qui est réglé : Bereiche, Stopp, Schutz-Regler,
//     Lohn manuell) puis « Getan » (ce que le Zwilling a fait : offen, ausgeführt, abgelehnt, Fehler, zurückgenommen) ;
//     chaque bande a son titre, son trait (plein pour le réglé, double pour le fait) et sa propre tuile ;
//   · avec `auswahl` (« quartier:eingestellt » ou « quartier:getan ») : l'intérieur, dessiné par InnenAnsicht.
//  Aucun hook, aucun état, aucune écriture. L'hôte (PLANSPIEL, host/**) tient l'auswahl et lit la clé.
//  PROPS : zentrale (sortie de lesenZentrale), auswahl, onAuswahl(id|null), onZiel(ziel), onZurueck(), pfad, thema, nacht, aktionen,
//          anker, filter (passés à InnenAnsicht : ex. filter { element: "ap.geld" } met en avant bereich:geld).
// ============================================================
import InnenAnsicht, { kwText, datumText } from "./InnenAnsicht.jsx";
import { innenCss } from "./stil.js";   import { knopfGrund } from "../../../../../lib/fixKnopfGrund1220.js";   /* fix:knopf_grund_1220 (AUS : à l'octet) */

export { QUARTIER_AUTOPILOT_SCHALTER } from "../../zentrale.js";

const NG = "nicht gelesen";
const TON = { ok: "var(--pi-ok)", warn: "var(--pi-warn)", gefahr: "var(--pi-gefahr)", neutral: "var(--pi-leise)" };
const ZEILEN = {
  eingestellt: [["laeuft", "läuft", "▶", "ok"], ["teilweise", "teilweise gestoppt", "◐", "warn"], ["gestoppt", "gestoppt", "■", "gefahr"]],
  getan: [["heute", "heute angelegt", "◷", "neutral"], ["offen", "offen", "…", "warn"], ["ausgefuehrt", "ausgeführt", "✓", "ok"],
    ["abgelehnt", "abgelehnt", "✕", "neutral"], ["fehler", "Fehler", "!", "gefahr"], ["rueckgaengig", "zurückgenommen", "↶", "neutral"]],
};
const UNTER = {
  eingestellt: "Was geregelt ist: Selbstständigkeit je Bereich, Stopp, Schutz-Regler. Lohn bleibt manuell.",
  getan: "Was der Zwilling getan hat: Aufträge, ausgeführt nur mit Datum der Ausführung.",
};
const istZahl = (v) => typeof v === "number" && Number.isFinite(v);

function Kachel({ q, onAuswahl }) {
  const z = q.zaehler;
  const zeilen = ZEILEN[q.seite] || [];
  const schlimmst = !z ? "neutral" : z.gestoppt || z.fehler ? "gefahr" : z.teilweise || z.offen ? "warn" : z.laeuft || z.ausgefuehrt ? "ok" : "neutral";
  const anzahl = q.innen && Array.isArray(q.innen.objekte) ? q.innen.objekte.length : null;
  const inhalt = (
    <>
      <span className="pi-art">{q.seite === "getan" ? "Getan" : "Eingestellt"}</span>
      <h3>{q.seite === "getan" ? "Aufträge des Zwillings" : "Regler und Stufen"}</h3>
      {!q.darf ? <span className="pi-zustand" data-ton="neutral"><span aria-hidden="true">· </span>nicht freigegeben</span> : (
        <>
          {istZahl(anzahl) && <span className="pi-k">{anzahl} {q.seite === "getan" ? (anzahl === 1 ? "Auftrag" : "Aufträge") : "Einträge"}</span>}
          {z ? (
            <ul className="pi-schritte" aria-label={q.seite === "getan" ? "Taten" : "Einstellungen"}>
              {zeilen.filter(([k]) => istZahl(z[k]) && (z[k] > 0 || k === "heute")).map(([k, wort, icon, ton]) => (
                <li key={k} className="pi-schritt" style={{ color: TON[ton], borderColor: TON[ton] }}><span aria-hidden="true">{icon} </span>{z[k]} {wort}</li>
              ))}
            </ul>
          ) : q.fehlt ? <span className="pi-k">{q.fehlt}</span> : null}
        </>
      )}
    </>
  );
  const stil = { "--pi-z": TON[schlimmst] };
  if (!q.darf || typeof onAuswahl !== "function") return <article className="pi-karte" style={stil} aria-disabled={q.darf ? undefined : "true"}>{inhalt}</article>;
  return (
    <button type="button" className="pi-karte pi-kachel" style={stil} onClick={() => onAuswahl(q.id)} aria-label={`${q.titel} öffnen`}>
      {inhalt}
    </button>
  );
}

const CSS = ".pi-innen .pi-kachel{font:inherit;text-align:left;cursor:pointer;color:inherit;min-height:2.75rem}"
  + ".pi-innen .pi-kachel:hover{border-color:var(--pi-akzent)}.pi-innen .pi-kachel:focus-visible{outline:.1875rem solid var(--pi-akzent);outline-offset:.125rem}"
  + ".pi-innen .pi-seiten{display:grid;gap:1rem;grid-template-columns:1fr}@media (min-width:60rem){.pi-innen .pi-seiten{grid-template-columns:1fr 1fr}}"
  + ".pi-innen .pi-seite{border-radius:1rem;padding:.75rem 1rem 1rem;border:1px solid var(--pi-ln)}"
  + ".pi-innen .pi-seite[data-seite=eingestellt]{border-left:.375rem solid var(--pi-akzent)}"
  + ".pi-innen .pi-seite[data-seite=getan]{border-left:.375rem double var(--pi-ok)}"
  + ".pi-innen .pi-seite h2{margin:.25rem 0}.pi-innen .pi-seite>p{margin:0 0 .75rem;color:var(--pi-leise)}";

export default function ZentraleAnsicht({ zentrale, auswahl = null, onAuswahl, onZiel, onZurueck, pfad = [], thema, nacht = false, aktionen = null, anker = null, filter = null, standZusatzFuer = null }) {
  const R = zentrale && typeof zentrale === "object" ? zentrale : { quartiere: [], stand: {} };
  const liste = Array.isArray(R.quartiere) ? R.quartiere : [];
  const gewaehlt = auswahl ? liste.find((q) => q.id === auswahl) : null;
  const basisPfad = pfad.length ? pfad : [{ titel: "Stadt", ziel: "stadt" }, { titel: "Autopilot", ziel: "zentrale" }];
  if (gewaehlt) {
    const innen = gewaehlt.innen && !gewaehlt.innen.verweigert ? gewaehlt.innen : { verweigert: true };
    const letzt = basisPfad[basisPfad.length - 1];
    return <InnenAnsicht innen={innen} pfad={[...basisPfad.slice(0, -1), { ...letzt, ziel: letzt.ziel || "zentrale" }, { titel: gewaehlt.titel }]}
      onZiel={(z) => (z === "zentrale" && typeof onAuswahl === "function" ? onAuswahl(null) : typeof onZiel === "function" ? onZiel(z) : undefined)}
      onZurueck={typeof onAuswahl === "function" ? () => onAuswahl(null) : onZurueck} thema={thema} nacht={nacht} aktionen={aktionen} anker={anker} filter={filter} standZusatz={typeof standZusatzFuer === "function" ? standZusatzFuer(innen) : null} />;
  }
  const st = R.stand || {};
  const zurueck = typeof onZurueck === "function" ? () => onZurueck() : null;
  return (
    <section className="pi-innen" data-thema={thema === "dunkel" || thema === "hell" ? thema : undefined} data-nacht={nacht ? "" : undefined} aria-label="Autopilot und Vernetzung">
      <style>{innenCss()}</style>
      <style>{CSS}</style>
      <div className="pi-rahmen">
        <nav className="pi-leiste" aria-label="Pfad">
          <button type="button" className="pi-knopf" disabled={!zurueck} title={knopfGrund(!zurueck, "Schon auf der obersten Ebene")} aria-disabled={zurueck ? undefined : "true"} onClick={zurueck || undefined}><span aria-hidden="true">←</span> Zurück</button>
          <ol className="pi-pfad">
            {basisPfad.map((p, i) => (
              <li key={`${i}${p.titel}`} style={{ display: "contents" }}>
                {i > 0 && <span className="pi-sep" aria-hidden="true">›</span>}
                <button type="button" className="pi-krumel" aria-current={i === basisPfad.length - 1 ? "page" : undefined}
                  onClick={i < basisPfad.length - 1 && p.ziel && typeof onZiel === "function" ? () => onZiel(p.ziel) : undefined}>{p.titel}</button>
              </li>
            ))}
          </ol>
          {aktionen && <span className="pi-aktionen">{aktionen}</span>}
          <span className="pi-kw" title="Kalenderwoche der Lesung">{kwText(st.kw)}</span>
        </nav>
        <header className="pi-kopf">
          <h1>Autopilot / Vernetzung</h1>
          <p className="pi-stand">Stand: gelesen am {st.heute && st.heute !== NG ? datumText(st.heute) : NG} · nur lesen</p>
        </header>
        <div className="pi-seiten">
          {liste.map((q) => (
            <section key={q.id} className="pi-seite" data-seite={q.seite} aria-label={q.titel}>
              <h2>{q.titel}</h2>
              <p>{UNTER[q.seite] || ""}</p>
              <Kachel q={q} onAuswahl={onAuswahl} />
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
