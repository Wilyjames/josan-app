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

let druckt = false;
const aufrufe = new Set();
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("beforeprint", () => { druckt = true; for (const f of [...aufrufe]) f(); });
}

/** Le premier ancêtre qui défile verticalement (la page), ou null (la fenêtre).
 *  Mesuré : la page défile par `<html>` ; un observateur dont la racine est
 *  `<html>` compare au DOCUMENT entier (28 000 px), pas à l'écran — tout
 *  « approchait » d'un coup. Le défileur du document vaut donc la fenêtre. */
function seitenWurzel(el) {
  const doc = typeof document !== "undefined" ? document : null;
  for (let p = el && el.parentElement; p; p = p.parentElement) {
    if (doc && (p === doc.documentElement || p === doc.body || p === doc.scrollingElement)) return null;
    const s = typeof getComputedStyle === "function" ? getComputedStyle(p) : null;
    if (s && /(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

/** Un observateur partagé par racine et marge. */
const BEOBACHTER = new Map();
function beobachten(el, vorlauf, auf) {
  const wurzel = seitenWurzel(el);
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
  const [sichtbar, setSichtbar] = useState(() => sofort || druckt || typeof IntersectionObserver === "undefined");
  const ref = useRef(null);
  useEffect(() => {
    if (sichtbar) return undefined;
    const auf = () => setSichtbar(true);
    aufrufe.add(auf);
    const ab = beobachten(ref.current, vorlauf, auf);
    return () => { ab(); aufrufe.delete(auf); };
  }, [sichtbar, vorlauf]);
  if (sichtbar) return <>{children}</>;
  return <div ref={ref} className="block-platzhalter" aria-hidden="true" data-platzhalter="1" style={{ height: hoehe }} />;
}
