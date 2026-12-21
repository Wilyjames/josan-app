// ============================================================
//  12.11.2026 · M3.css-cibles-2 — wagon W5c, reprise de W5b-cibles-modules.
//  Le sélecteur des Fahrten (`.rf-fuhrpark-fahrten .seg2.wide`, 4 boutons de
//  26 à 47 px) en TACTILE : bande soulignée qui défile, 18 px entre boutons
//  (refonte/szene.js:227) ; largeur visible inchangée, zone ::after de 44 px
//  dans l'écart.
//  Bout de bande : la bande défile (overflow-x:auto) et rogne à son bord ;
//  le premier et le dernier bouton prennent 4 px vers le bord (la marge de
//  la bande) et le reste vers l'intérieur, dans l'écart de 18 px.
//  HORS du lot exclu « Fuhrpark KW » : la règle ne nomme aucune classe
//  `.kf-lt-*` et ne touche pas `FahrzeugBedarf.jsx`.
//
//  POURQUOI UNE CHAÎNE ET PAS UN .css : `FuhrparkBereich.jsx` est la tête de
//  son morceau, et ce morceau n'a AUCUNE feuille. Un `import "./x.css"` y
//  créait un fichier de plus dans dist/assets (FuhrparkBereich-*.css) —
//  mesuré : 134 → 135. La coque borne ses assets (MAX_ASSETS de
//  public/sw.js). Posée une fois dans <head> par `stilEinsetzen` (patron de
//  gemeinsam/modulSucheStil.js) : pas de fichier de plus.
// ============================================================

export const FUHRPARK_ZIELE_CSS = `
@media (pointer:coarse){
 .shell .rf-fuhrpark-fahrten .seg2.wide>button{position:relative}
 .shell .rf-fuhrpark-fahrten .seg2.wide>button::after{content:"";position:absolute;left:min(-1px,calc((100% - var(--tap,44px)) / 2 - .5px));right:min(-1px,calc((100% - var(--tap,44px)) / 2 - .5px));top:min(0px,calc((100% - var(--tap,44px)) / 2));bottom:min(0px,calc((100% - var(--tap,44px)) / 2))}
 .shell .rf-fuhrpark-fahrten .seg2.wide>button:first-child::after{left:-4px;right:min(-1px,calc(100% + 4px - var(--tap,44px) - .5px))}
 .shell .rf-fuhrpark-fahrten .seg2.wide>button:last-child::after{right:-4px;left:min(-1px,calc(100% + 4px - var(--tap,44px) - .5px))}
}
`;

export const STIL_ID = "fuhrpark-ziele-stil";

export function stilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = STIL_ID;
  st.textContent = FUHRPARK_ZIELE_CSS;
  doc.head.appendChild(st);
  return true;
}
