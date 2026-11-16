// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  TEST 48 · DÉFAUT n°230 — LE STUNDENZETTEL ET LA PORTE DE PAIE
//  NE DISAIENT PAS LE MÊME EURO.
//
//  Mesuré en production le 17.08.2026 (T14-MA-B, 2026-08, build
//  index-DiQc1xYb.js), sur la MÊME sonde, au MÊME instant :
//      Nachweis / Stundenzettel .................. 355,79 €
//      DATEV, somme des Lohnarten ................ 355,79 €
//      Lohn-Monat à l'écran · CSV · PDF · Excel .. 355,78 €
//  Un centime. Sans le cumul de DEUX Zuschläge il ne se voit pas — et le
//  TEST 48 existe précisément pour les cumuls.
//
//  CAUSE — famille (ii), une valeur que personne ne lit, mais dans sa forme
//  la plus sournoise : les deux camps LISAIENT bien la même autorité
//  (`lib/lohn.js#zuschlaegeFuer`), et se séparaient sur ce qu'ils en
//  faisaient. `nachweisMonat` arrondissait CHAQUE ligne de Lohnart puis
//  additionnait ; `berechneLohnMonat`, `maVerlauf` et l'écran legacy
//  additionnaient l'exact puis arrondissaient le total. Un fait, deux
//  arrondis. L'écran se contredisait même tout seul : ses deux puces
//  affichées ne faisaient pas son propre total.
//
//  SOLL — la ligne d'argent est la LIGNE DE LOHNART DU MOIS et elle
//  s'arrondit UNE fois, au centime (`lib/lohn.js#geldLinie`) ; un total
//  n'est QUE la somme de ses lignes déjà arrondies. Motif : c'est le niveau
//  auquel l'argent est déclaré (une ligne DATEV par Lohnart), imprimé (le
//  Stundenzettel remis au Mitarbeiter) et versé — et c'était déjà la
//  convention des deux autorités écrites avant (`kategorienLohn` par
//  catégorie, `ueberzeitZuschlagFuer` par mois).
//  Invariants : MONEY (l'euro versé = l'euro déclaré) · SINGLE_SOURCE.
//
//  LES ATTENDUS SE DÉDUISENT DES RÉGLAGES, jamais de l'implémentation.
//  Sonde : dimanche 23.08.2026, 18:00–02:00, 450 min nettes, 18 €/h,
//  règles standard (Nacht 22:00–06:00 à 25 %, Sonntag à 50 %).
//      brut 480 min · ratio net/brut = 450/480 = 0,9375
//      nuit  22:00–02:00 = 240 min → 240 × 0,9375 / 60 = 3,75 h
//                          3,75 × 18 € × 25 % = 16,875 €  → LIGNE 16,88 €
//      dim.  18:00–24:00 = 360 min → 360 × 0,9375 / 60 = 5,625 h
//                          5,625 × 18 € × 50 % = 50,625 € → LIGNE 50,63 €
//      Grundlohn 450 min = 7,5 h × 18 € .................. = 135,00 €
//      Zuschläge = 16,88 + 50,63 .......................... =  67,51 €
//      BRUTTO ............................................. = 202,51 €
//  Les deux résidus valent exactement un demi-centime : additionnés avant
//  l'arrondi ils disparaissent (67,50 €), arrondis par ligne ils existent
//  (67,51 €). C'est le centime de la production, reproduit ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { geldLinie, einsatzAnzeigeTotal, zuschlaegeFuer, lohnVoll, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat, lohnEinsatz, datevZeilen, csvMonat, csvDatev, maVerlauf } from "../logic.js";

const SONNTAG = "2026-08-23";
const MONDAY_KW34 = new Date(2026, 7, 17);
const EINSATZ = {
  id: "e1", name: "P-T48-ROND", date: new Date(SONNTAG + "T00:00:00"),
  monday: MONDAY_KW34, tag: 6, funktion: "100 SI",
  von: "18:00", bis: "02:00", net: 450, uhrzeit: "18:00-02:00",
  baustelle: "P-TEST48-ZUSCHLAG", wirk: statusWirkung(""),
};
const SD = {
  mitarbeiter: [{ id: "u1", name: "P-T48-ROND", vertrag: "teilzeit_80" }],
  loehne: { u1: { std: 18 } },
};
const EINSAETZE = [EINSATZ];

// Les nombres du cahier ci-dessus, nommés une fois.
const NZ_LINIE = 16.88;
const SZ_LINIE = 50.63;
const GRUNDLOHN = 135;
const ZUSCHLAEGE = 67.51;   // 16,88 + 50,63 — et NON 67,50
const BRUTTO = 202.51;

