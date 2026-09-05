// ============================================================
//  05.09.2026 · SZENARIO S52 — « Rückzahlung, Lohnart 2000 und der
//  geschlossene Monat » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md).
//
//  CE QUE LE SCENARIO EXIGE, EN TOUTES LETTRES :
//    · Lohn        — « −12,57 € et −15,80 €, jamais −28,37 € en une »
//    · Lohn/DATEV  — « 2 postes 2000, somme −28,37 € »
//    · signature d'echec — « les deux retenues se fondent en une ligne 2000
//      sans motif distinguable »
//
//  CE QUI ETAIT MESURE AVANT LA REPARATION (lecture des trois portes) :
//  `abzuegeJeMitarbeiter` ne rendait qu'un `Map<nom, euros>` — la SOMME.
//  Le detail des decisions (deux retenues, deux motifs, deux dates) mourait
//  a cette porte, et `datevZeilen` ne pouvait plus qu'ecrire UNE ligne 2000
//  « Abzuege (Vorschuss/Kraftstoff) · −28,37 € ». Le total etait juste et
//  l'homme qui conteste UNE des deux n'avait rien a montrer au Steuerberater.
//
//  CE QUE CE BANC EPINGLE :
//   ① la somme ne bouge pas d'un centime — c'est elle qui descend l'Auszahlung ;
//   ② deux retenues confirmees du meme mois font DEUX lignes 2000 ;
//   ③ chacune porte le motif signe a sa porte (`lohnabzuege[].grund`) ;
//   ④ la somme des lignes 2000 vaut exactement la retenue du mois ;
//   ⑤ une SEULE retenue garde la ligne et le libelle historiques (n°113) —
//     on ne renomme pas ce que le Steuerberater relit depuis un mois ;
//   ⑥ un appelant qui passe une `Map` NUE (sans le detail) retrouve
//     exactement le fichier d'avant : le detail n'est jamais une condition ;
//   ⑦ Vorschuss + Kraftstoff dans le meme mois se distinguent aussi ;
//   ⑧ le CSV DATEV porte les deux montants, en negatif.
// ============================================================
import { describe, it, expect } from "vitest";
import { abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen, csvDatev } from "../logic.js";

const MONAT = "2026-09";
const MA = "P-MA-KOWALSKI";

/** Les deux retenues carburant du scenario, telles que
 *  `kraftstoffRepository.lohnabzugBestaetigen` les laisse dans le magasin :
 *  statut `bestaetigt`, un montant, un mois, et le motif signe. */
const KRAFTSTOFF = () => ([
  { id: "ka-0413", maId: "ma-kow", maName: MA, betrag: 12.57, monat: MONAT,
    status: "bestaetigt", grund: "Rückzahlung Kraftstoff KW37" },
  { id: "ka-0431", maId: "ma-kow", maName: MA, betrag: 15.80, monat: MONAT,
    status: "bestaetigt", grund: "Beleg Shell 64,20 € auf 80,00 €" },
]);

/** Un homme, un mois, 1 000,00 EUR de brut — le decor minimal. */
const RES = () => ({
  monat: MONAT,
  rows: [{ name: MA, maId: "ma-kow", count: 1, netMin: 480, grund: 1000,
    zuschlagSum: 0, brutto: 1000, bruttoGerundet: 1000, zuschlaege: {}, katJe: {} }],
  summe: { count: 1, netMin: 480, grund: 1000, zuschlagSum: 0, brutto: 1000,
    bruttoGerundet: 1000, mitarbeiter: 1 },
  rundung: "none",
});

const SD = { mitarbeiter: [{ id: "ma-kow", name: MA, personalnr: "P-9001", steuerklasse: 1 }] };

const lauf = (kraftstoff, antraege = []) =>
  mitAbzuegen(RES(), abzuegeJeMitarbeiter({ antraege, kraftstoff, monat: MONAT }));

const z2000 = (res) => datevZeilen(res, SD).filter((z) => z.lohnart === 2000);

