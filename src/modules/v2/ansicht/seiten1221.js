// ============================================================
//  V2 · css:v2_<pages>_1221 (C2-CSS-PAGES-V2, compte 2, 21.12.2026) — les pages V2 autres que la Lage et « Heute zuerst »,
//  jugées « horribles » par le Chef, corrigées EN CSS SEUL, par paquets de pages (une clé par paquet). Relevé :
//  docs/plan-1217/compte2/CSS-PAGES-V2-1221.md. Modèle : css:v2_lage_seite_1221 et css:v2_mz_heute_1221.
//  Défauts communs corrigés dans chaque page du paquet :
//   · hiérarchie inversée : titres de carte en 13 px, contenu et listes en taille de base (16 px) → contenu en var(--fs-sm),
//     titre de carte en var(--fs-lg), sous-titres (h4) et « Verdikte im Einzelnen » en var(--fs-md) / var(--fs-sm) ;
//   · listes à puces sans marge ni écart réguliers → retrait et écart fixes ;
//   · écarts irréguliers entre cartes (marge de la marque « neu » restée sans la marque) → un seul écart, celui de .v2e ;
//   · lignes « étiquette / valeur » (.v2e-vgl-zeile) où l'étiquette se casse à côté d'une valeur courte → grille, la valeur
//     prend au plus 55 % et l'étiquette le reste ;
//     lignes à bouton (Verlauf des Dossiers) écrasées à 390 (une colonne de 54 à 77 px) → empilées au téléphone ;
//   · chiffres : chiffres tabulaires, « 141 von 151 » ne passe plus à la ligne ;
//   · tuiles « Entscheidung bis / Losgehen / Restzeit » (Fristen) : trois colonnes égales, une seule au téléphone ;
//   · identifiant technique du dossier (« ent-… ») caché à l'écran (il reste dans l'attribut title).
//  STYLE SEULEMENT : aucune lecture, aucun texte calculé, aucun nœud ajouté. Posé par V2Stil (Teile.jsx), après ohneDazu.
//  Portée : la section V2 (.v2e) de chaque page du paquet, par son data-anker ; jamais la Lage ni Mein Zwilling.
//  Jetons de l'app seulement (var(--fs-*), rem, %) ; aucune unité px hors 1px ; aucune liste déroulante.
//  AUS (clé absente ou ≠ « an ») : chaîne vide → V2Stil rend exactement le même texte qu'avant (octet).
//  PUR : aucune I/O ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js"; import { neuUntenAn, neuUntenCss } from "../../../lib/neuUnten1221.jsx";

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };

/** Les paquets : clé → débuts de data-anker des sections .v2e de ses pages. */
export const PAKETE = Object.freeze([
  Object.freeze({ schluessel: "css:v2_krise_szenarien_dossier_1221", seiten: Object.freeze(["Szenarien", "Krise", "Dossier", "Ziele"]),
    anker: Object.freeze(["v2.szenarien", "v2.krise", "v2.nachweis", "v2.fristen", "v2.dossier", "v2.steuerung", "v2.modi"]) }),
  Object.freeze({ schluessel: "css:v2_vergleich_selbst_pilot_1221", seiten: Object.freeze(["Vergleich", "Selbst", "Pilot"]),
    anker: Object.freeze(["v2.vergleich", "v2.choix", "v2.strategie", "v2.inverse", "v2.selbst", "v2.ueberwachung", "v2.pilot", "v2.nutzen"]),
    // Selbst : cartes repliées (<details class="v2e-karte">) sans vide sous le résumé, résumé en texte courant (les « · »
    // ne deviennent plus des colonnes flex) ; Vergleich (seul : Nutzen garde l'étiquette large) au téléphone : deux colonnes fixes (40 % / 60 %), valeurs
    // alignées à gauche : chaque valeur commence au même endroit.
    zusatz: (S) => [
      `${S} details.v2e-karte{padding-top:.25rem;padding-bottom:.25rem}`,
      `${S} details.v2e-karte:not([open]){gap:0}`,
      `${S} details.v2e-karte[open]{padding-bottom:1rem}`,
      `${S} details.v2e-karte>summary{display:block;min-height:0;padding:.75rem 0;line-height:1.4}`,
      `${S} details.v2e-karte>summary::before{display:inline-block;margin:0 .625rem .125rem .125rem;vertical-align:middle}`,
      `@container v2e (max-width:30rem){${S}:is([data-anker^="v2.vergleich"]) .v2e-vgl-zeile:not(:has(>button)){grid-template-columns:minmax(0,2fr) minmax(0,3fr)}${S}:is([data-anker^="v2.vergleich"]) .v2e-vgl-zeile>:last-child{text-align:left}${S}:is([data-anker^="v2.vergleich"]) .v2e-vgl-zeile .v2e-stapel{align-items:flex-start}${S}:is([data-anker^="v2.vergleich"]) .v2e-vgl-zeile .v2e-stapel>.v2e-vd{align-self:flex-start}}`,
      // Strategie sur le plan réel (sous le Vergleich) : une option = son nom et son gain sur une ligne, puis l'hypothèse, le contrôle et les boutons
      // chacun sur toute la largeur. Avant : cinq colonnes, des mots coupés et des boutons de quatre lignes.
      `${S}:is([data-anker^="v2.inverse.echt"]) .v2e-vgl-zeile[data-option]{display:grid;grid-template-columns:minmax(0,1fr) fit-content(55%);gap:.375rem 1rem;padding:.875rem 0}`,
      `${S}:is([data-anker^="v2.inverse.echt"]) .v2e-vgl-zeile[data-option]>span:first-child{font-weight:650}`,
      `${S}:is([data-anker^="v2.inverse.echt"]) .v2e-vgl-zeile>:nth-child(n+3){grid-column:1/-1;text-align:left}`,
    ] }),
  Object.freeze({ schluessel: "css:v2_wochenplan_terrain_ergebnis_1221", seiten: Object.freeze(["Wochenplan", "Terrain · MA", "Ergebnis", "Stadt"]),
    anker: Object.freeze(["v2.zeit", "v2.wochenplan", "v2.terrain.ma", "v2.ma.optionen", "v2.ergebnis", "v2.stadt"]),
    // Zeit : les intertitres (.v2e-ueber) détachés du bloc précédent ; Ergebnis : les barres de la « Lektion » commencent et
    // finissent au même endroit (colonnes fixes au bureau, valeur à droite).
    zusatz: (S) => [
      `${S} .v2e-karte .v2e-ueber:not(:first-child){margin-top:.75rem}`,
      `${S} .v2e-karte .v2e-ueber{margin-bottom:.125rem}`,
      `@container v2e (min-width:40rem){${S} .v2e-eg-zeile{grid-template-columns:minmax(6.5rem,8rem) minmax(0,1fr) minmax(9rem,12rem)}${S} .v2e-eg-zeile>.v2e-eg-wert{text-align:right}}`,
    ] }),
]);

