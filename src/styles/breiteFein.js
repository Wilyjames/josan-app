// ============================================================
//  04.11.2026 · LOT UI « BILANZ · QM · BREITE » — trois ordres du
//  propriétaire, sur les captures du staging :
//
//  ① WOCHENBILANZ : « On doit pouvoir scroller ici. Bref tous les écrans de
//    Wochenbilanz doivent être scrollables. » Les blocs 05, 07, 08 (et
//    tout bloc de liste de la Bilanz) portent une borne de hauteur ET leur
//    propre défilement : `overflow-y:auto`, une barre fine mais visible,
//    jamais de masque. Le nom du jour reste collé en haut de sa liste pendant
//    qu'elle défile ; la barre fine et la gouttière stable disent qu'il
//    reste des lignes plus bas — sans en cacher une seule : rien n'est
//    voilé, tout se lit en défilant. (Pas d'ombre en dégradé : le plafond
//    des dégradés de la maison, banc p0.design-premium, ne monte pas.)
//
//  ② QM-ÜBERSICHT : « pourquoi l'écran ne prend-il pas toute la largeur de
//    l'entête ? » et « le CSS doit être amélioré ». Les six Räume étaient
//    une grille `auto-fit minmax(320px)` dans UNE lucarne de 60 vh
//    (`.qmu-raeume` dans la règle commune des longues listes) : six
//    colonnes étroites au grand écran, coupées en bas, avec une barre de
//    défilement dans la barre de défilement. Ici : la grille prend sa
//    hauteur naturelle (la page défile), 3 colonnes larges au bureau, 2 à
//    la tablette, 1 au téléphone — décidé par la largeur du SCHIRM
//    (container query), pas par celle de la fenêtre : le menu latéral ne
//    fausse plus le compte. La liste des faits d'un Raum garde sa borne
//    (des dizaines de faits possibles) mais sans voile ; le geste
//    « Öffnen » est aligné à droite de chaque fait, le texte à t-text.
//
//  ③ « TOUS LES ÉCRANS DOIVENT BIEN S'ÉLARGIR ET BIEN PRENDRE LA LARGEUR »
//    de leur bannière Ressort. LA CAUSE COMMUNE : chaque Schirm posait sa
//    propre largeur de lecture centrée (`max-width:1080px;margin:0 auto` —
//    .qmu, .ef, .nk, .amp ; .lage 1100 ; .ja-gross 860) alors que la
//    bannière (`.zentrale`, `.mod-kopf`) prend toute la largeur de
//    `.content`. Une seule règle ici remet ces cadres à la largeur de
//    `.content`, donc à celle de la bannière. LA LARGEUR DE LECTURE VOULUE
//    RESTE, mais au niveau du TEXTE (les paragraphes gardent leur
//    `max-width:var(--lese)` / 64ch), pas au niveau du bloc.
//
//  Fichier séparé : styles.js est compté à la ligne près (21440), et ce
//  fichier arrive en DERNIER dans la chaîne de qualitaet.js, donc il gagne
//  à poids égal. Jetons seuls, aucune couleur en dur, aucun !important.
// ============================================================

// (débranché, import retiré : KOPF_PREMIUM_CSS de ./kopfPremium.js)   // 05.11 · Modulköpfe éclatants (Zentrale, ModulKopf, LnKopf, Bereiche) — ganz vorn // 05.11 : débranché (le propriétaire ne l’a pas retenu ; refonte front-end en cours)
import { CSS_SWEEP_0411_CSS } from "./cssSweep0411.js";   // 04.11 · CSS-Sweep (Wirtschafts-Alarme, Lucarne, Kopfleiste) — vorn, damit die Bilanz-Regeln unten gewinnen
// (débranché, import retiré : WOCHENPLAN_PREMIUM_CSS de ./wochenplanPremium.js)   // 05.11 · Wochenplan premium (Detail/Normal : hauteur naturelle, état lisible, barre allégée) — vorn, eigene Selektoren // 05.11 : débranché, même motif
import { TUTORIAL_SEITE_CSS } from "./tutorialSeite.js";   // 05.11 · Tutorial intégré, phase 2 (amorce + visite sur place), gleich danach

/** Les cadres de Schirm qui posaient leur propre largeur centrée. */
export const BREITE_SCHIRME = Object.freeze([".qmu", ".ef", ".nk", ".amp", ".lage", ".sx", ".ja-gross", ".konto-schirm"]);

/** La borne d'un bloc de liste de la Wochenbilanz (et d'une liste de faits d'un Raum). */
export const BILANZ_BORNE = "min(70vh,720px)";

const ROLL = `max-height:${BILANZ_BORNE};overflow-y:auto;overflow-x:hidden;overscroll-behavior:auto;scrollbar-gutter:stable;scrollbar-width:thin;scrollbar-color:var(--linie-stark) transparent;-webkit-overflow-scrolling:touch;-webkit-mask-image:none;mask-image:none`;

