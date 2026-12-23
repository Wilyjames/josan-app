// ============================================================
//  CLAUSE 459 — LIRE DES `<option>` COMME UN `<select>` LES LIT.
//
//  Cette fonction vit à part de `JosanWahl.jsx` pour une raison de la maison :
//  un fichier de composant n'exporte que des composants, sinon le
//  rafraîchissement à chaud perd le fil. Elle porte pourtant la promesse
//  entière du remplacement des 294 listes natives, et c'est elle que le banc
//  juge.
// ============================================================
import React from "react";

/** Les `<option>` passés en enfants, lus comme des données. Exportée pour
 *  que le banc juge la lecture elle-même : c'est elle qui porte la promesse
 *  « exactement ce que prend un select ». */
export function optionenVon(children, aus = []) {
  React.Children.forEach(children, (k) => {
    if (k && typeof k === "object" && k.type === React.Fragment) { optionenVon(k.props.children, aus); return; }   // revue 11.11 : un Fragment est descendu, comme le fait un <select>
    if (!k || typeof k !== "object" || k.type !== "option") return;
    const p = k.props;   // un élément React porte toujours ses props
    const text = typeof p.children === "string" ? p.children
      : Array.isArray(p.children) ? p.children.filter((x) => typeof x === "string" || typeof x === "number").join("")
        : p.children == null ? "" : String(p.children);
    aus.push({
      wert: p.value !== undefined ? String(p.value) : text,
      text: String(text),
      gesperrt: !!p.disabled,
    });
  });
  return aus;
}

// ============================================================
//  WORTLAUT 511 (08.10.2026, 15 h 12) : « ici beuague je ne peux pas
//  selectionner le chantier pour le LN-vorbereitung » (Proprietaire, CEO).
//
//  MESURE, au bureau, 1280 x 900, avec les deux semaines de production de la
//  clause 377 : la section .sec de l ecran porte overflow:hidden (styles.js,
//  l. 413 et 1148). La feuille de la liste, posee en absolu DANS la section,
//  s y trouve coupee au bord bas : la section finissait a y = 804, la
//  feuille allait de 620 a 1040. Les quatre premieres lignes se voyaient
//  (le texte d attente et trois chantiers, exactement la capture de
//  Proprietaire), les sept suivantes etaient dessinees nulle part ; un clic a
//  leur place tombait sur .content, que l ecouteur « clic a cote » lisait
//  comme une fermeture. Le <select> natif n avait pas ce defaut : le
//  systeme dessine sa liste PAR-DESSUS la page, hors de tout conteneur.
//
//  La feuille se pose donc desormais dans le corps du document, en position
//  fixe, a l endroit du bouton, et cette fonction calcule cet endroit. Elle
//  vit ici, hors du fichier de composant, pour que le banc la juge seule.
//
//  @param {{top:number,bottom:number,left:number,width:number}} knopf le cadre du bouton (viewport)
//  @param {number} fensterHoehe  la hauteur de la fenetre
//  @param {boolean} telefon      vrai sous 560 px : la feuille est un tiroir du bas (CSS), rien a calculer
//  @param {{breite:number,inhalt:number}} [fenster]  Wortlaut 512 : la largeur de la fenetre et celle
//         de la ligne la plus longue ; sans elle, la largeur du bouton (les appelants de 511)
//  @returns {null|{top?:number,bottom?:number,left:number,width:number,maxHeight:number}}
export function blattLage(knopf, fensterHoehe, telefon, fenster) {
  if (telefon || !knopf) return null;
  const RAND = 8, ABSTAND = 4;
  // Le meme plafond que la regle .jw-blatt{max-height:min(52vh,420px)}.
  const wunsch = Math.min(420, Math.round(fensterHoehe * 0.52));
  const unten = fensterHoehe - knopf.bottom - RAND;
  const oben = knopf.top - RAND;
  // En bas tant qu il y a de la place pour une feuille lisible (quatre
  // lignes de 44 px) ; sinon au-dessus, si le haut en offre davantage.
  const nachOben = unten < Math.min(wunsch, 4 * 44 + 8) && oben > unten;
  const platz = nachOben ? oben : unten;
  const maxHeight = Math.max(120, Math.min(wunsch, platz));
  const lage = { left: Math.round(knopf.left), width: Math.round(knopf.width), maxHeight };
  // Wortlaut 512 : la largeur se demande (blattBreite), et la feuille se
  // decale a gauche quand elle depasserait le bord droit de la fenetre.
  if (fenster && fenster.breite > 0) {
    lage.width = blattBreite(knopf.width, fenster.inhalt, fenster.breite);
    lage.left = Math.max(0, Math.min(Math.round(knopf.left), fenster.breite - BLATT_RAND - lage.width));
  }
  if (nachOben) lage.bottom = Math.round(fensterHoehe - knopf.top + ABSTAND);
  else lage.top = Math.round(knopf.bottom + ABSTAND);
  return lage;
}

