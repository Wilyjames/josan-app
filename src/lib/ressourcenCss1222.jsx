// ============================================================
//  css:v2_<modul>_1222 (C2-CSS-RESSOURCEN, compte 2, 22.12.2026) — les modules de bureau Kraftstoff, Unterkunft et
//  Material (et tous leurs onglets) alignés sur le style V2 des autres pages, EN CSS SEUL, une clé par module.
//  Relevé (vraie app, banc PGlite, données inventées, 390 et 1280, chaque onglet) : docs/plan-1217/compte2/CSS-RESSOURCEN-1222.md.
//  Ce que la clé AN change (mêmes jetons et mêmes mesures que src/modules/v2/ansicht/stil.js, carte .v2e-karte) :
//   · cartes : un seul rayon (1.125rem au lieu de 10 / 14 / 16 / 20 px), bord fin --linie-weich, fond --flaeche, ombre V2 ;
//     l'en-tête de carte (.sec-h) n'est plus une bande dégradée : titre dans la carte, filet fin dessous ;
//   · blocs intérieurs (consignes pointillées, « leer », récapitulatifs, KPI) : rayon .875rem (= .v2e-block) ;
//   · titres : titre de carte var(--fs-lg) 700 (au lieu de 14 px espacé), h4 var(--fs-md) 700, surtitre en var(--fs-xs) ;
//     consignes et textes vides en var(--fs-sm) ; chiffres tabulaires ;
//   · un seul écart entre les cartes de la colonne (.75rem) ;
//   · barre d'onglets intérieure (.seg2) : pastilles arrondies comme les choix V2 ;
//   · téléphone d'abord, un seul défilement : sous 40rem, les listes et tableaux à hauteur bornée qui ouvraient un second
//     défilement vertical dans la page prennent leur hauteur (le défilement horizontal des tableaux reste) ; au bureau,
//     la borne des listes longues (décision du 25.10, styles.js ANKER-D2-LANGE-LISTEN) est gardée.
//  Les blocs ajoutés par d'autres clés (bande Zwilling .zvh / .zp-*, « Josan denkt mit ») ne sont pas touchés : ils sont déjà
//  V2 et css:neu_unten_1221 les met en bas de page. Cette clé n'ajoute aucun bloc.
//  STYLE SEULEMENT : aucune lecture, aucun texte, aucun nœud hors la <style>. Posée par la bande de la Zentrale
//  (gemeinsam/ZentraleBand.jsx, présente sur chaque onglet des trois modules), seulement sur la vue de son module.
//  Portée : la racine du module (.rf-kraft / .uk-bereich / .mat-mod), doublée pour passer devant la feuille d'origine.
//  Jetons de l'app seulement (var(--fs-*), rem, %) ; aucune unité px hors 1px ; aucune liste déroulante.
//  AUS (clé absente ou ≠ « an ») : ressourcenStil() → null ; la bande rend exactement l'arbre d'hier.
//  PUR : aucune I/O ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "./schalterKarte.js"; import { LANG, LANG_TABELLE } from "../styles/listenBox1224.js";

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };

/** L'ombre et le bord de la carte V2 (stil.js, .v2e-karte). */
const SCHATTEN = "0 .0625rem .125rem color-mix(in srgb,var(--tinte) 6%,transparent),0 .625rem 1.75rem color-mix(in srgb,var(--tinte) 7%,transparent)";
const LINIE = "var(--linie-weich,var(--linie))";

/** Les paquets : clé → vue (adresse) → racine du module, colonne des cartes, cartes, blocs intérieurs, compléments. */
export const PAKETE = Object.freeze([
  Object.freeze({ schluessel: "css:v2_kraftstoff_1222", view: "fuel", modul: "Kraftstoff",
    wurzel: ".rf-kraft", spalte: Object.freeze([".kf-lt"]),
    karten: Object.freeze(["section.sec", "section.lnp-gruppe"]),
    innen: Object.freeze([".hint", ".empty", ".kf-recap-z", ".kf-card", ".kpis"]),
    zusatz: (W) => [
      `${W} .kf-recap-n{font-variant-numeric:tabular-nums}`,
    ] }),
  Object.freeze({ schluessel: "css:v2_unterkunft_1222", view: "unterkunft", modul: "Unterkunft",
    wurzel: ".uk-bereich", spalte: Object.freeze([""]),
    karten: Object.freeze(["section.sec", "section.lnp-gruppe", "section.ukb-anfragen", "article.uke-fall", "div.kf-card"]),
    innen: Object.freeze([".hint", ".empty", ".kp", ".ukb-anfrage-gruppe", ".kpi", ".sm-stumm", ".uke-fiche"]),
    // Entscheidung : l'en-tête « Unterkunft-Entscheidung » n'est plus une carte grise (titre de section, comme les h2 V2) ;
    // le surtitre « Erfahrung » (10 px) au surtitre V2 ; les faits « prüfen » en 700 (pas 900) ; le nom du paramètre en
    // var(--fs-md).
    zusatz: (W) => [
      `${W} .uke-kopf{background:none;border:0;box-shadow:none;padding:0 .25rem}`,
      `${W} .uke-kopf .uke-titel{font-size:var(--fs-xl);font-weight:700;line-height:1.25;letter-spacing:-.01em}`,
      `${W} .kp .kp-h{font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;color:var(--akzent-tx)}`,
      `${W} .uke-fakten .num{font-weight:700}`,
      `${W} .uke-param-name{font-size:var(--fs-md);font-weight:700}`,
      `${W} .uk-karte{border-radius:1.125rem}`,   // carte d'une maison : garde son bord gauche de couleur (styles.js), rayon V2
    ] }),
  // Material : la racine du module (.mat-mod) et celle des onglets QR (« QR-Verfolgung & Verlauf », « Material-QR » :
  // .mat-verf, hors .mat-mod) ; modulPremium.js y pose déjà 18 px aux cartes mais un titre de 12 px espacé .12em.
  Object.freeze({ schluessel: "css:v2_material_1222", view: "material", modul: "Material", klasse: "mat-mod",
    wurzel: ":is(.mat-mod,.mat-verf)", spalte: Object.freeze([""]),
    karten: Object.freeze(["section.sec", "section.lnp-gruppe"]),
    innen: Object.freeze([".hint", ".empty", ".kpis", ".kpi", ".kf-lt-betraege", ".okrow", ".warnrow"]),
    // titres « Lager & Bestand » : chiffres de tête en 700 (pas 800), sous-titre de section au texte de carte
    zusatz: (W) => [
      `${W} .tnum{font-weight:700}`,
      `${W} .sec-sub{font-size:var(--fs-sm);line-height:1.45}`,
    ] }),
]);

