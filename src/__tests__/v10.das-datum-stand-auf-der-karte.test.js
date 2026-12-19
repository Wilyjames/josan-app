// ============================================================
//  V10 · LA DATE ÉTAIT SUR LA CARTE, ET ON LA CHERCHAIT MAL.
//
//  12.09.2026, ordre de Proprietaire : « corrige les rouges ».
//
//  CE QUE LA MESURE A TROUVÉ. Au rejeu du 27.09, le Beleg nr 14 de M13 rendait
//  BLOCKED « le Beleg n'est peut-être pas encore déposé ». Il l'était : son
//  dépôt est PASS au registre du 26.09. La mesure de la recette disait tout :
//
//     { idx: -1, total: 25, offen: 2, parTag: 0, parBetrag: 2 }
//
//  Deux Prüfungen ouvertes de M13 sur B04, toutes deux à 300 €, et AUCUNE ne
//  portant l'étiquette du jour. La recette refuse alors de choisir — et elle a
//  raison (REZEPTE §7.13 : jamais une écriture sur la voisine).
//
//  Sauf que la carte PORTE sa date. `tsLabel` (lib/format.js:16) la rend avec
//  `year: "numeric"`, donc « 26.09.2026 ». Les recettes cherchaient
//  « 26.09.26 », sur deux chiffres. Et « 26.09.2026 ».includes(« 26.09.26 »)
//  est FAUX : après « 26.09.2 » vient un « 0 », pas un « 6 ».
//
//  POURQUOI C'EST GRAVE. `parTag` valait zéro sur toutes les cartes, toujours.
//  Le 11.09, cette mesure a été lue comme « l'onglet Belege ne porte pas la
//  date de la Schicht », et un repli par MONTANT a été ajouté pour compenser
//  une absence qui n'existait pas. Un discriminant parfaitement disponible a
//  été déclaré manquant, et le contournement a duré un jour de campagne.
//
//  CE QUE CE BANC TIENT. Que les deux écritures de l'année soient rendues, que
//  la forme longue soit là la PREMIÈRE (c'est celle que l'app écrit), et que
//  le calcul vive à UN endroit — quatre recettes en portaient chacune sa copie,
//  et les quatre avaient la même faute.
// ============================================================
import { describe, it, expect } from "vitest";
import { tagLabelsVon } from "../../scripts/v10/schirm/proben/_vt2609-kampagne.mjs";

describe("les étiquettes du jour", () => {
  it("rend l'année sur QUATRE chiffres — c'est ce que l'app écrit", () => {
    expect(tagLabelsVon("2026-09-26")).toContain("26.09.2026");
  });

  it("garde la forme courte : on ne retire pas ce qui marchait ailleurs", () => {
    expect(tagLabelsVon("2026-09-26")).toContain("26.09.26");
  });

  it("retrouve la carte exacte qui a produit le faux rouge", () => {
    const carte = "M13 Piotr Zieliński 🛠 VT2609-B04 Saarbrücken 26.09.2026 06:00 "
      + "Vorschlag: 0,00 € Freigegeben: 300,00 € 🧾 Beleg: 300,00 €";
    expect(tagLabelsVon("2026-09-26").some((l) => carte.includes(l))).toBe(true);
    // et l'ancienne forme, seule, ne la retrouvait pas
    expect(carte.includes("26.09.26")).toBe(false);
  });

  it("ne confond pas deux jours voisins", () => {
    const carte25 = "… VT2609-B04 Saarbrücken 25.09.2026 06:00 …";
    expect(tagLabelsVon("2026-09-26").some((l) => carte25.includes(l))).toBe(false);
    expect(tagLabelsVon("2026-09-25").some((l) => carte25.includes(l))).toBe(true);
  });

  it("rend aussi les formes à barres, que d'autres écrans emploient", () => {
    expect(tagLabelsVon("2026-10-07")).toEqual(
      expect.arrayContaining(["07.10.2026", "07.10.26", "07/10/2026", "07/10/26"]));
  });

  it("rend une liste vide sur une date absente, au lieu d'inventer une forme", () => {
    expect(tagLabelsVon("")).toEqual([]);
    expect(tagLabelsVon(null)).toEqual([]);
    expect(tagLabelsVon("2026")).toEqual([]);
  });
});

describe("le calcul vit à un seul endroit", () => {
  it("aucune recette ne garde sa propre copie de tagLabelsVon", async () => {
    const { readdirSync, readFileSync } = (await import("../../scripts/paie-garde.mjs")).gardeFsStreng((await import("node:fs")).default);   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
    const { fileURLToPath } = await import("node:url");
    const P = fileURLToPath(new URL("../../scripts/v10/schirm/proben/", import.meta.url));
    const coupables = readdirSync(P)
      .filter((f) => f.endsWith(".mjs") && f !== "_vt2609-kampagne.mjs")
      .filter((f) => /^\s*const tagLabelsVon\s*=/m.test(readFileSync(P + f, "utf8")));
    expect(coupables).toEqual([]);
  });
});
