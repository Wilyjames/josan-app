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

import { KOPF_PREMIUM_CSS } from "./kopfPremium.js";   // 05.11 · Modulköpfe éclatants (Zentrale, ModulKopf, LnKopf, Bereiche) — ganz vorn // 05.11 : débranché (le propriétaire ne l’a pas retenu ; refonte front-end en cours)
import { CSS_SWEEP_0411_CSS } from "./cssSweep0411.js";   // 04.11 · CSS-Sweep (Wirtschafts-Alarme, Lucarne, Kopfleiste) — vorn, damit die Bilanz-Regeln unten gewinnen
import { WOCHENPLAN_PREMIUM_CSS } from "./wochenplanPremium.js";   // 05.11 · Wochenplan premium (Detail/Normal : hauteur naturelle, état lisible, barre allégée) — vorn, eigene Selektoren // 05.11 : débranché, même motif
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

/* MEIN KONTO — la bande de la Zentrale au-dessus des sections. */
.konto-schirm>.zentrale{margin-bottom:var(--sp-4)}
.konto-schirm .sec{scroll-margin-top:calc(var(--sp-7) + var(--sp-6))}

/* ============================================================
   05.11.2026 · LOT RENDU 1 — Wilfrid : « corriger et améliorer le rendu de
   l'existant, sans changer le fond … optimise les positionnements ». Rien
   n'est retiré, aucun écran ne change de concept : alignements, troncatures,
   hauteurs égales, une scène d'en-tête plus chaude. Jetons seuls, aucun hex,
   aucun dégradé, aucun !important, aucun z-index, aucune position fixe.
   ============================================================ */

/* A · L'EN-TÊTE DE MODULE (Zentrale, ModulKopf, LnKopf) : le même bleu nuit,
   chauffé d'un soupçon d'or ; un liseré d'or en haut ; un halo doux dans
   l'angle bas (ombres internes, pas un dégradé de plus : --navy EST déjà le
   dégradé de la maison, un color-mix dessus serait invalide). */
.shell .mod-kopf,.shell .ln-mgmt[data-anker="ln"]>.ln-kopf,.shell .zentrale:not([data-kompakt]){background:var(--navy);border-color:color-mix(in srgb,var(--nacht-gold) 36%,transparent);box-shadow:inset 0 2px 0 color-mix(in srgb,var(--nacht-gold) 60%,transparent),inset 0 0 0 999px color-mix(in srgb,var(--nacht-gold) 7%,transparent),inset -160px -140px 240px -120px color-mix(in srgb,var(--nacht-gold) 18%,transparent),0 26px 52px -30px color-mix(in srgb,var(--tinte) 55%,transparent)}
.shell .mod-kopf::before,.shell .ln-mgmt[data-anker="ln"]>.ln-kopf::before,.shell .zentrale:not([data-kompakt])::before{border-color:color-mix(in srgb,var(--nacht-gold) 26%,transparent);box-shadow:0 0 0 48px color-mix(in srgb,var(--nacht-gold) 4%,transparent),0 0 0 49px color-mix(in srgb,var(--nacht-gold) 14%,transparent),0 0 0 110px color-mix(in srgb,var(--nacht-gold) 2%,transparent),0 0 0 111px color-mix(in srgb,var(--nacht-gold) 8%,transparent)}
/* les cartes des modules du Ressort : grille régulière, hauteurs égales, la
   carte active (or) et les autres (verre) alignées sur la même ligne de base */
.shell .zentrale:not([data-kompakt]) .zentrale-glieder{grid-template-columns:repeat(auto-fill,minmax(min(100%,236px),1fr));gap:var(--sp-2) var(--sp-2);align-items:stretch}
.shell .zentrale:not([data-kompakt]) .zentrale-glied{min-height:72px;align-content:center}
.shell .zentrale:not([data-kompakt]) .zentrale-glied-u{-webkit-line-clamp:2}
/* le ModulKopf : chiffre, gestes et texte sur une même ligne médiane */
.shell .mod-kopf-rechts,.shell .ln-kopf-rechts{align-items:center;align-self:center}
.shell .mod-kopf-aktionen>button,.shell .ln-kopf-aktionen>button{white-space:nowrap}

/* B · LES BEREICHE (cartes sous l'en-tête) : la phrase se lit en entier (trois
   lignes au téléphone ; au bureau la phrase entière, rien de coupé), hauteurs
   égales par la grille. */
.shell .mod-bereich,.shell .ln-bereich,.shell .ln-mgmt[data-anker="ln"] .ln-bereich{min-height:96px;align-items:start}
.shell .mod-bereich-unter,.shell .ln-bereich-unter{-webkit-line-clamp:4;line-height:1.4}
@media screen and (min-width:641px){.shell .mod-bereich-unter,.shell .ln-bereich-unter{display:block;-webkit-line-clamp:unset;overflow:visible}}
.shell .mod-bereich-text,.shell .ln-bereich-text{gap:3px}

