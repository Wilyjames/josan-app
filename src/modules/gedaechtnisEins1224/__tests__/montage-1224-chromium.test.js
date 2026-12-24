// ZWILLING-SMART-4 · 24.12 — T6 : « 12 Sachen gelernt » DANS les vrais écrans : la Lage de Smart (sous « Bei dir ») et Wily (sous les réponses, et la question).
// 1440 et 390, clair et sombre. Monde inventé, aucun réseau. Captures seulement si SV_CAPTURES=<dossier>.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs"; import path from "node:path"; import process from "node:process";
import { chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { szeneBauen } from "./_szeneMontage.js";

const ZIEL = process.env.SV_CAPTURES ? path.resolve(process.env.SV_CAPTURES) : null;
let B = null, skript = null;
beforeAll(async () => { B = await chromiumOeffnen(); if (B.browser) skript = await szeneBauen(); }, 240000);
afterAll(async () => { if (B && B.browser) await B.browser.close(); });
const bild = async (page, name) => { if (!ZIEL) return; fs.mkdirSync(ZIEL, { recursive: true }); await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true }); };
const auf = async (breite, was) => { const page = await B.seite(skript, { breite, hoehe: breite < 600 ? 844 : 900, touch: breite < 600, css: "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem}" }); await page.waitForFunction(() => window.__bereit === true); await page.evaluate((x) => window.__zeigen(x), was); return page; };
const TUER = "[data-gelernt-tuer]";

describe("zwilling:ein_gedaechtnis_1224 · le montage dans les vrais écrans · Chromium", () => {
  for (const ort of ["lage", "wily"]) {
    it(`${ort} · clé éteinte : aucune ligne`, async ({ skip }) => {
      if (!B.browser) return skip();
      const page = await auf(1440, { ort, an: false }); await page.waitForTimeout(600);
      expect(await page.evaluate((s) => document.querySelectorAll(s).length, TUER)).toBe(0); expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 120000);
    for (const breite of [1440, 390]) for (const dunkel of [false, true]) it(`${ort} · ${breite} · ${dunkel ? "sombre" : "clair"}`, async ({ skip }) => {
      if (!B.browser) return skip();
      const page = await auf(breite, { ort, an: true, dunkel });
      await page.waitForSelector(`${TUER} [data-tuer-satz]`, { timeout: 60000 });
      const m = await page.evaluate((s) => { const t = document.querySelector(s), b = t.querySelector("button").getBoundingClientRect(); return { wo: t.dataset.gelerntTuer, satz: t.querySelector("[data-tuer-satz]").textContent, n: document.querySelectorAll(s).length, hoch: b.height, quer: document.documentElement.scrollWidth - document.documentElement.clientWidth, rechts: b.right <= window.innerWidth + 1 }; }, TUER);
      expect(m).toMatchObject({ wo: ort, satz: "13 Sachen gelernt.", n: 1, rechts: true }); expect(m.hoch).toBeGreaterThanOrEqual(44); expect(m.quer, "aucun défilement en largeur").toBeLessThanOrEqual(0);
      if (ort === "lage") expect(await page.evaluate((s) => { const bei = document.querySelector('[data-anker="lage.liegt"]'), t = document.querySelector(s); return !!bei && !!(bei.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING); }, TUER), "sous « Bei dir »").toBe(true);
      await bild(page, `montage-${ort}-${breite}-${dunkel ? "dunkel" : "hell"}`);
      await page.click(`${TUER} > button`); await page.waitForSelector("[data-gelernt] [data-zahl]");
      expect(await page.evaluate(() => document.querySelector("[data-gelernt] [data-zahl]").textContent), "le nombre de la ligne est celui de la page").toBe("13");
      await bild(page, `montage-${ort}-${breite}-${dunkel ? "dunkel" : "hell"}-offen`);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 180000);
  }
  it("Wily · « Was hast du gelernt? » : la réponse dans le fil, la même phrase de tête", async ({ skip }) => {
    if (!B.browser) return skip();
    const page = await auf(390, { ort: "wily", an: true });
    await page.fill('[data-anker="assistent.eingabe"]', "Was hast du gelernt?"); await page.click('[data-anker="assistent.fragen"]');
    await page.waitForFunction(() => /13\s*Sachen gelernt/.test([...document.querySelectorAll(".ja-wechsel")].pop()?.innerText || "") && /Festgehaltene Lehren: 2\./.test(document.body.innerText), null, { timeout: 30000 });
    await bild(page, "montage-wily-390-hell-frage");
    expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 180000);
});
