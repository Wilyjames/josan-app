// ============================================================
//  P-WOCHENPLAN-V2-UNTEN (n°122/123, 20.12.2026) — fix:wochenplan_v2_unten_1220 : le Wochenplan s'ouvre sur le PLANNING.
//  Clé AN (et seulement « an ») : le relais du Wochenplan (planHost#PlanZwilling, rendu par App.jsx JUSTE AVANT la racine du
//  planning `.dispo-plan[data-anker="plan"]`) ne rend plus la pile V2 au-dessus ; il pose un repère invisible et monte UNE
//  section « Analyse der Woche » (portail React) dans un conteneur placé juste APRÈS la racine du planning — App.jsx et
//  PlanEdit ne sont pas touchés (épinglés). Section fermée par défaut : RIEN n'est monté, donc rien n'est lu ni calculé.
//  Ouverte : chaque bloc est replié (titre + compteur) et n'est monté, donc calculé, qu'à son ouverture. Les composants sont
//  ceux d'hier, inchangés (aucun calcul changé, rien supprimé). Sans planning trouvé : la section reste à sa place, fermée.
//  Clé absente ou ≠ « an » : planHost rend exactement l'élément d'hier.
// ============================================================
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { planNach } from "./wochenplanUnten1220Schalter.js";
import { PlanZwilling as PlanZwillingHeute } from "../../zwillingRegler/verhalten/AppZwilling.jsx";
import { v2WochenplanAn } from "./schalter.js";
import { V2WochenplanBand } from "./V2WochenplanBand.jsx";
import { v2TerrainLeitungDazu } from "./terrain/V2TerrainLeitung.jsx";
import { terrainAn } from "./terrain/schalter.js";
import { libellenAn } from "./libellen/schalter.js";
import { PlanMitAbdeckung } from "./libellen/PlanAbdeckung.jsx";

/** Les blocs : la pile d'hier de planHost (Terrain, bande V2, Libellen/Zwilling), dans le même ordre, chacun appelé à son ouverture. */
const bloeckeFuer = (p) => [
  ...(terrainAn() ? [{ k: "heute", titel: "Heute auf den Baustellen", el: () => v2TerrainLeitungDazu(null, { ort: "plan" }), zaehlen: "[data-verdikt-karte]" }] : []),
  ...(v2WochenplanAn() ? [{ k: "verdikt", titel: "Wochenplan · Verdikt je Schicht, Nächste 24 Std., Prognosen, Neue Baustelle", el: () => <V2WochenplanBand />, zaehlen: "tr[data-engagement]" }] : []),
  { k: "hinweise", titel: "Hinweise und Nach Tag aufteilen", el: () => (libellenAn() ? <PlanMitAbdeckung {...p} /> : <PlanZwillingHeute {...p} />), zaehlen: "[data-anker] > summary, .zw-befund, li" },
];

/** Un bloc : `titel`, `el()` (le composant d'hier, appelé seulement à l'ouverture), `zaehlen` (sélecteur du compteur). */
function Block({ b }) {
  const [auf, setAuf] = useState(false);
  const [zahl, setZahl] = useState(null);
  const koerper = useRef(null);
  useEffect(() => {
    if (!auf) return undefined;
    const zaehlen = () => { if (koerper.current) setZahl(koerper.current.querySelectorAll(b.zaehlen).length); };
    zaehlen();
    const mo = typeof MutationObserver === "function" && koerper.current ? new MutationObserver(zaehlen) : null;
    if (mo) mo.observe(koerper.current, { childList: true, subtree: true });
    return () => { if (mo) mo.disconnect(); };
  }, [auf, b.zaehlen]);
  return (
    <div className="dispo-falte" data-anker="wochenplan.analyse.block" data-block={b.k}>
      <button type="button" className="dispo-falte-kopf" aria-expanded={auf} onClick={() => setAuf((x) => !x)} data-anker="wochenplan.analyse.block.kopf"
        style={{ width: "100%", display: "flex", alignItems: "center", gap: ".5rem", background: "none", border: 0, padding: ".625rem 0", textAlign: "left", cursor: "pointer", font: "inherit", color: "inherit" }}>
        <span className="dispo-falte-titel" style={{ flex: "1 1 auto" }}>{tt(b.titel)}</span>
        <span className="dispo-falte-zahl" data-anker="wochenplan.analyse.block.zahl">{zahl == null ? tt("nicht berechnet") : zahl}</span>
        <span className="dispo-falte-pfeil" aria-hidden="true">{auf ? "▾" : "›"}</span>
      </button>
      {auf ? <div ref={koerper} className="dispo-falte-koerper" data-anker="wochenplan.analyse.block.koerper">{b.el()}</div> : null}
    </div>
  );
}

function Analyse({ bloecke }) {
  const [offen, setOffen] = useState(false);
  return (
    <section className="wp-analyse no-print" data-anker="wochenplan.analyse" aria-label={tt("Analyse der Woche")} style={{ margin: "var(--sp-4, 1rem) 0" }}>
      <button type="button" className="btn-ghost" aria-expanded={offen} onClick={() => setOffen((o) => !o)} data-anker="wochenplan.analyse.knopf"
        style={{ width: "100%", fontSize: "var(--fs-sm, .875rem)" }}>
        {offen ? tt("Analyse der Woche schließen") : tt("Analyse der Woche öffnen")}
      </button>
      {offen ? <div className="dispo-falten" data-anker="wochenplan.analyse.bloecke">{bloecke.map((b) => <Block key={b.k} b={b} />)}</div> : null}
    </section>
  );
}

/** Le repère (à la place d'hier) et la section, sous le planning. */
export function AnalyseUnten({ p }) {
  const anker = useRef(null);
  const [ort, setOrt] = useState(undefined);   // undefined : pas encore cherché ; null : pas de planning → sur place ; élément : sous le planning
  useLayoutEffect(() => {
    const a = anker.current;
    const eltern = a && a.parentNode;
    if (!eltern) { setOrt(null); return undefined; }
    const host = document.createElement("div");
    host.setAttribute("data-anker", "wochenplan.analyse-ort");
    const setzen = () => {
      const p = planNach(a);
      if (!p) { if (host.parentNode) host.remove(); setOrt(null); return; }
      if (p.nextSibling !== host) eltern.insertBefore(host, p.nextSibling);
      setOrt(host);
    };
    setzen();
    const mo = typeof MutationObserver === "function" ? new MutationObserver(setzen) : null;   // React remonte le planning : la section le suit
    if (mo) mo.observe(eltern, { childList: true });
    return () => { if (mo) mo.disconnect(); host.remove(); };
  }, []);
  const sektion = <Analyse bloecke={bloeckeFuer(p)} />;
  return <><span ref={anker} hidden data-anker="wochenplan.analyse-anker" />{ort ? createPortal(sektion, ort) : ort === null ? sektion : null}</>;
}