// ============================================================
//  WORTLAUT 512 (08.10.2026, 16 h 25) : « regarde les erreur c est a
//  corriger....il ya bcp d erreur comme ca dans l application » (Proprietaire,
//  CEO, avec deux captures : les semaines du Wochenplan en colonne de
//  quelques pixels, les caracteres empiles ; puis la modale Sollbesetzung,
//  « 175 · SA W » sur deux lignes, chaque ligne une carte de 60 px).
//
//  MESURE (docs/AUTOPILOT/LISTEN-512/revue-avant.json, 1280 x 900) : la
//  feuille prenait la largeur du BOUTON et rien d autre ; dans une cellule
//  etroite (Lohnsteuerklasse, bouton 58 px, texte 302 px) six lignes se
//  repliaient a 140 px de haut. Une largeur qui ne se demande pas ne se
//  donne pas (lecon du 08.10, JosanWahl) : la feuille demande desormais la
//  sienne, et c est cette loi.
//
//  LA LOI : au moins la largeur du bouton, au moins la ligne la plus longue
//  plus ce qu une ligne coute autour de son texte, au plus la fenetre moins
//  16 px de chaque cote. Le texte qui depasse encore (la fenetre est plus
//  etroite que lui) s ellipse sur une ligne (CSS .jw-zeile-t, nowrap) et la
//  ligne dit son texte entier (title).
// ============================================================
/** La marge que la feuille garde a chaque bord de la fenetre. */
export const BLATT_RAND = 16;
/** Ce qu une ligne coute autour de son texte : le rembourrage de la feuille
 *  (4 + 4), ses bords (1 + 1), le rembourrage de la ligne (8 + 8), l ecart
 *  et la coche (8 + 16), le defileur fin (10). */
export const ZEILE_ZUGABE = 72;   // 23.12 CSS-BUERO : 60 + 12, la feuille premium (refonte/menues.js) a plus de marge

/** @param {number} knopfBreite  la largeur du bouton
 *  @param {number} inhaltBreite la largeur de la ligne la plus longue (texte seul)
 *  @param {number} fensterBreite la largeur de la fenetre
 *  @returns {number} la largeur de la feuille */
export function blattBreite(knopfBreite, inhaltBreite, fensterBreite) {
  const hoechstens = Math.max(0, (fensterBreite || 0) - 2 * BLATT_RAND);
  const inhalt = inhaltBreite > 0 ? inhaltBreite + ZEILE_ZUGABE : 0;
  const wunsch = Math.max(knopfBreite || 0, inhalt);
  return Math.round(Math.min(wunsch, hoechstens));
}

// ============================================================
//  AUDIT gemeinsam 11.11.2026 — LA LIGNE DANS LA VUE. Une longue liste (40 Baustellen) s ouvrait
//  en haut : la ligne choisie et le curseur du clavier vivaient sous le bord de la feuille. Cette
//  fonction amene la ligne `z` dans la partie visible de la feuille `n` — elle ne touche QUE le
//  defilement de la feuille, jamais celui de la page (scrollIntoView ferait bouger l ecran derriere).
// ============================================================
export function zeileZeigen(n, z) {
  if (!n || !z || typeof n.getBoundingClientRect !== "function" || typeof z.getBoundingClientRect !== "function") return;
  const rn = n.getBoundingClientRect(), rz = z.getBoundingClientRect();
  const oben = rn.top + (n.clientTop || 0), unten = oben + (n.clientHeight || rn.height);
  if (rz.top < oben) n.scrollTop -= oben - rz.top;
  else if (rz.bottom > unten) n.scrollTop += rz.bottom - unten;
}
