// SMART-1 · 26.12.2026 — « Meldung vorbereiten » in der Akte, im echten Browser bedient. Erfundene Daten, kein Netz.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromiumOeffnen, buendeln } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
const BUEHNE = `
import { createElement as h } from "react"; import { createRoot } from "react-dom/client";
import AuditMeldung from "src/modules/projekte/components/AuditMeldung.jsx"; import { auditProbe } from "src/lib/audit/probe.js";
const probe = (jetzt) => auditProbe({ ziel: { art: "akte", id: "A-9001", bezeichnung: "Musterstadt Bf" }, zeitraum: { von: "2026-12-21", bis: "2026-12-27" }, jetzt });
const wurzel = createRoot(document.getElementById("wurzel")); window.__gezogen = 0;
window.__zeig = (jetzt) => wurzel.render(h(AuditMeldung, { probe: jetzt ? probe(jetzt) : null, ziehen: () => { window.__gezogen += 1; } }));
`;
let c, skript, page; const a = (x) => page.locator(`[data-anker="akte.audit-meldung${x}"]`), text = () => page.locator("textarea.akt-meldung-text");
const frisch = async (jetzt = "") => { if (page) await page.context().close(); const ctx = await c.browser.newContext({ timezoneId: "Europe/Berlin", viewport: { width: 390, height: 844 } }); page = await ctx.newPage(); await page.setContent('<!doctype html><html lang="de"><body><div id="wurzel"></div></body></html>'); await page.addScriptTag({ content: skript }); await page.evaluate((j) => window.__zeig(j), jetzt); };
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("Meldung vorbereiten in der Akte", () => {
  it("der Browser ist da", () => { expect(c.browser, c.grund).toBeTruthy(); });
  it("ohne Probe zieht der Knopf sie zuerst ; dann steht der Text da", async () => {
    await frisch(); await a("-vorbereiten").click(); expect(await page.evaluate(() => window.__gezogen)).toBe(1); expect(await a("-kopieren").count()).toBe(0);
    await page.evaluate(() => window.__zeig("2026-12-26T13:30:00.000Z")); await text().waitFor(); expect(await text().inputValue()).toContain("Musterstadt Bf"); expect(await page.evaluate(() => window.__gezogen)).toBe(1);
    expect(await page.locator('[data-anker="akte.audit-meldung-intern"] li').count()).toBe(5);   // was uns angeht, steht über dem Feld, nicht im Brief
    await page.locator("textarea.akt-meldung-betreff").fill("Eine Zeile\nund noch eine"); expect(await page.locator("textarea.akt-meldung-betreff").inputValue()).toBe("Eine Zeile und noch eine");
  }, 60000);
  it("eigener Text bleibt, auch wenn eine jüngere Probe kommt ; der Hinweis schreibt ihn auf Wunsch neu", async () => {
    await frisch("2026-12-26T13:30:00.000Z"); await a("-vorbereiten").click(); await text().fill("Mein Text"); expect(await a("-neu").count()).toBe(0);
    await page.evaluate(() => window.__zeig("2026-12-26T15:00:00.000Z")); await a("-neu").waitFor(); expect(await text().inputValue()).toBe("Mein Text"); await a("-neu").click(); expect(await text().inputValue()).toContain("16:00 Uhr"); expect(await a("-neu").count()).toBe(0);
  }, 60000);
  it("kopieren : Betreff und Text ; geht es nicht, steht es da ; die E-Mail trägt denselben Text und hat keinen Empfänger", async () => {
    await frisch("2026-12-26T13:30:00.000Z"); await page.evaluate(() => { window.__kopie = []; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (t) => { if (window.__zu) throw new Error("x"); window.__kopie.push(t); } } }); });
    await a("-vorbereiten").click(); await a("-kopieren").click(); const t = await text().inputValue(), b = await page.locator("textarea.akt-meldung-betreff").inputValue();
    expect(await page.evaluate(() => window.__kopie)).toEqual([`${b}\n\n${t}`]); await expect.poll(() => a("-kopieren").innerText()).toBe("Kopiert");
    const href = await a("-mail").getAttribute("href"); expect(href.startsWith("mailto:?")).toBe(true); expect(decodeURIComponent(href).replace(/\r/gu, "")).toContain(t);
    await page.evaluate(() => { window.__zu = true; }); await a("-kopieren").click(); await page.getByText("Markiere den Text").waitFor({ timeout: 5000 });
  }, 60000);
});
