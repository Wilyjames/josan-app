// ============================================================
//  AGENT R03 · 02.09.2026 — LA RETENUE QUI PAIE, ET LA RETENUE
//  QUI N'ARRIVE JAMAIS.
//
//  CE QUI L'A FAIT NAITRE. Le dossier R03 pose deux lois a sa rubrique
//  A5 (« dette a zero, dette NEGATIVE INTERDITE ») et a sa rubrique A11
//  (« chaque euro retenu a sa ligne, chaque ligne son euro, et la porte
//  DATEV 2000 lit exactement ce qui est ne ici »). La porte d'entree de
//  l'argent negatif est UNE seule fonction, `abzuegeJeMitarbeiter`
//  (`src/modules/lohn/logic.js:488`), et son garde tient en une ligne,
//  `logic.js:495` :
//
//      const b = +betrag || 0;
//      if (!n || !b) return;
//
//  `!b` ecarte le zero. Il n'ecarte PAS le negatif : −150 est vrai. Et
//  `!n` ecarte le nom vide — en SILENCE, sans une ligne nulle part.
//
//  Les deux trous ont chacun une source amont reelle :
//  · le negatif : une coupe corrigee (`abzuege: [{ betrag: -150 }]`), un
//    remboursement saisi dans le champ de la retenue ;
//  · le nom vide : `kraftstoff/repository.js:792` ecrit
//    `maName: maName || null` — le nom du Mitarbeiter est OPTIONNEL sur
//    un Lohnabzug, alors que `lohnabzugBestaetigen`
//    (`kraftstoff/repository.js:822`) remet le compte carburant a ZERO
//    et ecrit au Mitarbeiter « Dein Kraftstoff-Konto ist wieder
//    ausgeglichen » — sur la foi d'une retenue qui, elle, n'atteindra
//    jamais la paie.
//
//  CE QUI EST MESURE. Trois faits, jamais supposes : l'euro retenu par
//  `abzuegeJeMitarbeiter`, l'euro verse par `mitAbzuegen`, et le montant
//  de la ligne DATEV 2000 telle que `datevZeilen` l'ecrit. Rien d'autre.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen, csvDatev } from "../logic.js";

const MONAT = "2026-08";
const KS_REPO = readFileSync(new URL("../../kraftstoff/repository.js", import.meta.url), "utf8");

/** Un homme, un mois, 1 000 EUR de brut. Le decor minimal du dossier. */
const RES = () => ({
  monat: MONAT,
  rows: [{ name: "Max Mustermann", count: 1, netMin: 480, grund: 1000, zuschlagSum: 0,
    brutto: 1000, bruttoGerundet: 1000, zuschlaege: {}, katJe: {} }],
  summe: { count: 1, netMin: 480, grund: 1000, zuschlagSum: 0, brutto: 1000,
    bruttoGerundet: 1000, mitarbeiter: 1 },
  rundung: "none",
});
const SD = { mitarbeiter: [{ id: "ma-1", name: "Max Mustermann", personalnr: "P-4711",
  steuerklasse: 1 }], loehne: { "ma-1": { std: 20 } } };

