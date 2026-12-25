// ============================================================
//  V2 · LAGE · css:v2_lage_desktop_1221 (C2-LAGE-DESKTOP, compte 2, 21.12.2026) — Chef : « Tu as oublié de changer la version
//  desktop. La version desktop est toujours cacophonique. » La PAGE d'accueil Leitung / GF entière (Cockpit › Lage :
//  smart/components/Lage.jsx, ancre lage.schirm), relevée dans la vraie app à 1280, 1440 et 1920 (relevé :
//  docs/plan-1217/compte2/LAGE-DESKTOP-1221.md), rangée en CSS seulement :
//   · au bureau (≥ 64rem de fenêtre) : une colonne de largeur lisible (au plus 78rem), centrée, mêmes écarts entre les blocs ;
//     à partir de 90rem, une grille de deux colonnes alignées : les blocs pleins (Lage, Leitstand, Mein Zwilling, Aufgaben…)
//     prennent toute la largeur, les petites cartes du Zwilling (Ablauf-Kontrolle, Engpass, Ereignis, Prognose, Ketten,
//     Fristen, Radar) se rangent deux par deux, même hauteur ;
//   · [clé à part : css:v2_lage_desktop_ordre_1221, ORDRE_CSS] Chef (21.12, dans la session C2-LAGE-DESKTOP, capture annotée) : « c'est là que doit commencer la page, comme avant ; ce qui est en haut doit être
//     intégré plus bas ou en bas de page » → au bureau, la page commence (après le Gruß) par la Kette der Stunde du
//     Leitstand, puis tout de suite la tête du Leitstand (« … Std. zu prüfen », choix de la semaine ; 25.12., Chef : « changer les
//     dates … comme avant » — elle était tombée 4000 px plus bas), ses tuiles, Bilanz et Regelkreis ;
//     la ligne Josan, la Lage V2, les Kennzahlen (Zähler und Nenner) et les Stammdaten passent en bas de page (avant « Mehr »).
//     Ordre par `order` seulement : le DOM, la lecture et le clavier ne changent pas d'ordre dans chaque bloc ;
//   · une seule hiérarchie de titres : titre de carte = var(--fs-xl), titre de section dans une carte = var(--fs-md)
//     (avant : 10, 13, 15, 16, 17, 18, 22 et 26 px pour le même niveau) ;
//   · la ligne « Josan: … » devient un bandeau de la grille (même bord, même largeur que les cartes) ;
//   · « Signale » seul dans sa rangée prend toute la largeur (avant : une demi-carte et un vide à droite), liste en deux
//     colonnes ;
//   · chaque information une seule fois (à toutes les largeurs, le défaut est le même au téléphone) : « Umfang: … » n'est
//     plus répété dans la ligne « Stand » quand le choix « Umfang: … » est juste dessous ; la « Kette der Stunde » de la
//     carte Lage V2 (7 tuiles) n'est plus montrée quand le Leitstand montre la Kette de la même page.
//  Toute règle est CIBLÉE sur l'ancre de la page ([data-anker="lage.schirm"]) : une feuille d'un autre écran ne l'écrase pas,
//  et elle n'écrase rien hors de cette page. Jetons de l'app seulement (var(--fs-*), rem, % ; aucune unité px hors 1px).
//  AUS (clé absente ou ≠ « an ») : lageDesktopStilDazu() → null ; l'hôte (heuteBuero/HeuteBuero.jsx) rend alors l'arbre
//  d'hier, tel quel : l'écran à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LAGE_DESKTOP = "css:v2_lage_desktop_1221";
export const lageDesktopAn = () => { try { return schalterAn(V2_LAGE_DESKTOP) === true; } catch { return false; } };
/** 2e clé (COORD2, 21.12) : l'ordre de la page seulement, séparé de la grille. */
export const V2_LAGE_DESKTOP_ORDRE = "css:v2_lage_desktop_ordre_1221";
export const lageOrdreAn = () => { try { return schalterAn(V2_LAGE_DESKTOP_ORDRE) === true; } catch { return false; } };
/** 3e clé (C2-NEU-UNTEN, 21.12) — Chef : « Sur le téléphone, pourquoi la Lage ne commence pas par Kette der Stunde ? »
 *  Le même ordre à TOUTES les largeurs (390 compris). AUS : aucune feuille. */
