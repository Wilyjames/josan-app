// ============================================================
//  Z1 · FARBE-R (13.12.2026) — LES ONGLETS DU REGLER PREMIUM EN COULEUR (clé zwilling:farbe_premium_1213, AUS par défaut).
//  Montée SEULEMENT clé allumée, avec la palette partagée (../farbePremium.js, jetons --zp-*) ; tout est sous
//  `.zpl[data-zp-farbe]` : clé coupée, ni attribut ni feuille, le rendu d'hier à l'octet.
//  Une teinte par sens (Ziel bleu, Schritt violet, Vorwarnung ambre, Gefahr rouge, OK vert, Standard gris, A pétrole,
//  B framboise) ; une teinte d'accent par onglet ; deux défauts corrigés : (2) la carte « Fristen » du haut, (3) la colonne
//  « Getragen von » de la table des profils (noms jamais coupés). Aucun px : rem et jetons de la maison.
// ============================================================
import { BUERO_PROFILE } from "../stand.js";
import { ZP_PROFIL_TOENE } from "../farbePremium.js";

const Z = ".zpl[data-zp-farbe]";
const ANKER = (a) => `${Z}[data-anker="zwilling.regler.premium.${a}"]`;

/** La teinte de chaque profil du bureau (rotation stable). */
const PROFIL_TOENE = BUERO_PROFILE.map((p, i) => {
  const t = ZP_PROFIL_TOENE[i % ZP_PROFIL_TOENE.length];
  return `${Z} :is([data-profil="${p}"],[data-matrix="${p}"]){--zp-p:var(--zp-${t});--zp-p-fl:var(--zp-${t}-fl)}`;
}).join("\n");

/** Les sortes de Fristen : Ziel, Schritt, Erinnerung, Vorwarnung, Veraltet. */
const FRIST_TOENE = [["objektiv", "ziel"], ["schritt", "schritt"], ["relance", "erinnerung"], ["vorwarnung", "vorwarn"], ["veraltet", "veraltet"]];

