// REFONTE 2026-11 · lot 1 (coque) — kopf : canvas v32 (branche refonte/canvas-v32, REFONTE-CANVAS-V32/maquette).
// Aspect seulement : aucune règle métier, aucun texte, aucune ancre changés. Jetons : src/styles/tokens.js (clair/sombre).
//
// LA BARRE DU HAUT (Kopf.dc.html) : fond clair, filet bas, le nom de l'écran,
// la semaine en pastille (‹ KW · dates ›), à droite les gestes EXISTANTS
// (Tutorial, Dispo-Team, cloche, loupe, thème, mot de passe, Abmelden) en
// carrés de 40 px bordés, leurs compteurs en pastilles cerclées.
// Le fil d'Ariane (NavFaden) reste SOUS le titre (clause 417, 6A ; banc
// n2-faden) : il prend le même fond et porte le filet, la barre et lui se
// lisent comme UN seul en-tête.
//
// Contraintes tenues ici : aucun !important (plafond exact de la feuille,
// banc p0), aucune couleur en dur ni dégradé (jetons seulement), aucune
// déclaration de police. Les gestes de .mbt portent un fond et un cadre
// transparents en !important (styles.js, « quiet luxury ») : le cadre se
// dessine donc par un outline rentré d'un pixel, et l'anneau du focus
// clavier est reposé juste après, plus spécifique.
// Le téléphone (≤ 620 px) garde la disposition de la maison (titre + gestes,
// la semaine sur sa propre ligne) et ses cibles de 44 px : seule la forme change.
export const REFONTE_KOPF_CSS = `
/* ---- REFONTE · KOPF ---- */
/* ① la barre : papier plein, filet bas, plus de liseré d'or ni d'ombre portée */
.shell .main>.mainbar{background:var(--flaeche);border-bottom:1px solid var(--linie);box-shadow:none;justify-content:flex-start}
.shell .main>.mainbar::after{content:none}
/* le fil d'Ariane, deuxième ligne du même en-tête : même fond, et c'est lui qui porte le filet */
.shell .main>.mainbar:has(+.nav-faden){border-bottom-color:transparent}
.shell .main>.mainbar+.nav-faden{background:var(--flaeche);border-bottom:1px solid var(--linie);padding-top:2px;padding-bottom:var(--sp-2)}
.shell .main>.mainbar+.nav-faden .nav-faden-teil{color:var(--tx-muted)}
.shell .main>.mainbar+.nav-faden .nav-faden-hier{color:var(--tinte);font-weight:600}
/* ② le nom de l'écran : sans la barrette d'or, en gras tenu */
.shell .main>.mainbar>.mainbar-t{font-weight:700;letter-spacing:-.01em;color:var(--tinte)}
.shell .main>.mainbar>.mainbar-t::before{content:none}
/* ③ la semaine en pastille : ‹ KW 45 · 02.11.-08.11.26 › sur l'ivoire, cadre fin */
.shell .main>.mainbar>.wp{gap:2px;padding:3px;border:1px solid var(--linie);border-radius:10px;background:var(--grund);box-sizing:border-box}
.shell .main>.mainbar>.wp>button{border:0;border-radius:8px;background:transparent;box-shadow:none;color:var(--tx-muted)}
.shell .main>.mainbar>.wp>button:hover:not(:disabled){border:0;background:var(--flaeche-tief);box-shadow:none;color:var(--tinte)}
.shell .main>.mainbar>.wp>button:focus-visible{outline:2px solid var(--fokus);outline-offset:1px}
.shell .main>.mainbar>.wp .jw .jw-knopf{border:0;border-radius:8px;background:transparent;box-shadow:none;color:var(--tinte);font-weight:600;font-variant-numeric:tabular-nums}
.shell .main>.mainbar>.wp .jw .jw-knopf:hover:not(:disabled){background:var(--flaeche-tief)}
.shell .main>.mainbar>.wp .jw-pfeil{color:var(--tx-muted)}
/* ④ les gestes de droite : carrés bordés, rayon 10 */
.shell .main>.mainbar .mainbar-tools{gap:var(--sp-2)}
.shell .main>.mainbar .mainbar-tools .mbt,.shell .main>.mainbar .mainbar-tools .nbell.nbell,.shell .main>.mainbar .mainbar-tools .tut-anstoss{border-radius:10px;outline:1px solid var(--linie);outline-offset:-1px;color:var(--tx-muted)}
.shell .main>.mainbar .mainbar-tools .nbell.nbell.has{color:var(--tinte)}
.shell .main>.mainbar .mainbar-tools .mbt:focus-visible,.shell .main>.mainbar .mainbar-tools .nbell.nbell:focus-visible,.shell .main>.mainbar .mainbar-tools .tut-anstoss:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
/* les compteurs : pastille au coin, cerclée du fond de la barre */
.shell .main>.mainbar .nbell-badge{top:-5px;right:-5px;box-shadow:0 0 0 2px var(--flaeche)}
.shell .main>.mainbar .mainbar-tools .tut-anstoss-stand:not(.tut-anstoss-fortsetzen){top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;font-size:var(--fs-xxs);font-weight:700;line-height:1;box-shadow:0 0 0 2px var(--flaeche)}
.shell .main>.mainbar .dt-kopf-online{box-shadow:0 0 0 2px var(--flaeche)}
/* ⑤ au bureau : 56 px de haut, la semaine collée au titre, les gestes à 40 px */
@media screen and (min-width:621px){
 .shell .main>.mainbar{min-height:56px;padding-top:var(--sp-2);padding-bottom:var(--sp-2);column-gap:14px;flex-wrap:wrap;row-gap:var(--sp-2)}
 .shell .main>.mainbar>.mainbar-t{flex:0 1 auto;min-width:0;font-size:var(--fs-xl)}
 .shell .main>.mainbar>.wp{flex:0 0 auto}
 .shell .main>.mainbar>.wp>button{width:32px;min-width:32px;height:32px;font-size:var(--fs-lg)}
 .shell .main>.mainbar>.wp .jw{flex:0 0 auto;min-width:0}
 .shell .main>.mainbar>.wp .jw .jw-knopf{flex:0 0 auto;width:auto;height:32px;min-height:32px;padding:0 10px;font-size:var(--fs-md)}
 .shell .main>.mainbar>.wp .jw .jw-wert{flex:0 0 auto;overflow:visible;text-overflow:clip;white-space:nowrap}
 .shell .main>.mainbar .mainbar-tools .mbt,.shell .main>.mainbar .mainbar-tools .nbell.nbell{width:40px;height:40px;min-width:40px;min-height:40px}
 .shell .main>.mainbar .mainbar-tools .tut-anstoss{min-width:40px;min-height:40px}
 .shell .main>.mainbar .mainbar-tools button.mbt.dt-kopf{width:auto;aspect-ratio:1}
}
/* ---- fin REFONTE · KOPF ---- */
`;
