// ============================================================
//  BÜRO-BREITE (hotfix M3, 08.12.2026 ; clé zwilling:mein_fokus_1208, la même que « Mein Zwilling · Fokus »).
//  Propriétaire, captures du 08.12 (écran de 2000 px) : « Mein digitaler Zwilling », le Ressort « Digitaler Zwilling »
//  (Übersicht, Kalender, Berichte, Abläufe, Aufträge, Vertretung, Ziele, Lernen, Einstellungen…) et « Mein Tagesbericht »
//  sont une colonne étroite centrée.
//  LA CAUSE COMMUNE : chaque écran du module porte .tb-modul[data-design], que la feuille du module borne à
//  `max-width:var(--tbd-breite)` = 1200 px, centré (`margin-inline:auto`) ; la bande du Ressort s'aligne sur ces 1200 px ;
//  et .tb-stamm, .tb-stand, .tb-lernen, [data-anker=tagesbericht.signale] relisent la même borne. Les autres écrans de
//  bureau (Lage, Leitstand… : .content, BREITE_SCHIRME de styles/breiteFein.js) prennent toute la largeur de .content.
//  ICI, sous la clé AN seulement : la racine porte data-breit="ja" et rend, en DERNIER enfant (aucun useId d'avant ne
//  bouge), la feuille ci-dessous : --tbd-breite = none (la borne tombe pour l'écran ET tout ce qui la relit), la bande du
//  Ressort garde sa marge de 14 px sans se centrer, et la colonne de contexte de « Mein Tagesbericht » s'élargit au grand
//  écran. AUS : rien (ni attribut, ni feuille) — l'écran d'avant à l'octet.
// ============================================================
import { meinFokusAn } from "./schalter.js";

export const BREIT_CSS = `
:root .tb-modul[data-design][data-breit]{--tbd-breite:none;max-width:none;margin-inline:0}
:root:has(.tb-modul[data-design][data-breit]) .shell .content .zentrale[data-anker^="zentrale.tagesbericht"]{margin-left:14px;margin-right:14px}
@media(min-width:1440px){:root .tb-modul[data-design][data-breit] .tb-zwei[data-tag="ja"]{grid-template-columns:minmax(0,1fr) clamp(360px,30%,560px)}}
`;

/** Les attributs de la racine d'un écran du module : { "data-breit": "ja" } sous la clé, {} sinon (toute erreur = AUS). */
export function breitAttr() {
  try { return meinFokusAn() ? { "data-breit": "ja" } : {}; } catch { return {}; }
}

/** La feuille, à rendre en DERNIER enfant de la racine ; null sous AUS. */
export function breitStil() {
  try { return meinFokusAn() ? <style data-anker="buero-breite">{BREIT_CSS}</style> : null; } catch { return null; }
}
