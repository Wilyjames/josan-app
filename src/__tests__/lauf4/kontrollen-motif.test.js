// ============================================================
//  LAUF 4 · K7 · LE CONTRAT DU MOTIF DE REFUS (13.10.2026).
//
//  POURQUOI CE BANC. La fenêtre de coordination a fait circuler, puis
//  rectifié, que les attendus à accolade « ne peuvent jamais correspondre ».
//  Mesure des deux têtes : sur l'arbre de ce lot, `motifPasst` ne fait qu'un
//  `includes` et le gabarit n'est satisfait par aucun refus réel ; au socle,
//  il transforme toute accolade en joker `[\s\S]*?` et le gabarit est
//  satisfiable ET discriminant. Les deux lectures étaient justes, chacune sur
//  sa tête, et la conclusion a changé deux fois en une matinée.
//
//  CE BANC NE DÉCRIT DONC PAS LE CONTRAT, IL L'INTERROGE. Il importe le VRAI
//  `motifPasst` (forme devenue norme cette nuit, posée par K9 : un banc de
//  contrat importe le juge au lieu d'en recopier la règle), mesure ce que ce
//  juge-là fait des accolades, et affirme ce qui est vrai des DEUX côtés.
//  Ainsi il ne rougit pas quand la maison change de sémantique : il la lit.
//
//  CE QU'IL PROTÈGE, et c'est l'invariant que la coordination a posé :
//  UN GESTE DE REFUS DONT LE MOTIF EST VIDE EST UN DÉFAUT, parce que
//  `motifPasst` rend vrai pour un attendu vide et qu'un tel geste ne peut
//  plus jamais rougir. Il est donc AVEUGLE, et c'est pire qu'un gabarit.
// ============================================================
import { describe, it, expect } from "vitest";
import { motifPasst } from "../../../scripts/v10/lauf4/banc/ergebnis.mjs";
import * as GEN from "../../../scripts/v10/lauf4/kontrollen.mjs";

/** Ce que LE juge de cet arbre fait d'une accolade : joker, ou texte littéral. */
const GABARIT_EST_JOKER = motifPasst("Kollision: {key}", "Kollision: state:material");

//  13.10.2026 — CE BANC VOYAGE AVEC SA SPEC. `scripts/v10/lauf4/kontrollen.mjs`
//  a un propriétaire unique, K4, et la règle du motif de collision lui est
//  rendue en patch (RAPPORTS/K7-SPEC-KONTROLLEN-MOTIF.md). Le générateur de
//  CET arbre ne la porte donc pas. Les deux tests de la règle se LISENT du
//  générateur : ils s'exécutent là où la règle est posée, et se déclarent
//  sautés là où elle ne l'est pas, au lieu de rougir chez son livreur ou de
//  se taire chez son destinataire. L'invariant, lui, vaut des deux côtés.
const { erzeugeKontrollen } = GEN;
const REGEL_DA = typeof GEN.kollisionMotif === "function" && typeof GEN.KOLLISION_GABARIT === "string";
const kollisionMotif = GEN.kollisionMotif || (() => null);
const KOLLISION_GABARIT = GEN.KOLLISION_GABARIT || "Kollision: {key}";

describe("LAUF 4 · K7 · le contrat du motif de refus", () => {
  it("① un attendu vide accepte TOUT : c'est pourquoi un refus sans motif est aveugle", () => {
    for (const vide of [null, undefined, ""]) {
      expect(motifPasst(vide, "Zugriff verweigert"), String(vide)).toBe(true);
      expect(motifPasst(vide, "n'importe quoi"), String(vide)).toBe(true);
    }
  });

  it.skipIf(!REGEL_DA)("② la clef mesurée est acceptée par le juge, et elle discrimine (la règle est chez K4)", () => {
    const m = kollisionMotif("state:material");
    expect(m).toBe("Kollision: state:material");
    expect(motifPasst(m, "Kollision: state:material")).toBe(true);
    expect(motifPasst(m, "Zugriff verweigert")).toBe(false);
    // et elle est PLUS STRICTE que le gabarit : elle refuse une autre clef
    expect(motifPasst(m, "Kollision: state:mitarbeiter")).toBe(false);
  });

  it.skipIf(!REGEL_DA)("③ le gabarit survit à l'absence de clef, et ce que vaut le gabarit se LIT du juge (la règle est chez K4)", () => {
    // La règle : sans clef lisible, on garde le gabarit. Jamais null.
    expect(kollisionMotif(null)).toBe(KOLLISION_GABARIT);
    expect(kollisionMotif(undefined)).toBe(KOLLISION_GABARIT);
    expect(KOLLISION_GABARIT).toContain("{key}");
    if (GABARIT_EST_JOKER) {
      // sémantique du socle : l'accolade est un joker, donc satisfiable ET discriminant
      expect(motifPasst(KOLLISION_GABARIT, "Kollision: state:material")).toBe(true);
      expect(motifPasst(KOLLISION_GABARIT, "Zugriff verweigert")).toBe(false);
    } else {
      // sémantique de cet arbre : l'accolade est littérale, donc jamais satisfaite
      expect(motifPasst(KOLLISION_GABARIT, "Kollision: state:material")).toBe(false);
    }
    // Dans LES DEUX cas le gabarit vaut mieux que le vide, parce que le vide
    // accepte « Zugriff verweigert » et que le gabarit ne l'accepte jamais.
    expect(motifPasst(KOLLISION_GABARIT, "Zugriff verweigert")).toBe(false);
    expect(motifPasst(null, "Zugriff verweigert")).toBe(true);
  });

  it("④ L'INVARIANT : le générateur ne rend aucun refus à motif vide", () => {
    const { tage } = erzeugeKontrollen();
    const gesten = Object.values(tage).flat();
    expect(gesten.length).toBeGreaterThan(3000);
    const aveugle = gesten.filter((g) => {
      const e = g.erwartet || {};
      return e.ergebnis === "refus" && !(typeof e.motif === "string" && e.motif.trim());
    });
    expect(aveugle.map((g) => g.id)).toEqual([]);
    // et la séparation est nette dans l'autre sens aussi : un « ok » ne porte
    // pas de motif de refus, sinon le compte des deux familles se brouille
    const okAvecMotif = gesten.filter((g) => {
      const e = g.erwartet || {};
      return e.ergebnis !== "refus" && typeof e.motif === "string" && e.motif.trim();
    });
    expect(okAvecMotif.map((g) => g.id)).toEqual([]);
  });

  it.skipIf(!REGEL_DA)("⑤ aucune phrase de collision ne reste à l'état de gabarit quand la clef se lit (la règle est chez K4)", () => {
    const { tage } = erzeugeKontrollen();
    const gesten = Object.values(tage).flat();
    const kollisionen = gesten.filter((g) => {
      const m = (g.erwartet || {}).motif;
      return typeof m === "string" && m.startsWith("Kollision:");
    });
    expect(kollisionen.length).toBeGreaterThan(0);
    for (const g of kollisionen) {
      const m = g.erwartet.motif;
      // soit la clef mesurée, soit le gabarit AVEC sa lacune nommée
      if (m === KOLLISION_GABARIT) {
        const w = (g.erwartet.werte || []).find((x) => x && x.was === "collision du magasin");
        expect(w && w.lacune, g.id).toBeTruthy();
      } else {
        expect(m, g.id).toMatch(/^Kollision: [a-z][a-z0-9_.:-]*$/);
      }
    }
  });
});
