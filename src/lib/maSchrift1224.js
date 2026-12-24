// ============================================================
//  MA-TELEFON · 24.12.2026 — LA GRANDE ÉCRITURE SUR LE TÉLÉPHONE DU MITARBEITER (Profil › Anzeige, 110 à 200 %).
//  Deux défauts, mesurés à 320, 360 et 390 :
//   ① une partie de l'écran doublait (les --fs-* de la maison), le texte des cartes restait petit : les --mx-fs-* de la palette sont des
//      px fixes. Clé `ma:schrift_folgt_1224`, STANDARD AUS : AN, ils suivent le même réglage. Fiche : docs/schalter/ma-schrift-folgt-1224.md ;
//   ② ce qui doublait sortait de sa boîte : barre du bas hors de l'écran, heures et noms coupés, mots l'un sur l'autre. Corrigé sans clé.
//  À 100 % et en dessous, aucune règle n'est posée : l'écran d'hier, octet pour octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const MA_SCHRIFT_SCHALTER = "ma:schrift_folgt_1224";
const an = () => { try { return schalterAn(MA_SCHRIFT_SCHALTER) === true; } catch { return false; } };
/** Les tailles de la palette (styles/ma-app.js, `.maapp{--mx-fs-…}`), en px à 100 %. */
export const MX_FS = Object.freeze({ "11": 12, "11-5": 12, "12": 12, "12-5": 12.5, "13": 13, "13-5": 13.5, "14": 14, "14-5": 14.5, "15": 15, "15-5": 15.5, "16": 16, "16-5": 16.5, "17": 17, "18": 18, "20": 20, "21": 21, "26": 26,
  "3xs": 12, xxs: 12, xs: 12, sm: 13, md: 14, lg: 15, xl: 17, "2xl": 19, "3xl": 22, "4xl": 26, "5xl": 30 });

