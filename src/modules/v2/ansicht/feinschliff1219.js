// ============================================================
//  V2 · css:v2_feinschliff_1219 (19.12.2026, ordre n°36 du COORD2 « Corrige le CSS de chaque nouvel écran », K-CSS-INVENTAIRE).
//  Les 9 défauts vus par le Chef sur la prod a40fa78ada (Lage, Mein digitaler Zwilling, ~390 de large), inventaire :
//  docs/c3/CSS-INVENTAIRE.md. STYLE ET MISE EN PAGE SEULEMENT : aucune lecture, aucun texte calculé, aucun nœud ajouté.
//  Posé par V2Stil (Teile.jsx), donc sur chaque écran qui porte une carte V2. Sélecteurs plus spécifiques que stil.js,
//  lage/stil.js et le MZ_CSS de V2MeinZwilling (posés APRÈS V2Stil). Jetons de l'app seulement ; aucune unité px hors 1px.
//  AUS : chaîne vide → V2Stil rend exactement le même texte qu'avant (octet).
//  PUR : aucune I/O ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_FEINSCHLIFF = "css:v2_feinschliff_1219";
export const feinschliffAn = () => { try { return schalterAn(V2_FEINSCHLIFF) === true; } catch { return false; } };

export const FEIN_CSS = [
  // D1 + D2 — un seul cadre : le pointillé or DEVIENT le bord de la carte (plus de contour décalé + bord + ombre, 10px rendus
  // à 390) ; un espace vertical au-dessus de chaque carte « neu », pour que la marque ne touche plus la carte précédente.
  ".v2e .v2e-karte.v2e-neu,.v2e-karte.v2e-neu{outline:0;border:1px dashed color-mix(in oklab,var(--akzent) 80%,var(--linie-weich));box-shadow:none;margin-top:.875rem}",
  ".v2e-karte.v2e-neu>.v2e-marke{top:-.6875rem}",
  // D3 — pastilles de sources : rayon adapté au multi-ligne, texte qui casse proprement ; en colonne étroite, des lignes de liste.
  ".v2e .v2e-quellen>.v2e-chip,.v2e .v2e-chip{border-radius:.5rem;white-space:normal;max-width:100%;min-width:0;overflow-wrap:break-word;line-height:1.35;padding:.1875rem .5rem;text-align:left}",
  "@container v2e (max-width:30rem){.v2e .v2e-quellen{flex-direction:column;align-items:stretch}.v2e .v2e-quellen>.v2e-chip{display:flex}}",
  // D4 + D5 — téléphone avec barre du bas : le bas du contenu = barre + bouton J + zone sûre ; le bouton J reste DANS la barre.
  "@media (max-width:38.75rem){body:has(.v2e-karte) .content{padding-bottom:calc(var(--mobbar-raum,4.5rem) + 3.75rem + env(safe-area-inset-bottom,0rem))!important}",
  //   (le mode téléphone premium, html[data-tel-premium], pose J AU-DESSUS de la barre pleine largeur : sur un écran V2, J
  //   reprend une place réservée à droite DANS la barre — il ne couvre plus ni bouton ni pastille.)
  "html body:has(.v2e-karte):has(.mobbar) .jd-knopf.jd-knopf.jd-knopf{bottom:calc(env(safe-area-inset-bottom,0rem) + .5rem);width:2.75rem;height:2.75rem}",
  "html[data-tel-premium] body:has(.v2e-karte):not(:has(.maapp)):has(.jd-knopf) .mobbar.mobbar{padding-right:calc(2.75rem + 1rem + env(safe-area-inset-right,0rem))}",
  "html body:has(.v2e-karte) .jd-knopf .jd-zahl.jd-zahl{top:-.375rem;right:-.25rem}}",
  // D4 tablette et bureau (≥ 38.8125rem, au-dessus de la barre du bas ; ordre du Chef « le CSS au niveau ordinateur aussi ») : J flotte en bas à droite au-dessus du contenu
  //   (src/styles.js, figé) ; sur un écran V2, une gouttière à droite lui est réservée — tableaux et boutons ne passent plus dessous.
  "@media screen and (min-width:38.8125rem){body:has(.v2e-karte) .shell .main>.content{padding-right:calc(3.5rem + 2rem)!important}}",
  // D6 — titres foncés (≥ 4,5:1) ; l'état reste en couleur secondaire dans la ligne d'état.
  ".v2e .v2e-karte .v2mz-satz[data-ton=ungemessen],.v2e .v2e-karte .v2e-satz[data-ton=ungemessen],.v2e .v2e-karte .v2l-gruppe h4,.v2e .v2e-karte h2,.v2e .v2e-karte h3{color:var(--tinte)}",
  // D7 — bouton inactif : la raison (déjà portée par title) devient visible sous le libellé, contraste plein.
  ".v2e .v2e-knopf:disabled[title]{flex-direction:column;align-items:flex-start;justify-content:center;height:auto;min-height:2.75rem;padding-block:.375rem;border-radius:.875rem;border-style:dashed;opacity:1;color:var(--tx-muted);text-align:left}",
  ".v2e .v2e-knopf:disabled[title]::after{content:attr(title);font-size:var(--fs-xs);font-weight:500;line-height:1.3;white-space:normal}",
  // D8 — le trait sous l'en-tête (« Stand … KW 51 ») va d'un bord de la carte à l'autre.
  ".v2e .v2e-karte>details{margin-inline:-1.25rem;padding-inline:1.25rem}",
  // D9 — barre du haut vide sur Mein digitaler Zwilling et Digitaler Zwilling (le libellé manque dans App.jsx, épinglé) : le titre
  //   de l'écran, repéré par l'entrée de menu active (.on, menu latéral et barre du bas).
  "body:is(:has(.v2mz-kopf),:has([data-view=mein_zwilling].on)) .shell .main>.mainbar>.mainbar-t[data-anker=schale-schirm-titel]:empty::before{content:\"Mein digitaler Zwilling\";width:auto;height:auto;background:none;box-shadow:none;border-radius:0}",
  "body:has([data-view=tagesberichte_team].on) .shell .main>.mainbar>.mainbar-t[data-anker=schale-schirm-titel]:empty::before{content:\"Digitaler Zwilling\";width:auto;height:auto;background:none;box-shadow:none;border-radius:0}",
].join("");

/** Le CSS à ajouter à V2Stil : vide si la clé n'est pas « an ». */
export const feinDazu = () => (feinschliffAn() ? FEIN_CSS : "");
