// ============================================================
//  LOT K 4 (11.11.2026) · D-a — LES HEURES D'UNE LIGNE DE PAIE : UN SEUL ARRONDI,
//  PARTOUT LE MÊME (par Schicht à 2 décimales, puis la somme — le nombre du
//  Stundenzettel et de l'AZK, `einsatzStd`, n°229).
//
//  MONDE : « P-K-VZ », 15,00 €/h, 11 Schichten d'octobre aux minutes non rondes
//  (9 × 485 min, 305, 490, 475 → 5 150 min).
//
//  entrée → obtenu AVANT → APRÈS (attendu) :
//   · Stundenzettel « Grundlohn Std. » ... 85,81 → 85,81 (inchangé, la référence des heures)
//   · AZK-Ist ............................. 85,81 → 85,81
//   · CSV du mois « NettoStunden » ........ 85,83 → 85,81
//   · DATEV, ligne 1000 « Stunden » ....... 85,83 → 85,81
//   · CSV du Verlauf « NettoStunden » ..... 85,83 → 85,81
//   · Grundlohn (argent) partout .......... 1 287,50 € → 1 287,50 € (5 150 min ÷ 60 × 15,00 €)
//  PREUVE QUE L'ARGENT NE BOUGE PAS : le Grundlohn se calcule sur les minutes
//  exactes (décision 32) et ne lit pas ce nombre ; ici chaque montant du CSV et du
//  DATEV est comparé à la ligne du Lohn-Monat, au centime, sur ce monde ET sur le
//  monde du banc A0 (qui reste vert sans une ligne changée). Le différentiel
//  ancien/nouveau joué à la livraison (9 mois, 3 mondes, heures masquées) : 0 écart.
// ============================================================
import { describe, it, expect } from "vitest";
import { csvMonat, csvVerlauf, datevZeilen, maVerlauf, mitAbzuegen, stundenDez, stundenDezSumme } from "../logic.js";
import { nachweisBaustelleFuer } from "../monatsende.js";
import { geldLinie } from "../../../lib/lohn.js";
import { SD, VZ, TZ, MONATE, KONFIG, referenz, zeile, cents, schicht } from "./lot-k-welt.js";

const KRUMM = [["05", "07:00", "15:35"], ["06", "07:00", "15:35"], ["07", "07:00", "15:35"], ["08", "06:45", "15:20"], ["09", "07:10", "12:15"], ["12", "07:00", "15:35"],
  ["13", "07:00", "15:40"], ["14", "07:00", "15:25"], ["15", "07:00", "15:35"], ["16", "07:00", "15:35"], ["19", "07:00", "15:35"]].map(([t, v, b]) => schicht(VZ, `2026-11-${t}`, v, b));
const NOV = "2026-11";
const leer = { antraege: [], verwaltung: {}, buero: [], merk: {}, azkEinstellungen: [], azkKorrekturen: [] };
const res = mitAbzuegen(referenz({}, KRUMM)(NOV), {});
const A = zeile(res, VZ);
const csvZeilen = (csv) => { const [kopf, ...z] = csv.trim().split(/\r?\n/).filter((l) => !l.startsWith('"Hinweis')).map((l) => l.split(";")); return z.map((l) => Object.fromEntries(kopf.map((k, i) => [k, String(l[i] ?? "").replace(/^"|"$/g, "")]))); };
const zahl = (s) => Number(String(s).replace(",", "."));

describe("LOT K 4 · le socle se vérifie de tête", () => {
  it("5 150 minutes ; par Schicht : 9 × 8,08 + 5,08 + 8,17 + 7,92 = 93,89 − 8,08 = 85,81 ; les minutes sommées donnent 85,83", () => {
    expect(A.rows.map((r) => r.L.netMin).sort((a, b) => a - b)).toEqual([305, 475, 485, 485, 485, 485, 485, 485, 485, 485, 490]);
    expect(A.netMin).toBe(5150);
    expect(+(A.netMin / 60).toFixed(2), "l'ancien nombre du CSV et du DATEV").toBe(85.83);
    expect(stundenDez(A), "le nombre du Stundenzettel").toBe(85.81);
    expect(A.grund, "l'argent : minutes exactes × taux").toBe(geldLinie(5150 / 60 * 15));
    expect(A.grund).toBe(1287.5);
  });
});