/** Celles de telPremium/basis.css, en px à 100 % (rem de 16 px). */
export const TP_FS = Object.freeze({ titel: 20, untertitel: 17, text: 15, notiz: 13, zahl: 24, mini: 12 });
/** Un titre est déjà grand : il grandit moins vite que le texte, sinon trois mots remplissent l'écran. */
const wuchs = (px, f) => Math.round(px * (px >= 20 ? 1 + (f - 1) * .6 : f) * 2) / 2;
const variablen = (f) => [...Object.entries(MX_FS).map(([n, px]) => `--mx-fs-${n}:${wuchs(px, f)}px`), ...Object.entries(TP_FS).map(([n, px]) => `--tp-fs-${n}:${wuchs(px, f)}px`)].join(";");
const A = "html[data-maapp] .maapp";   // les feuilles et la page de l'app du Mitarbeiter ; le bureau n'est pas visé
/** Ce qui tenait à 100 % et sortait de sa boîte au-dessus. */
const gross = (f) => `
@media (max-width:1023px){
/* la barre du bas : ses six mots restent à l'écran */
${A} .mx-tabbar.mx-tabbar.mx-tabbar button{font-size:max(12px,min(${12 * f}px,3.7vw));min-width:0}
/* un champ grandit jusqu'où sa saisie se lit encore */
${A} :is(input:not([type=checkbox]):not([type=radio]),textarea,.jw-knopf,.zeit-anzeige,.datum-anzeige){font-size:min(${16 * f}px,5.6vw)!important}
/* un mot trop long se coupe à la syllabe, il ne passe pas sous son voisin */
${A} :is(.mx-page,.mx-sheet,.modal) :is(svg,.mx-ib,.mx-x){flex-shrink:0}
${A} :is(.mx-page,.mx-sheet,.modal){hyphens:auto;overflow-wrap:break-word}
${A} :is(.mx-btn,.mx-quiet>button,.mx-prof-soc>button,.mx-pres button,.mx-pres button span,.mx-pl-foot button,.seg2 button,.mx-q-einzeilig,.mx-wk-c *,.mx-sheet b){white-space:normal;height:auto;overflow-wrap:break-word}
${A} :is(.mx-wk-c,.mx-prof-row>*,.mx-pres button span){min-width:0}
${A} :is(.signatur-fuss,.mx-pl-foot,.mx-fg-a,.mx-sd-r,.mx-prof-row,.mx-sd-hero){flex-wrap:wrap}
}${f < 1.25 ? "" : `
@media (max-width:1023px){
/* côte à côte seulement quand les deux tiennent */
${A} :is(.mx-pres.mx-pres.mx-pres,.mx-prof-soc,.mx-prof-fr,.mx-pfs-b,.mx-kv,.seg2,.mx-sd-r[data-anker="mitarbeiter-ist-zeit"]){grid-template-columns:minmax(0,1fr)}
${A} .mx-sh-f.mx-sh-f{display:grid;grid-template-columns:minmax(0,1fr)}
${A} .seg2.seg2{grid-auto-flow:row;grid-auto-columns:auto}
${A} .mx-vgrid{grid-template-columns:repeat(2,minmax(0,1fr))}
/* la question (hors de .maapp) : clavier ouvert, le champ du motif garde sa place */
html[data-maapp] .frage-bg .modal-h b{font-size:min(${15 * f}px,5vw)}
html[data-maapp] .frage-bg .m-actions.m-actions>button{font-size:min(${14 * f}px,4.4vw)}
html[data-maapp] .frage-bg :is(input,textarea){font-size:min(${16 * f}px,5.6vw)!important}
html[data-maapp] .frage-bg .frage-b{font-size:min(${14 * f}px,5vw)}
${A} .mx-plak{white-space:normal;justify-self:start}
/* Stunden : la date passait sous l'horaire ; date et heures en haut, le chantier dessous sur toute la largeur */
${A} .mx-srow.mx-srow:not(.st){grid-template-columns:minmax(0,1fr) auto}
${A} .mx-srow.mx-srow .mx-sdt{width:auto}
${A} .mx-srow.mx-srow:not(.st) .mx-sdt{grid-area:1/1;flex-direction:row;align-items:baseline;gap:var(--sp-2)}
${A} .mx-srow.mx-srow:not(.st) .mx-hh{grid-area:1/2}
${A} .mx-srow.mx-srow:not(.st) .mx-tx{grid-area:2/1/auto/span 2}
${A} .mx-srow.mx-srow:not(.st) .mx-mst{grid-area:3/1/auto/span 2;white-space:normal}
/* les tuiles : la troisième sortait de l'écran ; autant de colonnes qu'il en tient */
html[data-tel-premium][data-maapp] .maapp.maapp .mx-kpis.mx-kpis{grid-template-columns:repeat(auto-fit,minmax(min(100%,${90 * f}px),1fr))}
html[data-tel-premium][data-maapp] .maapp.maapp .mx-kpi.mx-kpi.mx-kpi b.mx-q-saldo{font-size:min(${wuchs(19, f)}px,9vw)}
/* Tank : le nom d'une demande en entier, l'état dessous */
${A} .mx-tkc.mx-tkc .mx-l1{flex-wrap:wrap}
${A} [data-kf-design]:not(#kfd) .mx-tkc.mx-tkc .mx-l1 b,${A}:not(#kfd) .mx-tkc.mx-tkc .mx-l1 b{display:block;-webkit-line-clamp:unset;line-clamp:unset;flex:1 1 100%;white-space:normal;overflow:visible}
/* les trois chiffres du Tank et les lignes du Stundenkonto */
${A}:not(#kfd) .mx-hero .mx-hst.mx-hst{grid-template-columns:repeat(auto-fit,minmax(min(100%,${90 * f}px),1fr))}
${A} .mx-ur.mx-ur{flex-wrap:wrap}
${A} .mx-ur.mx-ur>span{flex:0 1 auto;max-width:100%;overflow-wrap:break-word}
/* Anträge : la colonne de droite sortait de l'écran (K7) */
${A} .antr-btns.antr-btns.antr-btns{grid-template-columns:repeat(auto-fit,minmax(min(100%,${100 * f}px),1fr))}
${A} .antr-btns.antr-btns button{min-width:0;overflow-wrap:break-word}
/* Team : « Chat » et « Keine offenen Punkte » sortaient de la carte verte */
${A} .mx-team-held.mx-team-held .mx-acts{flex-wrap:wrap}
${A} .mx-team-held.mx-team-held .mx-acts .mx-btn{max-width:100%;min-width:0;height:auto;white-space:normal}
${A} .mx-team-held .mx-team-held-fuss>span:first-child{flex:1 1 auto;min-width:0}
/* un chat ouvert : le titre prenait tout l'écran et la ligne où l'on écrit passait sous la barre du bas */
${A} .mx-chat.mx-chat .mx-ch-h .mx-tx b{font-size:min(${15 * f}px,5.2vw)}
${A} .mx-chat.mx-chat :is(.mx-ch-h .mx-tx small,.mx-sysm){font-size:min(${13 * f}px,4.4vw)}
${A} .mx-chat.mx-chat .mx-msgs:has(>.mx-tempty){justify-content:flex-start}
${A} .mx-chat.mx-chat .mx-msgs>.mx-tempty{flex-shrink:0;height:auto}
${A}:not(#kfd) .mx-chat .mx-comp.mx-wa-comp:has(>.mx-team-thema){flex-wrap:wrap}
${A}:not(#kfd) .mx-chat .mx-comp.mx-wa-comp>.mx-team-thema{flex:1 1 100%;max-width:none}
/* le chapeau d'une feuille : sa petite ligne prenait la moitié de l'écran */
${A} .mx-sheet .mx-sh-h.mx-sh-h>span>small{font-size:min(${13 * f}px,5vw)}
/* les cinq étapes de la demande restent côte à côte et se lisent */
${A} .kfs .kfs-dot.kfs-dot :is(span,small){font-size:max(12px,min(${12 * f}px,3.4vw))}
${A} .kfs .kfs-dot.kfs-dot>i{font-size:min(14px,5vw)}
${A} .mx-sd-hero>.mx-stc{position:static;white-space:normal}
}
/* clavier ouvert dans un chat : le titre sur une ligne, pour que la ligne où l'on écrit reste visible */
@media (max-width:1023px) and (max-height:31rem){
${A}:not(#kfd) .mx-chat:has(>.mx-comp) :is(.mx-team-kollegen,.mx-sysm,.mx-ch-h .mx-tx small){display:none}
${A}:not(#kfd) .mx-chat:has(>.mx-comp) .mx-ch-h{padding-block:0;min-height:0}
${A}:not(#kfd) .mx-chat:has(>.mx-comp)>.mx-msgs{padding-block:0}
${A}:not(#kfd) .mx-chat:has(>.mx-comp) .mx-ch-h .mx-tx b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
}`}`;
/** La feuille pour ce réglage ; vide à 100 % et en dessous. */
export function maSchriftCss(prozent, folgt = an()) {
  const f = Number(prozent) / 100; if (!(f > 1)) return "";
  // l'entête reste comme elle est ; initiales, anneau et jours vivent dans un rond ou une case de taille fixe
  const mx = folgt ? `.maapp.maapp{${variablen(f)}}.maapp.maapp :is(.mx-top,.mx-av,.mx-ring,.mx-pd-d,.mx-week){${variablen(1)}}` : "";
  return mx + gross(f);
}
export function maSchriftFolgen(doc, prozent) {
  if (!doc || !doc.head || typeof doc.getElementById !== "function") return;
  const css = maSchriftCss(prozent), da = doc.getElementById("ma-schrift-1224");
  if (!css) { if (da) da.remove(); return; }
  const st = da || doc.createElement("style"); st.id = "ma-schrift-1224"; if (st.textContent !== css) st.textContent = css; if (!da) doc.head.appendChild(st);
}