const bereich = (anker) => `.v2e:is(${anker.map((a) => `[data-anker^="${a}"]`).join(",")})`;

/** Les règles communes d'un paquet, une règle complète par entrée. */
export function regelnFuer(anker, zusatz = null) {
  const S = bereich(anker);
  const K = `${S} .v2e-karte`;
  return [
    `${K}{font-size:var(--fs-sm);line-height:1.45}`,
    `${K} h3{font-size:var(--fs-lg);line-height:1.3}`,
    `${K} h4{margin:0;font-size:var(--fs-md);font-weight:700;line-height:1.3}`,
    `${K} :is(ul,ol):not([class]){margin:0;padding-left:1.125rem;display:flex;flex-direction:column;gap:.25rem}`,
    `${K} summary{font-size:var(--fs-sm)}`,
    `${S} .v2e-ergebnis>:first-child{font-size:var(--fs-lg);line-height:1.3}`,
    `${S} .v2e-karte.v2e-neu:not(:has(>.v2e-marke)){margin-top:0}`,
    `${S} :is(b,strong,td,.v2e-zahl){font-variant-numeric:tabular-nums}`,
    `@container v2e (min-width:40rem){${S} td:last-child>b:only-child{white-space:nowrap}}`,   // au téléphone, l'interdit de coupure écrasait les autres colonnes
    `${S} .v2e-vgl-zeile{display:grid;grid-template-columns:minmax(0,1fr) fit-content(55%);align-items:start;column-gap:1rem}`,
    `${S} .v2e-vgl-zeile:has(>button){grid-template-columns:minmax(0,13rem) minmax(0,1fr) auto;align-items:center}`,
    `${S} .v2e-vgl-zeile>button:last-child,${S} .v2e-vgl-zeile>button~:last-child{text-align:left}`,
    `${S} .v2e-vgl-zeile>:nth-child(n+4){grid-column:1/-1}`,
    `@container v2e (max-width:40rem){${S} .v2e-vgl-zeile:has(>button){grid-template-columns:minmax(0,1fr);row-gap:.375rem}${S} .v2e-vgl-zeile>button:is(button){justify-self:start}${S} .v2e-vgl-zeile>span:first-child:has(~button){font-weight:650}}`,
    `${S} [data-anker="v2.krise.chronik"] .v2e-id{display:none}`,
    `${S} .v2f-zeit{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem}`,
    `${S} .v2f-zeit>div>b{font-size:var(--fs-lg);line-height:1.3}`,
    `@container v2e (max-width:30rem){${S} .v2f-zeit{grid-template-columns:minmax(0,1fr)}}`,
    ...(zusatz ? zusatz(S) : []),
  ];
}

/** Le CSS à ajouter à V2Stil : vide si aucune clé de paquet n'est « an ». */
export const seitenDazu = () => PAKETE.filter((p) => an(p.schluessel)).map((p) => regelnFuer(p.anker, p.zusatz).join("")).join("") + (neuUntenAn() ? neuUntenCss() : "");   // C2-NEU-UNTEN : css:neu_unten_1221 aussi dans la feuille V2 (Mein Zwilling n'a pas de fil d'Ariane) ; AUS : ""
