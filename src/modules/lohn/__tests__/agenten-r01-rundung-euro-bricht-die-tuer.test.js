// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  R01 · A11 (L'ARGENT) + A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT)
//  LE REGLAGE « rundung » COUPE LA PORTE DE SORTIE EN DEUX EUROS.
//
//  CE QUI L'A FAIT NAITRE — lecture du code, pas une supposition :
//  `berechneLohnMonat` (logic.js:309/319) pose DEUX montants sur chaque
//  ligne : `brutto` (la somme des lignes de Lohnart, n°230) et
//  `bruttoGerundet` = rundeBetrag(brutto, K.rundung) (logic.js:65-69,
//  modes 'none' | 'cent' | 'euro', reglage des Konditionen).
//  Ensuite, `mitAbzuegen` (logic.js:534) calcule l'AUSZAHLUNG a partir du
//  montant ARRONDI :  auszahlung = rund2(bruttoGerundet - abzuege).
//  Mais les portes de sortie n'ont pas suivi :
//    · csvMonat (logic.js:582) ecrit la colonne Brutto = rund2(A.brutto)
//      — le montant NON arrondi — a cote de la colonne Auszahlung qui,
//      elle, descend de bruttoGerundet ;
//    · datevZeilen (logic.js:603-640) n'ecrit que des lignes de Lohnart
//      (1000, 1001..1004, 8100+, 2000 negatif) : leur somme vaut
//      brutto - abzuege, jamais bruttoGerundet - abzuege ;
//    · le PDF et l'Excel (LohnBereich.jsx:341 `brutto(A)`) prennent, eux,
//      bruttoGerundet.
//  Le meme mois sort donc avec DEUX Brutto selon la porte, et le CSV du
//  Steuerberater ne s'additionne plus tout seul.
//
//  CE QUI EST MESURE ICI — jamais suppose : les fichiers reellement
//  produits par csvMonat et csvDatev sur un `res` de la forme exacte que
//  `berechneLohnMonat` rend en mode rundung:'euro'. Les chiffres sont
//  ceux de l'etalon du n°230 (dimanche 23.08, 450 min nettes, 18 EUR/h,
//  Nacht 16,88 + Sonntag 50,63 → Brutto 202,51) avec l'Abzug de l'etalon
//  d'aout de A2 (6,98 EUR). En mode 'euro' : bruttoGerundet = 203,
//  auszahlung = rund2(203 - 6,98) = 196,02.
//    · csvMonat rend  Brutto=202,51  Abzuege=6,98  Auszahlung=196,02
//      → 202,51 - 6,98 = 195,53. La ligne se contredit de 0,49 EUR.
//    · csvDatev rend des Lohnarten dont la somme vaut 195,53 EUR
//      → l'euro DECLARE au Steuerberater n'est pas l'euro VERSE (196,02).
//  Le temoin vivant ne peut pas le voir : `meldeLohnDivergenz`
//  (LohnBereich.jsx:325) compare la somme des lignes a `A.brutto`, le
//  montant NON arrondi — les deux camps du meme cote de l'arrondi.
//
//  REGLE DE FOND (le propriétaire tranche) : faut-il que l'arrondi 'euro' porte
//  la ligne de Lohnart, ou faut-il une ligne de Lohnart d'arrondi ? Ici on
//  ne repare rien — on MESURE que le fichier ne s'additionne pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { csvMonat, csvDatev, datevZeilen, mitAbzuegen, rund2 } from "../logic.js";

// La forme exacte que `berechneLohnMonat` rend, mode rundung:'euro'.
// (rundeBetrag n'est pas exportee ; 'euro' = Math.round → 202,51 → 203.)
function monatEuroGerundet() {
  const A = {
    name: "P-R01-RUNDUNG", count: 1, netMin: 450, ausfallMin: 0,
    grund: 135.0, zuschlagSum: 67.51,
    zuschlaege: {
      nacht: { name: "Nachtzuschlag", h: 3.75, eur: 16.88, lohnart: 8100 },
      sonntag: { name: "Sonntagszuschlag", h: 5.63, eur: 50.63, lohnart: 8101 },
    },
    katJe: {}, katStunden: 0, katBetrag: 0,
    brutto: 202.51, bruttoGerundet: 203,
  };
  const summe = {
    count: 1, netMin: 450, grund: 135.0, zuschlagSum: 67.51, brutto: 202.51,
    ausfallMin: 0, katStunden: 0, katBetrag: 0, mitarbeiter: 1, bruttoGerundet: 203,
  };
  const res = { monat: "2026-08", rows: [A], summe, rundung: "euro" };
  return mitAbzuegen(res, new Map([["P-R01-RUNDUNG", 6.98]]));
}

