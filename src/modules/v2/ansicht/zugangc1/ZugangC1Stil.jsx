// ============================================================
//  C2-ZUGANG-C1 (lot F41, 19.12.2026) — la feuille VOISINE qui corrige les cibles tactiles des écrans V2 du compte 1
//  (Lage voll, Dossier, Warum, Dossier « 6 · Warum? », Krise P, 16:40), relevées par le banc
//  zugangc1/__tests__/zugang-c1-1219-chromium.test.js : boutons, summary et segments à 2.25rem / 2.5rem au téléphone.
//  WCAG 2.5.5 : ≥ 2.75rem (44 CSS-px) en hauteur ET en largeur, au téléphone seulement (≤ 37.5em ou pointeur grossier).
//  Posée juste après <V2Stil /> par V2LageVoll.jsx et V2Dossier.jsx (C2-ZUGANG-ROUGES I49 : Teile.jsx reste à l'octet, garde
//  warum-1218 ⑥) ; aucune règle ne change le bureau (≥ 37.5em, pointeur fin). La Krise (V2Krise.jsx, compte 1) : BESOIN COMPTE 1.
//  Clé concept:v2_zugang_c1_1219 AUS → null : aucun nœud, les écrans identiques à l'octet.
//  Le sélecteur « :root .v2e » passe devant les feuilles des écrans (.v2l-seg button, .v2w …, même ordre de spécificité + 1).
// ============================================================
import { zugangC1An } from "./schalter.js";

export const ZUGANG_C1_CSS = `.v2l-kette{list-style:none;margin:0;padding:0}
@media (max-width:37.5em),(pointer:coarse){
:root .v2e :is(button,summary,[role=button]){min-height:2.75rem;min-width:2.75rem}
}
@media (pointer:coarse){.v2e .v2e-knopf[data-klein],.v2e button.v2e-vd,.v2e .v2e-wahl button,.v2e .v2k-zeit button{min-height:2.75rem}}`;

/** Lage voll : la liste « Kette der Stunde » portait son reset en style en ligne (« padding: 0px ») ; clé AN → la classe
 *  (.v2l-kette ci-dessus) le porte, plus de px en ligne. Clé AUS → l'objet d'avant, à l'octet. */
export const LAGE_KETTE_ALT = Object.freeze({ listStyle: "none", margin: 0, padding: 0 });
export const lageKetteStil = (karte = undefined) => (zugangC1An(karte) ? undefined : LAGE_KETTE_ALT);

/** La feuille, seulement clé AN. */
export function ZugangC1Stil({ karte = undefined } = {}) {
  return zugangC1An(karte) ? <style data-zugang-c1="">{ZUGANG_C1_CSS}</style> : null;
}
