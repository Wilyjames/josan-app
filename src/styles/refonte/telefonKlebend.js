// 08.11.2026 · CSS-MOBILE-A (LAUF 4) — CE QUI COLLE DANS LA PAGE, AU TÉLÉPHONE.
//
// MESURE (dev local, ?demo=dispo, Administrator, 68 vues, 320×568 à 844×390, Chromium tactile ;
// sonde scripts/css-mobil/a-sonde-blatt-kopf.mjs --nur kopf) :
//  ① téléphone couché 844×390 (et toute largeur de 621 à 1020 px) : html n'a AUCUN scroll-padding-top.
//    mobilFein.js le pose sous 621 px, scrollFein.js au-dessus de 1020 px ; entre les deux, un titre,
//    une ancre ou le premier élément d'une liste amené en haut (scrollIntoView, sauts de l'app) finit
//    61 px sous l'en-tête collant (1661 cibles sur 59 vues) — caché tout entier.
//  ② les en-têtes d'écran collés à top:0 (.schirm-kopf, .wis-kopf, .kge-kopf, .uke-kopf, .ef-kopf) se
//    collent SOUS l'en-tête de l'app (z 40 contre 2 à 20) : leurs 61 premiers px — le titre — sont
//    cachés, et ce qui reste couvre la page : Wirtschaft 236 à 273 px (le bloc colle sur 312 à 349 px
//    de haut, plus de la moitié d'un écran de 568), Meine Aufgaben 94 px, Stundenlöhne 46 px ; couché
//    (568×320, 844×390), Wirtschaft 179 px sur 320.
//
// LA CURE, seulement au téléphone (debout ≤ 820 px, couché : pointeur grossier et hauteur ≤ 500 px) :
//  ① le scroll-padding de la page entre 621 et 1020 px, compté comme mobilFein.js le compte
//    (l'en-tête et sa marge, deux lignes quand la semaine y est), en jetons ; au Wochenplan en lignes,
//    la ligne des jours colle sous l'en-tête (121 à 169 px à 844×390) : sa hauteur (--sp-7) s'y ajoute ;
//  ② un en-tête d'écran colle SOUS l'en-tête de l'app (--tel-kopf-unten : var(--tap) et ses deux
//    marges --sp-2, la hauteur de .mainbar au téléphone) ; ceux qui font plus d'un quart d'écran
//    (Wirtschaft, Entscheidungen, Meine Aufgaben, Unterkunft, Stundenlöhne : 122 à 349 px) ne collent
//    plus : ils défilent avec la page. Couché, aucun en-tête d'écran ne colle (320 à 390 px de haut).
//  ③ BLATT (sonde --nur blatt --sofort) : la recherche de toute l'app (.suche-modal), téléphone couché et clavier
//    sorti (568×144) : la boîte fait 118 px, son en-tête collé en garde 84 ; le champ finit sous le bord et
//    les résultats défilent sous l'en-tête. Couché, l'en-tête de la recherche défile avec elle.
//    Même chose pour les feuilles de la phase C (.phc-voile : Akte, DKA, Checkliste, KVB) : la Checkliste du
//    Postfach, couchée et clavier sorti, colle son en-tête (69 px) ET son pied (69 px) dans 144 px : il reste
//    6 px de contenu. Couché, en-tête et pied défilent avec la feuille (le pied reste le dernier, au bout).
//    Et les tableaux de ces feuilles (max-height:62vh, soit 73 px clavier sorti) ne défilent plus en hauteur
//    dans leur cadre : une ligne de 56 px sous leur en-tête collé de 31 px n'y tenait jamais entière.
// Le bureau ne change pas. Aucune couleur, aucune taille écrite en dur : des jetons.
const TELEFON = "@media (max-width:820px)";   // debout ; couché, le bloc QUER ci-dessous (deux blocs : une liste « , » de media ne se lit pas partout)
const QUER = "@media (pointer:coarse) and (max-height:500px)";
const GROSS = ".shell .main .wis-kopf,.shell .main .ef-kopf,.shell .main .schirm-kopf.aufg-kopf,.shell .main .uke-kopf,.shell .main .kge-kopf";

export const REFONTE_TELEFON_KLEBEND_CSS = `
@media screen and (min-width:621px) and (max-width:1020px){
 html:has(.shell .main>.mainbar){scroll-padding-top:calc(var(--tap) + var(--sp-4) + var(--sp-3))}
 html:has(.shell .main>.mainbar>.wp){scroll-padding-top:calc(var(--tap) * 2 + var(--sp-6) + var(--sp-3))}
 html:has(.shell .main>.mainbar>.wp):has(.wm-scroll:not([style*="max-height"]) .wm-linien .wm-kopfzeile){scroll-padding-top:calc(var(--tap) * 2 + var(--sp-6) + var(--sp-7) + var(--sp-3))}
}
${TELEFON}{
 .shell .main{--tel-kopf-unten:calc(var(--tap) + var(--sp-2) * 2)}
 .shell .main:has(>.mainbar>.wp){--tel-kopf-unten:calc(var(--tap) * 2 + var(--sp-6))}
 .shell .main .schirm-kopf{top:var(--tel-kopf-unten)}
 ${GROSS}{position:static}
}
${QUER}{
 .shell .main .schirm-kopf,${GROSS}{position:static}
 .modal-bg>.suche-modal>.modal-h{position:static}
 .phc-voile>.phc-panel>.akt>.akt-kopf,.phc-voile>.phc-panel>.dka>.dka-kopf,.phc-voile>.phc-panel>.ckl>.ckl-kopf,.phc-voile>.phc-panel>.kvb>.kvb-kopf,.phc-voile>.phc-panel>.ckl>.ckl-akt{position:static}
 .phc-voile .akt-tab-wrap,.phc-voile .dka-tab-wrap,.phc-voile .ckl-tab-wrap{max-height:none}
}
`;
