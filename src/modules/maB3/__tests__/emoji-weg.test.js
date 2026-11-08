// B3 · R4 (Charta Premium) : keine Emoji in den Quellen — KraftstoffAnfrage « Schicht » (🛠) und die Pille « nicht bestätigt » (⛔) sind Palette-SVG (--mx-ic-m, --sp-1).
// Mutant : das Emoji zurück → ROT.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const Q = readFileSync(fileURLToPath(new URL("../../kraftstoff/components/KraftstoffAnfrage.jsx", import.meta.url)), "utf8");
const EMOJI = /🛠|⛔ \{tt\("nicht bestätigt"\)\}|<span className="kf-chip rot">⛔/;
describe("R4 · Emoji", () => {
  it("Option « Schicht », Rekapitulation und Pille « nicht bestätigt » ohne Emoji", () => { expect(EMOJI.test(Q)).toBe(false); expect(Q).toContain('<KfIc n="tool" />'); expect(Q).toContain('<KfIc n="warn" />'); });
  it("Icon-Größe = --mx-ic-m, Abstand = --sp-1", () => { expect(Q).toContain('width: "var(--mx-ic-m, 1.125em)"'); expect(Q).toContain('marginRight: "var(--sp-1)"'); });
  it("Mutant : 🛠 zurück → ROT", () => { expect(EMOJI.test(Q.replace('<KfIc n="tool" /><b>', "🛠 <b>"))).toBe(true); });
});
