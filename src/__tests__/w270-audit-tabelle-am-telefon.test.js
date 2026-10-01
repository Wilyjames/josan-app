// ============================================================
//  01.10.2026 — LA TABLE DE L'AUDIT-PROBE AU TÉLÉPHONE.
//
//  CE QUI A ÉTÉ MESURÉ, et non supposé. À 375 px, la table de l'Audit-Probe
//  débordait de son cadre de 23 px : 355 px de contenu pour 332 px utiles.
//  Elle était LA SEULE de l'écran dans ce cas. Sa voisine, qui porte pourtant
//  QUATRE colonnes (Datum, Woche, Uhrzeit, Status), tient dans les mêmes
//  332 px. Ce n'est donc ni la règle partagée ni le nombre de colonnes : c'est
//  la longueur des mots allemands. « Baustellenkontrolle » mesure 117 px et
//  paraît dans DEUX colonnes à la fois, 133 + 90 + 133 = 356.
//
//  POURQUOI PAS UNE COUPURE, et c'est la partie qui compte. Trois remèdes ont
//  été essayés À L'ÉCRAN avant d'en écrire un :
//    · overflow-wrap:break-word → 355 px, AUCUN changement ;
//    · hyphens:auto → 355 px, aucun changement non plus (le dictionnaire
//      allemand du navigateur n'opère pas sur ces cellules) ;
//    · overflow-wrap:anywhere → 332 px, mais la mesure visuelle a rendu
//      « Qualifikatione / n zum Zeitpunkt », c'est-à-dire le défaut n°303
//      (« GESPERR / T FÜR ») une deuxième fois. Refusé.
//  Seule la largeur MIN-CONTENT décide d'une colonne, et seul `anywhere`
//  l'abaisse : c'est la leçon du 30.09 relue dans l'autre sens, là où le
//  conteneur TIRE sa largeur de son contenu.
//
//  LE REMÈDE NE COUPE AUCUN MOT : le rembourrage descend à 4 px pour CETTE
//  table seule, nommée par son ancre. 24 px se rendent, et il en fallait 23.
//
//  CE QUE CE BANC NE PRÉTEND PAS. À 320 px il manque encore 54 px, parce que
//  deux mots de 117 px ne tiennent pas à trois dans 277. La sortie horizontale
//  du cadre reste là pour ce cas, et c'est pour cela qu'elle existe.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur, ohneKommentare } from "./_kaskade.js";

const R = resolveur(css);

/** La pile d'une cellule de MA table : l'ancre vit sur la table. */
const pileAudit = () => ([
  { tag: "div", classes: ["akt-tab-wrap"], attrs: {} },
  { tag: "table", classes: ["akt-tab"], attrs: { "data-anker": "akte.audit-zeilen" } },
  { tag: "td", classes: [], attrs: {} },
]);
/** La pile d'une cellule d'une table VOISINE, sans l'ancre. */
const pileVoisine = () => ([
  { tag: "div", classes: ["akt-tab-wrap"], attrs: {} },
  { tag: "table", classes: ["akt-tab"], attrs: {} },
  { tag: "td", classes: [], attrs: {} },
]);
const rembourrage = (pile, breite) => R.px(R.rechnen(pile, { breite }), "padding-left");

