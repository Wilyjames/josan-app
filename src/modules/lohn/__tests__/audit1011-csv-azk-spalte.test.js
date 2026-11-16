// ============================================================
//  AUDIT 10.11.2026 · LOHN M2 — CSV du Lohn-Monat : l'argent de l'AZK était
//  dans « Brutto » sans colonne (Dorian : 72,00 € d'AZK-Abbau introuvables,
//  Grundlohn + Zuschlaege + AbwesenheitBezahlt ≠ Brutto). ROUGE sur b3166c1009.
// ============================================================
import { describe, it, expect } from "vitest";
import { csvMonat, berechneLohnMonat } from "../logic.js";

const NAME = "P-A1011-CSV";
const SD = { mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }], loehne: { m1: { std: 18 } } };
const D = (iso) => new Date(`${iso}T00:00:00`);
const E = [{ id: "e1", name: NAME, funktion: "100 SI", baustelle: "BS", von: "07:00", bis: "15:00", net: 450, date: D("2026-11-03"), status: "", uhrzeit: "07:00-15:00" }];
const zahl = (f) => +String(f || "0").replace(/"/g, "").replace(",", ".");
const zeilen = (csv) => csv.split("\r\n").filter(Boolean).map((z) => z.split(";"));

describe("Lohn M2 · la colonne AZK, et la ligne qui l'explique", () => {
  const res = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: {}, monat: "2026-11",
    azkAuszahlungJeMa: new Map([[NAME, { art: "folgemonat", abbauStunden: 4, abbauEuro: 72, aufbauStunden: 0, aufbauEuro: 0, vormonatStunden: 0, vormonatEuro: 0 }]]) });
  const csv = csvMonat(res, SD, null);
  const [kopf, ...rest] = zeilen(csv);
  it("① l'en-tête porte « AZK » avant le Brutto", () => {
    expect(kopf).toContain("AZK");
    expect(kopf.indexOf("AZK")).toBeLessThan(kopf.indexOf("Brutto"));
  });
  it("② la ligne se recalcule : Grundlohn + Zuschlaege + Abwesenheit + AZK = Brutto", () => {
    const z = rest.find((r) => r[0].includes(NAME));
    const i = (n) => zahl(z[kopf.indexOf(n)]);
    expect(i("AZK")).toBe(72);
    expect(Math.round((i("Grundlohn") + i("Zuschlaege") + i("AbwesenheitBezahlt") + i("AZK")) * 100) / 100).toBe(i("Brutto"));
  });
  it("③ une ligne « Hinweis » dit ce que la colonne contient", () => {
    expect(csv).toMatch(/Hinweis: AZK = AZK-Geld des Monats/);
  });
  it("④ sans argent AZK, l'en-tête d'avant reste intact", () => {
    const ohne = csvMonat(berechneLohnMonat({ einsaetze: E, sd: SD, konfig: {}, monat: "2026-11" }), SD, null);
    expect(zeilen(ohne)[0]).not.toContain("AZK");
    expect(ohne).not.toMatch(/Hinweis/);
  });
});