describe("n230 UNIT — un euro, une ligne, un arrondi", () => {
  it("geldLinie arrondit au centime, et le demi-centime monte", () => {
    expect(geldLinie(16.875)).toBe(NZ_LINIE);
    expect(geldLinie(50.625)).toBe(SZ_LINIE);
    expect(geldLinie(0)).toBe(0);
    expect(geldLinie(undefined)).toBe(0);
    expect(geldLinie(-1.005)).toBe(-1);      // un montant retiré suit la même règle
  });

  it("LE défaut, en deux lignes : arrondir puis sommer n'est pas sommer puis arrondir", () => {
    const exact = [16.875, 50.625];
    const parLigne = exact.reduce((s, x) => s + geldLinie(x), 0);
    const parTotal = geldLinie(exact.reduce((s, x) => s + x, 0));
    expect(parLigne).toBe(ZUSCHLAEGE);       // 67,51 — ce que déclare le DATEV
    expect(parTotal).toBe(67.5);             // 67,50 — ce que versait l'écran
    expect(parLigne).not.toBe(parTotal);     // l'écart de la production
  });

  it("LE MÊME DÉFAUT VU DE L'ÉCRAN : un total affiché est la somme de ce que sa ligne affiche", () => {
    // Mesuré en production le 17.08 sur la ligne dépliée So 23.08 :
    //   « 135,00 € · Nachtzuschlag 12,66 € · Sonntagszuschlag 50,63 € » → 198,28 €
    // Le lecteur additionne ce qu'il voit : 198,29 €.
    const L = lohnVoll(SD, EINSATZ, EINSATZ.date);
    expect(L.total).toBeCloseTo(202.5, 10);            // l'exact, non affichable tel quel
    expect(einsatzAnzeigeTotal(L)).toBe(BRUTTO);       // 135,00 + 16,88 + 50,63
    expect(einsatzAnzeigeTotal(L)).not.toBe(geldLinie(L.total));
    // les DEUX portes nomment ce fait autrement — la règle vaut pour les deux
    const LE = lohnEinsatz(SD, {}, EINSATZ);
    expect(LE.zu).toBeUndefined();
    expect(einsatzAnzeigeTotal(LE)).toBe(BRUTTO);
    // et une ligne sans majoration ne bouge pas
    expect(einsatzAnzeigeTotal({ grund: 135, zu: { list: [] } })).toBe(GRUNDLOHN);
    expect(einsatzAnzeigeTotal(null)).toBe(0);
  });

  it("COROLLAIRE du n°65 : zuschlaegeFuer ne doit PAS arrondir — ses euros sont la matière", () => {
    const zu = zuschlaegeFuer(SD, EINSATZ, EINSATZ.date, 18);
    const nz = zu.list.find((z) => z.name === "Nachtzuschlag");
    const sz = zu.list.find((z) => z.name === "Sonntagszuschlag");
    expect(nz.h).toBeCloseTo(3.75, 10);
    expect(sz.h).toBeCloseTo(5.625, 10);
    expect(nz.eur).toBeCloseTo(16.875, 10);  // EXACT, pas 16,88
    expect(sz.eur).toBeCloseTo(50.625, 10);  // EXACT, pas 50,63
    // …et lohnVoll transmet la matière telle quelle jusqu'aux agrégats.
    const L = lohnVoll(SD, EINSATZ, EINSATZ.date);
    expect(L.grund).toBeCloseTo(GRUNDLOHN, 10);
    expect(L.zu.sum).toBeCloseTo(67.5, 10);
  });
});