export const V2_LAGE_ORDRE_MOBIL = "css:v2_lage_ordre_mobil_1221";
export const lageOrdreMobilAn = () => { try { return schalterAn(V2_LAGE_ORDRE_MOBIL) === true; } catch { return false; } };

/** Le haut (lage.schirm) et, sous josan:zwilling_eins_1223, le bas de la même page (lage.rest) : un seul ordre (24.12). */
const S = ':is([data-anker="lage.schirm"],[data-anker="lage.rest"])';
const V2 = `${S} [data-anker="v2.lage.voll"]`;
/** Le conteneur de la page : l'ancre quadruplée, pour passer devant les feuilles de la coque (.lage.start-seite.sx…). */
const S4 = S.repeat(4);
/** Les petites cartes du Zwilling, rangées deux par deux à partir de 90rem. */
const PAARE = ["zwilling.ablauf-kontrolle", "zwilling.engpass_traeger", "zwilling.ereignis_start", "zwilling.prognose_ist",
  "zwilling.prognose_basen", "lage.ketten", "lage.fristketten", "lage.radar-kurz"];
const PAAR = `:is(${PAARE.map((a) => `[data-anker="${a}"]`).join(",")})`;
/** Titres de carte (un seul niveau). */
const KARTE_T = [".zp-titel", ".sx-karte-kopf>.sx-h", ".q3o-kopf>h3", '[data-anker="zwilling.leitstand.monat"]>header h2',
  ".zpl-karte .zpl-teil>div>h3", ".zq1b-kopf>h3", ".zq1s-kopf>h3", '[data-anker="zwilling.kette.reste"] h3',
  ".tb-mzf-titelblock>h2", ".tb-wbl-ruhe h3", '[data-anker="zwilling.prognose_basen"] .zp-karte>h3',
  '[data-anker="v2.lage.voll"]>.v2e-karte>h3:first-of-type', '[data-anker="v2.lage.voll"] .v2l-kopf>h3'];
/** Titres de section à l'intérieur d'une carte. */
const TEIL_T = [".zp-abschnitt>h3", ".zq7-teil>h3", ".zkr4-block h4", ".q3o-teil>h4", ".tb-ablauf-kopf h3", ".tb-mzf-block>h3",
  '[data-anker="zwilling.kette.beobachter"] h4', '[data-anker="v2.lage.voll"]>.v2e-karte>h3:not(:first-of-type)', ".lage-h"];
/** Les titres : l'ancre doublée (spécificité + 1) pour passer devant les feuilles des modules, sans !important. */
const sel = (l) => l.map((x) => `${S}${S} ${x}`).join(",");

export const DESKTOP_CSS = `
${V2} .v2e-neu:has(>details.v2l-umfang) .v2l-meta{--v2l-umfang:none}
${V2} .v2e-neu .v2l-meta>[data-v2l-stand]+span{display:var(--v2l-umfang,inline)}
${S}:has([data-anker="zwilling.leitstand.kette"]) [data-anker="v2.lage.voll"]>.v2e-karte>:is(h3:has(+.v2l-kette),.v2l-kette){display:none}
@media (min-width:64rem){
${S4}{box-sizing:border-box;width:100%;max-width:78rem;margin-inline:auto;gap:1rem}
${S}>*{min-width:0}
${S}>[data-anker="lage.heute.buero"]{max-width:none;margin:0;padding:.75rem 1.25rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--flaeche);line-height:1.4}
${sel(KARTE_T)}{font-size:var(--fs-xl);font-weight:700;line-height:1.25;letter-spacing:0;text-transform:none}
${sel(TEIL_T)}{font-size:var(--fs-md);font-weight:700;line-height:1.3;letter-spacing:0;text-transform:none}
${S} .tb-mzf-neben>:only-child{grid-column:1/-1}
${S} .tb-mzf-neben>[data-anker="mein-zwilling.signale"]:only-child>ul{columns:2 22rem;column-gap:2rem}
${S} .tb-mzf-neben>[data-anker="mein-zwilling.signale"]:only-child>ul>li{break-inside:avoid}
}
@media (min-width:90rem){
${S}{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:row dense;align-items:stretch;column-gap:1.25rem}
${S}>*{grid-column:1/-1}
${S}>${PAAR}{grid-column:auto;display:flex;flex-direction:column}
${S}>${PAAR}>:is(.zp-karte,.sx-karte){flex:1 1 auto}
${S}>${PAAR}.sx-karte{height:auto}
}
`;

