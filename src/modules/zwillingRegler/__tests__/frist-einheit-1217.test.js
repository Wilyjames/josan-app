// ============================================================
//  VERNETZUNG V6.netz.3 (17.12.2026, LOT 31) — « frist.einheit » : clé vernetzung:frist_einheit_1217 (AUS). Monde INVENTÉ.
//   ① AUS : une Frist dans une autre unité retombe sur la valeur d'hier (comportement d'avant) ; l'écran offre les 3 unités
//   ② AN : Tage → Std. (× 24) et Std. → Tage (multiple de 24) sont convertis ; Werktage ↔ Tage jamais
//   ③ AN : pour un élément du catalogue, l'écran n'offre et n'enregistre que l'unité du catalogue ; élément libre : inchangé
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
import {
  fristenSetzen, fristWirkt, fristUmrechnen, fristEinheitenFuer, fristEinheitZumSpeichern, FRIST_EINHEIT_SCHALTER,
} from "../leitstand/fristenWirken.js";
import { FRISTEN_SCHALTER } from "../leitstand/schalter.js";

const F = (art, element, wert, einheit) => ({ art, element, portee: "firma", portee_ref: "", wert, einheit, aktiv: true });
const ALLE = Object.freeze([["werktage", "Werktage"], ["tage", "Tage"], ["stunden", "Stunden"]]);

beforeEach(() => { KARTE.an.clear(); fristenSetzen(null); });

describe("frist.einheit (vernetzung:frist_einheit_1217)", () => {
  it("① AUS : valeur d'hier pour une autre unité ; écran inchangé (même objet)", () => {
    KARTE.an.add(FRISTEN_SCHALTER);
    fristenSetzen([F("vorwarnung", "abfahrt", 2, "tage")]);
    expect(fristWirkt("vorwarnung", "abfahrt", 72, { einheit: "stunden" })).toBe(72);
    fristenSetzen([F("vorwarnung", "abfahrt", 48, "stunden")]);
    expect(fristWirkt("vorwarnung", "abfahrt", 72, { einheit: "stunden" })).toBe(48);
    expect(fristEinheitenFuer("vorwarnung", "abfahrt", ALLE)).toBe(ALLE);
    expect(fristEinheitZumSpeichern("vorwarnung", "abfahrt", "tage")).toBe("tage");
  });
  it("② AN : conversions exactes seulement", () => {
    KARTE.an.add(FRISTEN_SCHALTER); KARTE.an.add(FRIST_EINHEIT_SCHALTER);
    fristenSetzen([F("vorwarnung", "abfahrt", 2, "tage")]);
    expect(fristWirkt("vorwarnung", "abfahrt", 72, { einheit: "stunden" })).toBe(48);
    fristenSetzen([F("objektiv", "blockiert_2t", 72, "stunden")]);
    expect(fristWirkt("objektiv", "blockiert_2t", 2, { einheit: "tage" })).toBe(3);
    fristenSetzen([F("objektiv", "blockiert_2t", 30, "stunden")]);
    expect(fristWirkt("objektiv", "blockiert_2t", 2, { einheit: "tage" })).toBe(2);
    fristenSetzen([F("objektiv", "entscheidung_2t", 4, "tage")]);
    expect(fristWirkt("objektiv", "entscheidung_2t", 2, { einheit: "werktage" })).toBe(2);
    expect(fristUmrechnen(3, "werktage", "tage")).toBe(null);
    expect(fristUmrechnen(0, "tage", "stunden")).toBe(null);
    expect(fristUmrechnen(5, "tage", "tage")).toBe(5);
  });
  it("③ AN : l'écran offre et enregistre l'unité du catalogue ; élément libre inchangé", () => {
    KARTE.an.add(FRISTEN_SCHALTER); KARTE.an.add(FRIST_EINHEIT_SCHALTER);
    expect(fristEinheitenFuer("vorwarnung", "abfahrt", ALLE)).toEqual([["stunden", "Stunden"]]);
    expect(fristEinheitZumSpeichern("vorwarnung", " abfahrt ", "tage")).toBe("stunden");
    expect(fristEinheitenFuer("objektiv", "ln_3t", ALLE)).toEqual([["werktage", "Werktage"]]);
    expect(fristEinheitenFuer("relance", "frei_erfunden", ALLE)).toBe(ALLE);
    expect(fristEinheitZumSpeichern("relance", "frei_erfunden", "tage")).toBe("tage");
  });
});
