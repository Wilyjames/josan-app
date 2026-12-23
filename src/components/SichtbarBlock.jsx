// ============================================================
//  27.10.2026 · R3.4 LOHN-PERF — UN BLOC QUI ATTEND D'APPROCHER DE L'ÉCRAN.
//
//  Le frère de SichtbarZeilen (une ligne de tableau) pour un BLOC entier : une
//  carte, un Kasten de la Zeiterfassung avec son propre tableau. Mesuré sur
//  Lohn-Monat › Zeiterfassung (VT2609, 184 lignes, CPU×4) : par ligne,
//  SichtbarZeilen ne retenait rien — chaque Kasten défile dans son propre
//  `.tbl-wrap` (600 px), qui devient la racine de l'observateur, et un Kasten
//  de cinq lignes y tient entier : tout se posait, en cascade, pendant 9 s.
//  Ici la racine est le défileur de la PAGE, cherché depuis le bloc lui-même.
//
//  Loin de l'écran, un gabarit de la hauteur estimée (`hoehe`) ; une fois
//  approché, le bloc reste posé. À l'impression (`beforeprint`) et sans
//  IntersectionObserver (bancs jsdom), tout est posé d'emblée.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { sichtbarWurzel } from "./sichtbarWurzel.js"; import { tt } from "../i18n.js";

// EXT-08b (28.10.2026) : l'écouteur d'impression est COMMUN et pose le DOM
// pendant l'événement (flushSync) — voir sichtbarDruck.js.
import { druckLaeuft, beimDruck } from "./sichtbarDruck.js";

/** Un observateur partagé par racine et marge. */
const BEOBACHTER = new Map();
function beobachten(el, vorlauf, auf) {
  const wurzel = sichtbarWurzel(el && el.parentElement);
  let proWurzel = BEOBACHTER.get(wurzel);
  if (!proWurzel) { proWurzel = new Map(); BEOBACHTER.set(wurzel, proWurzel); }
  let b = proWurzel.get(vorlauf);
  if (!b) {
    const rufe = new Map();
    const io = new IntersectionObserver((eintraege) => {
      for (const x of eintraege) if (x.isIntersecting) { const f = rufe.get(x.target); if (f) f(); }
    }, { root: wurzel, rootMargin: `${vorlauf}px 0px` });
    b = { io, rufe };
    proWurzel.set(vorlauf, b);
  }
  b.rufe.set(el, auf);
  b.io.observe(el);
  return () => {
    b.io.unobserve(el);
    b.rufe.delete(el);
    if (!b.rufe.size) { b.io.disconnect(); proWurzel.delete(vorlauf); if (!proWurzel.size) BEOBACHTER.delete(wurzel); }
  };
}

export default function SichtbarBlock({ hoehe = 200, vorlauf = 600, sofort = false, children }) {
  const [sichtbar, setSichtbar] = useState(() => sofort || druckLaeuft() || typeof IntersectionObserver === "undefined");
  const ref = useRef(null);
  useEffect(() => {
    if (sichtbar) return undefined;
    const auf = () => setSichtbar(true);
    const ausDruck = beimDruck(auf);
    const ab = beobachten(ref.current, vorlauf, auf);
    return () => { ab(); ausDruck(); };
  }, [sichtbar, vorlauf]);
  if (sichtbar) return <>{children}</>;
  return <div ref={ref} className="block-platzhalter" aria-hidden="true" data-platzhalter="1" style={{ height: hoehe }}><span className="fns">{tt("Wird geladen …")}</span></div>;   // A6 23.12 : ein leeres Stück Seite sagt, was es ist
}
