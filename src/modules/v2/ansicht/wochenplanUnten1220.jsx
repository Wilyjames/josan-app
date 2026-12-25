// ============================================================
//  P-WOCHENPLAN-V2-UNTEN (n°122/123, 20.12.2026) — fix:wochenplan_v2_unten_1220 : le Wochenplan s'ouvre sur le PLANNING.
//  Clé AN (et seulement « an ») : le relais du Wochenplan (planHost#PlanZwilling, rendu par App.jsx JUSTE AVANT la racine du
//  planning `.dispo-plan[data-anker="plan"]`) ne rend plus la pile V2 au-dessus ; il pose un repère invisible et monte UNE
//  section « Analyse der Woche » (portail React) dans un conteneur placé juste APRÈS la racine du planning — App.jsx et
//  PlanEdit ne sont pas touchés (épinglés). Chaque bloc est une ligne sous le planning (« hinweise » s'ouvre seul, 25.12.) : fermé, RIEN n'est
//  monté, donc rien n'est lu ni calculé ; un clic l'ouvre et son compteur paraît. Les composants sont
//  ceux d'hier, inchangés (aucun calcul changé, rien supprimé). Sans planning trouvé : la section reste à sa place, fermée.
//  Clé absente ou ≠ « an » : planHost rend exactement l'élément d'hier.
// ============================================================
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { planNach } from "./wochenplanUnten1220Schalter.js";
import { v2WochenplanAn } from "./schalter.js";
import { V2WochenplanBand } from "./V2WochenplanBand.jsx"; import { planFallDa } from "../../planspiel1215/host/plan1222/ville-modi/fallZiel.js";   /* planspiel:ville_modi_netz_1223 : un lien ?v2fall= ouvre le bloc du verdict (AUS : replié comme hier) */
import { v2TerrainLeitungDazu } from "./terrain/V2TerrainLeitung.jsx";
import { terrainAn } from "./terrain/schalter.js";

/** Les blocs : la pile d'hier de planHost (Terrain, bande V2, Libellen/Zwilling), dans le même ordre, chacun appelé à son ouverture.
 *  `hinweise` : l'élément d'hier (Libellen ou Zwilling), fourni par planHost — ce fichier n'importe aucun hôte de paie. */
const bloeckeFuer = (hinweise) => [
  ...(terrainAn() ? [{ k: "heute", titel: "Heute auf den Baustellen", el: () => v2TerrainLeitungDazu(null, { ort: "plan" }), zaehlen: "[data-verdikt-karte]" }] : []),
  ...(v2WochenplanAn() ? [{ k: "verdikt", titel: "Wochenplan · Verdikt je Schicht, Nächste 24 Std., Prognosen, Neue Baustelle", el: () => <V2WochenplanBand />, zaehlen: "tr[data-engagement]" }] : []),
  { k: "hinweise", offen: true, titel: "Hinweise und Nach Tag aufteilen", el: hinweise, zaehlen: "[data-anker] > summary, .zw-befund, li" },
];

/** Ouvert, un bloc se montre en entier : la feuille commune borne à 480 px (.dispo-falte-koerper), la table des verdicts y restait coupée. */
const GANZ = { maxHeight: "none", overflowY: "visible", WebkitMaskImage: "none", maskImage: "none" };
/** « Heute auf den Baustellen » ne s'affiche qu'au téléphone (V2TerrainLeitung, < 48rem) : au bureau, sa ligne serait un tiroir vide. */
const NUR_TELEFON = "@media (min-width:48rem){.wp-analyse [data-block=heute]{display:none}}";
/** Un bloc ouvert grandit de plusieurs écrans : sans ceci, l'ancrage du navigateur sautait à sa fin et la ligne touchée partait hors de vue. */
const BLEIBT = "html:has(.wp-analyse [aria-expanded=true]){overflow-anchor:none}";

/** Un bloc : `titel`, `el()` (le composant d'hier, appelé seulement à l'ouverture), `zaehlen` (sélecteur du compteur). */
function Block({ b }) {
  const [auf, setAuf] = useState(() => b.k === "verdikt" && planFallDa());
  const [zahl, setZahl] = useState(null);
  const koerper = useRef(null);
  const zeile = useRef(null);
  // 25.12. (Chef : « comme avant ») : ce qui était à l'écran le 17.12. (Abdeckung, Ablauf, Gewohnheit der Woche) est de nouveau ouvert, à sa place
  // en bas. Il se monte quand la page en approche : l'ouverture du planning reste aussi rapide.
  useEffect(() => {
    if (!b.offen || !zeile.current) return undefined;
    if (typeof IntersectionObserver !== "function") { setAuf(true); return undefined; }
    const io = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { io.disconnect(); setAuf(true); } }, { rootMargin: "800px 0px" });
    io.observe(zeile.current);
    return () => io.disconnect();
  }, [b.offen]);
  useEffect(() => {
    if (!auf) return undefined;
    const zaehlen = () => { if (koerper.current) setZahl(koerper.current.querySelectorAll(b.zaehlen).length); };
    zaehlen();
    const mo = typeof MutationObserver === "function" && koerper.current ? new MutationObserver(zaehlen) : null;
    if (mo) mo.observe(koerper.current, { childList: true, subtree: true });
    return () => { if (mo) mo.disconnect(); };
  }, [auf, b.zaehlen]);
  // pas de « 0 » : pendant le chargement, le bloc est vide sans que rien soit à zéro
  return (
    <div ref={zeile} className="dispo-falte" data-anker="wochenplan.analyse.block" data-block={b.k}>
      <button type="button" className="dispo-falte-kopf" aria-expanded={auf} onClick={() => setAuf((x) => !x)} data-anker="wochenplan.analyse.block.kopf"
        style={{ width: "100%", display: "flex", alignItems: "center", gap: ".5rem", background: "none", border: 0, padding: ".625rem var(--sp-4, 1rem)", flexWrap: "nowrap", textAlign: "left", cursor: "pointer", font: "inherit", color: "inherit" }}>
        <span className="dispo-falte-titel" style={{ flex: "1 1 0", minWidth: 0 }}>{tt(b.titel)}</span>
        {!zahl ? null : <span className="dispo-falte-zahl" data-anker="wochenplan.analyse.block.zahl">{zahl}</span>}
        <span className="dispo-falte-pfeil" aria-hidden="true">{auf ? "▾" : "›"}</span>
      </button>
      {auf ? <div ref={koerper} className="dispo-falte-koerper" data-anker="wochenplan.analyse.block.koerper" style={GANZ}>{b.el()}</div> : null}
    </div>
  );
}

/** Les trois lignes sont tout de suite sous le planning : UN clic ouvre le bloc (24.12.2026 ; avant, un bouton « Analyse der Woche öffnen » les cachait). */
function Analyse({ bloecke }) {
  return (
    <section className="wp-analyse no-print" data-anker="wochenplan.analyse" aria-label={tt("Analyse der Woche")} style={{ margin: "var(--sp-4, 1rem) 0" }}>
      <style>{NUR_TELEFON + BLEIBT}</style>
      <div className="dispo-falten" data-anker="wochenplan.analyse.bloecke">{bloecke.map((b) => <Block key={b.k} b={b} />)}</div>
    </section>
  );
}

/** Le repère (à la place d'hier) et la section, sous le planning. */
export function AnalyseUnten({ hinweise }) {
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
  const sektion = <Analyse bloecke={bloeckeFuer(hinweise)} />;
  return <><span ref={anker} hidden data-anker="wochenplan.analyse-anker" />{ort ? createPortal(sektion, ort) : ort === null ? sektion : null}</>;
}
