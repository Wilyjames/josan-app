// ============================================================
//  BUGS-947 · L02 · S009-5 — LA TAILLE DE FOND DU PAD DE SIGNATURE.
//
//  LE FAIT. `SignaturPad` posait la taille du canvas UNE SEULE FOIS, au
//  montage, depuis `offsetWidth` :
//
//      useEffect(() => {
//        const c = canvasRef.current; if (!c) return;
//        const dpr = window.devicePixelRatio || 1;
//        const w = c.offsetWidth;
//        c.width = w * dpr; c.height = height * dpr;
//        …
//      }, [height]);
//
//  Un canvas a DEUX tailles : celle qu'il occupe à l'écran (CSS) et celle de
//  son image de fond (`width`/`height`). Le trait est tracé dans la seconde,
//  puis étiré dans la première. Les deux doivent s'accorder.
//
//  Or `offsetWidth` vaut 0 quand l'élément est monté CACHÉ — un pad rendu
//  dans un volet replié, derrière un `display:none`, ou monté avant que la
//  feuille de style ne soit posée. Le canvas naît alors avec une image de
//  fond de largeur 0 : les traits sont invisibles, et la signature part vide.
//  Et quand l'appareil TOURNE, ou que le volet s'élargit, la largeur à
//  l'écran change sans que l'image de fond suive : le trait est étiré, donc
//  faux — sur un document qui vaut signature.
//
//  LA RÈGLE, ET SA LIMITE. On remesure, mais JAMAIS sous un trait déjà posé :
//  écrire `c.width` EFFACE le canvas. Un pad déjà signé garde donc sa taille,
//  quoi qu'il arrive — perdre la signature de quelqu'un pour corriger sa
//  géométrie serait un remède pire que le mal. Tant que la feuille est
//  vierge, en revanche, rien ne se perd et la mesure se refait : au montage,
//  au premier doigt posé (là, le pad est forcément visible), et quand la
//  fenêtre change de taille.
//
//  POURQUOI DANS SON PROPRE FICHIER : un fichier de composant qui exporte
//  aussi une fonction perd le rechargement à chaud, et la maison le refuse au
//  lint. Et ce dépôt n'a pas de DOM : la règle n'est mesurable que si elle
//  accepte un canvas donné de l'extérieur.
// ============================================================

/** Le trait de la maison, posé sur un contexte neuf. Le canvas remis à une
 *  taille neuve perd tout son état de dessin : il se repose ici, en un seul
 *  endroit, pour que les deux chemins (montage, premier doigt) ne puissent
 *  pas diverger. */
function strichSetzen(ctx, dpr) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.strokeStyle = "#17212F";
}

/** Accorde l'image de fond du canvas à sa largeur À L'ÉCRAN, maintenant.
 *
 *  @param c       le canvas (ou `null` : on ne fait rien)
 *  @param height  la hauteur en pixels CSS, telle que l'hôte la passe
 *  @param leer    la feuille est-elle encore vierge ? Un canvas déjà signé
 *                 n'est JAMAIS remesuré — l'écriture effacerait le trait.
 *  @param dpr     la densité de l'écran (injectable pour le banc)
 *  @returns `{ ctx, gemessen }` — le contexte prêt à dessiner (`null` sans
 *           canvas), et si la taille vient d'être posée.
 */
export function padMessen(c, height, leer, dpr) {
  if (!c) return { ctx: null, gemessen: false };
  const d = Number(dpr) > 0 ? Number(dpr) : 1;
  const breite = Math.round((Number(c.offsetWidth) || 0) * d);
  // HOTFIX 4 : la hauteur À L'ÉCRAN d'abord (la feuille de style la borne
  // sur un écran bas), la hauteur passée par l'hôte seulement à défaut.
  const hoehe = Math.round(((Number(c.offsetHeight) > 0 ? Number(c.offsetHeight) : Number(height)) || 0) * d);
  const ctx = typeof c.getContext === "function" ? c.getContext("2d") : null;
  // Rien à mesurer : largeur inconnue (monté caché) ou hauteur absurde. On
  // laisse la taille en place plutôt que de poser un zéro.
  if (!(breite > 0) || !(hoehe > 0)) return { ctx, gemessen: false };
  if (c.width === breite && c.height === hoehe) return { ctx, gemessen: false };
  // La taille a changé — mais un trait déjà posé passe avant la géométrie.
  if (!leer) return { ctx, gemessen: false };
  c.width = breite; c.height = hoehe;
  const frisch = typeof c.getContext === "function" ? c.getContext("2d") : null;
  if (frisch) strichSetzen(frisch, d);
  return { ctx: frisch, gemessen: true };
}
