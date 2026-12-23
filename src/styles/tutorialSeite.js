// ============================================================
//  05.11.2026 · TUTORIAL INTÉGRÉ, PHASE 2 — la feuille de l'amorce et de la
//  visite sur place (modules/tutorial-integriert/). Ordre de Proprietaire : « un
//  tutoriel qui vit sur chaque écran et qui peut être activable sur chaque
//  écran ».
//  ① L'AMORCE prend la forme de ses voisines de la barre (cloche, loupe) :
//    une icône au trait, cible de 44 px, sans cadre ; son compte de chapitres
//    devient une petite pastille. Dans la tête du Mitarbeiter, elle REMPLACE
//    le 🎓 d'avant (même geste, `onTutorial(tab)`), qui se retire de lui-même
//    dès qu'elle est là : un seul bouton d'aide, toujours au même endroit.
//  ② LE PULSE de la première fois : quatre battements, puis rien. Sans
//    animation pour qui la refuse (prefers-reduced-motion).
//  ③ LA VISITE : le nom de la zone au-dessus de la phrase ; le halo glisse
//    d'une zone à l'autre ; les trois boutons se partagent la largeur au
//    téléphone ; le voile se touche pour fermer.
//    Dans la tête navy du Mitarbeiter, l icône prend l encre de la coque
//    (--coque-tinte) : --tinte, sombre en clair, l y rendait invisible.
//  ④ 05.11 · LA REPRISE après le rechargement d'une nouvelle version : une
//    pastille « Weiter » sous l'icône du bouton d'aide (tut-anstoss-weiter),
//    jamais un modal. Sans mouvement pour qui le refuse, halo compris.
//  Jetons seulement : aucune couleur en dur, aucun !important, tailles en
//  var(--fs-*). Les règles de base (.tut-karte, .tut-halo, .tut-btn) restent
//  dans styles.js.
// ============================================================

export const TUTORIAL_SEITE_CSS = `
/* ---- 05.11 · TUTORIAL INTÉGRÉ ---- */
.mainbar-tools .tut-anstoss,.mahead-r .tut-anstoss{position:relative;justify-content:center;min-width:var(--tap);min-height:var(--tap);padding:0 var(--sp-1);border-color:transparent;background:transparent;color:var(--tinte);border-radius:var(--r-voll)}
.mainbar-tools .tut-anstoss:hover,.mahead-r .tut-anstoss:hover{background:var(--akzent-weich)}
.tut-anstoss>svg{flex:0 0 auto}
.mahead-r .tut-anstoss{color:var(--coque-tinte)}
.mainbar-tools .tut-anstoss-stand,.mahead-r .tut-anstoss-stand{position:absolute;top:0;right:0;min-width:1.6em;padding:0 var(--sp-1);border-radius:var(--r-voll);background:var(--akzent);color:var(--akzent-tinte);font-size:var(--fs-xs);line-height:1.5;text-align:center;opacity:1}
.mahead-r:has(.tut-anstoss) .iconbtn:where([data-anker="ma-tutorial"]){display:none}
/* MA-3 23.12 (COORD4) : au menu de l'avatar aussi, une seule entrée ; l'amorce « Diese Seite erklären » fait la même chose et porte le compte */
.maapp [data-anker="ma-kopf-gesten"]:has(.tut-anstoss)>.mx-row[data-anker="ma-tutorial"]{display:none}
.maapp.maapp.maapp.maapp.maapp [data-anker="ma-kopf-tutorial-anstoss"]:not(:has(.tut-anstoss-stand:not(.tut-anstoss-fortsetzen))) small{display:none} /* « Kapitel gesehen » seulement à côté de son compte */
.tut-anstoss-neu{animation:tut-anstoss-puls 1.8s ease-in-out 4}
@keyframes tut-anstoss-puls{0%,100%{box-shadow:0 0 0 0 var(--akzent-weich)}50%{box-shadow:0 0 0 8px var(--akzent-weich)}}
.tut-seite{display:contents}
.tut-seite-schleier{cursor:pointer}
.tut-seite-halo{transition:left .25s ease,top .25s ease,width .25s ease,height .25s ease}
.tut-seite-wo{margin:0;font-size:var(--fs-sm);font-weight:800;color:var(--akzent-tx);letter-spacing:.02em;overflow-wrap:break-word}
.tut-seite-karte .tut-satz{font-size:var(--fs-lg)}
.tut-seite-ueben{display:flex;flex-direction:column;gap:var(--sp-2);padding-top:var(--sp-2);border-top:1px solid var(--linie)}
.tut-seite-kapitel{text-align:left;justify-content:flex-start}
@media (max-width:620px){
 .tut-seite-karte .tut-akt{flex-wrap:nowrap}
 .tut-seite-karte .tut-akt>.tut-btn{flex:1 1 0;min-width:0;padding:0 var(--sp-2)}
 .tut-seite-karte .tut-satz{font-size:var(--fs-md)}
}
.mainbar-tools .tut-anstoss-fortsetzen,.mahead-r .tut-anstoss-fortsetzen{top:auto;bottom:calc(-1 * var(--sp-2));right:50%;transform:translateX(50%);min-width:0;white-space:nowrap}
.tut-anstoss-weiter{box-shadow:0 0 0 2px var(--akzent-weich)}
@media (prefers-reduced-motion:reduce){.tut-anstoss-neu{animation:none;box-shadow:0 0 0 3px var(--akzent-weich)}.tut-seite-halo{transition:none}.tut-seite .tut-halo{animation:none}}
@media print{.tut-seite{display:none}}
`;
