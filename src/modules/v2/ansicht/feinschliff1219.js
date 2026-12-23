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

// PORTÉE DES RÈGLES DE PAGE (K-REVUE-2 D-1 et D-2, 19.12) : une règle qui touche autre chose que l'intérieur d'une carte V2
// (`.v2e…`) ne vaut QUE sur les écrans V2 eux-mêmes — liste FERMÉE, ancrée sur un nœud que SEUL l'écran affiché rend, jamais sur
// le menu ni la barre du bas (le menu met `.on` sur toute une Zentrale : « assistenz » = lage, assistent, entscheidungen) :
//   · Lage V2 : `[data-anker="lage.tor"]` (App.jsx, rendu seulement si view === "lage") qui CONTIENT une carte V2 ;
//   · Mein digitaler Zwilling V2 : `.v2mz-kopf` (V2MeinZwilling seul ; absent de MZ V1 et de l'onglet Planspiel). Exclus explicitement : l'app MA (.maapp), le Planspiel ([data-ps-tor=planspiel]) et tout hôte V1 qui monte
// une carte V2 (Planspiel/V2StadtSchicht, MaHeute/V2TerrainMa, WochePruefen/LibellZeile, TagesberichteTeam, TeamCockpit,
// ReglerSeite, Leitstand, MeinZwillingD1, KraftstoffZwilling) : ils ne sont pas dans la liste.
export const V2_SEITEN = Object.freeze(["lage", "mein_zwilling"]);
export const SEITE = 'body:not(:has(.maapp)):not(:has([data-ps-tor=planspiel])):is(:has([data-anker="lage.tor"] .v2e-karte),:has(.v2mz-kopf))';
const TITEL = "body:not(:has(.maapp)):not(:has([data-ps-tor=planspiel])):has(.v2mz-kopf)";
const TITEL_STIL = ";width:auto;height:auto;background:none;box-shadow:none;border-radius:0}";
/** Une règle complète par entrée (le banc vérifie la portée règle par règle). */
export const FEIN_REGELN = Object.freeze([
  // D1 + D2 — un seul cadre : le pointillé or DEVIENT le bord de la carte (plus de contour décalé + bord + ombre, 10 unités rendues
  // à 390) ; un espace vertical au-dessus de chaque carte « neu », pour que la marque ne touche plus la carte précédente.
  ".v2e .v2e-karte.v2e-neu,.v2e-karte.v2e-neu{outline:0;border:1px dashed color-mix(in oklab,var(--akzent) 80%,var(--linie-weich));box-shadow:none;margin-top:.875rem}",
  ".v2e-karte.v2e-neu>.v2e-marke{top:-.6875rem}",
  // D3 — pastilles de sources : rayon adapté au multi-ligne, texte qui casse proprement ; en colonne étroite, des lignes de liste.
  ".v2e .v2e-quellen>.v2e-chip,.v2e .v2e-chip{border-radius:.5rem;white-space:normal;max-width:100%;min-width:0;overflow-wrap:break-word;line-height:1.35;padding:.1875rem .5rem;text-align:left}",
  "@container v2e (max-width:30rem){.v2e .v2e-quellen{flex-direction:column;align-items:stretch}.v2e .v2e-quellen>.v2e-chip{display:flex}}",
  // D4 + D5 — téléphone avec barre du bas, sur les ÉCRANS V2 seulement : le bas du contenu = barre + bouton J + zone sûre ;
  //   le bouton J reste DANS la barre (en mode téléphone premium, html[data-tel-premium], une place lui est réservée à droite).
  `@media (max-width:38.75rem){${SEITE} .content{padding-bottom:calc(var(--mobbar-raum,4.5rem) + 3.75rem + env(safe-area-inset-bottom,0rem))!important}}`,
  `@media (max-width:38.75rem){html ${SEITE}:has(.mobbar) .jd-knopf.jd-knopf.jd-knopf{bottom:calc(env(safe-area-inset-bottom,0rem) + .5rem);width:2.75rem;height:2.75rem;z-index:41}}`,
  `@media (max-width:38.75rem){html[data-tel-premium] ${SEITE}:has(.jd-knopf) .mobbar.mobbar{padding-right:calc(2.75rem + 1rem + env(safe-area-inset-right,0rem))}}`,
  `@media (max-width:38.75rem){html ${SEITE} .jd-knopf .jd-zahl.jd-zahl{top:-.375rem;right:-.25rem}}`,
  // D4 tablette et bureau (≥ 38.8125rem ; ordre du Chef « le CSS au niveau ordinateur aussi »), écrans V2 seulement : J flotte
  //   en bas à droite (src/styles.js, figé) ; une gouttière à droite lui est réservée — rien ne passe plus dessous.
  `@media screen and (min-width:38.8125rem){${SEITE} .shell .main>.content{padding-right:calc(3.5rem + 2rem)!important}}`,
  // 23.12 · CSS-BUERO : la bande des modules va jusqu'au bord malgré la gouttière (elle s'arrêtait 62 avant), et la Lage ne réserve pas la place de J une deuxième fois.
  `@media screen and (min-width:38.8125rem){${SEITE} .shell .main>.content>.zentrale:first-child{margin-right:calc(-3.5rem - 2rem)}${SEITE} .shell .main .sx.start-seite{padding-right:0}}`,
  // D6 — titres foncés (≥ 4,5:1) ; l'état reste en couleur secondaire dans la ligne d'état.
  ".v2e .v2e-karte .v2mz-satz[data-ton=ungemessen],.v2e .v2e-karte .v2e-satz[data-ton=ungemessen],.v2e .v2e-karte .v2l-gruppe h4,.v2e .v2e-karte h2,.v2e .v2e-karte h3{color:var(--tinte)}",
  // D7 — bouton inactif : la raison (déjà portée par title) devient visible sous le libellé, contraste plein.
  ".v2e .v2e-knopf:disabled[title]{flex-direction:column;align-items:flex-start;justify-content:center;height:auto;min-height:2.75rem;padding-block:.375rem;border-radius:.875rem;border-style:dashed;opacity:1;color:var(--tx-muted);text-align:left}",
  ".v2e .v2e-knopf:disabled[title]::after{content:attr(title);font-size:var(--fs-xs);font-weight:500;line-height:1.3;white-space:normal}",
  // D8 — le trait sous l'en-tête (« Stand … KW 51 ») va d'un bord de la carte à l'autre.
  ".v2e .v2e-karte>details{margin-inline:-1.25rem;padding-inline:1.25rem}",
  // D9 — barre du haut vide sur Mein digitaler Zwilling (le libellé manque dans App.jsx, épinglé) : le titre de l'écran, repéré
  //   par l'entrée de menu active (.on) ; jamais dans l'app MA ni le Planspiel. « Digitaler Zwilling » (tagesberichte_team) est un
  //   hôte V1 : hors portée (K-REVUE-2 D-1), BLOQUÉ (App.jsx).
  `${TITEL} .shell .main>.mainbar>.mainbar-t[data-anker=schale-schirm-titel]:empty::before{content:"Mein digitaler Zwilling"${TITEL_STIL}`,
]);
/** Portée d'une règle : intérieur de carte (.v2e…, @container v2e), écran V2 de la liste fermée (SEITE), ou titre D9. */
export const TITEL_SCOPE = TITEL;
export const FEIN_CSS = FEIN_REGELN.join("");

/** Le CSS à ajouter à V2Stil : vide si la clé n'est pas « an ». */
export const feinDazu = () => (feinschliffAn() ? FEIN_CSS : "");
