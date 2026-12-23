import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { DRUCK_CSS, DRUCK_STIL_ID, druckStilEinsetzen } from "../druck1223.js";

describe("S1 · das Papier", () => {
  it("alles steht in @media print: der Bildschirm ändert sich nie", () => {
    const s = DRUCK_CSS.trim(); expect(s.startsWith("@media print{")).toBe(true);
    let tief = 0; [...s].forEach((c, i) => { if (c === "{") tief++; if (c === "}") { tief--; if (tief === 0) expect(i).toBe(s.length - 1); } }); expect(tief).toBe(0);
    expect(s).not.toMatch(/\d+px|undefined|\$\{/);
  });
  it("jedes Fach sagt seinen Tag, ein Name wird nie abgeschnitten", () => {
    ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].forEach((t, i) => expect(DRUCK_CSS).toContain(`[data-tag="${i}"]::before{content:"${t}"`));
    expect(DRUCK_CSS).toMatch(/\.wm-crew\{[^}]*height:auto!important/);
  });
  it("einmal gesetzt, beim Drucken", () => {
    const kopf = [], doc = { head: { appendChild: (e) => kopf.push(e) }, createElement: () => ({}), getElementById: (id) => kopf.find((e) => e.id === id) || null };
    expect(druckStilEinsetzen(doc)).toBe(true); expect(druckStilEinsetzen(doc)).toBe(false); expect(kopf.map((e) => e.id)).toEqual([DRUCK_STIL_ID]); expect(druckStilEinsetzen(null)).toBe(false);
    expect(fs.readFileSync("src/components/sichtbarDruck.js", "utf8")).toMatch(/addEventListener\("beforeprint", \(\) => \{\s*druckStilEinsetzen\(\);/);
  });
});
