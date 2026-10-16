// ============================================================
//  BUGS-947 / L12 · S168-3 (MEDIUM), avec S167-3, S167-1 et S168-2 (LOW).
//
//  S168-3 — « LA FREIGABE D'UN MUELLER EMPORTAIT LES LIGNES DE L'AUTRE ».
//  Le commentaire de `lohnZeilenVon` ecrit la regle : « par l'identite
//  d'abord — deux Mueller ne partagent pas une Freigabe, decision 27 —
//  par le nom ensuite, parce qu'une ligne ORPHELINE (n°S34) n'a pas de
//  maId ». Le code disait autre chose : le nom etait un OU
//  inconditionnel, donc une ligne portant un AUTRE maId mais le meme nom
//  entrait quand meme. Le verrou « Schicht ohne Stundensatz » bloquait un
//  homme pour les vacations de son homonyme.
//
//  S167-3 — trois sommes d'argent du mois ne passaient par aucun arrondi,
//  pendant que katBetrag et vma, leurs voisines, en avaient un a chaque
//  pas. Le total sortait a 7 300,300000000001, et `bruttoGerundet` en
//  mode « none » rendait ce flottant tel quel.
//
//  S167-1 — `new Date("2026-03-01")` est minuit UTC : a l'ouest de
//  Greenwich, le titre de periode rendait la VEILLE.
//
//  S168-2 — un mois precedent a 0,00 € etait lu comme « pas de mois
//  precedent », donc « aucun changement » — la ou l'ecart est justement
//  le brut tout entier.
// ============================================================
import { describe, it, expect } from "vitest";
import { lohnZeilenVon } from "../../../modules/lohn/repository.js";
import { berechneLohnMonat, normLohnKonfig, periodenTitel } from "../../../modules/lohn/logic.js";
import { lohnSimulation } from "../../../modules/lohn/pruefassistent.js";

describe("S168-3 · le nom ne parle que des lignes ORPHELINES", () => {
  const res = { rows: [
    { maId: "m1", name: "Anna Müller", brutto: 2000 },
    { maId: "m2", name: "Anna Müller", brutto: 1800 },   // l'homonyme
    { maId: "", name: "Anna Müller", brutto: 300 },      // l'orpheline (n°S34)
  ] };

  it("l'identifiant trouve SA ligne, et pas celle de l'homonyme", () => {
    const l = lohnZeilenVon(res, "m1", "Anna Müller");
    expect(l.map((x) => x.brutto).sort((a, b) => a - b),
      "sa ligne (2000) et l'orpheline (300) — jamais les 1800 de l'autre")
      .toEqual([300, 2000]);
  });

  it("…et l'autre Mueller voit la sienne", () => {
    expect(lohnZeilenVon(res, "m2", "Anna Müller").map((x) => x.brutto).sort((a, b) => a - b))
      .toEqual([300, 1800]);
  });

  it("l'orpheline reste atteignable par le nom — c'est tout son objet", () => {
    const l = lohnZeilenVon({ rows: [{ maId: "", name: "Anna Müller", brutto: 300 }] },
      "m1", "Anna Müller");
    expect(l).toHaveLength(1);
  });

  it("SANS identifiant, le nom reste la seule autorite — le contrat d'hier", () => {
    // Plusieurs lectures de la maison appellent ainsi, et personne n'a dit de
    // qui il parle : le nom decide alors seul, lignes identifiees comprises.
    expect(lohnZeilenVon(res, "", "Anna Müller").map((x) => x.brutto).sort((a, b) => a - b))
      .toEqual([300, 1800, 2000]);
    expect(lohnZeilenVon(res, null, "Anna Müller")).toHaveLength(3);
  });

  it("…et c'est bien l'IDENTITE DONNEE qui ferme la porte aux homonymes", () => {
    // La difference tient en un mot : des qu'on dit DE QUI on parle, le nom
    // n'atteint plus que ce qui ne sait pas de qui il parle.
    expect(lohnZeilenVon(res, "m1", "Anna Müller")).toHaveLength(2);
    expect(lohnZeilenVon(res, null, "Anna Müller")).toHaveLength(3);
  });

  it("un nom qui ne ressemble a rien ne ramene rien", () => {
    expect(lohnZeilenVon(res, "m9", "Bernd Klein")).toEqual([]);
  });
});

describe("S167-3 · les sommes d'argent du mois sont des centimes", () => {
  // Trois hommes dont les bruts, additionnes en flottant, produisent du bruit.
  const sd = {
    mitarbeiter: [{ id: "m1", name: "A" }, { id: "m2", name: "B" }, { id: "m3", name: "C" }],
    loehne: { m1: { std: 10.1 }, m2: { std: 10.2 }, m3: { std: 10.3 } },
    zuschlaege: null, feiertage: [],
  };
  const kats = (n) => new Map([[n, [{ datum: "2026-09-10", kuerzel: "Urlaub", stunden: 1 }]]]);
  const karte = new Map([...kats("a"), ...kats("b"), ...kats("c")]);

  it("le total du mois ne porte plus de bruit flottant", () => {
    const r = berechneLohnMonat({ einsaetze: [], sd, konfig: normLohnKonfig({}),
      ist: {}, monat: "2026-09", statusMap: {}, kategorienJeMa: karte, befund: null });
    for (const f of ["grund", "zuschlagSum", "brutto"]) {
      expect(Math.round(r.summe[f] * 100) / 100,
        `summe.${f} est deja un montant en centimes`).toBe(r.summe[f]);
    }
  });

  it("…et `bruttoGerundet` en mode « none » rend ce meme montant", () => {
    const r = berechneLohnMonat({ einsaetze: [], sd, konfig: normLohnKonfig({}),
      ist: {}, monat: "2026-09", statusMap: {}, kategorienJeMa: karte, befund: null });
    expect(r.summe.bruttoGerundet).toBe(r.summe.brutto);
    expect(r.summe.brutto, "10,10 + 10,20 + 10,30").toBe(30.6);
  });
});

describe("S167-1 · le titre d'une journee est celui de SA date", () => {
  it("le 01.03 reste le 01.03, pas le 28.02 de la veille", () => {
    expect(periodenTitel("2026-03-01", "tag")).toMatch(/01\.03/);
  });
  it("et le 1er janvier ne recule pas d'une annee", () => {
    expect(periodenTitel("2026-01-01", "tag")).toMatch(/01\.01\.2026|01\.01\.26/);
  });
});

describe("S168-2 · un mois precedent a zero euro est un ecart, pas un silence", () => {
  it("3 200 € apres un mois a 0 € : l'ecart vaut +3 200 €", () => {
    const s = lohnSimulation({ zeilen: [{ brutto: 3200, stunden: 160 }], vormonatBrutto: 0 });
    expect(s.vormonatBrutto).toBe(0);
    expect(s.veraenderung, "le saut que le Prufassistent existe pour montrer").toBe(3200);
  });
  it("le pourcentage, lui, ne divise pas par zero", () => {
    expect(lohnSimulation({ zeilen: [{ brutto: 3200 }], vormonatBrutto: 0 })
      .veraenderungProzent).toBeNull();
  });
  it("sans mois precedent du tout, il n'y a toujours aucun ecart a dire", () => {
    const s = lohnSimulation({ zeilen: [{ brutto: 3200 }], vormonatBrutto: null });
    expect(s.vormonatBrutto).toBeNull();
    expect(s.veraenderung).toBeNull();
  });
  it("un mois precedent normal se compare comme avant", () => {
    expect(lohnSimulation({ zeilen: [{ brutto: 3200 }], vormonatBrutto: 3000 })
      .veraenderung).toBe(200);
  });
});
