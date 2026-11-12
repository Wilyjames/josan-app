// ============================================================
//  12.11.2026 · M3.css-cibles-2 — wagon W5c, reprise de W5b-cibles-modules.
//  En TACTILE (pointer:coarse) :
//  ① puces, gestes et « Ja / Nein » : 44 px de haut, ce que le hotfix
//    bureau ① voulait (bueroEcrans.js:51) et que refonte/assistenz.js:190/194
//    (34 px, même poids) écrasait ;
//  ② l'onglet « Heute » (41–42 px de large) : la rangée d'onglets est une
//    bande soulignée qui défile, 18 px entre onglets (refonte/szene.js:227) ;
//    sa largeur visible ne bouge pas, une zone ::after transparente l'étend
//    à 44 px (9 px au plus de chaque côté : elle reste dans l'écart, sans
//    toucher le voisin).
//  À la souris, rien ne change.
//  Bout de bande : la bande défile (overflow-x:auto) et rogne à son bord ;
//  le premier et le dernier bouton prennent 4 px vers le bord (la marge de
//  la bande) et le reste vers l'intérieur, dans l'écart de 18 px.
//
//  POURQUOI UNE CHAÎNE ET PAS UN .css : `AssistentFrage.jsx` est la tête de
//  son morceau, et ce morceau n'a AUCUNE feuille. Un `import "./x.css"` y
//  créait un fichier de plus dans dist/assets (AssistentFrage-*.css) —
//  mesuré : 134 → 135. La coque borne ses assets (MAX_ASSETS de
//  public/sw.js). Posée une fois dans <head> par `stilEinsetzen` (patron de
//  gemeinsam/modulSucheStil.js) : pas de fichier de plus.
//  Porteur : `AssistentFrage.jsx`, qui rend lui-même `.ja.ja-gross` et
//  `.ja-reiter` (W5b la portait par `HeuteReiter.jsx`, un voisin de morceau
//  qui ne rend aucune de ces cibles).
// ============================================================

export const ASSISTENT_ZIELE_CSS = `
@media (pointer:coarse){
 .shell .content .ja.ja-gross :is(.ja-chip,.ja-btn,.jar-btn){min-height:var(--tap,44px)}
 .shell .content .ja-reiter>button{position:relative}
 .shell .content .ja-reiter>button::after{content:"";position:absolute;left:min(-1px,calc((100% - var(--tap,44px)) / 2 - .5px));right:min(-1px,calc((100% - var(--tap,44px)) / 2 - .5px));top:min(0px,calc((100% - var(--tap,44px)) / 2));bottom:min(0px,calc((100% - var(--tap,44px)) / 2))}
 .shell .content .ja-reiter>button:first-child::after{left:-4px;right:min(-1px,calc(100% + 4px - var(--tap,44px) - .5px))}
 .shell .content .ja-reiter>button:last-child::after{right:-4px;left:min(-1px,calc(100% + 4px - var(--tap,44px) - .5px))}
}
`;

export const STIL_ID = "assistent-ziele-stil";

export function stilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = STIL_ID;
  st.textContent = ASSISTENT_ZIELE_CSS;
  doc.head.appendChild(st);
  return true;
}