/** css:v2_lage_desktop_ordre_1221 : au bureau (≥ 64rem), la page commence par la Kette der Stunde du Leitstand ; la tête du
 *  Leitstand (choix de la semaine) suit la Kette — dans lage.rest (la Kette du jour est déjà en haut), elle ouvre le bloc et la Kette de la semaine choisie suit ; Josan, Lage V2, Zähler und Nenner, Stammdaten en bas (avant « Mehr »). `order` seulement. */
export const ORDRE_CSS = `
@media (min-width:64rem){
${S}>[data-anker="entlasten.gruss"],${S}>[data-anker="lage.kopf"]{order:-2}
${S}>[data-anker="zwilling.leitstand"]{order:-1}
${S}>:is([data-anker="lage.heute.buero"],[data-anker="v2.lage.voll"],[data-anker="v2.lage.tafel"],[data-anker="v2.stammqualitaet"]){order:1}
${S}>[data-anker="start.mehr"]{order:2}
${S} [data-anker="zwilling.leitstand.premium"]>[data-anker="zwilling.leitstand.kette"]{order:-4}
${S} [data-anker="zwilling.leitstand.premium"]>.zls-kacheln{order:-1}
${S} [data-anker="zwilling.leitstand.premium"]>[data-anker="zwilling.leitstand.held"]{order:-3}
${S} [data-anker="zwilling.leitstand.premium"]>[data-anker="zwilling.leitstand.woche-nachspielen"]{order:-2}
${S}[data-anker="lage.rest"] [data-anker="zwilling.leitstand.premium"]>[data-anker="zwilling.leitstand.kette"]{order:-1}
}
`;

/** Les règles d'ordre, sans largeur : la page et le bloc Leitstand. */
const ORDRE_REGELN = ORDRE_CSS.replace(/^\s*@media[^{]*\{|\}\s*$/g, "").trim();
/** css:v2_lage_ordre_mobil_1221 : le même ordre que ORDRE_CSS, à toutes les largeurs. `order` n'agit que dans un conteneur
 *  flex ou grid : la page (.lage) et le bloc premium du Leitstand (.zpl) sont posés en colonne flex sous 64rem (au-dessus, la
 *  grille de css:v2_lage_desktop_1221 garde la main). Aucun overflow posé : pas de second défilement. */
export const ORDRE_MOBIL_CSS = `
${ORDRE_REGELN}
@media not all and (min-width:64rem){
${S}{display:flex;flex-direction:column}
${S} [data-anker="zwilling.leitstand.premium"]{display:flex;flex-direction:column}
}
`;

/** Les feuilles des trois clés, posées dans la page Lage (avant ses blocs). Toutes AUS → null (aucun nœud). */
export function lageDesktopStilDazu({ an = lageDesktopAn, ordre = lageOrdreAn, mobil = lageOrdreMobilAn } = {}) {
  const a = an(), o = ordre(), m = mobil();
  if (!a && !o && !m) return null;
  return <>{a ? <style data-v2-lage-desktop="">{DESKTOP_CSS}</style> : null}{o ? <style data-v2-lage-ordre="">{ORDRE_CSS}</style> : null}{m ? <style data-v2-lage-ordre-mobil="">{ORDRE_MOBIL_CSS}</style> : null}</>;
}
