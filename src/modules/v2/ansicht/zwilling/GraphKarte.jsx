// ============================================================
//  V2 · ÉCRANS · I13 C2-ZWILLING-GRAPHE (compte 2, 19.12.2026) · GraphKarte.jsx — le graphe SVG du mode « Karte und
//  Abhängigkeiten » (concept 10.3, l. 781), dessiné ici sans bibliothèque ni service externe. Monté par ReelModi.jsx
//  (KarteEcht) SEULEMENT sous concept:v2_zwilling_graphe_1219 ; AUS : la liste de C2-ZWILLING-REEL, à l'octet.
//  Le graphe s'ouvre sur un objet (le lieu le plus mal en point), montre ses dépendances proches et sa prochaine
//  conséquence ; choisir un voisin développe le chemin. Chaque nœud est atteignable au clavier (Tab), Entrée / Espace le
//  choisit, et son étiquette annonce sa conséquence. La liste accessible reste à un geste (bascule Graph | Liste).
//  Rien n'est écrit, rien n'est envoyé. Jamais une ville ni une adresse de Mitarbeiter (graph.js n'en reçoit pas).
// ============================================================
import { useMemo, useRef, useState } from "react";
import { tt } from "../../../../i18n.js";
import { graphDaten, graphLayout, nachbarn, startKnoten, knotenAnsage, artWort, ZUSTAND_WORT, MASS } from "./graph.js";

export const V2G_CSS = `
.v2g-schalter{display:flex;flex-wrap:wrap;gap:.375rem}
.v2g-schalter button{min-height:2.75rem;min-width:2.75rem;padding:0 1rem;border:1px solid var(--linie);border-radius:62.5rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer}
.v2g-schalter button[aria-pressed=true]{border-color:var(--akzent-tx);background:var(--akzent-tx);color:var(--flaeche);font-weight:700}
.v2g-schalter button:focus-visible,.v2g-nachbar:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}
.v2g-rahmen{overflow-x:auto;min-width:0;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
.v2g-svg{display:block;width:100%;min-width:30rem;max-width:46rem;height:auto}
.v2g-kante{fill:none;stroke:var(--linie);stroke-width:1.5}
.v2g-kante[data-nah]{stroke:var(--tx-muted);stroke-width:2.5}
.v2g-knoten{cursor:pointer;outline:none}
.v2g-knoten rect{fill:var(--flaeche);stroke:var(--linie);stroke-width:1.5}
.v2g-knoten[data-nah] rect{stroke:var(--akzent-tx);stroke-width:2}
.v2g-knoten[aria-pressed=true] rect{stroke:var(--akzent-tx);stroke-width:3.5}
.v2g-knoten[data-zustand=nicht_moeglich] rect{stroke-dasharray:6 3}
.v2g-knoten:focus-visible rect{stroke:var(--fokus,var(--akzent-tx));stroke-width:4}
.v2g-name{fill:var(--tinte);font-weight:700}
.v2g-unter{fill:var(--tinte)}
.v2g-spalte{fill:var(--tinte);font-weight:700}
.v2g-fokus{display:flex;flex-direction:column;gap:.375rem;padding:.75rem 1rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--flaeche)}
.v2g-fokus p{overflow-wrap:anywhere}
.v2g-nachbarn{display:flex;flex-wrap:wrap;gap:.375rem}
.v2g-nachbar{min-height:2.75rem;padding:0 .875rem;border:1px solid var(--linie);border-radius:62.5rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);cursor:pointer;overflow-wrap:anywhere}
`;   // tailles du texte SVG : attribut fontSize en unités de la viewBox (le SVG se met à l'échelle)

const kurz = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** La bascule Graph | Liste (deux boutons, aria-pressed). */
export function GraphListeSchalter({ ansicht, setzen }) {
  return (
    <div className="v2g-schalter" role="group" aria-label={tt("Darstellung")} data-graph-schalter="">
      <button type="button" aria-pressed={ansicht === "graph"} data-ansicht="graph" onClick={() => setzen("graph")}>{tt("Graph")}</button>
      <button type="button" aria-pressed={ansicht === "liste"} data-ansicht="liste" onClick={() => setzen("liste")}>{tt("Liste")}</button>
    </div>
  );
}

