// ============================================================
//  paie A3 (10.11.2026) — LOHN › BÜRO, « Gesamtübersicht » : LA COLONNE
//  « Baustelle € » EST LE BRUTTO DU LOHN-MONAT, ABSENCES PAYÉES COMPRISES.
//
//  La cellule dit elle-même « dieselbe Zahl wie Lohn-Monat und DATEV ». Mais le
//  récapitulatif appelait `berechneLohnMonat` SANS la carte des catégories
//  payées (Urlaub, Krank, Feiertag, UP) que le Lohn-Monat reçoit.
//  CAS CHIFFRÉ (décembre 2026, Vollzeit à 15,00 €/h, monde inventé) :
//   · une Schicht de 8 h ............................. 120,00 €
//   · Urlaub accordé 14.–16.12. (3 × 8 h) ............ 360,00 €
//   · vendredi 25.12., férié non travaillé (8 h, règle
//     LN-ABGLEICH datée 01.09.2026, Vollzeit) ........ 120,00 €
//  Lohn-Monat : 600,00 € — Büro › Gesamtübersicht « Baustelle » : 120,00 €.
//  Tout Vollzeit d'un mois à jour férié en semaine y perdait 8 h × son taux.
//  Après : la même carte (celle du hook partagé) entre au calcul → 600,00 €.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { berechneLohnMonat } from "../logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer, azkKategorienJeMaBauer } from "../azkAuszahlungMonat.js";
import { statusWirkung, ZUSCHLAG_DEF, netMinutes, normSd } from "../../../lib/lohn.js";

const VZ = { id: "p-a3-vz", name: "P-A3-VZ", vertrag: "vollzeit_168" };
const SD = normSd({ mitarbeiter: [VZ], loehne: { [VZ.id]: { std: 15 } }, funktionsZusaetze: {}, zuschlaege: { ...ZUSCHLAG_DEF }, vertragStunden: {} });
const E = [{ id: "a3-1", name: VZ.name, funktion: "100 SI", monday: "2026-11-30", tag: 1, date: "2026-12-01", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30",
  net: netMinutes("07:00", "15:30", "2026-12-01"), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "BV-A3" }];
const ANTRAEGE = [{ id: "u-a3", typ: "urlaub", status: "genehmigt", name: VZ.name, von: "2026-12-14", bis: "2026-12-16" }];
const MONAT = "2026-12";
const KONFIG = { nurBestaetigt: false };

/** Lohn-Monat (LohnBereich) : sa carte, son AZK. */
const lohnMonat = () => {
  const kat = kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: {}, sd: SD, einsaetze: E });
  const azk = azkAuszahlungBauer({ sd: SD, einsaetze: E, kategorienJeMaFuer: kat, ist: {}, azkEinstellungen: [], azkKorrekturen: [], merk: {} });
  return berechneLohnMonat(lohnMonatArgumente({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat: MONAT, kategorienJeMaFuer: kat, azkAuszahlungFuer: azk }));
};
/** Lohn › Büro : le hook `useAzkAuszahlungBuero` construit CETTE carte (azkKategorienJeMaBauer) et CE AZK. */
const bueroHook = () => {
  const kategorienJeMaFuer = azkKategorienJeMaBauer({ antraege: ANTRAEGE, schulungen: [], sd: SD, einsaetze: E });
  const fuer = azkAuszahlungBauer({ sd: SD, einsaetze: E, kategorienJeMaFuer, ist: {}, azkEinstellungen: [], azkKorrekturen: [], merk: {} });
  return { kategorienJeMaFuer, fuer };
};

describe("paie A3 — Büro › Gesamtübersicht : « Baustelle € » = Brutto du Lohn-Monat", () => {
  const L = lohnMonat().rows[0];
  it("socle : 120,00 € d'Einsatz + 480,00 € d'absences payées (24 h Urlaub, 8 h Feiertag) = 600,00 €", () => {
    expect([L.grund, L.katStunden, L.katBetrag, L.brutto]).toEqual([120, 32, 480, 600]);
    expect(Object.fromEntries(Object.entries(L.katJe).map(([k, v]) => [k, v.stunden]))).toEqual({ urlaub: 24, feiertag: 8 });
  });
  it("l'appel d'hier (sans catégories) rendait 120,00 € — 480,00 € sous le Lohn-Monat", () => {
    const { fuer } = bueroHook();
    const alt = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat: MONAT, statusMap: null, befund: null, sonderfaelle: undefined, azkAuszahlungJeMa: fuer(MONAT) });
    expect(alt.rows[0].brutto).toBe(120);
  });
  it("l'appel d'aujourd'hui (avec la carte du hook) rend la ligne du Lohn-Monat : 600,00 €, mêmes heures", () => {
    const { fuer, kategorienJeMaFuer } = bueroHook();
    const neu = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, monat: MONAT, statusMap: null, befund: null, sonderfaelle: undefined, kategorienJeMa: kategorienJeMaFuer(MONAT), azkAuszahlungJeMa: fuer(MONAT) });
    expect(neu.rows[0].brutto).toBe(L.brutto);
    expect(neu.rows[0].netMin).toBe(L.netMin);
    expect(neu.rows[0].azkAuszahlung || 0).toBe(L.azkAuszahlung || 0);
    expect(neu.summe.brutto).toBe(lohnMonat().summe.brutto);
  });
  it("la carte du hook Büro est celle du Lohn-Monat (mêmes clés, mêmes journées)", () => {
    const a = [...kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: {}, sd: SD, einsaetze: E })(MONAT)];
    const b = [...bueroHook().kategorienJeMaFuer(MONAT)];
    expect(b).toEqual(a);
  });
  it("l'écran passe bien cette carte au calcul, et le hook la rend", () => {
    const B = readFileSync(new URL("../components/BueroTab.jsx", import.meta.url), "utf8");
    expect(B).toContain("kategorienJeMa: bstKategorienFuer(monat), azkAuszahlungJeMa: azkAuszahlungFuer(monat) })");
    expect(B).toContain("[einsaetze, sd, konfig, ist, monat, statusMap, befund, sonderfaelle, azkAuszahlungFuer, bstKategorienFuer]");
    const H = readFileSync(new URL("../useAzkAuszahlung.js", import.meta.url), "utf8");
    expect(H).toContain("return { ...useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer, ist, befund }), kategorienJeMaFuer };");
  });
});
