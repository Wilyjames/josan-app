// ============================================================
//  ÉCRAN-TEST G1 (Staging, 28.10.2026) — LE CONGÉ NE SE COMPTE PAS DEUX FOIS.
//
//  Mesuré : Nachweis Baustelle d'Andrei Popescu, octobre 2026. La ligne
//  « Grundlohn 30,9 h × 44,40 = 1371,96 € » contenait déjà les 8 h d'Urlaub
//  (nachweis.js : grundStunden = Einsatz + kategorieBezahlt), et la ligne
//  « Urlaub 8 × 44,40 = 355,20 € » s'imprimait encore en dessous. Les lignes
//  faisaient 1740,36 €, « Lohnkosten-Gesamt » 1385,16 €. Le total était juste ;
//  la ligne de catégorie payée dit désormais « im Grundlohn » au lieu d'un
//  second euro, à l'écran comme au PDF.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";

const MONTAG = new Date("2026-10-05T00:00:00.000Z").toISOString();
const sd = normSd({
  mitarbeiter: [{ id: "m1", name: "Andrei Muster", vertrag: "vollzeit" }],
  loehne: { m1: { std: 20 } },
});
const einsatz = (over = {}) => ({
  name: "Andrei Muster", monday: MONTAG, tag: 1, funktion: "200 HELFER",
  von: "07:00", bis: "15:00", net: 450, baustelle: "Mannheim", anr: "A-1",
  wirk: statusWirkung(""), uhrzeit: "07:00-15:00", ...over,
});
const n = nachweisMonat({
  monat: "2026-10", name: "Andrei Muster", sd,
  einsaetze: [einsatz()],
  kategorien: [{ datum: "2026-10-05", kuerzel: "Urlaub", stunden: 8 }],
  azkVormonat: 0,
});
const d = nachweisVorlageDaten(n);
const zeile = (label) => d.lohnkosten.zeilen.find((z) => z.label === label);

describe("Écran G1 — Urlaub payé : une seule fois dans les euros du Nachweis", () => {
  it("① le moteur paie l'Urlaub DANS Grundlohn (heures et euro)", () => {
    expect(n.lohnkosten.kategorien.urlaub.bezahlt).toBe(true);
    expect(n.lohnkosten.grundlohn.stunden).toBe(15.5);   // 7,5 h Einsatz + 8 h Urlaub
    expect(n.lohnkosten.kategorien.urlaub.summe).toBeGreaterThan(0);
  });

  it("② la ligne Urlaub garde heures et taux, mais pas un second euro", () => {
    const u = zeile("Urlaub");
    expect(u.total).toBe(8);
    expect(u.menge).toBe(n.lohnkosten.kategorien.urlaub.satz);
    expect(u.summe).toBeNull();
    expect(u.imGrundlohn).toBe(true);
  });

  it("③ les euros des lignes avant AZK font « Lohnkosten-Std. + Zulagen »", () => {
    const azk = d.lohnkosten.zeilen.findIndex((z) => z.label === "AZK Auf");
    const vorAzk = d.lohnkosten.zeilen.slice(0, azk).reduce((s, z) => s + (z.summe || 0), 0);
    expect(Math.round(vorAzk * 100) / 100).toBe(d.lohnkosten.stdUndZulagen);
  });

  it("④ une catégorie non payée garde son 0 (pas de « im Grundlohn »)", () => {
    const k = zeile("Krank");
    expect(k.summe).toBe(0);
    expect(k.imGrundlohn).toBe(false);
  });
});

// Koordinator 28.10 : Krank et Feiertag passent par le MÊME moteur
// (lib/lohn.js#kategorienLohn) — même double comptage avant, même ligne après.
describe("Écran G1 — Krank et Feiertag payés : idem, et le Gesamt ne bouge pas", () => {
  const n2 = nachweisMonat({
    monat: "2026-10", name: "Andrei Muster", sd,
    einsaetze: [einsatz()],
    kategorien: [
      { datum: "2026-10-05", kuerzel: "Urlaub", stunden: 8 },
      { datum: "2026-10-07", kuerzel: "Krank", stunden: 8 },
      { datum: "2026-10-03", kuerzel: "Feiertag", stunden: 8 },
    ],
    azkVormonat: 0,
  });
  const d2 = nachweisVorlageDaten(n2);
  const z2 = (label) => d2.lohnkosten.zeilen.find((z) => z.label === label);

  it("⑤ chaque catégorie payée : heures gardées, Summe vide, « im Grundlohn »", () => {
    for (const [id, label] of [["urlaub", "Urlaub"], ["krank", "Krank"], ["feiertag", "Feiertag"]]) {
      const k = n2.lohnkosten.kategorien[id];
      expect(k && k.bezahlt && k.summe > 0, `${label} payé dans ce cas`).toBe(true);
      expect(z2(label).total, label).toBe(k.stunden);
      expect(z2(label).summe, label).toBeNull();
      expect(z2(label).imGrundlohn, label).toBe(true);
    }
  });

  it("⑥ Gesamt inchangé : c'est le moteur qui le fixe, et les lignes le refont", () => {
    expect(d2.lohnkosten.gesamt).toBe(n2.lohnkosten.gesamt);
    const azk = d2.lohnkosten.zeilen.findIndex((z) => z.label === "AZK Auf");
    const vorAzk = d2.lohnkosten.zeilen.slice(0, azk).reduce((s, z) => s + (z.summe || 0), 0);
    expect(Math.round(vorAzk * 100) / 100).toBe(d2.lohnkosten.stdUndZulagen);
    // Grundlohn = Einsatz 7,5 h + toutes les heures de catégorie payées
    const bezahlt = Object.values(n2.lohnkosten.kategorien).filter((k) => k.bezahlt).reduce((s, k) => s + k.stunden, 0);
    expect(n2.lohnkosten.grundlohn.stunden).toBe(7.5 + bezahlt);
  });
});
