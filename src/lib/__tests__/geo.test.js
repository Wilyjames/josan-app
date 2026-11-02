// Tests de CARACTÉRISATION des helpers géo PURS (aucun réseau — geocode/routeKm ne sont pas testés).
import { describe, it, expect } from "vitest";
import { simplifyAddr, hav, plzVon, ortVon, naehe } from "../geo.js";

describe("naehe — proximité synchrone (tri Planungs-Assistent)", () => {
  it("plzVon extrait la PLZ à 5 chiffres", () => {
    expect(plzVon("Bahnhofstr. 1, 67655 Kaiserslautern")).toBe("67655");
    expect(plzVon("Kaiserslautern")).toBe("");
  });
  it("ortVon récupère la ville (sans la PLZ)", () => {
    expect(ortVon("Bahnhofstr. 1, 67655 Kaiserslautern")).toBe("kaiserslautern");
  });
  it("même PLZ → nah", () => {
    expect(naehe("Hauptstr. 3, 67655 KL", "Bahnhof, 67655 KL").stufe).toBe("nah");
  });
  it("même Leitregion (2 premiers chiffres) → mittel", () => {
    expect(naehe("67433 Neustadt", "67655 Kaiserslautern").stufe).toBe("mittel");
  });
  it("PLZ éloignées → fern", () => {
    expect(naehe("10115 Berlin", "67655 Kaiserslautern").stufe).toBe("fern");
  });
  it("sans PLZ mais même ville (nom identique) → nah", () => {
    expect(naehe("Kaiserslautern", "Kaiserslautern").stufe).toBe("nah");
  });
  it("adresses vides → stufe null", () => {
    expect(naehe("", "").stufe).toBe(null);
  });
});

describe("simplifyAddr — dépouillement des adresses ferroviaires vagues", () => {
  it("retire Bahnübergang + km", () => {
    expect(simplifyAddr("Bahnübergang Köln-Ehrenfeld km 12,3")).toBe("Köln-Ehrenfeld");
  });
  it("retire Hbf. et Gleis <n>", () => {
    expect(simplifyAddr("Hbf. Gleis 4b München")).toBe("München");
  });
  it("retire Bahnhof et le séparateur ·", () => {
    expect(simplifyAddr("Bahnhof Lindau · Gleis 2")).toBe("Lindau");
  });
  it("BIZARRERIE : 'BÜ ' suivi d'un espace n'est PAS retiré (\\b après Ü non-ASCII échoue)", () => {
    expect(simplifyAddr("BÜ Musterstraße 5")).toBe("BÜ Musterstraße 5");
  });
  it("BIZARRERIE inverse : 'BÜ' suivi d'une lettre EST retiré — 'BÜP Einsatz' → 'P Einsatz'", () => {
    expect(simplifyAddr("BÜP Einsatz")).toBe("P Einsatz");
  });
  it("insensible à la casse", () => {
    expect(simplifyAddr("hauptbahnhof Stuttgart")).toBe("Stuttgart");
  });
});

describe("hav — distance haversine (km, à vol d'oiseau)", () => {
  it("Berlin → München ≈ 504,3 km", () => {
    expect(hav({ lat: 52.52, lon: 13.405 }, { lat: 48.1374, lon: 11.5755 })).toBeCloseTo(504.29, 1);
  });
  it("même point → 0", () => {
    expect(hav({ lat: 50, lon: 8 }, { lat: 50, lon: 8 })).toBe(0);
  });
});
