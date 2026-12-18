// ============================================================
//  V2-MZ · Lot C · warum/ruecksprung.js — le retour au point de départ (concept 5.2 fin, 10.1) : avant d'ouvrir une vue
//  (« Warum? », un dossier), l'écran mémorise sa position de lecture, sa sélection et son filtre ; au retour, on les rend
//  et le focus revient sur le geste de départ (« le point de départ du parcours demeure sélectionné au retour »).
//  Une pile en mémoire du module (rien n'est écrit, rien ne sort de l'onglet). `fenster` : injectable (bancs).
// ============================================================

const PILE = [];
const MAX = 20;

/** → le point mémorisé { anker, auswahl, filter, scrollY }. `anker` : la valeur de data-warum-start du geste de départ. */
export function merken({ anker = "", auswahl = null, filter = null } = {}, fenster = typeof window !== "undefined" ? window : null) {
  const p = Object.freeze({ anker: String(anker || ""), auswahl, filter, scrollY: fenster && Number.isFinite(fenster.scrollY) ? fenster.scrollY : 0 });
  PILE.push(p);
  if (PILE.length > MAX) PILE.shift();
  return p;
}

/** Retire et rend le dernier point (ou null). */
export const zurueckholen = () => PILE.pop() || null;
export const pileTiefe = () => PILE.length;

/** Rend la position et le focus d'un point (après le rendu de l'écran). Ne lève jamais. */
export function anwenden(p, fenster = typeof window !== "undefined" ? window : null) {
  if (!p || !fenster) return false;
  try {
    if (typeof fenster.scrollTo === "function") fenster.scrollTo({ top: p.scrollY || 0 });
    const doc = fenster.document;
    const el = doc && p.anker ? doc.querySelector(`[data-warum-start="${String(p.anker).replace(/"/g, "")}"]`) : null;
    if (el && typeof el.focus === "function") el.focus({ preventScroll: true });
    return true;
  } catch { return false; }
}

/** Bancs seulement. */
export function _pileLeeren() { PILE.length = 0; }