/** Le graphe d'une Karte (karteEcht, déjà filtrée). */
export function GraphAnsicht({ k }) {
  const layout = useMemo(() => graphLayout(graphDaten(k)), [k]);
  const [wahl, setWahl] = useState(null);
  const svgRef = useRef(null);   // I24 (relecture, B-G2) : pour rendre le focus au nœud choisi depuis le panneau des voisins
  const fokus = wahl && layout.knoten.some((n) => n.id === wahl) ? wahl : startKnoten(layout);
  if (!layout.knoten.length) return <p className="v2e-leise" data-graph="leer">{tt("Kein Ort mit diesem Filter.")}</p>;
  const nah = new Set(nachbarn(layout, fokus).map((n) => n.id));
  const f = layout.knoten.find((n) => n.id === fokus);
  const titel = { start: tt("Startpunkte"), ort: tt("Baustellen"), ressource: tt("Ressourcen") };
  const spaltenX = { start: MASS.rand, ort: MASS.rand + MASS.breite + MASS.abstandX, ressource: MASS.rand + 2 * (MASS.breite + MASS.abstandX) };
  const kopf = 24;
  // le bouton du voisin disparaît (un nœud n'est pas son propre voisin) : le focus passe au nœud du graphe, toujours là
  const zumKnoten = (id) => { const g = svgRef.current ? [...svgRef.current.querySelectorAll("[data-knoten]")].find((x) => x.getAttribute("data-knoten") === id) : null; if (g && g.focus) g.focus(); };
  const taste = (id) => (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setWahl(id); } };
  return (
    <div className="v2e-stapel" data-graph="" data-fokus={fokus}>
      <div className="v2g-rahmen">
        <svg ref={svgRef} className="v2g-svg" viewBox={`0 0 ${layout.breite} ${layout.hoehe + kopf}`} role="group" aria-label={tt("Graph der Orte und Abhängigkeiten")} data-graph-svg="">
          {Object.entries(titel).map(([s, t]) => <text key={s} className="v2g-spalte" fontSize={13} x={spaltenX[s]} y={17} aria-hidden="true">{t}</text>)}
          <g transform={`translate(0 ${kopf})`}>
            <g aria-hidden="true">
              {layout.kanten.map((e) => {
                const mx = Math.round((e.x1 + e.x2) / 2);
                const beruehrt = e.von === fokus || e.nach === fokus;
                return <path key={e.id} className="v2g-kante" data-kante={e.id} data-nah={beruehrt ? "" : undefined} d={`M${e.x1} ${e.y1}C${mx} ${e.y1} ${mx} ${e.y2} ${e.x2} ${e.y2}`} />;
              })}
            </g>
            {layout.knoten.map((n) => (
              <g key={n.id} className="v2g-knoten" role="button" tabIndex={0} aria-pressed={n.id === fokus} aria-label={tt(knotenAnsage(layout, n))}
                data-knoten={n.id} data-zustand={n.zustand || "nicht_gelesen"} data-nah={nah.has(n.id) ? "" : undefined}
                transform={`translate(${n.x} ${n.y})`} onClick={() => setWahl(n.id)} onKeyDown={taste(n.id)}>
                <rect width={n.w} height={n.h} rx={10} />
                <text className="v2g-name" fontSize={15} x={10} y={23} aria-hidden="true">{kurz(n.name, 15)}</text>
                <text className="v2g-unter" fontSize={13} x={10} y={43} aria-hidden="true">{tt(ZUSTAND_WORT[n.zustand] || "nicht gelesen")}</text>
              </g>
            ))}
          </g>
        </svg>
      </div>
      <div className="v2g-fokus" aria-live="polite" data-graph-fokus={fokus}>
        <p><b>{f.name}</b> ({tt(artWort(f))}) · {tt(ZUSTAND_WORT[f.zustand] || "nicht gelesen")}</p>
        {f.art === "ort" ? <p className="v2e-leise">{tt("Adresse")}: {f.adresse === "nicht gelesen" ? <span className="v2e-ng">{tt("nicht gelesen")}</span> : f.adresse}</p> : null}
        {f.art === "unterkunft" ? <p className="v2e-leise">{tt("Fahrt")}: {tt(f.fahrt || "nicht gelesen")}</p> : null}
        <p data-folge=""><b>{tt("Nächste Folge")}:</b> {tt(f.folge || "nicht gelesen")}</p>
        {f.art === "ort" && (f.fahrzeugeText || f.startText) ? <p className="v2e-leise" data-graph-hinweis="">{[f.fahrzeugeText, f.startText].filter(Boolean).map(tt).join(" · ")}</p> : null}
        <p className="v2e-leise">{tt("Abhängigkeiten")} ({nah.size}) — {tt("wählen, um den Weg weiter aufzuklappen")}:</p>
        <div className="v2g-nachbarn">
          {nachbarn(layout, fokus).map((n) => <button key={n.id} type="button" className="v2g-nachbar" data-nachbar={n.id} onClick={() => { setWahl(n.id); zumKnoten(n.id); }}>{n.name} ({tt(artWort(n))})</button>)}
        </div>
      </div>
    </div>
  );
}
