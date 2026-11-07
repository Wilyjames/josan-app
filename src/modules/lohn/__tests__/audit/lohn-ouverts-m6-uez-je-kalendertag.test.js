// lohn-ouverts (07.11.2026) · AUDIT L-m6 — DÉCISION DU PROPRIÉTAIRE : le Zuschlag ÜZ 25 % au-delà de 8 h se
// compte PAR JOUR CIVIL (Lohnnachweise : « ÜZ 25 % auf die Nettostunden über 8 h am Tag »), pas par Einsatz.
// Même règle que le VMA (L-M4) : les minutes nettes des Einsätze du même jour s'additionnent avant le seuil.
// Paie (berechneLohnMonat = Lohn-Monat), Nachweis et DATEV disent le même chiffre. Données inventées.
import { describe, it, expect } from "vitest";
import { berechneLohnMonat, datevZeilen } from "../../logic.js";
import { nachweisMonat } from "../../nachweis.js";
import { LN_ZUSCHLAG_IDS } from "../../../../lib/lohn.js";
import { sdMit, schicht, NAME } from "./_audit-welt.js";

const MONAT = "2026-10";
const uezRegel = (sd) => sd.zuschlaege.regeln.find((r) => r.id === LN_ZUSCHLAG_IDS.uez);
const vierFlaechen = (es) => {
  const sd = sdMit(); const r = uezRegel(sd);
  const lm = berechneLohnMonat({ einsaetze: es, sd, konfig: { nurBestaetigt: false }, monat: MONAT });
  const A = lm.rows[0]; const z = A.zuschlaege[r.name] || { h: 0, eur: 0 };
  const nw = nachweisMonat({ monat: MONAT, name: NAME, sd, einsaetze: es });
  const nwU = nw.lohnkosten.zuschlaege.uez || { stunden: 0, summe: 0 };
  const dv = datevZeilen(lm, sd).filter((x) => String(x.lohnart) === String(r.lohnart)).reduce((s, x) => s + (+x.betrag || 0), 0);
  return { netMin: A.netMin, h: z.h, eur: z.eur, nwH: nwU.stunden, nwEur: nwU.summe, dv };
};

describe("L-m6 · ÜZ 25 % au-delà de 8 h : par JOUR civil, sur les quatre surfaces", () => {
  it("Di 06.10 : 06:00–11:00 + 12:00–17:00 (10 h nettes) → 2 h ÜZ = 10,00 €", () => {
    const d = new Date(2026, 9, 6);
    const f = vierFlaechen([schicht(d, "06:00", "11:00"), schicht(d, "12:00", "17:00", { baustelle: "BS-AUDIT-2" })]);
    expect(f.netMin).toBe(600);
    expect(f.h, "paie / Lohn-Monat").toBeCloseTo(2, 6);
    expect(f.eur).toBe(10);
    expect(f.nwH, "Nachweis : heures ÜZ").toBe(2);
    expect(f.nwEur, "Nachweis : €").toBe(10);
    expect(f.dv, "DATEV").toBe(10);
  });
  it("Mi 07.10 : 05:00–13:30 + 14:00–22:30 (2 × 8 h) → 8 h ÜZ = 40,00 €", () => {
    const d = new Date(2026, 9, 7);
    const f = vierFlaechen([schicht(d, "05:00", "13:30"), schicht(d, "14:00", "22:30", { baustelle: "BS-AUDIT-2" })]);
    expect(f.netMin).toBe(960);
    expect(f.h).toBeCloseTo(8, 6); expect(f.eur).toBe(40);
    expect(f.nwH).toBe(8); expect(f.nwEur).toBe(40); expect(f.dv).toBe(40);
  });
  it("témoin : une Schicht seule de 10 h nettes garde 2 h ; deux jours différents de 5 h → 0", () => {
    const f1 = vierFlaechen([schicht(new Date(2026, 9, 8), "06:00", "16:45")]);
    expect(f1.h).toBeCloseTo((f1.netMin - 480) / 60, 6);
    const f2 = vierFlaechen([schicht(new Date(2026, 9, 8), "06:00", "11:00"), schicht(new Date(2026, 9, 9), "12:00", "17:00")]);
    expect(f2.h).toBe(0); expect(f2.nwH).toBe(0); expect(f2.dv).toBe(0);
  });
  it("ordre de saisie inversé (l'après-midi saisi d'abord) : même total", () => {
    const d = new Date(2026, 9, 6);
    const f = vierFlaechen([schicht(d, "12:00", "17:00"), schicht(d, "06:00", "11:00")]);
    expect(f.h).toBeCloseTo(2, 6); expect(f.nwH).toBe(2); expect(f.dv).toBe(10);
  });
  it("le premier Einsatz dépasse déjà 8 h : le second est ÜZ en entier, le jour = Σ − 8 h (pas de double compte)", () => {
    const d = new Date(2026, 9, 13);
    const f = vierFlaechen([schicht(d, "06:00", "16:00"), schicht(d, "17:00", "20:00", { baustelle: "BS-AUDIT-2" })]);
    const soll = (f.netMin - 480) / 60;
    expect(soll).toBeGreaterThan(3);
    expect(f.h).toBeCloseTo(soll, 6); expect(f.nwH).toBeCloseTo(soll, 2); expect(f.dv).toBe(Math.round(soll * 5 * 100) / 100);
  });
});
