// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  05.09.2026 · SZENARIO S52 — « Rückzahlung, Lohnart 2000 und der
//  geschlossene Monat » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md).
//
//  06.09.2026 — CE BANC A ÉTÉ REPOINTÉ PAR LA DÉCISION 2 DE LE PROPRIÉTAIRE.
//
//  Le cahier de S52 réclame « 2 postes 2000, deux transactions, deux motifs,
//  jamais fondues en une », et sa signature d'échec dit « les deux retenues
//  se fondent en une ligne 2000 sans motif distinguable ». La passe du 05.09
//  a lu cela comme une exigence du FICHIER DATEV et l'y a câblée. Or le propriétaire
//  avait tranché la même question le matin même, sur S30 :
//
//    « 2 · Lohnart 2000 unique au DATEV — UNE LIGNE, doctrine n°113 tient ;
//      le cahier se corrige. »
//      (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md)
//
//  Une décision prime le cahier. Le partage est donc celui-ci, et c'est lui
//  que ce banc épingle :
//
//    · LE FICHIER du Steuerberater garde EXACTEMENT sa forme du n°113 — une
//      ligne 2000 par homme et par mois, portant la somme retenue, sous son
//      libellé stable ;
//    · L'ÉCRAN du Lohn-Monat, lui, montre les deux décisions : le total en
//      tête (c'est lui qui descend l'Auszahlung) et, dessous, chaque retenue
//      avec son montant et le motif signé à la porte qui l'a décidée. C'est
//      là que l'homme qui conteste UNE des deux retenues lit laquelle.
//
//  CE QUE CE BANC EPINGLE :
//   ① la somme retenue ne bouge pas d'un centime — elle descend l'Auszahlung ;
//   ② le DATEV garde UNE ligne 2000 (décision 2), jamais une par retenue ;
//   ③ l'ÉCRAN, lui, porte les deux retenues, chacune avec SON motif ;
//   ④ la ligne 2000 unique vaut exactement la retenue du mois ;
//   ⑤ une SEULE retenue garde la ligne et le libelle historiques (n°113) ;
//   ⑥ un appelant qui passe une `Map` NUE retrouve exactement le fichier
//     d'avant : le detail n'est jamais une condition de sortie ;
//   ⑦ Vorschuss + Kraftstoff du meme mois se distinguent A L'ECRAN ;
//   ⑧ le CSV DATEV porte le total fondu, pas les deux montants separes ;
//   ⑨ le detail voyage sur la ligne du mois — l'ecran lit la meme chose ;
//   ⑩ le motif d'un Vorschuss est celui signe A LA PORTE DE LA COUPE
//     (`abzuege[].grund` : Teilbetrag justifie, ecretage) avant celui de la
//     DEMANDE — la meme regle que le Kraftstoff, qui lit deja `l.grund`.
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
/** Ce que l'ECRAN du Lohn-Monat lit dans sa colonne Abzüge. */
const schirm = (res) => res.rows[0].abzugPositionen || [];

