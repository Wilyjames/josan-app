// ============================================================
//  08.10.2026 · WORTLAUT 473 et 517, LOT H4 (recette bl-r1 de la
//  Seitenabdeckung) : « Zurück » ne perd pas la position de la liste.
//
//  Mesuré dans la démo locale : la liste des rapports de la Geschäftsführung
//  était lue à 562 px de défilement ; on ouvre un rapport (le lecteur prend la
//  page), on le referme, et la page revient à 28 px. Les filtres et la liste
//  restaient (ils vivent dans l'état du composant), la POSITION non : elle
//  vit dans le défileur du document, que la page du lecteur, plus courte,
//  avait ramené en haut.
//
//  Deux gestes purs, sans écran : on note la position du défileur avant
//  d'ouvrir, on la rend après le retour, une fois la liste repeinte.
// ============================================================

/** Le défileur du document (null hors navigateur). */
function defileur(doc) {
  const d = doc || (typeof document !== "undefined" ? document : null);
  return d ? (d.scrollingElement || d.documentElement || null) : null;
}

/** Un saut, jamais une animation : la feuille de la maison pose un défilement
 *  doux, qui rendait la position en 400 ms et laissait lire une page à mi-chemin. */
function springen(s, pos) {
  if (typeof s.scrollTo === "function") { try { s.scrollTo({ top: pos, behavior: "instant" }); return; } catch { /* vieux moteur */ } }
  s.scrollTop = pos;
}

/** La position à rendre au retour. */
export function scrollMerken(doc) {
  const s = defileur(doc);
  return s ? Math.max(0, Math.round(Number(s.scrollTop) || 0)) : null;
}

/** Rend la position tout de suite (dans l'effet de mise en page, avant la peinture). */
export function scrollSetzen(pos, { doc } = {}) {
  if (pos == null) return false;
  const s = defileur(doc);
  if (!s) return false;
  springen(s, pos);
  return true;
}

/** Rend la position notée, après la peinture de la liste (deux images :
 *  la liste remonte d'abord, puis sa hauteur est connue). */
export function scrollWiederherstellen(pos, { doc, naechsteBild } = {}) {
  if (pos == null) return false;
  const s = defileur(doc);
  if (!s) return false;
  const bild = naechsteBild || (typeof requestAnimationFrame === "function" ? requestAnimationFrame : (f) => setTimeout(f, 16));
  bild(() => bild(() => springen(s, pos)));
  return true;
}
