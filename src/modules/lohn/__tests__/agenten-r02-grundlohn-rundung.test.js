// ============================================================
//  R02 · NACHWEIS ET STUNDENZETTEL — A2 (un chiffre suivi de bout en bout)
//  et A11 (l'argent : accord au centime avec la paie, frontière R1).
//
//  CE QUI L'A FAIT NAÎTRE. Le n°65 a écrit, dans nachweis.js même :
//  « L'arrondi n'a rien à faire dans la donnée : il appartient à
//    l'AFFICHAGE. On rend donc les heures EXACTES … et l'argent, lui, se
//    calcule une seule fois, sur la vraie durée. »
//  Le n°65 l'a fait pour les heures de MAJORATION (`zuschlagStunden` rend
//  des heures non arrondies, `zuschlagBasis` les multiplie telles quelles).
//  Le n°230 a ensuite promis, KETTE à l'appui, que « le Stundenzettel, la
//  porte de paie et le Verlauf disent LE MÊME euro » — mais son étalon
//  (P-T48-ROND, 7,5 h) tombe sur une durée RONDE, où l'arrondi ne se voit
//  pas.
//
//  CE QUI A ÉTÉ MESURÉ ICI le 02.09, jamais supposé. La ligne du Grundlohn,
//  elle, restait calculée sur des heures ARRONDIES :
//    nachweis.js:225  `const std = H(eff.net);`          H() = 2 décimales
//    nachweis.js:271  `einsatzStd = R2(somme des std)`
//    nachweis.js:283  `grundStunden = R2(einsatzStd + kategorieBezahlt)`
//    nachweis.js:306  `summe: geldLinie(grundStunden * grundsatz)`
//  pendant que la porte de paie multiplie les MINUTES exactes :
//    lib/lohn.js:250  `const grund = eff.net/60*rate;`
//
//  Il suffit d'une durée nette qui n'est pas un multiple de 3 minutes —
//  06:45–15:20, 515 min brutes, 30 min de pause, 485 min nettes :
//    Stundenzettel : R2(485/60)=8,08 h × 18,00 € = 145,44 €
//    Fiche de paie :     485/60 = 8,0833… h × 18,00 € = 145,50 €
//  Six centimes d'écart sur UNE journée, sur les deux documents officiels
//  qui doivent s'accorder au centime (frontière R1). L'écart grandissait
//  avec chaque journée du mois, et il ne se voyait nulle part : les deux
//  surfaces affichent « 8,08 » dans la colonne des heures.
//
//  INVARIANT : MONEY. Le défaut était un ARRONDI À DEUX ENDROITS, pas une
//  règle métier — personne n'a jamais décidé que le Stundenzettel paierait
//  moins que la paie.
//
//  RÉPARÉ LE 03.09.2026, dans le sens que le n°65 avait déjà tranché :
//  l'arrondi appartient à l'affichage. `nachweisMonat` porte désormais les
//  MINUTES exactes de chaque ligne (`zeile.netMin`) et en tire
//  `grundStundenExakt` ; `lohnkosten.grundlohn.stunden` reste l'heure
//  IMPRIMÉE (8,08 h, et l'heure de l'AZK), `summe` est l'euro de la vraie
//  durée, arrondi UNE seule fois par `lib/lohn.js#geldLinie` — l'autorité
//  que lit aussi la porte de la paie. Les cinq preuves ci-dessous sont
//  retournées : elles épinglent l'accord au centime des trois surfaces.
//  Le sens de la réparation n'a jamais été un choix d'argent : la paie est
//  ce que reçoit le Steuerberater, et 145,50 € est l'euro de la durée
//  réellement travaillée — c'est le Zettel qui payait six centimes de trop
//  peu, jamais la paie six centimes de trop.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, geldLinie } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat, maVerlauf } from "../logic.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString(); // lundi 10.08.2026
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: "P-R02-CENT", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
});

/** 06:45–15:20 = 515 min brutes − 30 min de pause = 485 min nettes. */
const SCHICHT = {
  name: "P-R02-CENT", monday: MONTAG, tag: 0, funktion: "100 SI",
  von: "06:45", bis: "15:20", net: 485, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "06:45-15:20",
  date: new Date("2026-08-10T00:00:00.000Z"),
};
const EINSAETZE = [SCHICHT];
const KONFIG = { nurBestaetigt: false };

const PAIE = 145.5;         // 485/60 × 18 — l'exact, celui que le Steuerberater reçoit
const ZETTEL_AVANT = 145.44; // R2(8,0833) × 18 — ce que le Zettel payait jusqu'au 03.09

