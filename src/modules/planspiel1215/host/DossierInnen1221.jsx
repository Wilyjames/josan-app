// ============================================================
//  P-V2-DOSSIER-INNEN · 21.12.2026 — LA VUE du niveau « Dossier » du Planspiel (clé planspiel:v2_dossier_innen_1221, AUS :
//  jamais chargée). Chargée à la première ouverture du niveau seulement (host/innenAnsichten.js#ANSICHTEN.v2dossier).
//  Elle ne dessine aucune donnée : elle MONTE, partie par partie, les écrans V2 qui existent déjà (Mein Zwilling,
//  Zwilling-Steuerung) tels quels — mêmes composants, mêmes clés, mêmes droits, mêmes lectures, mêmes portes de gestes.
//  Une partie dont une clé de lecture est AUS n'est pas montée (« Ausgeschaltet … nichts gelesen ») ; un écran qui ne rend rien
//  pour ce profil le dit ; un écran qui tombe ne fait pas tomber le niveau. Pas de <select>, pas de px sauf 1px.
// ============================================================
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";

/** L'écran de chaque partie (dossierInnen1221.js#TEILE). REPRISE (21.12, V2_HOSTS gelé n°146) : VIDE. Les écrans V2
 *  (V2Dossier.jsx, EntscheidungAnlegen.jsx, V2Ausfuehrung.jsx, V2Krise.jsx, anschluss/EchtAnsicht.jsx, V2Selbst.jsx) ne sont donnés
 *  SEULS par aucun hôte inscrit au registre exact V2_HOSTS (ReglerSeite.jsx, MeinZwillingD1.jsx, tagesbericht/index.js les gardent
 *  dans leurs propres écrans) → chaque partie prête dit « nicht verfügbar » (BLOQUÉ). Ce fichier n'importe pas la V2. */
export const MONTAGE = Object.freeze({});

/** HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS avec ses cibles exactes.
 *  Clé fix:planspiel_l4_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) : AUS = la vue de la reprise à l'octet, aucun module V2
 *  chargé (import() dynamique, jamais exécuté) ; AN = chaque partie prête monte son écran V2, tel qu'ailleurs dans l'app. */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l4_ecrans_v2_1221";
export function ecransV2An(an = schalterAn) {
  try { return an(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let ecransV2 = null, ecransV2P = null;
/** Charge les écrans V2 (import() dynamique : appelé seulement sous la clé AN) ; rend la MONTAGE réelle. */
export function ecransV2Laden() {
  if (!ecransV2P) {
    ecransV2P = Promise.all([
      import("../../v2/ansicht/V2Dossier.jsx"), import("../../v2/ansicht/entscheidung/EntscheidungAnlegen.jsx"), import("../../v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx"),
      import("../../v2/ansicht/V2Krise.jsx"), import("../../v2/anschluss/EchtAnsicht.jsx"), import("../../v2/ansicht/V2Selbst.jsx"),
    ]).then(([d, e, a, k, w, s]) => (ecransV2 = Object.freeze({
      dossier: () => <d.V2Dossier />,
      entscheidung: () => e.entscheidungDazu(),
      ausfuehrung: () => a.ausfuehrungDazu(),
      krise: () => <k.V2Krise />,
      signale: () => <w.EchtWochenplan />,
      selbst: () => <s.V2Selbst />,
    })));
    ecransV2P.catch(() => { ecransV2P = null; });
  }
  return ecransV2P;
}
/** La MONTAGE réelle déjà chargée (null tant que rien n'est chargé — clé AUS : toujours null). */
export const ecransV2Stand = () => ecransV2;
function useEcransV2(an) {
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!an || ecransV2) return undefined;
    let lebt = true;
    ecransV2Laden().then((x) => { if (lebt) setM(x); }, () => {});
    return () => { lebt = false; };
  }, [an]);
  return an ? (m || ecransV2) : null;
}

export const TEXT = Object.freeze({
  aus: "Ausgeschaltet: dieser Teil liest nichts, solange dieser Schalter aus ist.",
  leer: "Für dein Profil gibt es hier nichts zu sehen, oder es ist noch nichts gelesen.",
  fehler: "Ansicht nicht geladen.",
  gesperrt: "Ansicht nicht verfügbar.",
  laedt: "Ansicht wird geladen …",
  einleitung: "Hier sind die Teile des Dossiers aus dem Konzept V2 an einem Ort. Jeder Teil ist dieselbe Ansicht wie in der App, mit denselben Rechten und denselben Daten. Ein Schritt geht immer durch die bestehende Tür der App, nie ohne dein ausdrückliches Ja.",
  bereit: "Eingeschaltet: alles, was dieser Teil zum Lesen braucht.",
  nichtBereit: "Nicht eingeschaltet.",
  zusatz: (an, n) => `Zusätzliche Zeilen eingeschaltet: ${an} von ${n}.`,
});

const CSS = `
.ps1215 .psdi{display:flex;flex-direction:column;gap:.75rem}
.ps1215 .psdi-satz{margin:0;color:var(--tx-body,#B9CEDC);line-height:1.5;font-size:var(--fs-md,0.875rem)}
.ps1215 .psdi-inhalt{display:flex;flex-wrap:wrap;gap:.375rem;margin:0;padding:0;list-style:none}
.ps1215 .psdi-inhalt button{min-height:2.75rem;padding:0 .75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:999rem;background:var(--ps-kn,#13283A);color:var(--tinte,#F2F7FA);font:inherit;font-size:var(--fs-md,0.875rem);cursor:pointer}
.ps1215 .psdi-teil{border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--pl-glas,rgba(7,16,24,.72));padding:.75rem;display:flex;flex-direction:column;gap:.5rem;scroll-margin-top:.5rem}
.ps1215 .psdi-teil h3{margin:0;font-size:var(--fs-lg,0.9375rem);color:var(--tinte,#F2F7FA)}
.ps1215 .psdi-par{color:var(--tx-muted,#8FA6B8);font-weight:400;font-size:var(--fs-sm,0.8125rem)}
.ps1215 .psdi-wo{margin:0;color:var(--tx-muted,#8FA6B8);font-size:var(--fs-sm,0.8125rem)}
.ps1215 .psdi-stand{margin:0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:.75rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.5}
.ps1215 .psdi-blatt{border-radius:.75rem;background:#F6F8FA;color:#14212B;padding:.5rem;overflow:auto}
.ps1215 .psdi-blatt:empty{display:none}
`;