describe("UNITÉ · le rembourrage ne descend QUE pour cette table, et QUE au téléphone", () => {
  it("à 375 px, les cellules de l'Audit-Probe tiennent sur 4 px", () => {
    expect(rembourrage(pileAudit(), 375)).toBe(4);
  });

  it("TÉMOIN — la table VOISINE garde les 8 px de la maison à la même largeur", () => {
    // Sans ce témoin, une règle écrite trop large resserrerait tout l'écran
    // et le banc resterait vert : il faut prouver que la voisine ne bouge pas.
    expect(rembourrage(pileVoisine(), 375)).toBe(8);
  });

  it("au-dessus de 430 px, rien ne change pour personne", () => {
    for (const breite of [768, 1280]) {
      expect(rembourrage(pileAudit(), breite), `audit à ${breite}`).toBe(12);
      expect(rembourrage(pileVoisine(), breite), `voisine à ${breite}`).toBe(12);
    }
  });

  it("LA RÈGLE GAGNE PAR L'ORDRE, à spécificité égale : si elle remontait, elle perdrait", () => {
    // `[data-anker=…] td` et `.akt-tab td` pèsent le même poids (0,1,1).
    // C'est donc la position qui tranche, et rien d'autre. Un jour où
    // quelqu'un déplacera la règle plus haut dans la feuille, ce cas tombera
    // avant que l'écran ne déborde en silence.
    const sans = ohneKommentare(css);
    const mienne = sans.indexOf('[data-anker="akte.audit-zeilen"] td');
    const partagee = sans.lastIndexOf(".akt-tab td,.dka-tab td,.ckl-tab td,.kst-tab td{padding:var(--sp-2)}");
    expect(mienne, "la règle de l'Audit-Probe est absente de la feuille").toBeGreaterThan(-1);
    expect(partagee, "la règle partagée du téléphone est absente").toBeGreaterThan(-1);
    expect(mienne).toBeGreaterThan(partagee);
  });
});

describe("UNITÉ · aucune coupure de mot n'a été introduite pour y arriver", () => {
  it("les cellules de l'Audit-Probe ne coupent PAS n'importe où", () => {
    // Le défaut n°303 : `anywhere` abaisse bien la largeur minimale, et c'est
    // exactement pourquoi il est tentant ici. Il a rendu « Qualifikatione / n »
    // à l'écran. La garde dit le remède écarté, pas seulement le remède choisi.
    for (const breite of [375, 768, 1280]) {
      expect(R.wert(R.rechnen(pileAudit(), { breite }), "overflow-wrap"), `à ${breite}`).not.toBe("anywhere");
      expect(R.wert(R.rechnen(pileAudit(), { breite }), "word-break"), `à ${breite}`).not.toBe("break-all");
    }
  });

  it("TÉMOIN POSITIF — le résolveur verrait bien un `anywhere` s'il y en avait un", () => {
    // Sans ce témoin, le cas ci-dessus serait vert pour une feuille vide.
    const R2 = resolveur('[data-anker="akte.audit-zeilen"] td{overflow-wrap:anywhere}');
    expect(R2.wert(R2.rechnen(pileAudit(), { breite: 375 }), "overflow-wrap")).toBe("anywhere");
  });
});

// ============================================================
//  LA PASTILLE FENDUE EN DEUX MOITIÉS D'OVALE (même journée, même écran).
//
//  Mesurée à 480 px : quatre pastilles sur quarante-quatre se cassaient sur
//  deux lignes, les trois « NICHT BEWERTET » de la table et le « NICHT
//  VOLLSTÄNDIG » du Nachweis-Paket. Un `span` en `inline` se fragmente, et
//  `box-decoration-break` vaut `slice` : chaque moitié reçoit la moitié de la
//  pilule. L'avertissement le plus important de la section se lisait donc en
//  deux morceaux, dans un ovale coupé.
//
//  ELLE AVAIT ÉCHAPPÉ À LA REVUE PARCE QU'ELLE N'ARRIVE PAS PARTOUT. Balayage
//  au pixel : la fente vit entre 213 et 270 px de conteneur, puis entre 411 et
//  498. À 375 px le conteneur mesure 334 et passe entre les deux. C'était un
//  intervalle heureux, pas une garde — et trois largeurs mesurées ne le
//  trouvent pas, ce qui est la leçon de la journée.
//
//  ET LA PREMIÈRE RÉPARATION EN A CASSÉ UNE AUTRE : `inline-block` rend la
//  pastille entière, mais sa largeur minimale devient son plus long mot PLUS
//  son rembourrage, 74 px passent à 82, et la table redébordait de 7 px à
//  375 px. Les deux se tiennent, et les deux se mesurent ensemble.
// ============================================================
const pileChipTable = () => ([
  { tag: "div", classes: ["akt-tab-wrap"], attrs: {} },
  { tag: "table", classes: ["akt-tab"], attrs: { "data-anker": "akte.audit-zeilen" } },
  { tag: "td", classes: [], attrs: {} },
  { tag: "span", classes: ["wchip", "slate"], attrs: {} },
]);
const pileChipPaket = () => ([
  { tag: "div", classes: ["akt-klein", "akt-quelle"], attrs: { "data-anker": "akte.audit-paket-stand" } },
  { tag: "span", classes: ["wchip", "amber"], attrs: {} },
]);
/** Une pastille d'ailleurs : celle du bilan, qui ne porte aucune des deux ancres. */
const pileChipVoisine = () => ([
  { tag: "div", classes: ["akt-klein"], attrs: {} },
  { tag: "span", classes: ["wchip", "amber"], attrs: {} },
]);