describe("S52 · deux retenues, deux lignes 2000, deux motifs", () => {
  it("① la somme retenue est intacte — 28,37 € au centime", () => {
    const jeMa = abzuegeJeMitarbeiter({ antraege: [], kraftstoff: KRAFTSTOFF(), monat: MONAT });
    expect(jeMa.get(MA)).toBe(28.37);
    const res = lauf(KRAFTSTOFF());
    expect(res.rows[0].abzuege).toBe(28.37);
    expect(res.rows[0].auszahlung, "l'euro verse ne depend pas du detail").toBe(971.63);
  });

  it("② deux retenues confirmees font DEUX lignes 2000, jamais une", () => {
    const lignes = z2000(lauf(KRAFTSTOFF()));
    expect(lignes, "« jamais −28,37 € en une »").toHaveLength(2);
    expect(lignes.map((z) => z.betrag).sort((a, b) => a - b)).toEqual([-15.80, -12.57]);
  });

  it("③ chaque ligne porte le motif signe a la porte de la coupe", () => {
    const lignes = z2000(lauf(KRAFTSTOFF()));
    const par = new Map(lignes.map((z) => [z.betrag, z.bezeichnung]));
    expect(par.get(-12.57)).toContain("Rückzahlung Kraftstoff KW37");
    expect(par.get(-15.80)).toContain("Beleg Shell");
    expect(par.get(-12.57)).not.toBe(par.get(-15.80));
  });

  it("④ la somme des lignes 2000 vaut exactement la retenue du mois", () => {
    const res = lauf(KRAFTSTOFF());
    const somme = z2000(res).reduce((s, z) => s + z.betrag, 0);
    expect(Math.round(somme * 100) / 100).toBe(-28.37);
    expect(Math.round(somme * 100) / 100).toBe(-Math.round(res.rows[0].abzuege * 100) / 100);
  });

  it("⑤ une SEULE retenue garde sa ligne unique et son libelle historique (n°113)", () => {
    const lignes = z2000(lauf([KRAFTSTOFF()[0]]));
    expect(lignes).toHaveLength(1);
    expect(lignes[0].bezeichnung).toBe("Abzuege (Vorschuss/Kraftstoff)");
    expect(lignes[0].betrag).toBe(-12.57);
  });

  it("⑥ une Map NUE — sans detail — rend exactement le fichier d'avant", () => {
    const lignes = z2000(mitAbzuegen(RES(), new Map([[MA, 28.37]])));
    expect(lignes, "le detail n'est jamais une condition de sortie").toHaveLength(1);
    expect(lignes[0].bezeichnung).toBe("Abzuege (Vorschuss/Kraftstoff)");
    expect(lignes[0].betrag).toBe(-28.37);
  });

  it("⑦ un Vorschuss et un carburant du meme mois se distinguent aussi", () => {
    const res = lauf([KRAFTSTOFF()[0]], [{ id: "v-1", typ: "vorschuss", name: MA,
      mitarbeiterId: "ma-kow", grund: "Miete Vorschuss",
      abzuege: [{ monat: MONAT, betrag: 100 }] }]);
    const lignes = z2000(res);
    expect(lignes).toHaveLength(2);
    const texte = lignes.map((z) => z.bezeichnung).join(" | ");
    expect(texte).toContain("Vorschuss");
    expect(texte).toContain("Kraftstoff");
    expect(res.rows[0].abzuege).toBe(112.57);
  });

  it("⑧ le CSV DATEV porte les deux montants, en negatif", () => {
    const csv = csvDatev(lauf(KRAFTSTOFF()), SD, null);
    expect(csv).toContain("-12.57");
    expect(csv).toContain("-15.80");
    expect(csv, "le total fondu n'a plus de ligne a lui").not.toContain("-28.37");
  });

  it("⑨ le detail voyage sur la ligne du mois — l'ecran lit la meme chose", () => {
    const res = lauf(KRAFTSTOFF());
    expect(Array.isArray(res.rows[0].abzugPositionen)).toBe(true);
    expect(res.rows[0].abzugPositionen).toHaveLength(2);
    expect(res.rows[0].abzugPositionen.map((p) => p.betrag)).toEqual([12.57, 15.80]);
  });
});