const felder = (csv, i) => csv.split(/\r?\n/)[i].split(";");

describe("R01 · l'arrondi 'euro' et les portes de sortie", () => {
  // 02.09.2026, REGLE RETENUE PAR LE PROPRIÉTAIRE : arrondir l'Auszahlung SEULEMENT ;
  // Brutto et Abzuege restent au centime ; « Brutto - Abzuege = Auszahlung »
  // tient — la difference que l'arrondi cree porte son propre champ.
  it("l'etalon est bien celui d'un mois arrondi a l'euro", () => {
    const res = monatEuroGerundet();
    expect(res.rows[0].abzuege).toBe(6.98);
    expect(res.rows[0].brutto).toBe(202.51);
    // 202,51 - 6,98 = 195,53 ; l'arrondi 'euro' ne porte QUE la sortie.
    expect(res.rows[0].auszahlung).toBe(196);
    expect(res.rows[0].rundung).toBe(0.47);
  });

  it("① la ligne du CSV du mois s'additionne : Brutto - Abzuege + Rundung = Auszahlung", () => {
    const csv = csvMonat(monatEuroGerundet(), { mitarbeiter: [] }, null);
    // Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;
    // AbwesenheitBezahlt;Brutto;Abzuege;Auszahlung;Rundung;<vermerk...>
    const l = felder(csv, 1);
    const brutto = +l[7].replace(",", "."), abzuege = +l[8].replace(",", "."), auszahlung = +l[9].replace(",", "."), rundung = +l[10].replace(",", ".");
    expect(brutto).toBe(202.51);
    expect(abzuege).toBe(6.98);
    expect(auszahlung).toBe(196);
    // La colonne Rundung dit OU sont passes les centimes : la ligne se lit.
    expect(rundung).toBe(0.47);
    expect(rund2(brutto - abzuege + rundung)).toBe(auszahlung);
  });

  it("② l'euro DECLARE au DATEV est l'euro VERSE", () => {
    const res = monatEuroGerundet();
    const somme = rund2(datevZeilen(res, { mitarbeiter: [] })
      .reduce((s, z) => s + z.betrag, 0));
    // 135,00 + 16,88 + 50,63 - 6,98 + 0,47 (Rundung) = 196,00.
    expect(somme).toBe(196);
    expect(somme).toBe(res.rows[0].auszahlung);
  });

  it("③ le fichier DATEV porte sa ligne pour l'arrondi qu'il subit", () => {
    const csv = csvDatev(monatEuroGerundet(), { mitarbeiter: [] }, null);
    const lohnarten = csv.split(/\r?\n/).slice(1).filter(Boolean).map((z) => z.split(";")[4]);
    expect(lohnarten).toEqual(["1000", "8100", "8101", "2000", "2001"]);
    // Un mois arrondi a l'euro doit pouvoir dire OU sont passes les 0,49 EUR.
    expect(lohnarten.some((la) => la !== "1000" && la !== "8100"
      && la !== "8101" && la !== "2000")).toBe(true);
  });

  it("SAIN · en mode 'none' (le defaut) la meme ligne s'additionne au centime", () => {
    const A = {
      name: "P-R01-RUNDUNG", count: 1, netMin: 450, ausfallMin: 0,
      grund: 135.0, zuschlagSum: 67.51,
      zuschlaege: {
        nacht: { name: "Nachtzuschlag", h: 3.75, eur: 16.88, lohnart: 8100 },
        sonntag: { name: "Sonntagszuschlag", h: 5.63, eur: 50.63, lohnart: 8101 },
      },
      katJe: {}, katStunden: 0, katBetrag: 0, brutto: 202.51, bruttoGerundet: 202.51,
    };
    const res = mitAbzuegen({
      monat: "2026-08", rows: [A], rundung: "none",
      summe: { count: 1, netMin: 450, grund: 135.0, zuschlagSum: 67.51, brutto: 202.51,
        ausfallMin: 0, katStunden: 0, katBetrag: 0, mitarbeiter: 1, bruttoGerundet: 202.51 },
    }, new Map([["P-R01-RUNDUNG", 6.98]]));
    const l = felder(csvMonat(res, { mitarbeiter: [] }, null), 1);
    expect(rund2(+l[7].replace(",", ".") - +l[8].replace(",", "."))).toBe(+l[9].replace(",", "."));
    expect(+l[10].replace(",", "."), "sans arrondi, aucun centime a expliquer").toBe(0);
    const somme = rund2(datevZeilen(res, { mitarbeiter: [] }).reduce((s, z) => s + z.betrag, 0));
    expect(somme).toBe(res.rows[0].auszahlung);
  });
});