describe("R03 · A5 — la dette negative que rien n'interdit", () => {
  it("SAIN · une retenue de zero euro n'entre pas dans le mois", () => {
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ id: "v-0", typ: "vorschuss", name: "Max Mustermann",
        abzuege: [{ monat: MONAT, betrag: 0 }] }],
      monat: MONAT,
    });
    expect(jeMa.size).toBe(0);
  });

  it("SAIN · une retenue positive sort en NEGATIF sous la Lohnart 2000", () => {
    const jeMa = new Map([["Max Mustermann", 150]]);
    const z = datevZeilen(mitAbzuegen(RES(), jeMa), SD).find((x) => x.lohnart === 2000);
    expect(z.betrag).toBe(-150);
  });

  // DEFAUT — le garde `!b` laisse passer le negatif : la retenue devient une prime.
  it.fails("une coupe de −150,00 EUR est refusee : une retenue ne verse pas d'argent", () => {
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ id: "v-1", typ: "vorschuss", name: "Max Mustermann",
        abzuege: [{ monat: MONAT, betrag: -150 }] }],
      monat: MONAT,
    });
    // Mesure : `jeMa.get("Max Mustermann")` vaut −150 — la dette est negative.
    expect(jeMa.get("Max Mustermann")).toBeUndefined();
  });

  // DEFAUT — l'euro negatif traverse `mitAbzuegen` et GONFLE le versement.
  it.fails("un mois a 1 000,00 EUR de brut ne verse jamais plus de 1 000,00 EUR", () => {
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ id: "v-1", typ: "vorschuss", name: "Max Mustermann",
        abzuege: [{ monat: MONAT, betrag: -150 }] }],
      monat: MONAT,
    });
    const mit = mitAbzuegen(RES(), jeMa);
    // Mesure : `auszahlung` vaut 1150 — 150 EUR nes de nulle part.
    expect(mit.rows[0].auszahlung).toBeLessThanOrEqual(1000);
    expect(mit.summe.auszahlung).toBeLessThanOrEqual(1000);
  });

  // DEFAUT — A11 : la porte DATEV 2000 ecrit un montant POSITIF sous le
  // libelle « Abzuege ». Le Steuerberater bookera 150,00 EUR de PLUS.
  it.fails("la ligne DATEV 2000 ne porte jamais un montant positif", () => {
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ id: "v-1", typ: "vorschuss", name: "Max Mustermann",
        abzuege: [{ monat: MONAT, betrag: -150 }] }],
      monat: MONAT,
    });
    const zeilen = datevZeilen(mitAbzuegen(RES(), jeMa), SD);
    const z = zeilen.find((x) => x.lohnart === 2000);
    // Mesure : z.betrag vaut +150 et le CSV porte « 2000;Abzuege (Vorschuss/Kraftstoff);0.00;150.00 ».
    expect(z, "une Lohnart 2000 a montant positif ne doit pas exister").toBeUndefined();
  });

  it.fails("le CSV DATEV du mois ne remet pas d'argent sous la Lohnart des retenues", () => {
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ id: "v-1", typ: "vorschuss", name: "Max Mustermann",
        abzuege: [{ monat: MONAT, betrag: -150 }] }],
      monat: MONAT,
    });
    const ligne = csvDatev(mitAbzuegen(RES(), jeMa), SD, null)
      .split("\n").find((l) => l.includes(";2000;"));
    // Mesure : la ligne finit par « ...;0.00;150.00; » — un versement.
    expect(ligne || "", ligne || "(aucune ligne 2000)").not.toMatch(/;150\.00;/);
  });

  // DEFAUT — meme trou du cote carburant : une difference de Tankbeleg
  // saisie a l'envers (le Beleg depasse l'avance) devient un versement.
  it.fails("une retenue carburant negative est refusee elle aussi", () => {
    const jeMa = abzuegeJeMitarbeiter({
      kraftstoff: [{ id: "kz-1", status: "bestaetigt", monat: MONAT,
        maName: "Max Mustermann", betrag: -57.4 }],
      monat: MONAT,
    });
    // Mesure : `jeMa.get("Max Mustermann")` vaut −57.4.
    expect(jeMa.get("Max Mustermann")).toBeUndefined();
  });
});

describe("R03 · A2 — la retenue confirmee qui n'atteint jamais la paie", () => {
  // CHAINE — le nom du Mitarbeiter est OPTIONNEL a la naissance du Lohnabzug.
  it("KETTE · `lohnabzugVorschlagen` accepte un Lohnabzug SANS nom", () => {
    expect(KS_REPO).toContain("maName: maName || null");
  });

  // CHAINE — et sa confirmation remet pourtant le compte a zero.
  it("KETTE · `lohnabzugBestaetigen` ecrit l'Ausgleich et annonce le compte a zero", () => {
    expect(KS_REPO).toContain('grund: "lohnabzug"');
    expect(KS_REPO).toContain("Dein Kraftstoff-Konto ist wieder ausgeglichen");
  });

  it("SAIN · avec son nom, la retenue carburant confirmee arrive bien dans le mois", () => {
    const jeMa = abzuegeJeMitarbeiter({
      kraftstoff: [{ id: "kz-1", status: "bestaetigt", monat: MONAT,
        maName: "Max Mustermann", betrag: 57.4 }],
      monat: MONAT,
    });
    expect(jeMa.get("Max Mustermann")).toBe(57.4);
  });

  // DEFAUT — sans nom, `zu()` sort en silence : la dette carburant est
  // effacee du compte, et pas un centime n'est repris sur la paie.
  it.fails("une retenue carburant confirmee SANS nom ne disparait pas en silence", () => {
    const liste = [{ id: "kz-1", status: "bestaetigt", monat: MONAT,
      maId: "ma-1", maName: null, betrag: 57.4 }];
    const jeMa = abzuegeJeMitarbeiter({ kraftstoff: liste, monat: MONAT });
    // Mesure : `jeMa.size` vaut 0 — 57,40 EUR soldes au compte carburant,
    // 0,00 EUR retenus au Lohn. L'homme garde l'argent, le compte dit zero.
    expect(jeMa.size, "57,40 EUR confirmes se sont evapores").toBe(1);
  });

  // DEFAUT — la meme evaporation cote Vorschuss : un Antrag sans `name`
  // (le repository ne l'exige nulle part) est coupe... nulle part.
  it.fails("une avance coupee sur un Antrag sans nom ne disparait pas en silence", () => {
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [{ id: "v-2", typ: "vorschuss", name: "  ", mitarbeiterId: "ma-1",
        status: "abgezogen", abzugMonat: MONAT, betrag: 300 }],
      monat: MONAT,
    });
    // Mesure : `jeMa.size` vaut 0 — 300,00 EUR marques « abgezogen »
    // au module Antraege, jamais retires au module Lohn.
    expect(jeMa.size, "300,00 EUR coupes se sont evapores").toBe(1);
  });
});