export const REGLER_FARBE_CSS = `
/* — l'accent de chaque onglet — */
${Z}{--zp-ton:var(--zp-ziel);--zp-ton-fl:var(--zp-ziel-fl)}
${ANKER("glieder")}{--zp-ton:var(--zp-schritt);--zp-ton-fl:var(--zp-schritt-fl)}
${ANKER("fristen")}{--zp-ton:var(--zp-erinnerung);--zp-ton-fl:var(--zp-erinnerung-fl)}
${ANKER("szenarien")}{--zp-ton:var(--zp-a);--zp-ton-fl:var(--zp-a-fl)}
${ANKER("vergleich")}{--zp-ton:var(--zp-b);--zp-ton-fl:var(--zp-b-fl)}
${ANKER("autonomie")}{--zp-ton:var(--zp-ok);--zp-ton-fl:var(--zp-ok-fl)}
${ANKER("verlauf")}{--zp-ton:var(--zp-schritt);--zp-ton-fl:var(--zp-schritt-fl)}

/* — cartes : fond à peine teinté, liseré de couleur à gauche, en-tête avec accent — */
${Z} .zpl-karte{background:var(--tbd-card);border-color:color-mix(in oklab,var(--zp-ton) 18%,var(--tbd-line-weich));box-shadow:inset var(--zp-rand) 0 0 var(--zp-ton),var(--tbd-schatten)}
${Z} .zpl-auge{color:var(--zp-ton)}
${Z} .zpl-teil>div{padding-left:0.75rem;border-left:0.1875rem solid var(--zp-ton)}
${Z} .zpl-teil h3{color:var(--tbd-ink)}

/* — l'en-tête (Held) : un dégradé de la teinte, le chiffre clé grand et en couleur — */
${Z} .zpl-held{background:linear-gradient(135deg,var(--zp-ton-fl),color-mix(in oklab,var(--zp-ton) 3%,var(--tbd-card)) 62%);border-color:color-mix(in oklab,var(--zp-ton) 22%,var(--tbd-line-weich));box-shadow:inset var(--zp-rand) 0 0 var(--zp-ton),var(--tbd-schatten)}
${Z} .zpl-held-zahl b{color:var(--zp-ton)}
${Z} .zpl-held-zahl small[data-ton=gefahr]{color:var(--zp-gefahr)}
${Z} .zpl-held-zahl small[data-ton=ok]{color:var(--zp-ok)}

/* — chiffres clés : un trait de couleur en haut, la valeur en couleur — */
${Z} .zpl-zahl{border-top:var(--zp-rand) solid var(--zp-ton)}
${Z} .zpl-zahl>b{color:var(--zp-ton)}
${Z} .zpl-zahl[data-ton=gefahr]{background:var(--zp-gefahr-fl);border-top-color:var(--zp-gefahr)}
${Z} .zpl-zahl[data-ton=gefahr]>:is(b,span){color:var(--zp-gefahr)}
${Z} .zpl-zahl[data-ton=ok]{border-top-color:var(--zp-ok)}${Z} .zpl-zahl[data-ton=ok]>b{color:var(--zp-ok)}
${Z} .zpl-zahl[data-ton=nacht]{background:var(--zp-schritt-fl);border-color:color-mix(in oklab,var(--zp-schritt) 25%,transparent);border-top-color:var(--zp-schritt)}
${Z} .zpl-zahl[data-ton=nacht]>:is(b,small){color:var(--zp-schritt)}
${Z} .zpl-zahl[data-ton=nacht]>span{color:var(--tbd-body)}

/* — chips : l'active pleine et colorée — */
${Z} .zpl-filter{background:color-mix(in oklab,var(--zp-ton) 9%,var(--tbd-line-weich))}
${Z} .zpl-filter button[aria-checked=true]{background:var(--zp-ton);color:var(--tbd-card);box-shadow:0 0.0625rem 0.1875rem color-mix(in oklab,var(--zp-ton) 35%,transparent)}
${Z} .zpl-filter button[aria-checked=true] small{color:inherit;font-weight:800}
${Z} .zrv-chip[aria-pressed=true],${Z} .zr-variante[aria-pressed=true]{border-color:var(--zp-ton);background:var(--zp-ton);color:var(--tbd-card)}
${Z} .zr-variante[aria-pressed=true] small{color:inherit}
${Z} .zrv-chip:hover:not([aria-pressed=true]),${Z} .zr-variante:hover:not([aria-pressed=true]){border-color:var(--zp-ton)}

/* — le bouton principal coloré ; gris seulement désactivé (la raison est écrite dessous, en clair) — */
${Z} .zpl-knopf[data-haupt]{background:var(--zp-haupt);color:var(--zp-haupt-text);box-shadow:0 0.125rem 0.5rem color-mix(in oklab,var(--zp-haupt) 30%,transparent)}
${Z} .zpl-knopf[data-haupt]:hover:not(:disabled){background:color-mix(in oklab,var(--zp-haupt) 86%,var(--tbd-ink));color:var(--zp-haupt-text)}
${Z} .zpl-knopf[data-haupt]:disabled{opacity:1;background:var(--tbd-line-weich);color:var(--tbd-muted);box-shadow:none}
${Z} .zpl-knopf[data-leise]{color:var(--zp-ton)}
${Z} .zpl-knopf:hover:not(:disabled):not([data-haupt]){border-color:var(--zp-ton);background:var(--zp-ton-fl)}

/* — barres : Ist en bleu, et les Stufen en couleurs distinctes — */
${Z} .zpl-b-ist{background:var(--zp-ziel)}
${Z} .zpl-b-gut{background:var(--zp-ok)}${Z} .zpl-b-warn{background:var(--zp-vorwarn)}${Z} .zpl-b-gefahr{background:var(--zp-gefahr)}
${Z} .zr-v1{background:var(--zp-ziel)}${Z} .zr-v2{background:var(--zp-schritt)}${Z} .zr-v3{background:var(--zp-a)}${Z} .zr-v4{background:var(--zp-vorwarn)}
${Z} .zr-verteilung{gap:0.125rem;background:var(--tbd-line-weich)}
${Z} .zr-stufen-leg b i{width:0.75rem;height:0.75rem}

/* — ZIELE et chaîne : Ziel bleu, Schritt violet, écart rouge — */
${Z} .zr-ziel{border-left:var(--zp-rand) solid var(--zp-ziel)}
${Z} .zr-ziel[data-unter]{border-left-color:var(--zp-gefahr);background:color-mix(in oklab,var(--zp-gefahr) 4%,var(--tbd-card))}
${Z} .zr-ziel-zahl b{color:var(--zp-ziel)}
${Z} .zr-ziel[data-unter] .zr-ziel-zahl b{color:var(--zp-gefahr)}
${Z} .zr-ziel-zahl small{color:var(--zp-ok)}${Z} .zr-ziel-zahl small[data-ton=gefahr]{color:var(--zp-gefahr)}
${Z} .zr-ziel-hilft>span>b{color:var(--zp-schritt)}
${Z} .zr-nr{background:var(--zp-schritt);color:var(--tbd-card)}
${Z} .zr-glied{border-left:var(--zp-rand) solid var(--zp-schritt)}
${Z} .zr-glied[data-engpass]{border-left-width:var(--zp-rand)}
${Z} :is(.zr-glied,.zrv-glied)[data-engpass] .zr-nr{background:var(--zp-gefahr);color:var(--tbd-card)}
${Z} .zr-glied[data-leer] .zr-nr,${Z} .zrv-glied[data-stand=ungemessen] .zr-nr{background:var(--zp-standard-fl);color:var(--zp-standard)}
${Z} .zr-glied[data-leer]{border-left-color:var(--zp-standard)}
${Z} .zr-zahl b{color:var(--zp-schritt)}
${Z} .zr-name small{white-space:normal;overflow:visible;text-overflow:clip}
${Z} .zr-glied[data-leer] .zr-zahl b{color:var(--zp-standard)}
${Z} .zr-delta b{color:var(--zp-ok)}${Z} .zr-delta b[data-ton=gefahr]{color:var(--zp-gefahr)}
${Z} .zrv-glied{border-left:var(--zp-rand) solid var(--zp-schritt)}
${Z} .zrv-glied[data-engpass]{border-left-color:var(--zp-gefahr)}
${Z} .zrv-glied[data-stand=ungemessen]{border-left-color:var(--zp-standard)}
${Z} .zr-detail{border-left-color:var(--zp-ziel)}
${Z} .zr-hilft{background:var(--zp-ziel-fl)}${Z} .zr-hilft b,${Z} .zr-hilft>span:first-child{color:var(--zp-ziel)}
${Z} .zr-woche>i{background:var(--zp-ziel)}${Z} .zr-woche[data-unter]>i{background:var(--zp-gefahr)}

/* — FRISTEN : chaque sorte a sa teinte (liseré, pastille, valeur) ; Standard en gris doux — */
${FRIST_TOENE.map(([art, t]) => `${Z} [data-frist^="${art}:"]{--zp-f:var(--zp-${t});--zp-f-fl:var(--zp-${t}-fl)}
${Z} .zpl-filter button[data-filter="${art}"]{--zp-f:var(--zp-${t})}`).join("\n")}
${Z} .zrv-frist{border-left:var(--zp-rand) solid var(--zp-f,var(--zp-standard));background:color-mix(in oklab,var(--zp-f,var(--zp-standard)) 4%,var(--tbd-card))}
${Z} .zrv-frist .zpl-marke{background:var(--zp-f-fl);border-color:transparent;color:var(--zp-f);font-weight:750}
${Z} .zrv-frist-wert>b{color:var(--tbd-ink)}
${Z} .zrv-frist[data-eigen]{border-left-color:var(--zp-f);background:color-mix(in oklab,var(--zp-f) 9%,var(--tbd-card))}
${Z} .zrv-frist[data-eigen] .zrv-frist-wert>b{color:var(--zp-f)}
${Z} .zrv-frist:not([data-eigen]) .zrv-frist-wert>small{color:var(--zp-standard)}
${Z} .zrv-frist[data-gewaehlt]{border-color:var(--zp-f);box-shadow:0 0 0 0.1875rem color-mix(in oklab,var(--zp-f) 22%,transparent)}
${Z} .zpl-filter button[data-filter]:not([data-filter=alle])::before{content:"";flex:none;width:0.5rem;height:0.5rem;border-radius:50%;background:var(--zp-f,var(--zp-ton))}
${Z} .zpl-filter button[data-filter][aria-checked=true]:not([data-filter=alle]){background:var(--zp-f,var(--zp-ton))}
${Z} .zpl-filter button[data-filter][aria-checked=true]::before{background:currentColor}
/* défaut 2 : la carte « Fristen » du haut est dans la colonne de droite — un seul flux, le chiffre SOUS la phrase */
${Z} .zrv-fristen-raster>.zpl-held{grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);align-items:start}
${Z} .zrv-fristen-raster>.zpl-held h2{max-width:none;overflow-wrap:normal;word-break:normal;hyphens:manual}
${Z} .zrv-fristen-raster>.zpl-held .zpl-text{max-width:none}
${Z} .zrv-fristen-raster>.zpl-held .zpl-held-zahl{flex-direction:row;flex-wrap:wrap;align-items:baseline;justify-content:flex-start;gap:0.25rem 0.625rem;min-width:0;text-align:left;padding-top:var(--tbd-s3);border-top:0.0625rem solid color-mix(in oklab,var(--zp-ton) 22%,var(--tbd-line-weich))}
${Z} .zrv-form .zrv-feldgruppe>span{color:var(--zp-ton)}

/* — SZENARIEN et VERGLEICH : A et B, deux teintes ; « mit dem Szenario » en couleur — */
${Z} .zr-ab>.zr-sz:nth-child(1),${Z} [data-szenario-seite="A"],${Z} [data-zp-ab="A"]{--zp-s:var(--zp-a);--zp-s-fl:var(--zp-a-fl)}
${Z} .zr-ab>.zr-sz:nth-child(2),${Z} [data-szenario-seite="B"],${Z} [data-zp-ab="B"]{--zp-s:var(--zp-b);--zp-s-fl:var(--zp-b-fl)}
${Z} .zr-sz{border-left:var(--zp-rand) solid var(--zp-s,var(--tbd-line-weich))}
${Z} .zr-sz[data-wahl]{border-color:var(--zp-s,var(--zp-ton));border-left-width:var(--zp-rand);background:color-mix(in oklab,var(--zp-s,var(--zp-ton)) 6%,var(--tbd-card));box-shadow:var(--tbd-schatten)}
${Z} .zr-sz-buchstabe{background:var(--zp-s-fl,var(--tbd-line-weich));color:var(--zp-s,var(--tbd-muted))}
${Z} .zr-sz[data-wahl] .zr-sz-buchstabe{background:var(--zp-s,var(--zp-ton));color:var(--tbd-card)}
${Z} .zrv-seite .zrv-chip[aria-pressed=true]{border-color:var(--zp-s,var(--zp-ton));background:var(--zp-s,var(--zp-ton))}
${Z} .zrv-seite .zrv-feldname{color:var(--zp-s,var(--zp-ton))}
${Z} .zr-seite[data-nachher]{border-color:var(--zp-ton);background:color-mix(in oklab,var(--zp-ton) 7%,var(--tbd-card))}
${Z} .zr-seite[data-nachher]>b{color:var(--zp-ton)}
${Z} .zr-seite[data-nachher]>span:first-child{color:var(--zp-ton)}
${Z} .zr-sz .zr-seite[data-nachher]{border-color:var(--zp-s,var(--zp-ton));background:color-mix(in oklab,var(--zp-s,var(--zp-ton)) 7%,var(--tbd-card))}
${Z} .zr-sz .zr-seite[data-nachher]>:is(b,span:first-child){color:var(--zp-s,var(--zp-ton))}
${Z} .zr-seite:not([data-nachher]){background:color-mix(in oklab,var(--zp-standard) 5%,var(--tbd-card))}
${Z} .zr-effekt[data-ton=gut]{background:var(--zp-ok-fl);color:var(--zp-ok)}
${Z} .zr-effekt[data-ton=schlecht]{background:var(--zp-gefahr-fl);color:var(--zp-gefahr)}
${Z} .zrv-v-wert[data-ton=gut] b{color:var(--zp-ok)}
${Z} .zrv-besser{background:var(--zp-ok-fl);color:var(--zp-ok)}
${Z} .zrv-vkopf>span:nth-child(3){color:var(--zp-a)}${Z} .zrv-vkopf>span:nth-child(4){color:var(--zp-b)}

/* — PROFILE : chaque profil a sa pastille de couleur ; « abwesend » (choisi) reste rouge — */
${PROFIL_TOENE}
${Z} .zr-profil::before{content:"";flex:none;width:0.5rem;height:0.5rem;border-radius:50%;background:var(--zp-p,var(--zp-standard))}
${Z} .zr-profil[aria-pressed=true]{border-color:var(--zp-gefahr);background:var(--zp-gefahr-fl);color:var(--zp-gefahr);font-weight:700}
${Z} .zr-profil[aria-pressed=true]::before{background:var(--zp-gefahr)}
${Z} .zr-profil:hover:not([aria-pressed=true]){border-color:var(--zp-p,var(--zp-ton))}

/* — ÜBERSICHT : la table — en-tête teinté, le profil avec sa couleur, défaut 3 : « Getragen von » assez large — */
${Z} .zr-ue-kopf{border-radius:var(--tbd-r);background:var(--zp-ton-fl);color:var(--zp-ton);font-size:var(--tbd-t-xs);font-weight:800;letter-spacing:.06em;text-transform:uppercase}
${Z} .zr-ue-zeile{border-left:var(--zp-rand) solid var(--zp-p,var(--zp-ton))}
${Z} .zr-ue-profil b{color:var(--tbd-ink)}
${Z} .zr-ue-profil b::before{content:"";display:inline-block;width:0.5rem;height:0.5rem;margin-right:0.5rem;border-radius:50%;background:var(--zp-p,var(--zp-ton));vertical-align:0.0625rem}
${Z} .zpl-tabelle:has(.zrr-tit) :is(.zr-ue-kopf,.zr-ue-zeile){grid-template-columns:minmax(0,1.1fr) minmax(0,1.7fr) minmax(0,1.1fr) 4.5rem minmax(0,1.5fr)}
${Z} .zpl-tabelle:has(.zrr-tit) .zr-ue-kopf>span:nth-child(2),${Z} .zpl-tabelle:has(.zrr-tit) .zr-ue-zeile>span:nth-child(2){text-align:left}
${Z} .zr-ue-profil b{white-space:normal;overflow:visible;overflow-wrap:normal}
${Z} .zr-ue-vertretung{white-space:normal;overflow:visible}
${Z} .zrr-tit{justify-content:flex-start}
${Z} .zrr-tit>span{max-width:100%;height:auto;min-height:1.625rem;padding:0.125rem 0.625rem;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:normal;line-height:1.3;background:var(--zp-p-fl,var(--tbd-bg));border-color:color-mix(in oklab,var(--zp-p,var(--zp-ton)) 30%,transparent);color:var(--tbd-ink)}
${Z} .zrr-tit>span[data-abwesend]{background:var(--zp-vorwarn-fl);border-color:transparent;color:var(--zp-vorwarn)}
${Z} .zrr-tit>span[data-zp-ohne-name]{font-style:italic;color:var(--tbd-body)}
${Z} .zrr-tit>em{color:var(--zp-gefahr)}
${Z} .zr-ohne-vertretung{display:inline-flex;align-items:center;gap:0.375rem;min-height:1.5rem;padding:0 0.625rem;border-radius:2rem;background:var(--zp-vorwarn-fl);color:var(--zp-vorwarn);font-size:var(--tbd-t-xs);font-weight:750;white-space:nowrap}
${Z} .zr-ohne-vertretung::before{content:"";width:0.4375rem;height:0.4375rem;border-radius:50%;background:currentColor}
${Z} .zr-mit-vertretung{display:inline-flex;align-items:center;gap:0.375rem;font-weight:650;color:var(--tbd-ink)}
${Z} .zr-mit-vertretung::before{content:"⇄";color:var(--zp-ok);font-weight:800}
@container zpl (max-width:47.5rem){
  ${Z} .zpl-tabelle:has(.zrr-tit) .zr-ue-zeile{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"profil fristen" "konten konten" "vertretung vertretung" "zeilen zeilen"}
}

${Z} .zr-ue-zeilen>span>b{white-space:nowrap}

/* aucun texte coupé : les lignes longues passent à la ligne au lieu des points de suspension */
${Z} :is(.zpl-auf small,.zr-zeilen>li>span:first-child){white-space:normal;overflow:visible;text-overflow:clip}
${Z} .zr-ue-profil b{overflow-wrap:anywhere}
@media(min-width:112.5rem){
  ${ANKER("uebersicht")}{grid-template-rows:auto auto 1fr auto}
  ${ANKER("uebersicht")}>.zpl-karte:has(.zpl-tabelle){grid-column:2;grid-row:1/span 3}
  ${ANKER("uebersicht")}>.zpl-karte:has(.zrr-ziele){grid-column:2;grid-row:4}
}

/* — VERLAUF : chaque sorte a sa couleur — */
${Z} .zr-ereignis[data-art=frist]::before{border-color:var(--zp-vorwarn)}
${Z} .zr-ereignis[data-art=soll]::before{border-color:var(--zp-ziel)}
${Z} .zr-ereignis[data-art=autonomie]::before{border-color:var(--zp-ok)}
${Z} .zr-ereignis[data-art=szenario]::before{border-color:var(--zp-a)}
${Z} .zr-ereignis{border-left:0.1875rem solid var(--zp-standard)}
${Z} .zr-ereignis[data-art=frist]{border-left-color:var(--zp-vorwarn)}${Z} .zr-ereignis[data-art=soll]{border-left-color:var(--zp-ziel)}
${Z} .zr-ereignis[data-art=autonomie]{border-left-color:var(--zp-ok)}${Z} .zr-ereignis[data-art=szenario]{border-left-color:var(--zp-a)}
${Z} .zr-wechsel>b{background:var(--zp-ton-fl);color:var(--zp-ton)}
${Z} .zr-tag>h4{color:var(--zp-ton)}

/* — marques de la maison, aux teintes de la palette — */
${Z} .zpl-marke[data-ton=warn]{background:var(--zp-vorwarn-fl);color:var(--zp-vorwarn);border-color:transparent}
${Z} .zpl-marke[data-ton=gefahr]{background:var(--zp-gefahr-fl);color:var(--zp-gefahr);border-color:transparent}
${Z} .zpl-marke[data-ton=ok]{background:var(--zp-ok-fl);color:var(--zp-ok);border-color:transparent}
${Z} .zpl-marke[data-ton=info]{background:var(--zp-ziel-fl);color:var(--zp-ziel);border-color:transparent}
`;
