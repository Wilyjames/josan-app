// B.kosten (07.11.2026) — GF-02, la tuile Statistiker : sans le Lohn, son Gewinn n'est pas mesuré.
// useGfZahlen lui passe `gewinn: null` (GfCockpit.jsx) et abteilungsKacheln le dit au lieu de chiffrer 0 €.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abteilungsKacheln } from "../logic.js";

const kachel = (st) => abteilungsKacheln({ statistiker: st }).find((k) => k.rolle === "statistiker");

describe("GF-02 — tuile Statistiker", () => {
  it("gewinn null → « nicht gemessen », couleur neutre ; un Gewinn mesuré reste chiffré", () => {
    const k = kachel({ gewinn: null, plus: 2, minus: 1 });
    expect(k.haupt).toBe("nicht gemessen");
    expect(k.farbe).toBe("");
    expect(kachel({ gewinn: -50 }).farbe).toBe("rot");
    expect(kachel({ gewinn: 120 }).haupt).not.toBe("nicht gemessen");
  });
  it("le Cockpit passe null quand le Lohn manque", () => {
    const src = readFileSync(new URL("../components/GfCockpit.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/statistiker: \{ gewinn: jahr && jahr\.lohnFehlt \? null : kennzahlen\.gewinn/);
  });
});
