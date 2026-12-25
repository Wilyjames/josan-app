// ============================================================
//  06.11.2026 · LOT css-mobile — LE TÉLÉPHONE, ÉCRAN MITTEILUNGEN ET COQUE.
//
//  Ordre de Proprietaire (21:14Z) : « le CSS doit être corrigé ». Capture d'un
//  Android à ~412 px, Mitteilungen de la Dispo. Six défauts, mesurés au
//  navigateur par la sonde scripts/css-mobil/sonde.mjs (ROUGE avant, VERT
//  après), à 360 / 390 / 412 px, clair et sombre :
//
//  ① LE TITRE COUPÉ « Mitteilun-gen ». Deux causes : la césure automatique
//    (`hyphens:auto`, refonte/kopf.js ⑦) coupe le MOT, et cinq gestes de
//    44 px ne laissent au titre que ~45 px à 360. Au téléphone étroit
//    (≤ 620 px depuis ⑨), deux gestes se replient dans le tiroir ☰, où ils existent
//    déjà : « Tutorial » (premier article) et « Abmelden » (pied). Restent
//    l'équipe, la cloche et la loupe. Le titre ne se césure plus : il passe
//    à la ligne entre les mots s'il le faut (clause 270 ③), jamais au milieu.
//  ② LA BARRE COLLANTE RECOUVRE. L'en-tête (titre + sélecteur KW) colle en
//    haut ; ce que l'app amène à l'écran (scrollIntoView, ancres) se posait
//    DESSOUS. Le défileur de la page réserve maintenant la hauteur de
//    l'en-tête (`scroll-padding-top`), une ligne ou deux selon que la KW
//    est là.
//  ③ LE DOUBLE DÉFILEMENT. La file « Anfragen » était une lucarne de
//    min(60vh,560px) (scrollFein.js, 04.11) dans une page qui défile : coupée
//    au milieu d'une carte, le pied « Noch nicht gelesen » collé dessous.
//    DÉCISION (lot css-mobile, autonomie) : au téléphone la file prend sa
//    hauteur et c'est la page qui défile — l'ordre du 06.11 est le plus
//    récent et porte sur cet écran précis. Au bureau et à la tablette, la
//    borne des longues listes (Wortlaut 437/442, 04.11) reste.
//  ④ LES BADGES IRRÉGULIERS. Nom, type et « Dringend » étaient frères d'une
//    même rangée flexible : selon la longueur du nom, « Dringend » finissait
//    seul sur une ligne. Au téléphone le nom prend sa ligne, les badges
//    forment la rangée suivante et vont à la ligne proprement, avec un gap.
//  ⑤ LE BAS SOUS LA BARRE. Le contenu réserve la barre du bas plus la zone
//    sûre (`.mobbar-platz`) — la sonde le vérifie sur chaque écran.
//  ①b LA SEMAINE TRONQUÉE. « KW 45 · 02.11-08.11.26 » finissait en « … »
//    à 360 (19 px dans 203 px) : au téléphone étroit, 17 px (--fs-xl).
//  ⑥ LE « 99+ » QUI DÉBORDE. Les pastilles des gestes étaient posées à
//    -5 px, hors du bouton, et sortaient vers le haut. Au téléphone, elles
//    se posent DANS le coin du bouton, en 16 px.
//
//  TOUR DES ÉCRANS (14 rôles + portail MA, 360/390/412, clair/sombre) :
//  ⑦ UNTERKUNFT › BEDÜRFNISSE : les cases « .chk » portent au doigt une
//    marge de -6 px (styles.js l.520, zone tactile de 44 px sans bouger le
//    dessin). Dans cette rangée qui va à la ligne, les zones de deux lignes
//    se chevauchaient de 4 px : un doigt entre deux cases cochait la voisine.
//    Ici la rangée garde ses 44 px par case, sans marge négative.
//
//  ⑧ PORTAIL MITARBEITER (la sonde ne l'atteignait pas : `?demo=ma` sans
//    `mid` montre « Kein Mitarbeiter-Datensatz » ; corrigé, 7 onglets) :
//    · le nom « Dorian He… » était tronqué par 4 gestes de 44 px (le portail
//      n'a pas de tiroir où les replier) : ≤ 430 px, la salutation (« Schöne
//      Nacht », répétée en tête de « Heute ») cède sa ligne et le nom passe
//      sur deux lignes au besoin, sans « … » ;
//    · la pastille de la cloche se pose dans le bouton, comme côté Dispo ;
//    · ce qu'on amène en haut reste sous l'en-tête collant (scroll-padding) ;
//    · « Stunden » ne se tronque plus dans la barre d'onglets à 360 px.
//
//  ⑨ RELECTURE C.rel-css (07.11, m1) — LA CÉSURE, MESURÉE. `sonde.mjs --titel`
//    lit le titre de chacune des 68 vues du menu de 360 à 620 px. Sur la prod
//    nue : 260 rouges (« Leistungs-nachweise », « Mitteilun-gen »…). Avec le
//    repli à ≤ 430 px seulement : 16 rouges, tous à 431 px — sans repli il ne
//    reste que 115 px au titre, et « Leistungsnachweise » (138 px) se coupe
//    (hyphens:auto) ou déborde de 23 px (hyphens:manual, vérifié). Le repli
//    des deux gestes couvre donc toute la plage téléphone (≤ 620 px, celle de
//    l'en-tête mobile) : 0 rouge, le plus long titre réel garde 4 px de marge
//    à 360. `hyphens:manual` n'est alors exigé par AUCUN titre réel : la ligne
//    reste, DÉFENSIVE, pour qu'un futur titre trop long déborde (la sonde le
//    voit : « tronqué ») au lieu d'être coupé en silence au milieu du mot.
//  m2 (C.rel-css, jeton A a0f5) : « Abmelden » est visé par son ancre
//    `schale-abmelden` (App.jsx), plus par sa place dans la barre.
//
//  Fichier séparé, chargé en DERNIER par qualitaet.js : styles.js (21440),
//  App.jsx (22520) et roles.js (1901) ne bougent pas d'une ligne. Jetons
//  seuls, aucune couleur en dur, aucun !important.
// ============================================================
import { LANGE_TEXTE_1223_CSS } from "./langeTexte1223.js";   // 23.12 : longs noms à 768 et 1440, posé tout à la fin
import { BUERO_ECRANS_CSS } from "./bueroEcrans.js";   // 11.11 HOTFIX-ECRANS bureau : posé en DERNIER (tablettes, iPad, cibles tactiles)
import { TELEFON_BUERO_CSS } from "./telefonBuero1225.js";   // 25.12 : les modules du bureau au téléphone
export const MOBIL_FEIN_CSS = `
/* 08.11.2026 B.css-mobile (décision B) : SOUS 360 px, la loupe se replie aussi. À 320 px il restait 104 px au titre ;
   cinq titres d un seul mot (« Leistungsnachweise » 139 px, « Lohnabrechnungen » 134 px…) étaient coupés net, et la
   césure reste interdite (clause 270 ③). La recherche vit déjà dans le tiroir ☰ (son champ en tête de menu) : le
   titre regagne 52 px, le plus long tient. Banc : scripts/css-mobil/bureau-titel-320.mjs. */
@media screen and (max-width:359px){.shell .main>.mainbar .mainbar-tools>.nbell-wrap+.mbt{display:none}}
@media screen and (max-width:620px){
 .shell .main>.mainbar .mainbar-tools>.tut-anstoss,.shell .main>.mainbar .mainbar-tools>[data-anker="schale-abmelden"]{display:none}
 .shell .main>.mainbar>.mainbar-t{/* défensif, voir ⑨ */hyphens:manual;-webkit-hyphens:manual;overflow-wrap:normal;word-break:normal}
 .shell .main>.mainbar .nbell-badge,.shell .main>.mainbar .mainbar-tools .tut-anstoss-stand:not(.tut-anstoss-fortsetzen){top:2px;right:2px;min-width:16px;height:16px;padding:0 4px;font-size:var(--fs-sm);line-height:16px;max-width:calc(100% - 4px);box-sizing:border-box}
 /* 25.12.2026 (MA-TELEFON, image du Chef : « 99+ » coupait la cloche et le « W ») : le badge se pose sur l angle, l icône reste entière */
 .shell .main>.mainbar .nbell .nbell-badge.nbell-badge{top:calc(var(--sp-1)*-1.25);right:calc(var(--sp-1)*-1);max-width:none;font-weight:600;letter-spacing:-.02em}
 html .shell .jd-knopf.jd-knopf .jd-zahl.jd-zahl{top:calc(var(--sp-1)*-1.75);right:calc(var(--sp-1)*-1.5);min-width:16px;height:16px;padding:0 4px;font-size:var(--fs-sm);font-weight:600;line-height:16px;letter-spacing:-.02em}
 nav.mobbar.mobbar>button .mobbar-n{top:1px;left:calc(50% + var(--sp-2));font-weight:600}
 /* 25.12.2026 (MA-TELEFON, « premium même au tél ») : im Büro am Telefon EIN Kleid. Vorher in einer Seite : Pillen, Ecken von 7 bis 18 px, Schrift 650 bis 750, Kasten im Kasten.
    Ein Radius je Knopf, ein Radius je Karte, ein weicher Schatten statt Rahmen und Schatten, kein Farbbalken links. Farben, Wörter und Plätze bleiben. */
 .shell .content:not(#_):not(#_) :is(.v2e-knopf,.zpl-knopf,.zp-aktion,.zq1b-knopf,.zq1s-knopf,.tb-knopf:not(.tb-knopf-prim),.btn-prim,.btn-ghost,.zn-knopf,.sx-alle-knopf,.jd-g,.loes-z){border-radius:var(--jo-r);font-weight:var(--jo-fest);letter-spacing:0;box-shadow:none}
 .shell .content:not(#_):not(#_) :is(.zp-karte,.v2e-karte,.zpl-karte,.zpl-held,.tb-cp-tafel,.tb-cp-liste,.tb-person-karte,.tb-funktion,.tb-kachel-reihe,.zq1b,.zq1s,.lgn-block,.jd-band){border-width:0;border-radius:var(--jo-r-karte);box-shadow:var(--jo-schatten)} html[data-hf-texte-1214] .shell .content:not(#_):not(#_) .zpl>.zcp-seite{border-width:0;border-radius:var(--jo-r-karte);box-shadow:var(--jo-schatten)}
 .shell .content:not(#_):not(#_) :is(.zq1b-zeile,.v2t-vk,.v2w,.zq1s){border-left-width:0}
 .shell .content:not(#_):not(#_) .v2l-zeile{box-shadow:none}
 .shell .content:not(#_):not(#_) .v2z-zeile>.v2e-vd{padding:0;border:0;background:none;font-weight:var(--jo-fest)}
 html:has(.shell .main>.mainbar){scroll-padding-top:calc(68px + var(--sp-2))}
 html:has(.shell .main>.mainbar>.wp){scroll-padding-top:calc(124px + var(--sp-2))}
 .mz-schlange .mz-liste{max-height:none;overflow-y:visible;padding-right:0;scrollbar-gutter:auto}
 .mz-zeile-kopf{gap:var(--sp-1) 6px}
 .mz-zeile-kopf>.mz-name{flex:1 1 100%;min-width:0;overflow-wrap:break-word}   /* B.t25 : un NOM, des mots — break-word (v10.ein-wort-bricht-nicht-in-der-mitte) */
 .mz-schlange>.mz-hinweis{margin-top:var(--sp-3)}
 .uke-beduerfnisse{row-gap:var(--sp-1)}
 .uke-beduerfnisse>.chk{margin-block:0}
}
@media screen and (max-width:620px){
 .maapp .mahead .nbell-badge{top:2px;right:2px;min-width:16px;height:16px;padding:0 4px;font-size:var(--fs-sm);line-height:16px;max-width:calc(100% - 4px);box-sizing:border-box}
 html:has(.maapp .mahead){scroll-padding-top:calc(64px + env(safe-area-inset-top,0px) + var(--sp-2))}
}
@media screen and (max-width:430px){
 .maapp .mahead .ma-gruss{display:none}
 .maapp .mahead .ma-name{white-space:normal;text-overflow:clip;overflow:hidden;overflow-wrap:break-word;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2}
 .maapp .tabbar button>span{letter-spacing:0}
 .shell .main>.mainbar>.wp .jw .jw-wert{font-size:min(var(--fs-xl),4.4vw);letter-spacing:-.01em}
}
` + LANGE_TEXTE_1223_CSS + BUERO_ECRANS_CSS + TELEFON_BUERO_CSS;