describe("UNITÉ · une pastille ne se fend pas en deux moitiés de pilule", () => {
  it("les deux pastilles de cet écran sont des boîtes, à toutes les largeurs", () => {
    // `inline-block` ne se fragmente pas : la pilule entoure son texte replié
    // au lieu d'être coupée en son milieu.
    for (const breite of [320, 375, 480, 768, 1280]) {
      expect(R.wert(R.rechnen(pileChipTable(), { breite }), "display"), `table à ${breite}`).toBe("inline-block");
      expect(R.wert(R.rechnen(pileChipPaket(), { breite }), "display"), `paquet à ${breite}`).toBe("inline-block");
    }
  });

  it("TÉMOIN — une pastille d'ailleurs garde son display, la règle ne déborde pas de cet écran", () => {
    // Posée sur `.wchip` elle-même, la correction ferait gagner deux pixels de
    // hauteur aux dix-sept pastilles `inline` de la seule page mesurée, et
    // jusqu'à neuf à leurs parents : un padding vertical pousse la ligne en
    // `inline-block` et pas en `inline`. Ce choix appartient à qui tient
    // `.wchip`, pas à cet écran, et ce témoin empêche de le prendre en passant.
    expect(R.wert(R.rechnen(pileChipVoisine(), { breite: 480 }), "display")).not.toBe("inline-block");
  });

  it("au téléphone, la pastille de la TABLE se resserre pour ne pas élargir sa colonne", () => {
    // 74 px redevenus 74 : la pilule reste entière ET la colonne ne bouge pas.
    expect(R.px(R.rechnen(pileChipTable(), { breite: 375 }), "padding-left")).toBe(4);
    expect(R.px(R.rechnen(pileChipTable(), { breite: 375 }), "padding-top")).toBe(3);
  });

  it("celle du PAQUET n'est pas resserrée : elle ne vit dans aucune colonne", () => {
    expect(R.px(R.rechnen(pileChipPaket(), { breite: 375 }), "padding-left")).toBe(8);
  });

  it("et au-dessus de 430 px, la table garde le rembourrage de la maison", () => {
    expect(R.px(R.rechnen(pileChipTable(), { breite: 768 }), "padding-left")).toBe(8);
  });
});

describe("UNITÉ · le cadre garde sa sortie, elle n'a pas été retirée", () => {
  it("le cadre défile encore à l'horizontale, pour les largeurs que 4 px ne sauvent pas", () => {
    // À 320 px il manque encore 54 px : la sortie est la seule réponse, et la
    // retirer en croyant le problème réglé rendrait le texte INATTEIGNABLE.
    const cadre = [{ tag: "div", classes: ["akt-tab-wrap"], attrs: {} }];
    for (const breite of [320, 375, 1280]) {
      expect(R.wert(R.rechnen(cadre, { breite }), "overflow-x"), `à ${breite}`).toBe("auto");
    }
  });
});
