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
export function optionenVon(children) {
  const aus = [];
  React.Children.forEach(children, (k) => {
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
//  selectionner le chantier pour le LN-vorbereitung » (Wilfrid, CEO).
//
//  MESURE, au bureau, 1280 x 900, avec les deux semaines de production de la
//  clause 377 : la section .sec de l ecran porte overflow:hidden (styles.js,
//  l. 413 et 1148). La feuille de la liste, posee en absolu DANS la section,
//  s y trouve coupee au bord bas : la section finissait a y = 804, la
//  feuille allait de 620 a 1040. Les quatre premieres lignes se voyaient
//  (le texte d attente et trois chantiers, exactement la capture de
//  Wilfrid), les sept suivantes etaient dessinees nulle part ; un clic a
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
//  @returns {null|{top?:number,bottom?:number,left:number,width:number,maxHeight:number}}
export function blattLage(knopf, fensterHoehe, telefon) {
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
  if (nachOben) lage.bottom = Math.round(fensterHoehe - knopf.top + ABSTAND);
  else lage.top = Math.round(knopf.bottom + ABSTAND);
  return lage;
}