/** Un écran qui tombe : le texte, rien d'autre. */
class Grenze extends React.Component {
  constructor(p) { super(p); this.state = { fehler: false }; }
  static getDerivedStateFromError() { return { fehler: true }; }
  componentDidCatch() { /* dit à l'écran */ }
  render() { return this.state.fehler ? <p className="psdi-stand" role="status" data-psdi-zustand="fehler">{TEXT.fehler}</p> : this.props.children; }
}

/** L'écran monté ; s'il ne rend rien (droit, profil), la phrase « leer » le dit. */
function Montiert({ id, montage }) {
  const ref = useRef(null);
  const [leer, setLeer] = useState(false);
  useLayoutEffect(() => {
    const pruefen = () => { const el = ref.current; if (el) setLeer(el.childElementCount === 0); };
    pruefen();
    let mo = null;
    try { if (typeof MutationObserver === "function" && ref.current) { mo = new MutationObserver(pruefen); mo.observe(ref.current, { childList: true }); } } catch { mo = null; }
    return () => { if (mo) mo.disconnect(); };
  }, []);
  const m = montage[id];
  return (
    <>
      <div ref={ref} className="psdi-blatt" data-psdi-blatt={id}>{typeof m === "function" ? m() : null}</div>
      {leer ? <p className="psdi-stand" role="status" data-psdi-zustand="leer">{TEXT.leer}</p> : null}
    </>
  );
}

/** L'état des clés en mots (les noms techniques sont dans la fiche de la clé, pas à l'écran). */
export function schalterSatz(t) {
  const zus = t.schalter.filter((s) => !s.pflicht), an = zus.filter((s) => s.an).length;
  return `${t.bereit ? TEXT.bereit : TEXT.nichtBereit}${zus.length ? ` ${TEXT.zusatz(an, zus.length)}` : ""}`;
}

function Teil({ t, montage, laedt = false }) {
  return (
    <section className="psdi-teil" id={`psdi-${t.id}`} aria-label={t.titel} data-psdi-teil={t.id} data-psdi-bereit={t.bereit ? "1" : "0"}>
      <h3>{t.titel} <span className="psdi-par">{`Konzept ${t.paragraphen.map((p) => `§${p}`).join(", ")}`}</span></h3>
      <p className="psdi-satz">{t.satz}</p>
      <p className="psdi-wo">{`Dieselbe Ansicht wie in: ${t.woSonst}`}</p>
      <p className="psdi-wo" data-psdi-schalter={t.schalter.map((s) => `${s.name}=${s.an ? "an" : "aus"}`).join(" ")}>{schalterSatz(t)}</p>
      {t.bereit && laedt
        ? <p className="psdi-stand" role="status" data-psdi-zustand="laedt">{TEXT.laedt}</p>
        : t.bereit && typeof montage[t.id] !== "function"
        ? <p className="psdi-stand" role="status" data-psdi-zustand="nicht-verfuegbar">{TEXT.gesperrt}</p>
        : t.bereit
        ? <Grenze><Montiert id={t.id} montage={montage} /></Grenze>
        : <p className="psdi-stand" role="status" data-psdi-zustand="aus">{TEXT.aus}</p>}
    </section>
  );
}

/** La vue du niveau. Props de la couche (host/innenSchicht.jsx) : innen (dossierInnen1221.js#dossierModell), pfad, onZiel, onZurueck. */
export default function DossierInnen1221({ innen, pfad = [], onZiel, onZurueck, montage = MONTAGE }) {
  const v2an = montage === MONTAGE && ecransV2An();
  const m = useEcransV2(v2an);
  const mont = v2an && m ? m : montage;
  const laedt = v2an && !m;
  const teile = innen && Array.isArray(innen.teile) ? innen.teile : [];
  const springen = (id) => { try { const z = document.getElementById(`psdi-${id}`); if (z && z.scrollIntoView) z.scrollIntoView({ block: "start" }); } catch { /* sans défilement */ } };
  return (
    <div className="psdi" data-psdi="">
      <style>{CSS}</style>
      <nav className="pli-kopf" aria-label="Pfad">
        <button type="button" className="pli-kn" onClick={onZurueck}><span aria-hidden="true">←</span> Zurück</button>
        <ol className="pli-pfad">
          {pfad.map((p, i) => (
            <li key={`${i}${p.titel}`}>{i === pfad.length - 1
              ? <span aria-current="page">{p.titel}</span>
              : p.ziel && typeof onZiel === "function" ? <button type="button" onClick={() => onZiel(p.ziel)}>{p.titel}</button> : <span>{p.titel}</span>}</li>
          ))}
        </ol>
      </nav>
      <p className="psdi-satz">{TEXT.einleitung}</p>
      <ul className="psdi-inhalt" aria-label="Teile">
        {teile.map((t) => <li key={t.id}><button type="button" onClick={() => springen(t.id)}>{t.titel}</button></li>)}
      </ul>
      {teile.map((t) => <Teil key={t.id} t={t} montage={mont} laedt={laedt} />)}
    </div>
  );
}