/** La racine doublée (0,2,0) : passe devant `.shell .sec`, `.sec{…}` et les retouches d'origine des modules. */
const doppelt = (w) => w + w;

/** Les règles d'un paquet, une règle complète par entrée. */
export function regelnFuer(p) {
  const W = doppelt(p.wurzel);
  const K = `${W} :is(${p.karten.join(",")})`;
  const I = `${W} :is(${p.innen.join(",")})`;
  const inW = (s) => (s ? `${W} ${s}` : W);   // "" = la racine est elle-même la colonne
  const sp = p.spalte.map(inW).join(",");
  return [
    // cartes
    `${K}{border:1px solid ${LINIE};border-radius:1.125rem;background:var(--flaeche);box-shadow:${SCHATTEN};margin-top:0;margin-bottom:0}`,
    `${W} section.lnp-gruppe{border-left:.1875rem solid var(--akzent)}`,
    `${W} .sec>.sec-h{background:none;border-bottom:1px solid ${LINIE};box-shadow:none}`,
    `${W} .sec>.sec-h .sec-t{font-size:var(--fs-lg);font-weight:700;line-height:1.3;letter-spacing:-.01em;color:var(--tinte)}`,
    `${K} h3:not(.zentrale-titel){font-size:var(--fs-lg);font-weight:700;line-height:1.3;letter-spacing:-.01em}`,
    `${K} h4{font-size:var(--fs-md);font-weight:700;line-height:1.3;letter-spacing:0}`,
    // blocs intérieurs
    `${I}{border-radius:.875rem}`,
    `${W} :is(.hint,.empty){font-size:var(--fs-sm);line-height:1.45}`,
    // chiffres
    `${W} :is(td,th,.num,.tnum,.kv){font-variant-numeric:tabular-nums}`,
    // colonne : un seul écart
    `${sp}{gap:.75rem}`,
    `${p.spalte.map((x) => `${inW(x)}>:is(${p.karten.join(",")}):last-child`).join(",")}{margin-bottom:.75rem}`,   // la bande suivante (Zwilling, Josan) ne colle pas
    // onglets intérieurs
    // (conteneur au rayon de carte, pas en pastille : une barre qui passe à la ligne devenait un ovale — relevé P3, Material)
    `${W} .seg2{border-radius:1.125rem}`,
    `${W} .seg2>button{border-radius:62.5rem}`,
    // téléphone : un seul défilement vertical (au bureau, les listes longues gardent leur borne : décision du 25.10,
    // styles.js « ANKER-D2-LANGE-LISTEN », une page de 62 écrans sinon) — 24.12., ordre du Chef : au téléphone aussi, plus de trente lignes défilent (25.12.) dans leur boîte ; seule une liste courte reste ouverte
    `@media (max-width:40rem){${W} .uke-liste:not(${LANG}),${W} .sec-b:not(${LANG},.lange-liste),${W} .lange-liste:not(${LANG},.sec-b),${W} .table-scroll:not(${LANG_TABELLE}){max-height:none;overflow-y:visible}}`,
    ...(p.zusatz ? p.zusatz(W) : []),
  ];
}

/** Le paquet de la vue, s'il est AN ; sinon null. */
export const paketFuer = (view) => PAKETE.find((p) => p.view === view && an(p.schluessel)) || null;

/** Le CSS de la vue : "" si sa clé n'est pas « an ». */
export const ressourcenCss = (view) => { const p = paketFuer(view); return p ? regelnFuer(p).join("\n") : ""; };

/** La feuille, posée dans la bande de la Zentrale. AUS → null (aucun nœud). */
export function ressourcenStil(view) {
  const css = ressourcenCss(view);
  return css ? <style data-ressourcen-1222={view}>{css}</style> : null;
}
