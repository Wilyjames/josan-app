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
//  CE QUI EST MESURÉ ICI, jamais supposé. La ligne du Grundlohn, elle,
//  reste calculée sur des heures ARRONDIES :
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
//  qui doivent s'accorder au centime (frontière R1). L'écart grandit avec
//  chaque journée du mois, et il ne se voit nulle part : les deux surfaces
//  affichent « 8,08 » dans la colonne des heures.
//
//  INVARIANT : MONEY. Le défaut est un ARRONDI À DEUX ENDROITS, pas une
//  règle métier — personne n'a jamais décidé que le Stundenzettel paierait
//  moins que la paie.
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

const PAIE = 145.5;   // 485/60 × 18 — l'exact, celui que le Steuerberater reçoit
const ZETTEL = 145.44; // R2(8,0833) × 18 — celui que le Mitarbeiter reçoit

describe("R02 · le Grundlohn du Stundenzettel se calcule sur des heures arrondies", () => {
  const nw = nachweisMonat({ monat: "2026-08", name: "P-R02-CENT", sd: SD, einsaetze: EINSAETZE });
  const res = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG, monat: "2026-08" });
  const row = res.rows[0];

  it("MESURE — les deux portes lisent la MÊME durée et affichent la MÊME heure", () => {
    expect(nw.zeilen).toHaveLength(1);
    expect(nw.zeilen[0].std, "8,08 h à l'écran").toBe(8.08);
    expect(row.netMin, "485 minutes nettes, la matière commune").toBe(485);
    expect(nw.lohnkosten.grundlohn.satz).toBe(18);
    // …et pourtant les deux euros diffèrent.
    expect(nw.lohnkosten.grundlohn.summe).toBe(ZETTEL);
    expect(row.grund).toBe(PAIE);
  });

  it.fails("DÉFAUT — le Stundenzettel paie 145,44 € là où la paie verse 145,50 €", () => {
    // A11 : « accord au centime avec la paie (frontière R1) ».
    expect(nw.lohnkosten.grundlohn.summe).toBe(row.grund);
  });

  it.fails("DÉFAUT (bout à bout) — Lohnkosten-Gesamt ≠ Brutto du mois, six centimes", () => {
    // A2 : une heure réelle, du pointage à la ligne du Stundenzettel, au
    // panneau Lohnkosten, à la porte de la paie. Aucun Zuschlag ici : le
    // Brutto du mois EST le Grundlohn, les deux totaux doivent coïncider.
    expect(row.zuschlagSum, "aucune majoration ce jour-là").toBe(0);
    expect(nw.lohnkosten.stdUndZulagen).toBe(row.brutto);
  });

  it.fails("DÉFAUT (troisième surface) — le Mitarbeiter-Verlauf suit la paie, pas le document remis", () => {
    const vm = maVerlauf({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG,
      name: "P-R02-CENT", periode: "monat" });
    expect(vm.rows[0].brutto).toBe(PAIE);          // mesure : le Verlauf dit 145,50
    expect(nw.lohnkosten.stdUndZulagen).toBe(vm.rows[0].brutto); // …le Zettel, 145,44
  });

  it.fails("DÉFAUT (le poids) — vingt journées identiques : l'écart se multiplie", () => {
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

  it("une durée RONDE : les deux documents s'accordent déjà au centime", () => {
    const rund = { ...SCHICHT, von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00" };
    const nw = nachweisMonat({ monat: "2026-08", name: "P-R02-CENT", sd: SD, einsaetze: [rund] });
    const res = berechneLohnMonat({ einsaetze: [rund], sd: SD, konfig: KONFIG, monat: "2026-08" });
    expect(nw.lohnkosten.grundlohn.summe).toBe(135);
    expect(res.rows[0].grund).toBe(135);
  });
});
