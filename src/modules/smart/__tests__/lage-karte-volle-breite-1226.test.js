// CSS-BUERO, 26.12.2026 : unter 1100 px ist die Lage eine Spalte (display:flex, column). Dort heißt `align-self:start`
// « so schmal wie der Inhalt » ; die Karte Compliance-Radar war 0 px breit, ein Buchstabe je Zeile. Wer eine Karte der Lage
// oben anlegt, gibt ihr auch die volle Breite.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const lies = (n) => fs.readFileSync(path.join(process.cwd(), "src/modules/smart", n), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const regeln = (css) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1], m[2]]);
const oben = regeln(lies("lage-neu.css")).filter(([w, r]) => /\.start-seite\s*>/.test(w) && /align-self:\s*start/.test(r));

describe("Lage : eine oben angelegte Karte behält die volle Breite", () => {
  it("Radar und Ketten tragen beide Angaben", () => {
    expect(oben.some(([w]) => w.includes("lage.radar-kurz") && w.includes(".lage-ketten"))).toBe(true);
    for (const [w, r] of oben) expect(r, w).toMatch(/width:\s*100%/);
  });
});