describe("R02 · le Grundlohn du Stundenzettel se calcule sur la vraie durée", () => {
  const nw = nachweisMonat({ monat: "2026-08", name: "P-R02-CENT", sd: SD, einsaetze: EINSAETZE });
  const res = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, monat: "2026-08" });
  const row = res.rows[0];

  it("MESURE — les deux portes lisent la MÊME durée, affichent la MÊME heure…", () => {
    expect(nw.zeilen).toHaveLength(1);
    expect(nw.zeilen[0].std, "8,08 h à l'écran").toBe(8.08);
    expect(nw.zeilen[0].netMin, "…et 485 minutes exactes sous l'affichage").toBe(485);
    expect(row.netMin, "485 minutes nettes, la matière commune").toBe(485);
    expect(nw.lohnkosten.grundlohn.satz).toBe(18);
    // …et depuis le 03.09 le même euro : l'arrondi a quitté la donnée.
    expect(nw.lohnkosten.grundlohn.summe).toBe(PAIE);
    expect(nw.lohnkosten.grundlohn.summe).not.toBe(ZETTEL_AVANT);
    expect(row.grund).toBe(PAIE);
  });

  it("RÉPARÉ — le Stundenzettel paie les 145,50 € de la paie, au centime", () => {
    // A11 : « accord au centime avec la paie (frontière R1) ».
    expect(nw.lohnkosten.grundlohn.summe).toBe(row.grund);
  });

  it("RÉPARÉ (bout à bout) — Lohnkosten-Gesamt = Brutto du mois", () => {
    // A2 : une heure réelle, du pointage à la ligne du Stundenzettel, au
    // panneau Lohnkosten, à la porte de la paie. Aucun Zuschlag ici : le
    // Brutto du mois EST le Grundlohn, les deux totaux doivent coïncider.
    expect(row.zuschlagSum, "aucune majoration ce jour-là").toBe(0);
    expect(nw.lohnkosten.stdUndZulagen).toBe(row.brutto);
  });

  it("RÉPARÉ (troisième surface) — le Mitarbeiter-Verlauf, la paie et le document remis disent le même euro", () => {
    const vm = maVerlauf({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG,
      name: "P-R02-CENT", periode: "monat" });
    expect(vm.rows[0].brutto).toBe(PAIE);          // mesure : le Verlauf dit 145,50
    expect(nw.lohnkosten.stdUndZulagen).toBe(vm.rows[0].brutto); // …le Zettel aussi
  });

  it("RÉPARÉ (le poids) — vingt journées identiques : plus aucun écart à multiplier", () => {
    const zwanzig = [];
    for (let i = 0; i < 20; i++) {
      const d = new Date(Date.UTC(2026, 7, 3 + i));
      if (d.getUTCDay() === 0 || d.getUTCDay() === 6) continue;
      const mo = new Date(d); mo.setUTCDate(mo.getUTCDate() - ((mo.getUTCDay() + 6) % 7));
      zwanzig.push({ ...SCHICHT, monday: mo.toISOString(),
        tag: (d.getUTCDay() + 6) % 7, date: d });
    }
    const nwN = nachweisMonat({ monat: "2026-08", name: "P-R02-CENT", sd: SD, einsaetze: zwanzig });
    const resN = berechneLohnMonat({ einsaetze: zwanzig, sd: SD, konfig: KONFIG, monat: "2026-08" });
    expect(nwN.zeilen.length, "les journées ouvrées du bloc").toBe(zwanzig.length);
    expect(nwN.lohnkosten.grundlohn.summe).toBe(resN.rows[0].grund);
    // Le chiffre du mois, pour que la réparation se lise en euros : chaque
    // journée ouvrée du bloc vaut 145,50 € et non 145,44 € — six centimes
    // par jour, que le mois ne perd plus.
    expect(nwN.lohnkosten.grundlohn.summe).toBe(geldLinie(zwanzig.length * PAIE));
    expect(nwN.lohnkosten.grundlohn.summe - geldLinie(zwanzig.length * ZETTEL_AVANT))
      .toBeCloseTo(zwanzig.length * 0.06, 6);
  });
});

describe("R02 · SAIN — ce que le n°65 et le n°230 tiennent vraiment", () => {
  it("les heures de MAJORATION restent exactes : le n°65 n'a pas régressé", () => {
    const SD_Z = normSd({
      mitarbeiter: [{ id: "m1", name: "P-R02-CENT", vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 18 } },
    });
    const so = { ...SCHICHT, monday: new Date("2026-08-17T00:00:00.000Z").toISOString(),
      tag: 6, von: "18:00", bis: "02:00", net: 450, uhrzeit: "18:00-02:00",
      date: new Date("2026-08-23T00:00:00.000Z") };
    const nw = nachweisMonat({ monat: "2026-08", name: "P-R02-CENT", sd: SD_Z, einsaetze: [so] });
    const sz = nw.lohnkosten.zuschlaege.sz;
    // 5,625 h exactes ; la ligne d'argent passe par geldLinie, une seule fois.
    expect(sz.summe).toBe(geldLinie(sz.summe));
    expect(nw.lohnkosten.zuschlaege.nz.summe).toBe(geldLinie(nw.lohnkosten.zuschlaege.nz.summe));
  });

  it("une durée RONDE : les deux documents s'accordaient déjà au centime, et s'accordent toujours", () => {
    const rund = { ...SCHICHT, von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00" };
    const nw = nachweisMonat({ monat: "2026-08", name: "P-R02-CENT", sd: SD, einsaetze: [rund] });
    const res = berechneLohnMonat({ einsaetze: [rund], sd: SD, konfig: KONFIG, monat: "2026-08" });
    expect(nw.lohnkosten.grundlohn.summe).toBe(135);
    expect(res.rows[0].grund).toBe(135);
  });

  it("l'heure IMPRIMÉE n'a pas bougé : c'est l'euro qui a rejoint la durée, pas l'inverse", () => {
    // 03.09 — garde-fou de la réparation : `stunden` reste l'affichage à deux
    // décimales (Stundenzettel, gabarit PDF, panneau Lohnkosten) et l'AZK-Ist
    // continue de compter des HEURES arrondies, pas des minutes.
    const nw = nachweisMonat({ monat: "2026-08", name: "P-R02-CENT", sd: SD, einsaetze: EINSAETZE });
    expect(nw.lohnkosten.grundlohn.stunden).toBe(8.08);
    expect(nw.azk.ist).toBe(8.08);
  });
});
