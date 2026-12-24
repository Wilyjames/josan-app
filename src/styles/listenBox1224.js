// ============================================================
//  24.12.2026 — UNE LISTE DÉFILE DANS SA BOÎTE, PAS DANS LA PAGE (ordre du Chef, transmis par COORD4, 24.12. 00:51 UTC).
//  En production, au téléphone, Kraftstoff faisait 62 000 px de haut et Defizit 45 000. Cause : MOBIL-A P2-3 (30.11.) ouvrait toutes les boîtes
//  sous 620 px. Cet ordre-ci le remplace pour les LONGUES listes (plus de quatre lignes : au téléphone, une ligne est une carte de 300 à 900 px) ; une liste courte garde sa hauteur, sans boîte dans la page.
//  Le titre de la liste et son nombre sont au-dessus de la boîte, donc toujours en vue. Arrivé au bout, le doigt fait défiler la page
//  (overscroll-behavior:auto). À l'impression, tout est ouvert (@media screen). « .ganz » reste entière (Noten, règle du 04.09.).
//  Rien ici ne vise l'en-tête, le menu ni la barre.
// ============================================================
/** Plus de quatre lignes : ce qui se dit d'une liste, puis d'un tableau (replié en cartes ou non). mobilA.js s'en sert pour laisser ces boîtes en place. */
export const LANG = ":has(>:nth-child(5))";
export const LANG_TABELLE = ":has(>table>tbody>tr:nth-child(5))";
export const LANG_TBL = ":has(>tbody>tr:nth-child(5))";

const BOX = "max-height:62vh;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent";
// les listes qui n'avaient de boîte à aucune largeur (mesure du 24.12., grand monde inventé : scripts/css-messung-1223/welt-gross.mjs)
const LISTEN = [".nk-liste", ".pjp-raster", ".wis-rang", ".wis-befunde", ".zp-liste", ".kp-liste", ".zq1b-liste", ".lnp-liste", ".sx-tun", ".fiche-luecken-liste", ".uke-liste", ".fp-fahrten-liste", ".v2e-karte>ul"];
export const LISTEN_BOX_1224_CSS = `
.fp-fahrten-liste{display:flex;flex-direction:column;gap:var(--sp-4);min-width:0}
.fp-fahrten-liste>.sec{margin:0;flex:none}
.shell .content .sec-falte>summary.sec-h{display:flex;flex-wrap:nowrap;align-items:center;gap:var(--sp-2);cursor:pointer;list-style:none;min-height:var(--tap,44px);padding-block:var(--sp-2)}
.sec-falte>summary::-webkit-details-marker{display:none}
.shell .content .sec-falte:not([open])>summary.sec-h{border-bottom:0}
.shell .content .sec-falte>summary.sec-h>.sec-t{flex:1 1 0;min-width:0;font-size:var(--fs-md);letter-spacing:0}
.shell .content .sec-falte>summary.sec-h>.sec-act{flex:none;width:auto;margin:0}
.shell .content .sec-falte>summary.sec-h::after{content:"";display:block;position:static;flex:none;width:.45rem;height:.45rem;margin:0 .25rem .2rem .25rem;color:var(--tx-muted);border:solid;border-width:0 2px 2px 0;background:none;transform:rotate(45deg)}
.shell .content .sec-falte[open]>summary.sec-h::after{transform:rotate(225deg);margin-bottom:-.2rem}
@media (max-width:400px){.shell .content .sec-falte>summary.sec-h>.sec-t{font-size:var(--fs-sm)}}
.wis-falte>summary{display:flex;align-items:center;min-height:var(--tap,44px);cursor:pointer}
.wis-falte>summary>.wis-h3{margin:0}
.wis-falte>summary::before{content:"▸";margin-right:var(--sp-2);color:var(--tx-muted)}
.wis-falte[open]>summary::before{content:"▾"}
.wis-falte>summary::-webkit-details-marker{display:none}
@media screen{
 .shell .content :is(${LISTEN.join(",")})${LANG}{${BOX}}
 .shell .content [data-anker="fg.entschieden"]>.sec-b:has(>.uk-karte:nth-of-type(5)){${BOX}}
 .shell .content [data-anker="datencenter.postfach"] ul${LANG}{${BOX}}
 /* le téléphone du Mitarbeiter (MA-TELEFON, scripts/ma-telefon-1223/welt-ma-gross.mjs) : « Meine Anfragen », Nachweise, Dokumente, ce que l'app fait pour toi */
 .maapp :is(.mx-tkl,.mx-pfs-liste,.zwma-liste)${LANG}{${BOX}}
 .maapp :is(.mx-tkl,.mx-pfs-liste,.zwma-liste,.kf-liste)${LANG}>*{flex-shrink:0}
 .shell .content .dz-tabelle>.table-scroll:not(.tbl-karten)${LANG_TABELLE}{${BOX}}
}
/* au téléphone seulement : le Kosten-Inventar et la liste d'une carte du Zwilling, courts au bureau */
@media screen and (max-width:620px){.shell .content :is(.ki-tabelle,.zvh-liste)${LANG}{${BOX}}
 .shell .content .co-finanzen .fin-bst-liste${LANG}{display:block;${BOX}}}
/* 24.12. (ordre du Chef : remettre les écrans) : au bureau, « Eingegangen je Baustelle » et « Erlös je Schicht » sont de nouveau entiers dans la page */
@media screen and (min-width:621px){.shell .content .ganz-buero{max-height:none}}
`;