/* C · LE WOCHENPLAN AU BUREAU (≥ 621 px) : la barre des gestes de la semaine
   tient sur une ligne (la règle de wochenplan.js qui la renvoyait à droite,
   écrite avec :has(>.wm), pèse plus lourd : la nôtre porte le même poids) ;
   chaque Baustelle porte son bandeau (nom, client,
   état) puis, dessous, SA ligne d'outils — toujours au même endroit : les
   Schichten à gauche, Soll et Zwilling au milieu, les deux corbeilles à
   droite ; les cases vides de la semaine se voient (sept colonnes lisibles),
   les noms se lisent en entier, « 1 fehlt » respire. */
@media screen and (min-width:621px){
 [data-anker="plan"]>.plan-toolbar{gap:var(--sp-2);align-items:center;margin-bottom:var(--sp-3)}
 [data-anker="plan"]>.plan-toolbar>button{min-height:40px;padding-top:0;padding-bottom:0;padding-left:var(--sp-3);padding-right:var(--sp-3);font-size:var(--fs-sm)}
 [data-anker="plan"]>.plan-toolbar>.conf-pill{margin-left:auto;padding:0 var(--sp-3);min-height:40px;display:inline-flex;align-items:center;font-size:var(--fs-xs);white-space:nowrap}
 [data-anker="plan"]:has(>.wm)>.plan-toolbar>.addweek{margin-left:0;gap:var(--sp-2)}
 [data-anker="plan"]>.plan-toolbar>.addweek .inp{width:124px;min-height:40px;padding-top:0;padding-bottom:0}
 [data-anker="plan"]>.plan-toolbar>.addweek>button{min-height:40px;padding-top:0;padding-bottom:0;font-size:var(--fs-sm);white-space:nowrap;flex:0 0 auto}
 .wm .wm-linien .wm-band{padding:var(--sp-2) var(--sp-3) var(--sp-2);gap:var(--sp-1) var(--sp-2);align-items:center}
 .wm .wm-linien .wm-band .wm-zl{align-items:baseline}
 .wm .wm-linien .wm-band-tun{flex:1 1 100%;margin-left:0;justify-content:flex-start;gap:var(--sp-1);margin-top:var(--sp-1);padding-top:var(--sp-2);border-top:1px solid var(--linie-weich)}
 .wm .wm-linien .wm-band-tun>.wm-zl-loeschen:not(.wm-zl-loeschen~*){margin-left:auto}
 .wm .wm-linien .wm-band-tun>.wm-zl-plus{min-height:40px;padding:0 var(--sp-3);font-size:var(--fs-xs);font-weight:700;border-radius:var(--r-voll)}
 .wm .wm-linien .wm-band-tun>.wm-zl-plus.wm-zl-loeschen{color:var(--st-gefahr);border-color:color-mix(in srgb,var(--st-gefahr) 35%,transparent)}
 .wm .wm-linien .wm-band-tun>.wm-schicht-tuer{border-radius:var(--r-voll);margin-right:var(--sp-1)}
 .wm .wm-linien .wm-band-tun>.wm-schicht-tuer button{min-height:40px;padding:0 var(--sp-3);font-size:var(--fs-xs);font-weight:600}
 .wm .wm-linien .wm-band-tun>.wm-schicht-tuer .wm-tuer-kopf{padding-left:var(--sp-4)}
 .wm .wm-linien .wm-marke small{margin-left:3px;font-weight:600}
 .wm .wm-linien .wm-crow{white-space:normal;align-items:start}
 .wm .wm-linien .wm-crow .wm-fn{margin-top:3px}
 .wm .wm-linien .wm-crow b{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word;line-height:1.3;font-weight:600}
 .wm .wm-linien .wm-leer{border:1px dashed color-mix(in srgb,var(--tinte) 13%,transparent);background:color-mix(in srgb,var(--flaeche-tief) 32%,transparent);border-radius:12px}
 .wm .wm-linien .wm-fach.we>.wm-zelle.wm-leer{background:color-mix(in srgb,var(--flaeche-tief) 70%,transparent)}
 .wm .wm-linien .wm-fach.today>.wm-zelle.wm-leer{border-color:color-mix(in srgb,var(--akzent) 55%,transparent);background:color-mix(in srgb,var(--akzent) 6%,transparent)}
 .wm .wm-linien .wm-leer .wm-tag-plus{opacity:.45}
}

/* D · LA BARRE DU HAUT AU TÉLÉPHONE : le choix de semaine prend sa propre
   ligne sur TOUS les écrans qui en ont un (le Wochenplan l'avait déjà) — le
   nom de l'écran garde sa ligne entière au lieu de se casser en deux. */
@media screen and (max-width:430px){
 .mainbar>.wp{order:3;flex:1 0 100%}
 .mainbar{padding-left:var(--sp-2);padding-right:var(--sp-2)}
 .mainbar>.mainbar-t{hyphens:auto;min-width:0;font-size:var(--fs-md)}
 .mainbar>.mainbar-tools{gap:0}
}
`;
