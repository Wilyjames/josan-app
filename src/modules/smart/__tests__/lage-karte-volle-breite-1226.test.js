// CSS-BUERO, 26.12.2026 : unter 1100 px ist die Lage eine Spalte (display:flex, column). Dort heißt `align-self:start`
// « so schmal wie der Inhalt » ; die Karte Compliance-Radar war 0 px breit, ein Buchstabe je Zeile. Wer eine Karte der Lage
// oben anlegt, gibt ihr auch die volle Breite.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const lies = (n) => fs.readFileSync(path.join(process.cwd(), "src/modules/smart", n), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const regeln = (css) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1], m[2]]);
const oben = regeln(lies("lage-neu.css")).filter(([w, r]) => /\.start-seite\s*>/.test(w) && /align-self:\s*start/.test(r));

describe("Lage : eine oben angelegte Karte behält die volle Breite", () => {
  it("Radar und Ketten tragen beide Angaben", () => {
    expect(oben.some(([w]) => w.includes("lage.radar-kurz") && w.includes(".lage-ketten"))).toBe(true);
    for (const [w, r] of oben) expect(r, w).toMatch(/width:\s*100%/);
  });
});

describe("im Browser, mit den echten Regeln", () => {
  let browser;
  beforeAll(async () => { browser = await chromium.launch(); }, 60000);
  afterAll(async () => { if (browser) await browser.close(); });
  const stil = fs.readFileSync(path.join(process.cwd(), "src/modules/zwillingRegler/premium/stil.js"), "utf8").match(/^\.zp\{[^}]*container-type:inline-size[^}]*\}/m)[0];
  const messen = async (breite, raster) => {
    const p = await browser.newPage({ viewport: { width: breite, height: 900 } });
    const satz = "Gerade ist nicht alles geladen. Hier kann etwas fehlen. Sobald eine Baustelle geprüft ist, steht hier ihr Wert.";
    await p.setContent(`<style>*{box-sizing:border-box;overflow-wrap:anywhere}body{margin:0;font:16px sans-serif}${stil}${lies("lage-neu.css")}</style>
      <div class="lgn"><section class="lage start-seite" style="${raster ? "display:grid;grid-template-columns:1fr 1fr" : "display:flex;flex-direction:column"}">
      <div class="zp" data-anker="lage.radar-kurz"><section style="padding:16px"><h2>Compliance-Radar</h2><p>${satz}</p></section></div>
      <section class="lage-ketten"><h2>Ketten</h2><p>kurz</p></section></section></div>`);
    const m = await p.evaluate(() => [...document.querySelectorAll(".start-seite>*")].map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }));
    await p.close(); return m;
  };
  it("in einer Spalte ist keine der beiden schmaler als 240 px oder höher als 1 200 px", async () => {
    for (const breite of [360, 390, 768, 1024]) for (const [b, h] of await messen(breite, false)) { expect(b, String(breite)).toBe(breite); expect(b).toBeGreaterThanOrEqual(240); expect(h).toBeLessThanOrEqual(1200); }
  });
  it("in zwei Spalten füllt jede ihre Spalte und bleibt so hoch wie ihr Inhalt", async () => {
    const [radar, ketten] = await messen(1440, true);
    expect([radar[0], ketten[0]]).toEqual([720, 720]); expect(ketten[1]).toBeLessThan(radar[1]);
  });
});
