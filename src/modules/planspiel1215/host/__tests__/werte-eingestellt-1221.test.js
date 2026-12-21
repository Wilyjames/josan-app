// C2-PS-EING (21.12.2026) — host/werte.js werteEingestellt : clé planspiel:eingestellt_1221. Planspiel neuf (lecture réussie, rien
// réglé) → chaque Ziel de la ville a une valeur et son origine ; lecture ratée → rien (« nicht gelesen ») ; AUS = werteAus.
// DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { werteAus, werteEingestellt } from "../werte.js";

const AN = { "planspiel:eingestellt_1221": "an" };
describe("werteEingestellt", () => {
  it("Planspiel neuf : Gesamt 95 Standard, Bahnhöfe = Startwerte Standard", () => {
    const { werte, herkunft } = werteEingestellt({ soll: { soll: [] }, karte: AN });
    expect(werte).toEqual({ "soll.gesamt": 95, "soll.glied.2": 100, "soll.glied.3": 97, "soll.glied.4": 97, "soll.glied.5": 95, "soll.glied.7": 95 });
    expect(Object.values(herkunft).every((h) => h === "Standard")).toBe(true);
    expect(werte["soll.glied.6"]).toBeUndefined();   // jamais glied:6
  });
  it("Gesamt réglé : Manuell ; Bahnhöfe déduits : Automatisch", () => {
    const { werte, herkunft } = werteEingestellt({ soll: { soll: [{ ziel: "gesamt", wert: 0.88, einheit: "anteil" }] }, karte: AN });
    expect(werte["soll.gesamt"]).toBe(88);
    expect(herkunft["soll.gesamt"]).toBe("Manuell");
    expect(herkunft["soll.glied.7"]).toBe("Automatisch");
    expect(werte["soll.glied.7"]).toBe(88);
  });
  it("lecture ratée → aucune valeur inventée ; clé AUS → werteAus à l'octet", () => {
    expect(werteEingestellt({ soll: null, karte: AN })).toEqual({ werte: {}, herkunft: {} });
    const soll = { soll: [{ ziel: "glied:3", wert: 0.9, einheit: "anteil" }] };
    expect(werteEingestellt({ soll, karte: {} })).toEqual({ werte: werteAus({ soll }), herkunft: {} });
    expect(werteAus({ soll: { soll: [] } })).toEqual({});   // carte de l'app absente : AUS
    expect(werteAus({ soll: { soll: [] }, karte: AN })["soll.glied.3"]).toBe(97);   // AN : la ville a ses valeurs
  });
  it("1b : AN → l'origine voyage avec les valeurs (non énumérable) ; AUS → aucune origine", () => {
    const w = werteAus({ soll: { soll: [{ ziel: "gesamt", wert: 0.9, einheit: "anteil" }] }, karte: AN });
    expect(w.herkunft["soll.gesamt"]).toBe("Manuell");
    expect(w.herkunft["soll.glied.2"]).toBe("Automatisch");
    expect(Object.keys(w)).not.toContain("herkunft");
    expect(werteAus({ soll: { soll: [] }, karte: AN }).herkunft["soll.glied.3"]).toBe("Standard");
    expect(werteAus({ soll: { soll: [] }, karte: {} }).herkunft).toBeUndefined();
  });
});
