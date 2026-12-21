// ============================================================
//  Bestaetigen · DESIGN TB.2 (bus aq4q, planche « Bestätigungen ») — la boîte de confirmation « aérée » de la GF.
//  Sous la clé tagesbericht:design SEULE (module ET clé propre, comme le reste du design TB.2). Clé AUS : la boîte
//  n'a ni l'attribut data-design ni cette feuille — les octets d'hier (banc m9-bestaetigen-design ①).
//  Discipline de modulPremium.js (banc styles ②) : jetons de la maison seulement, aucun hex, aucune fonction de
//  couleur en dur, aucun dégradé, aucun z-index, aucune position fixe ou collante, aucun transform, aucun nom de couleur.
//  Exigences : boîte aérée (padding 32, rayon 16, ombre douce), titre net (--fs-2xl), texte 15 px (--fs-lg) interligne 1.6, boutons
//  ≥ 44 px, l'accent de la maison pour l'action principale SEULE (rouge si l'acte est grave), focus doux.
// ============================================================
import { tagesberichtDesignAn } from "../modules/tagesbericht/schalter.js";

/** La clé design TB.2 (jamais d'exception : carte illisible = éteint). */
export function bestaetigenDesignAn() {
  try { return tagesberichtDesignAn() === true; } catch { return false; }
}

const B = '.frage-bg[data-design="tb"]';

export const BESTAETIGEN_DESIGN_CSS = [
  `${B} .frage-box{max-width:480px;border-radius:16px;background:var(--flaeche);box-shadow:var(--sh-2);border:1px solid var(--linie-weich);padding:32px;animation:none}`,
  `${B} .modal-h{background:transparent;color:var(--tinte);padding:0;border-bottom:none;overflow:visible;gap:var(--sp-4);align-items:flex-start;font-size:var(--fs-lg)}`,
  `${B} .modal-h::before,${B} .modal-h::after{content:none}`,
  `${B} .modal-h>b{font-size:var(--fs-2xl);line-height:1.3;font-weight:700;letter-spacing:-0.01em;padding-top:var(--sp-2);overflow-wrap:break-word;min-width:0}`,
  `${B} .modal-h .antrag-ic{width:44px;height:44px;border-radius:var(--r-voll);box-shadow:none;font-size:var(--fs-lg);background:var(--st-gefahr-fl);color:var(--st-gefahr)}`,
  `${B} .modal-h .antrag-ic[data-art="frage"]{background:color-mix(in oklab,var(--akzent) 16%,var(--flaeche));color:var(--akzent-tx)}`,
  `${B} .modal-h .m-x{color:var(--tx-muted);border-radius:var(--r-voll);margin:calc(-1 * var(--sp-2)) calc(-1 * var(--sp-2)) 0 auto}`,
  `${B} .modal-h .m-x:hover{background:var(--flaeche-tief);color:var(--tinte)}`,
  `${B} .frage-b{padding:0;margin-top:var(--sp-4)}`,
  `${B} .frage-b:empty{display:none}`,
  `${B} .frage-t{margin:0;font-size:var(--fs-lg);line-height:1.6;color:var(--tx-body)}`,
  `${B} .frage-det{font-size:var(--fs-lg);line-height:1.6;margin-top:var(--sp-3)}`,
  `${B} .modal>.m-actions,${B} .m-actions{margin:var(--sp-6) 0 0;padding:0;border-top:none;background:transparent;gap:var(--sp-3)}`,
  `${B} .m-actions>button{min-height:var(--tap);border-radius:12px;padding:0 var(--sp-5);font-size:var(--fs-lg);font-weight:600;box-shadow:none;min-width:0}`,
  `${B} .m-actions>.btn-ghost{background:var(--flaeche);border:1px solid var(--linie);color:var(--tinte)}`,
  `${B} .m-actions>.btn-ghost:hover{background:var(--flaeche-tief)}`,
  `${B} .m-actions>.btn-prim{border:1px solid transparent;background:var(--akzent);color:var(--akzent-tinte);font-weight:700}`,
  `${B} .m-actions>.btn-prim[data-gefahr]{background:var(--st-gefahr);color:var(--st-voll-tx)}`,
  `${B} .m-actions>.btn-prim:disabled{opacity:.5}`,
  `${B} :is(button,input,textarea):focus-visible{outline:2px solid color-mix(in oklab,var(--fokus) 60%,transparent);outline-offset:3px;box-shadow:none}`,
  `@media(max-width:560px){${B} .frage-box{padding:var(--sp-5);width:calc(100vw - 2 * var(--sp-4))}${B} .m-actions>button{width:100%}}`,
].join("\n");
