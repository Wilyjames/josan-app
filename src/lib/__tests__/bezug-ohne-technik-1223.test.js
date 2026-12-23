// S2-HANDELN 23.12.2026 : ein Bezug des Verlaufs, den das Zwilling-Band schrieb, sagt seinen Anlass, nicht seine Programmteile. Suche und `details` bleiben ganz.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { bezugText, feldWort, verlaufSuchen } from "../konsequenzen.js";

const E = { ref: "band_handeln:ln|ln_fehlt|x", aktion: "zwilling_gehandelt", details: { view: "ln", regel: "ln_fehlt", stufe: 4, quelle: "src/modules/ln/anfrageRepository.js", sitzung: "P-Muster", katalog_id: "ba5bb34441", schluessel: "band_handeln|ln|ln_fehlt:x", anzahl: 1 } };
describe("Verlauf : der Bezug ohne Programmteile", () => {
  it("sagt den Anlass und die Zahl, sonst nichts Technisches", () => {
    expect(bezugText(E)).toBe("Anlass: LN fehlt · Anzahl: 1");
    expect(verlaufSuchen([E], { text: "ba5bb34441" })).toHaveLength(1);
  });
  it("ohne `regel` bleibt alles wie zuvor", () => {
    expect(bezugText({ ref: "a:b|c", details: { stufe: 4, quelle: "Hand" } })).toBe("Stufe: 4 · Quelle: Hand");
  });
  it("Umlaute wie zuvor, ohne die Schreibweise, an der ältere iPhones scheitern", () => {
    expect(["uebergabe", "steuer", "neue", "abgleichQuelle", "aktuell"].map(feldWort)).toEqual(["Übergabe", "Steuer", "Neue", "Abgleich Quelle", "Aktuell"]);
    expect(readFileSync("src/lib/konsequenzen.js", "utf8")).not.toMatch(/\(\?<[!=]/);
  });
});
