// ============================================================
//  24.12.2026 — UNE LISTE DÉFILE DANS SA BOÎTE, PAS DANS LA PAGE (ordre du Chef, transmis par COORD4, 24.12. 00:51 UTC).
//  En production, au téléphone, Kraftstoff faisait 62 000 px de haut et Defizit 45 000. Cause : MOBIL-A P2-3 (30.11.) ouvrait toutes les boîtes
//  sous 620 px. Cet ordre-ci le remplace pour les LONGUES listes (25.12., COORD, d'après les deux ordres du Chef, « longues listes dans leur boîte » et « tout comme avant » : plus de TRENTE lignes ; jusque-là la liste est entière, comme le 17.12.) ; une liste courte garde sa hauteur, sans boîte dans la page.
//  Le titre de la liste et son nombre sont au-dessus de la boîte, donc toujours en vue. Arrivé au bout, le doigt fait défiler la page
//  (overscroll-behavior:auto). À l'impression, tout est ouvert (@media screen). « .ganz » reste entière (Noten, règle du 04.09.).
//  Rien ici ne vise l'en-tête, le menu ni la barre.
// ============================================================
import { BLATT_FUSS_1224_CSS } from "./blattFuss1224.js";
/** Plus de trente lignes : ce qui se dit d'une liste, puis d'un tableau (replié en cartes ou non). mobilA.js s'en sert pour laisser ces boîtes en place. */
export const LANG = ":has(>:nth-child(31))";
export const LANG_TABELLE = ":has(>table>tbody>tr:nth-child(31))";
export const LANG_TBL = ":has(>tbody>tr:nth-child(31))";

const BOX = "max-height:62vh;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent";
// les listes qui n'avaient de boîte à aucune largeur ; elles l'ont au téléphone seulement (mesure du 24.12., grand monde inventé : scripts/css-messung-1223/welt-gross.mjs)
const LISTEN = [".nk-liste", ".pjp-raster", ".wis-rang", ".wis-befunde", ".zp-liste", ".kp-liste", ".zq1b-liste", ".lnp-liste", ".sx-tun", ".fiche-luecken-liste", ".uke-liste", ".v2e-karte>ul"];
/** Au téléphone seulement : les listes de la Lage et du Zahlen-Cockpit qui grandissent avec le nombre de Baustellen (production, 24.12. : 45 000 px à 360). Au bureau, telles qu'au 22.12. */
export const LISTEN_TELEFON = [".v2t-karten", ".v2l-gruppe", ".v2l-offen", ".v2w", ".zls-aus", '[data-anker="mein-zwilling.signale"] ul', ".v2e [data-v2-fristen-echt]"];
/** « Il y a encore des lignes dessous » (RECETTE, 24.12. : à 390, la première carte remplissait exactement la boîte). La dernière ligne s'efface dans la couleur de la carte, la même règle partout ;
 *  lib/boxMehr.js pose « data-lb-mehr » tant qu'il reste des lignes, et l'enlève au bout. */