describe("S52 · deux retenues a l'ecran, UNE ligne 2000 au DATEV (decision 2)", () => {
  it("① la somme retenue est intacte — 28,37 € au centime", () => {
    const jeMa = abzuegeJeMitarbeiter({ antraege: [], kraftstoff: KRAFTSTOFF(), monat: MONAT });
    expect(jeMa.get(MA)).toBe(28.37);
    const res = lauf(KRAFTSTOFF());
    expect(res.rows[0].abzuege).toBe(28.37);
    expect(res.rows[0].auszahlung, "l'euro verse ne depend pas du detail").toBe(971.63);
  });

  it("② decision 2 — le DATEV garde UNE ligne 2000, jamais une par retenue", () => {
    const lignes = z2000(lauf(KRAFTSTOFF()));
    expect(lignes, "« Lohnart 2000 unique au DATEV — une ligne »").toHaveLength(1);
    expect(lignes[0].betrag).toBe(-28.37);
    expect(lignes[0].bezeichnung, "doctrine n°113 : le libelle que le Steuerberater relit")
      .toBe("Abzuege (Vorschuss/Kraftstoff)");
  });

  it("③ l'ECRAN porte les deux retenues, chacune avec SON motif", () => {
    const pos = schirm(lauf(KRAFTSTOFF()));
    expect(pos, "« jamais −28,37 € en une » — a l'ecran").toHaveLength(2);
    const par = new Map(pos.map((p) => [p.betrag, p.bezeichnung]));
    expect(par.get(12.57)).toContain("Rückzahlung Kraftstoff KW37");
    expect(par.get(15.80)).toContain("Beleg Shell");
    expect(par.get(12.57)).not.toBe(par.get(15.80));
  });

  it("④ la ligne 2000 unique vaut exactement la retenue du mois", () => {
    const res = lauf(KRAFTSTOFF());
    const somme = z2000(res).reduce((s, z) => s + z.betrag, 0);
    expect(Math.round(somme * 100) / 100).toBe(-28.37);
    expect(Math.round(somme * 100) / 100).toBe(-Math.round(res.rows[0].abzuege * 100) / 100);
    // …et le detail de l'ecran retombe sur le meme centime.
    const somPos = schirm(res).reduce((s, p) => s + p.betrag, 0);
    expect(Math.round(somPos * 100) / 100).toBe(28.37);
  });

  it("⑤ une SEULE retenue garde sa ligne unique et son libelle historique (n°113)", () => {
    const lignes = z2000(lauf([KRAFTSTOFF()[0]]));
    expect(lignes).toHaveLength(1);
    expect(lignes[0].bezeichnung).toBe("Abzuege (Vorschuss/Kraftstoff)");
    expect(lignes[0].betrag).toBe(-12.57);
  });

  it("⑥ une Map NUE — sans detail — rend exactement le fichier d'avant", () => {
    const res = mitAbzuegen(RES(), new Map([[MA, 28.37]]));
    const lignes = z2000(res);
    expect(lignes, "le detail n'est jamais une condition de sortie").toHaveLength(1);
    expect(lignes[0].bezeichnung).toBe("Abzuege (Vorschuss/Kraftstoff)");
    expect(lignes[0].betrag).toBe(-28.37);
    expect(schirm(res), "sans detail, l'ecran n'invente rien").toHaveLength(0);
  });

  it("⑦ un Vorschuss et un carburant du meme mois se distinguent A L'ECRAN", () => {
    const res = lauf([KRAFTSTOFF()[0]], [{ id: "v-1", typ: "vorschuss", name: MA,
      mitarbeiterId: "ma-kow", grund: "Miete Vorschuss",
      abzuege: [{ monat: MONAT, betrag: 100 }] }]);
    expect(z2000(res), "decision 2 : une seule ligne au fichier").toHaveLength(1);
    const texte = schirm(res).map((p) => p.bezeichnung).join(" | ");
    expect(texte).toContain("Vorschuss");
    expect(texte).toContain("Kraftstoff");
    expect(res.rows[0].abzuege).toBe(112.57);
  });

  it("⑧ le CSV DATEV porte le total fondu, pas les deux montants separes", () => {
    const csv = csvDatev(lauf(KRAFTSTOFF()), SD, null);
    expect(csv, "decision 2 : la somme, sous une seule Lohnart 2000").toContain("-28,37");
    expect(csv).not.toContain("-12,57");
    expect(csv).not.toContain("-15,80");
  });

  it("⑨ le detail voyage sur la ligne du mois — l'ecran lit la meme chose", () => {
    const res = lauf(KRAFTSTOFF());
    expect(Array.isArray(res.rows[0].abzugPositionen)).toBe(true);
    expect(res.rows[0].abzugPositionen).toHaveLength(2);
    expect(res.rows[0].abzugPositionen.map((p) => p.betrag)).toEqual([12.57, 15.80]);
  });

  it("⑩ le motif d'un Vorschuss vient de la PORTE DE LA COUPE, la demande en secours", () => {
    // Le geste meme de S52 : une part de la dette est coupee, l'autre suspendue.
    // `vorschussAbziehen` ecrit le motif obligatoire du Teilbetrag dans
    // `abzuege[].grund` — c'est LUI que l'homme doit lire, pas le motif pour
    // lequel il avait demande son avance six semaines plus tot.
    const pos = schirm(lauf([KRAFTSTOFF()[0]], [{ id: "v-2", typ: "vorschuss", name: MA,
      mitarbeiterId: "ma-kow", grund: "Miete Vorschuss",
      abzuege: [{ monat: MONAT, betrag: 100, grund: "Teilbetrag — Rest im Oktober" }] }]));
    const vor = pos.find((p) => p.bezeichnung.includes("Vorschuss"));
    expect(vor.bezeichnung).toContain("Teilbetrag — Rest im Oktober");
    expect(vor.bezeichnung, "le motif de la demande ne masque plus celui de la coupe")
      .not.toContain("Miete Vorschuss");
    // La forme ANCIENNE (statut `abgezogen`, sans liste `abzuege`) dit la
    // meme chose : son motif vit dans `abzugGrund`.
    const alt = schirm(lauf([], [{ id: "v-3", typ: "vorschuss", name: MA,
      mitarbeiterId: "ma-kow", grund: "Miete Vorschuss", status: "abgezogen",
      abzugMonat: MONAT, abzugBetrag: 40, abzugGrund: "gekappt auf 40,00 €" }]));
    expect(alt[0].bezeichnung).toContain("gekappt auf 40,00 €");
  });
});
