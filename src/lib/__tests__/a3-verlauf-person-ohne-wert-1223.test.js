// A3-PERSONAL · 23.12.2026 — neue Zeilen des Verlaufs : « Telefon geändert » statt der Nummer (Schalter AUS : wie gestern).
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { personOhneWert, PERSON_OHNE_WERT } from "../verlaufPersonWert.js";
import { logEreignis } from "../verlauf.js";
import { setDemo, MEM } from "../storage.js";
const karte = (w) => schalterLeserSetzen(() => (w ? { [PERSON_OHNE_WERT]: w } : {}));
afterEach(() => karte(null));
describe("Verlauf ohne den Wert einer Person", () => {
  it("nur diese vier Felder, nur mit « an »", () => {
    for (const w of [null, "ein"]) { karte(w); expect(personOhneWert("mitarbeiter_geaendert", { feld: "tel" })).toBe(null); }
    karte("an");
    expect(["geburtstag", "start", "tel", "email"].map((feld) => personOhneWert("mitarbeiter_geaendert", { feld }).nachher)).toEqual(["Geburtstag geändert", "Adresse geändert", "Telefon geändert", "E-Mail geändert"]);
    expect(personOhneWert("mitarbeiter_geaendert", { feld: "name" })).toBe(null); expect(personOhneWert("funktion_angelegt", { feld: "tel" })).toBe(null); expect(personOhneWert("mitarbeiter_geaendert", null)).toBe(null);
  });
  it("die geschriebene Zeile trägt den Wert nicht ; AUS trägt sie ihn wie gestern", async () => {
    setDemo(true);
    for (const [w, da] of [["an", false], [null, true]]) {
      for (const k of Object.keys(MEM)) delete MEM[k]; karte(w);
      await logEreignis({ domaene: "stammdaten", aktion: "mitarbeiter_geaendert", ref: "m1", vorher: "GEHEIM1", nachher: "GEHEIM2", details: { feld: "tel", name: "Probe" } });
      const t = JSON.stringify(MEM); expect(t).toContain("mitarbeiter_geaendert"); expect(t.includes("GEHEIM")).toBe(da); expect(t.includes("Telefon geändert")).toBe(!da);
    }
  });
});
