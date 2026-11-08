// B3 · das Semis des Fragments (setTimeout 2 s, seedAlles) trägt sich bei der Palette ein : paletteSaatWarten(Promise) — sonst 7 Banner bei +4,2 s.
// Mutant : ohne paletteSaatWarten → ROT.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const Q = readFileSync(fileURLToPath(new URL("../seedPalette.maB3.js", import.meta.url)), "utf8");
const ok = (q) => /import \{ paletteSaatWarten \} from "\.\.\/ma-design\/paletteSaat\.js";/.test(q) && /paletteSaatWarten\(new Promise\(\(fertig\) => \{\s*setTimeout\(/.test(q) && /\.finally\(fertig\)/.test(q);
describe("Semis · paletteSaatWarten", () => {
  it("der setTimeout ist in paletteSaatWarten(Promise) gewickelt und löst mit finally", () => { expect(ok(Q)).toBe(true); });
  it("Mutant : der alte nackte setTimeout → ROT", () => {
    const mut = Q.replace(/paletteSaatWarten\(new Promise\(\(fertig\) => \{\s*/, "").replace(/\.finally\(fertig\), 2000\);\s*\}\)\);/, ", 2000);");
    expect(mut).not.toBe(Q); expect(ok(mut)).toBe(false);
  });
});