export const BREITE_FEIN_CSS = `${CSS_SWEEP_0411_CSS}${TUTORIAL_SEITE_CSS}
/* ① WOCHENBILANZ — chaque bloc de liste defile dans sa carte. */
.wb-bilanz .sec-b:has(.dayblk),.wb-bilanz .sec-b:has(>.drow),.wb-bilanz .sec-b:has(>.bar),.wb-bilanz .sec-b>.table-scroll{${ROLL}}
.wb-bilanz .sec-b:has(.dayblk),.wb-bilanz .sec-b:has(>.drow),.wb-bilanz .sec-b:has(>.bar){padding-bottom:var(--sp-3)}
/* 11.11 HOTFIX-ECRANS (bureau) : le TABLEAU de la Bilanz (Auto · Kraftstoff) défile AUSSI en largeur — avec overflow-x:hidden
   ses dernières colonnes (km, Liter, Kosten) étaient rognées sans recours sur iPad portrait et téléphone. */
.wb-bilanz .sec-b>.table-scroll{overflow-x:auto}
.wb-bilanz .sec-b .dayblk>.dayname{position:sticky;top:0;z-index:1;background:var(--flaeche);padding-top:var(--sp-1)}
.wb-bilanz .sec-b::-webkit-scrollbar{width:8px}
.wb-bilanz .sec-b::-webkit-scrollbar-thumb{background:var(--linie-stark);border-radius:var(--r-voll)}
.wb-bilanz .sec-b::-webkit-scrollbar-track{background:transparent}
@media print{.wb-bilanz .sec-b,.wb-bilanz .sec-b>.table-scroll{max-height:none;overflow:visible}}

/* ③ LA LARGEUR DE LA BANNIERE — un Schirm sous une banniere Ressort prend la largeur de .content. */
.content :is(${BREITE_SCHIRME.join(",")}){max-width:none;margin-left:0;margin-right:0;box-sizing:border-box;width:100%}
.content .ja-gross .ja-faden{max-width:none}

/* ② QM-UEBERSICHT — grille lisible, hauteur naturelle, gestes alignes. */
.content .qmu{container-type:inline-size;container-name:qmu}
.content .qmu .qmu-raeume{max-height:none;overflow:visible;grid-template-columns:1fr;gap:var(--sp-4);align-items:start}
@container qmu (min-width:640px){.content .qmu .qmu-raeume{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container qmu (min-width:1000px){.content .qmu .qmu-raeume{grid-template-columns:repeat(3,minmax(0,1fr))}}
.content .qmu .qmu-raum{padding:var(--sp-4);gap:var(--sp-3)}
.content .qmu .qmu-raum-t{font-size:var(--t-kopf)}
.content .qmu .qmu-raum-s,.content .qmu .qmu-phase-s{font-size:var(--t-text);line-height:1.5}
.content .qmu .qmu-liste{-webkit-mask-image:none;mask-image:none}
.content .qmu .qmu-raum>.qmu-liste{${ROLL};max-height:min(60vh,560px);padding:2px var(--sp-1) var(--sp-2) 0}
.content .qmu .qmu-f{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"ic t btn" "ic n btn";column-gap:var(--sp-2);row-gap:2px;align-items:center;padding:var(--sp-2) var(--sp-3);font-size:var(--t-text)}
.content .qmu .qmu-f>.qmu-f-ic{grid-area:ic;align-self:start;padding-top:2px}
.content .qmu .qmu-f>.qmu-f-t{grid-area:t}
.content .qmu .qmu-f>.qmu-z{grid-area:btn;justify-self:end;align-self:start}
.content .qmu .qmu-f>.qmu-f-n{grid-area:n;font-size:var(--t-klein)}
.content .qmu .qmu-f>.qmu-btn{grid-area:btn;justify-self:end;min-width:88px}
.content .qmu .qmu-f:has(>.qmu-z):has(>.qmu-btn){grid-template-columns:auto minmax(0,1fr) auto auto;grid-template-areas:"ic t z btn" "ic n z btn"}
.content .qmu .qmu-f:has(>.qmu-z):has(>.qmu-btn)>.qmu-z{grid-area:z;align-self:center}
.content .qmu .qmu-f>.qmu-btn{align-self:center}
.content .qmu .qmu-stumm-p{font-size:var(--t-klein)}
.content .qmu .qmu-phase-raum{font-size:var(--t-klein)}
@container qmu (max-width:420px){
 .content .qmu .qmu-f,.content .qmu .qmu-f:has(>.qmu-z):has(>.qmu-btn){grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"ic t z" "ic n n" "btn btn btn"}
 .content .qmu .qmu-f>.qmu-btn{justify-self:stretch;width:100%}
}
@media print{.content .qmu .qmu-raum>.qmu-liste{max-height:none;overflow:visible}}

/* MEIN KONTO — 08.11.2026 (B, DÉCIDÉ ; le propriétaire : « aucune fonction manquante ») : UN seul bandeau navy, et les sauts restent.
   L'onglet « Mein Konto » de la Kopfleiste (en-tête gelé, la bande navy de la Ressort TEAM) reste seul en navy ; la bande
   de l'écran perd son fond navy et son titre en double, et ses quatre sauts (Zugang, Benachrichtigungen, Team & Rollen,
   Anzeige) deviennent une rangée compacte de liens clairs juste dessous. Spécificité 0,4,0 / 0,5,0 : elle doit battre
   « .shell .content .zentrale » de refonte/szene.js (0,3,0), posé après. */
.shell .content .konto-schirm>.zentrale{background:none;border:0;border-radius:0;box-shadow:none;min-height:0;padding:0;margin:0 0 var(--sp-4);gap:0}
.shell .content .konto-schirm>.zentrale>.zentrale-kopf{display:none}
.shell .content .konto-schirm>.zentrale .zentrale-glieder{display:flex;flex-wrap:wrap;gap:6px;overflow:visible;margin:0;padding:0;-webkit-mask-image:none;mask-image:none}
.shell .content .konto-schirm>.zentrale .zentrale-glied{color:var(--tinte);background:var(--flaeche);border:1px solid var(--linie);min-height:var(--tap,44px);height:auto}
.shell .content .konto-schirm>.zentrale .zentrale-glied:hover{color:var(--tinte);background:var(--flaeche-tief);border:1px solid var(--linie-stark)}
.shell .content .konto-schirm>.zentrale .zentrale-glied:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.konto-schirm .sec{scroll-margin-top:calc(var(--sp-7) + var(--sp-6))}
`;