describe("n230 KETTE — le Stundenzettel, la porte de paie et le Verlauf disent LE MÊME euro", () => {
  const res = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: {}, monat: "2026-08" });
  const row = res.rows.find((r) => r.name === "P-T48-ROND");
  const nw = nachweisMonat({ monat: "2026-08", name: "P-T48-ROND", sd: SD, einsaetze: EINSAETZE, kategorien: [] });

  it("AMONT — le plan entre dans la paie et en ressort en lignes de Lohnart arrondies", () => {
    expect(row.zuschlaege.Nachtzuschlag).toMatchObject({ eur: NZ_LINIE });
    expect(row.zuschlaege.Sonntagszuschlag).toMatchObject({ eur: SZ_LINIE });
    expect(row.grund).toBe(GRUNDLOHN);
    expect(row.zuschlagSum).toBe(ZUSCHLAEGE);
    expect(row.brutto).toBe(BRUTTO);
    expect(res.summe.brutto).toBe(BRUTTO);
  });

  it("AVAL — la somme des lignes DATEV EST le Brutto, au centime", () => {
    const dz = datevZeilen(res, SD).filter((z) => z.name === "P-T48-ROND");
    expect(dz.find((z) => z.bezeichnung === "Grundlohn").betrag).toBe(GRUNDLOHN);
    expect(dz.find((z) => z.bezeichnung === "Nachtzuschlag").betrag).toBe(NZ_LINIE);
    expect(dz.find((z) => z.bezeichnung === "Sonntagszuschlag").betrag).toBe(SZ_LINIE);
    expect(geldLinie(dz.reduce((s, z) => s + z.betrag, 0))).toBe(row.brutto);
    // le fichier lui-même, tel que le Steuerberater le relit
    expect(csvDatev(res, SD)).toContain(";Sonntagszuschlag;5,63;50,63");
    expect(csvMonat(res, SD)).toContain(";67,51;0,00;202,51;");
  });

  it("LE DÉFAUT, aux deux bouts : le Nachweis et la paie ne se séparent plus d'un centime", () => {
    expect(nw.lohnkosten.zuschlaege.nz.summe).toBe(NZ_LINIE);
    expect(nw.lohnkosten.zuschlaege.sz.summe).toBe(SZ_LINIE);
    expect(nw.lohnkosten.grundlohn.summe).toBe(GRUNDLOHN);
    // LA comparaison qui a échoué en production : 355,79 contre 355,78.
    expect(nw.lohnkosten.stdUndZulagen).toBe(row.brutto);
    expect(nw.lohnkosten.stdUndZulagen).toBe(BRUTTO);
  });

  it("le Verlauf du mois garde la promesse du n°225 : même Brutto que le Lohn-Monat", () => {
    const vm = maVerlauf({ einsaetze: EINSAETZE, sd: SD, konfig: {}, name: "P-T48-ROND", periode: "monat" });
    expect(vm.rows[0].zuschlagSum).toBe(ZUSCHLAEGE);
    expect(vm.rows[0].brutto).toBe(row.brutto);
    // une semaine arrondit SES lignes — ici la seule semaine porte tout le mois
    const vw = maVerlauf({ einsaetze: EINSAETZE, sd: SD, konfig: {}, name: "P-T48-ROND", periode: "woche" });
    expect(vw.rows[0].brutto).toBe(BRUTTO);
  });

  it("DIFFÉRENTIEL — un jour de semaine ne cumule rien : plus de résidu, donc plus d'écart possible", () => {
    const lundi = {
      ...EINSATZ, id: "e2", date: new Date("2026-08-24T00:00:00"), tag: 0,
      von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00",
    };
    const r2 = berechneLohnMonat({ einsaetze: [lundi], sd: SD, konfig: {}, monat: "2026-08" });
    const nw2 = nachweisMonat({ monat: "2026-08", name: "P-T48-ROND", sd: SD, einsaetze: [lundi], kategorien: [] });
    expect(r2.rows[0].zuschlagSum).toBe(0);
    expect(r2.rows[0].brutto).toBe(GRUNDLOHN);
    expect(nw2.lohnkosten.stdUndZulagen).toBe(r2.rows[0].brutto);
  });

  it("NON-RÉGRESSION — deux Schichten identiques : le mois reste la somme de SES lignes", () => {
    // Le mois porte 2 × 3,75 h de nuit et 2 × 5,625 h de dimanche : la LIGNE de
    // Lohnart du mois s'arrondit une fois (33,75 et 101,25 : aucun résidu),
    // pas deux fois par Schicht — sinon le mois vaudrait 2 × 67,51.
    const zwei = [EINSATZ, { ...EINSATZ, id: "e3", date: new Date("2026-08-16T00:00:00"), monday: new Date(2026, 7, 10) }];
    const r2 = berechneLohnMonat({ einsaetze: zwei, sd: SD, konfig: {}, monat: "2026-08" });
    const nw2 = nachweisMonat({ monat: "2026-08", name: "P-T48-ROND", sd: SD, einsaetze: zwei, kategorien: [] });
    expect(r2.rows[0].zuschlaege.Nachtzuschlag.eur).toBe(33.75);
    expect(r2.rows[0].zuschlaege.Sonntagszuschlag.eur).toBe(101.25);
    expect(r2.rows[0].brutto).toBe(405);                       // 270 + 135
    expect(nw2.lohnkosten.stdUndZulagen).toBe(r2.rows[0].brutto);
    const dz = datevZeilen(r2, SD);
    expect(geldLinie(dz.reduce((s, z) => s + z.betrag, 0))).toBe(r2.rows[0].brutto);
  });
});
