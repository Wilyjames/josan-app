// ============================================================
//  SMART · CIBLES TACTILES ≥ 44 px DE LA LAGE ET DU JOSAN ASSISTANT
//  (12.11.2026, M2.smart-f1 ; repris de M3.css-cibles-2, wagon W5c, qui les a
//  retirées de son wagon : « Smart / Josan Assistant à M2 seul », …sfz9).
//
//  En TACTILE (pointer:coarse) seulement — à la souris, rien ne change :
//   ① Lage : « Tagesplan öffnen » (.sx-link, start.heute.plan) fait 32 px ;
//     une zone ::after transparente l'étend à 44 px, la taille visible ne
//     bouge pas ;
//   ② Josan Assistant : puces, gestes, « Ja / Nein » (.ja-chip, .ja-btn,
//     .jar-btn) à 44 px de haut ; les onglets (.ja-reiter) gagnent une zone
//     ::after de 44 px dans l'écart entre onglets.
//  Règles de M3, au caractère près.
//
//  UNE CHAÎNE POSÉE DANS <head>, PAS UN .css : un `import "./x.css"` dans un
//  morceau qui n'a pas de feuille crée un fichier de plus dans dist/assets
//  (mesuré par M3 : 134 → 135), et la coque borne ses assets (MAX_ASSETS).
//
//  INTERRUPTEUR `read_from["smart.ziele_44"]` : AUS (défaut) = rien n'est
//  posé, les écrans sont ceux d'aujourd'hui ; « ein » = la feuille est posée
//  une fois, au premier rendu d'un des deux écrans.
// ============================================================
import { smartSchalterAn, SMART_SCHALTER } from "./schalter.js";

export const SMART_ZIELE_CSS = `
@media (pointer:coarse){
 .shell .sx.start-seite .sx-link{position:relative}
 .shell .sx.start-seite .sx-link::after{content:"";position:absolute;left:min(-1px,calc((100% - var(--tap,44px)) / 2 - .5px));right:min(-1px,calc((100% - var(--tap,44px)) / 2 - .5px));top:min(0px,calc((100% - var(--tap,44px)) / 2));bottom:min(0px,calc((100% - var(--tap,44px)) / 2))}
 .shell .content .ja.ja-gross :is(.ja-chip,.ja-btn,.jar-btn){min-height:var(--tap,44px)}
 .shell .content .ja-reiter>button{position:relative}
 .shell .content .ja-reiter>button::after{content:"";position:absolute;left:min(-1px,calc((100% - var(--tap,44px)) / 2 - .5px));right:min(-1px,calc((100% - var(--tap,44px)) / 2 - .5px));top:min(0px,calc((100% - var(--tap,44px)) / 2));bottom:min(0px,calc((100% - var(--tap,44px)) / 2))}
 .shell .content .ja-reiter>button:first-child::after{left:-4px;right:min(-1px,calc(100% + 4px - var(--tap,44px) - .5px))}
 .shell .content .ja-reiter>button:last-child::after{right:-4px;left:min(-1px,calc(100% + 4px - var(--tap,44px) - .5px))}
}
`;

export const SMART_ZIELE_STIL_ID = "smart-ziele-44";

/** Pose la feuille une fois. `false` : AUS, pas de document, ou déjà posée. */
export function zieleStilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!smartSchalterAn(SMART_SCHALTER.ZIELE_44)) return false;
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(SMART_ZIELE_STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = SMART_ZIELE_STIL_ID;
  st.textContent = SMART_ZIELE_CSS;
  doc.head.appendChild(st);
  return true;
}