describe("LOT K 4 · le même nombre d'heures sur chaque surface", () => {
  const N = nachweisBaustelleFuer({ ma: VZ, monat: NOV, sd: SD, einsaetze: KRUMM, ist: {}, quellen: leer });
  it("Stundenzettel = AZK-Ist = CSV du mois = DATEV 1000 = CSV du Verlauf = 85,81", () => {
    expect(N.lohnkosten.grundlohn.stunden).toBe(85.81);
    expect(N.azk.ist).toBe(85.81);
    expect(N.zeilen.reduce((s, z) => s + Math.round(z.std * 100), 0) / 100, "la somme des lignes imprimées").toBe(85.81);
    const z = csvZeilen(csvMonat(res, SD, null));
    expect(z.find((l) => l.Mitarbeiter === VZ.name).NettoStunden).toBe("85,81");
    expect(z.find((l) => l.Mitarbeiter === "Summe").NettoStunden).toBe("85,81");
    expect(datevZeilen(res, SD).find((x) => x.lohnart === 1000).stunden).toBe(85.81);
    const v = maVerlauf({ einsaetze: KRUMM, sd: SD, konfig: KONFIG, ist: {}, name: VZ.name, periode: "monat" });
    const vz = csvZeilen(csvVerlauf(v));
    expect(vz.map((l) => l.NettoStunden)).toEqual(["85,81", "85,81"]);
  });
  it("et l'argent est celui du Lohn-Monat, au centime, sur chaque fichier", () => {
    expect(N.lohnkosten.grundlohn.summe).toBe(A.grund);
    const l = csvZeilen(csvMonat(res, SD, null)).find((x) => x.Mitarbeiter === VZ.name);
    expect([cents(zahl(l.Grundlohn)), cents(zahl(l.Zuschlaege)), cents(zahl(l.Brutto)), cents(zahl(l.Auszahlung))])
      .toEqual([cents(A.grund), cents(A.zuschlagSum), cents(A.brutto), cents(A.auszahlung)]);
    const dz = datevZeilen(res, SD);
    expect(dz.find((x) => x.lohnart === 1000).betrag).toBe(1287.5);
    expect(cents(dz.reduce((s, x) => s + x.betrag, 0))).toBe(cents(A.auszahlung));
    expect(cents(dz.filter((x) => ![1005, 2000, 2001].includes(x.lohnart)).reduce((s, x) => s + x.betrag, 0))).toBe(cents(A.brutto));
  });
});

describe("LOT K 4 · le monde du banc A0 : heures entières, rien ne bouge", () => {
  it.each(MONATE)("%s : heures et argent du CSV et du DATEV = la ligne du Lohn-Monat", (monat) => {
    const r = mitAbzuegen(referenz({})(monat), {});
    const z = csvZeilen(csvMonat(r, SD, null));
    const dz = datevZeilen(r, SD);
    for (const ma of [VZ, TZ]) {
      const B = zeile(r, ma); if (!B) continue;
      const l = z.find((x) => x.Mitarbeiter === ma.name);
      expect(zahl(l.NettoStunden), `${ma.name} heures`).toBe(+(B.netMin / 60).toFixed(2));
      expect(cents(zahl(l.Brutto)), `${ma.name} Brutto`).toBe(cents(B.brutto));
      const g = dz.find((x) => x.name === ma.name && x.lohnart === 1000);
      expect([g.stunden, g.betrag]).toEqual([+(B.netMin / 60).toFixed(2), Math.round(B.grund * 100) / 100]);
      expect(cents(dz.filter((x) => x.name === ma.name).reduce((s, x) => s + x.betrag, 0))).toBe(cents(B.auszahlung));
    }
    expect(zahl(z.find((x) => x.Mitarbeiter === "Summe").NettoStunden)).toBe(stundenDezSumme(r.rows));
  });
});

describe("LOT K 4 · la règle elle-même", () => {
  it("une ligne sans `einsatzStd` (ancien objet) garde ses minutes ; une ligne sans heures rend 0", () => {
    expect(stundenDez({ netMin: 485 })).toBe(8.08);
    expect(stundenDez({ netMin: 970, einsatzStd: 0 }), "un zéro posé par défaut ne cache pas des minutes").toBe(16.17);
    expect(stundenDez({ netMin: 970, einsatzStd: 16.16 })).toBe(16.16);
    expect(stundenDez({ netMin: 0, einsatzStd: 0 })).toBe(0);
    expect(stundenDez(null)).toBe(0);
    expect(stundenDezSumme([{ netMin: 485, einsatzStd: 8.08 }, { netMin: 485, einsatzStd: 8.08 }, { netMin: 485, einsatzStd: 8.08 }])).toBe(24.24);
  });
});
