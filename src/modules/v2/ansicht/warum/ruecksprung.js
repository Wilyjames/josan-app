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

// --- Lot C·F (E1-179, E1-374) : « Warum? » ouvert quand l'écran est quitté par la navigation de la coque ---------------
//  Le point est l'adresse où « Warum? » était ouvert. L'entrée n'existe QUE si l'écran a disparu alors que l'adresse avait
//  changé (navigation) ; revenir à CETTE adresse (Retour du navigateur ou du téléphone) rouvre le même cas, une fois, dans
//  les FRIST_MS qui suivent le départ. Fermé sur place : rien n'est retenu. Aucun écouteur : l'ordre des écouteurs
//  popstate de la coque n'y change rien (React rend dès le premier).
const VERLASSEN = new Map();   // adresse → { id, am, genutzt }
const FRIST_MS = 30 * 60 * 1000;
const MAX_VERLASSEN = 8;
const fensterStd = () => (typeof window !== "undefined" ? window : null);
const hier = (f) => { try { return `${f.location.pathname}${f.location.search || ""}`; } catch { return ""; } };
/** L'adresse actuelle (là où « Warum? » est ouvert). */
export const stelleHier = (fenster = fensterStd()) => (fenster ? hier(fenster) : "");
/** « Warum? » `id`, ouvert à l'adresse `von`, disparaît : si l'adresse a changé (navigation), le point est retenu. */
export function offenVerlassen(id, von, fenster = fensterStd()) {
  const f = fenster;
  if (!f || !id || !von || hier(f) === von) return false;
  VERLASSEN.delete(von);
  VERLASSEN.set(von, { id: String(id), am: Date.now(), genutzt: false });
  while (VERLASSEN.size > MAX_VERLASSEN) VERLASSEN.delete(VERLASSEN.keys().next().value);
  return true;
}
const frisch = (e) => !!e && Date.now() - e.am <= FRIST_MS;
/** Au montage : ce cas était ouvert ici quand on est parti → true, une fois par départ. */
export function wiederOffen(id, fenster = fensterStd()) {
  const e = fenster && id ? VERLASSEN.get(hier(fenster)) : null;
  if (!e || e.id !== String(id) || e.genutzt || !frisch(e)) return false;
  e.genutzt = true;
  return true;
}
/** Pour l'écran hôte (déplier la liste qui contient le cas) : un cas de `ids` rouvert ici au retour. Sans effet de bord. */
export function wiederDa(ids = [], fenster = fensterStd()) {
  const e = fenster ? VERLASSEN.get(hier(fenster)) : null;
  return !!e && ids.map(String).includes(e.id) && (e.genutzt || frisch(e));
}
/** « Zurück zum Verdikt » : le cas est refermé ici, rien n'est plus à rouvrir à cette adresse. */
export function verlassenVergessen(fenster = fensterStd()) { if (fenster) VERLASSEN.delete(hier(fenster)); }

/** Bancs seulement. */
export function _pileLeeren() { PILE.length = 0; VERLASSEN.clear(); }