export const BOXEN_1224 = [".kf-liste", ".table-scroll", ".tbl-wrap", ".sec-b", ".lange-liste", ".mat-engpass-grid", ".fin-bst-liste", ".pkx", ".feed-scroll", ".aufg-liste", ".taa-zeilen", ".fnl-liste", ".qmu-liste", ".matrix-scroll", ".vlf-koerper", '[data-anker="kraftstoff.ma-eingang-liste"]', ".zvh-liste", ".ki-tabelle", ".tbl-karten>.tbl", '[data-anker="datencenter.postfach"] ul', ...LISTEN, ...LISTEN_TELEFON];
const SCHATTEN = 'content:"";display:block;position:sticky;bottom:var(--lb-unten,0px);left:0;z-index:3;flex:none;grid-column:1/-1;width:100%;height:0;margin:0;padding:0;border:0;pointer-events:none;box-shadow:0 0 .5rem .375rem var(--lb-schatten)';
/* « Fahrten je Fahrzeug » : chaque véhicule garde sa propre boîte. Une boîte de plus autour ne montrait qu'un véhicule à la fois, et défilait dans une autre qui défile. */
export const LISTEN_BOX_1224_CSS = `
.fp-fahrten-liste{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0}
.fp-fahrten-liste>.sec{margin:0;flex:none}
${BLATT_FUSS_1224_CSS}
.shell .content .sec-falte>summary.sec-h{display:flex;flex-wrap:nowrap;align-items:center;gap:var(--sp-2);cursor:pointer;list-style:none;min-height:var(--tap,44px);padding-block:var(--sp-2)}
.sec-falte>summary::-webkit-details-marker{display:none}
.shell .content .sec-falte:not([open])>summary.sec-h{border-bottom:0}
.shell .content .sec-falte>summary.sec-h>.sec-t{flex:1 1 0;min-width:0;font-size:var(--fs-md);letter-spacing:0}
.shell .content .sec-falte>summary.sec-h>.sec-act{flex:none;width:auto;margin:0}
.shell .content .sec-falte>summary.sec-h::after{content:"";display:block;position:static;flex:none;width:.45rem;height:.45rem;margin:0 .25rem .2rem .25rem;color:var(--tx-muted);border:solid;border-width:0 2px 2px 0;background:none;transform:rotate(45deg)}
.sec-falte-akt{display:flex;justify-content:flex-end;padding:var(--sp-2) 0 0}
.shell .content .sec-falte[open]>summary.sec-h::after{transform:rotate(225deg);margin-bottom:-.2rem}
@media (max-width:400px){.shell .content .sec-falte>summary.sec-h>.sec-t{font-size:var(--fs-sm)}}
.wis-falte>summary{display:flex;align-items:center;min-height:var(--tap,44px);cursor:pointer}
.wis-falte>summary>.wis-h3{margin:0}
.wis-falte>summary::before{content:"▸";margin-right:var(--sp-2);color:var(--tx-muted)}
.wis-falte[open]>summary::before{content:"▾"}
.wis-falte>summary::-webkit-details-marker{display:none}
/* 25.12., le Chef : « c'est terrible », un trait gris couvrait la dernière ligne de chaque liste. Plus d'ombre : la dernière ligne s'efface dans la couleur de la carte. */
.shell .content{--lb-schatten:var(--flaeche,var(--card))}
@media screen{
 .shell .content :is(${BOXEN_1224.join(",")})[data-lb-mehr]::after{${SCHATTEN}}
 /* sa marge intérieure : l'ombre descend jusqu'au bord */
 .shell .content .sec-b[data-lb-mehr]::after{--lb-unten:-14px}
}
@media screen{
 /* une liste du bureau garde sa boîte : le Kompass montre toutes ses lignes (39 au lieu de 4 groupes le 22.12.) au-dessus du Zahlen-Cockpit ; entière, elle poussait la Gesamtlage 4 300 px plus bas.
    Les Fristketten de la Lage n'en ont plus (COORD4, 24.12.) : comme le 22.12., la liste est entière et chaque ligne se referme */
 .shell .content [data-anker="kompass-gfcockpit"] .zp-liste${LANG}{${BOX}}
 /* le téléphone du Mitarbeiter (MA-TELEFON, scripts/ma-telefon-1223/welt-ma-gross.mjs) : « Meine Anfragen », Nachweise, Dokumente, ce que l'app fait pour toi */
 .maapp :is(.mx-tkl,.mx-pfs-liste,.zwma-liste)${LANG}{${BOX}}
 .maapp :is(.mx-tkl,.mx-pfs-liste,.zwma-liste,.kf-liste)${LANG}>*{flex-shrink:0}
}
/* Zahlen-Cockpit au bureau (ordre du Chef, 24.12.) : ses listes entières, sans défilement dans les blocs, comme le 22.12. ; la boîte ne vaut qu'au téléphone */
@media screen and (min-width:900px){.shell .content .ko-gfcockpit :is(${LISTEN.join(",")})${LANG}{max-height:none;overflow-y:visible}}
/* au téléphone : les filtres du LN-Postfach vont par deux, les catégories de l'Assistent se serrent */
@media screen and (max-width:620px){.shell .content .lnp-filter.lnp-filter.lnp-filter{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-2)}
 .shell .content .lnp-filter>:is([type=search],.lnp-nur,.lnp-hinweis,.datum-feld,.jw+.jw+.jw){grid-column:1/-1}
 .shell .content .lnp-filter>*{min-width:0;width:100%;max-width:none;margin:0}
 .shell .content .kat-wrap.kat-wrap{gap:var(--sp-2)}}
/* la carte du Zwilling montre six lignes d'office : une boîte n'y faisait défiler que 90 px. Elle ne l'a qu'une fois « Alle zeigen » ouvert (plus de trente lignes) */
/* au téléphone seulement (24.12., ordre du Chef de remettre les écrans) : au bureau, chacune de ces listes est de nouveau entière dans la page, comme avant */
@media screen and (max-width:620px){.shell .content .zvh-liste${LANG}{${BOX}}
 .shell .content :is(.ki-tabelle,${LISTEN_TELEFON.join(",")})${LANG}{${BOX}}
 .shell .content :is(${LISTEN_TELEFON.join(",")})${LANG}>*{flex-shrink:0}
 .shell .content :is(${LISTEN.join(",")})${LANG}{${BOX}}
 .shell .content .co-finanzen .fin-bst-liste${LANG}{display:block;${BOX}}
 .shell .content [data-anker="fg.entschieden"]>.sec-b:has(>.uk-karte:nth-of-type(31)){${BOX}}
 .shell .content [data-anker="datencenter.postfach"] ul${LANG}{${BOX}}
 .shell .content .dz-tabelle>.table-scroll:not(.tbl-karten)${LANG_TABELLE}{${BOX}}}
/* 24.12. (ordre du Chef : remettre les écrans) : au bureau, « Eingegangen je Baustelle » et « Erlös je Schicht » sont de nouveau entiers dans la page */
@media screen and (min-width:621px){.shell .content .ganz-buero{max-height:none}}
/* 25.12. (Chef : « trop d'écrans masqués ») : « Alle Aufgaben » enfermait TOUTES les Abteilungen dans une boîte ; au téléphone on n'y voyait qu'une tâche sur 23. Les groupes sont entiers, comme le 17.12. ;
   seule une Abteilung de plus de huit tâches défile dans sa propre boîte */
.shell .content .taa-gruppen.kf-liste{max-height:none;overflow-y:visible}
@media screen and (max-width:620px){.shell .content .taa-zeilen:has(>:nth-child(9)){${BOX}}
 .shell .content .taa-zeilen>*{flex-shrink:0}}
/* A4 24.12 : Kraftstoff, « Belege & Konten » : une phase dont un Beleg a des Teile porte « .ganz » (liste entière) ; aujourd'hui chaque Beleg en a, donc aucune des trois listes n'avait sa boîte.
   Au téléphone seulement ; au bureau, la page du 22.12. */
@media screen and (max-width:620px){.shell .content [data-anker="kraftstoff.belege-phase"] .kf-liste.ganz${LANG}{${BOX}}}
`;
