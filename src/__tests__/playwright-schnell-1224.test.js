// Z5 (24.12.2026) — le chargement rapide des bancs (_playwright-schnell.js) ne change rien à ce qu'un banc voit.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import { AB_ZEICHEN } from "./_playwright-schnell.js";

const GROSS = (kern) => `/*${"é".repeat(AB_ZEICHEN)}*/\n${kern}`;
let browser = null;
beforeAll(async () => { try { browser = await chromium.launch(); } catch { browser = null; } }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const seite = async () => { const ctx = await browser.newContext(); const netz = [], gehoert = [], fehler = [];
  await ctx.route(/^https?:\/\//, (r) => { netz.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage(); page.on("request", (q) => gehoert.push(q.url())); page.on("pageerror", (e) => fehler.push(e.message));
  await page.setContent("<!doctype html><body><div id=wurzel></div></body>"); return { ctx, page, netz, gehoert, fehler }; };

describe("playwright-schnell · les gros scripts des bancs", () => {
  it("un gros script est exécuté en entier, accents compris, avant la suite ; aucune sortie réseau n'est comptée", async (c) => {
    if (!browser) return c.skip("Chromium absent");
    const s = await seite();
    const griff = await s.page.addScriptTag({ content: GROSS('window.__a = "Überstunden é €"; var global1224 = 7;') });
    expect(await s.page.evaluate(() => [window.__a, window.global1224])).toEqual(["Überstunden é €", 7]);
    expect(await griff.evaluate((e) => e.tagName + (e.src ? " adresse" : " en ligne"))).toBe("SCRIPT en ligne");
    expect(s.netz).toEqual([]); expect(s.gehoert).toEqual([]); expect(s.fehler).toEqual([]);
    await s.ctx.close();
  }, 60000);
  it("la route du banc refuse et compte toujours ce que l'écran demande", async (c) => {
    if (!browser) return c.skip("Chromium absent");
    const s = await seite(); await s.page.addScriptTag({ content: GROSS('window.__f = fetch("https://nirgends.invalid/x").then(() => "durch", () => "zu");') });
    expect(await s.page.evaluate(() => window.__f)).toBe("zu");
    expect(s.netz).toEqual(["https://nirgends.invalid/x"]); expect(s.gehoert).toEqual(["https://nirgends.invalid/x"]);
    await s.ctx.close();
  }, 60000);
  it("un import() relatif se résout comme dans un script en ligne : aucune requête (ecrans-172-1217)", async (c) => {
    if (!browser) return c.skip("Chromium absent");
    const s = await seite(); await s.page.addScriptTag({ content: GROSS('window.__i = import("./nirgends.js").then(() => "da", () => "weg");') });
    expect(await s.page.evaluate(() => window.__i)).toBe("weg"); expect(s.netz).toEqual([]); expect(s.gehoert).toEqual([]);
    await s.ctx.close();
  }, 60000);
  it("une erreur du script est dite, avec son texte", async (c) => {
    if (!browser) return c.skip("Chromium absent");
    const s = await seite(); await s.page.addScriptTag({ content: GROSS('window.onerror = (t) => { window.__t = t; }; throw new Error("panne 1224");') });
    expect(s.fehler).toEqual(["panne 1224"]); expect(await s.page.evaluate(() => window.__t)).toMatch(/panne 1224/);
    await s.ctx.close();
  }, 60000);
  it("deux pages ne partagent rien ; un petit script et un module passent comme avant ; sans adresse : posé en texte", async (c) => {
    if (!browser) return c.skip("Chromium absent");
    const a = await seite(), b = await seite();
    await a.page.addScriptTag({ content: GROSS("window.__nur = 1;") }); await b.page.addScriptTag({ content: "window.__klein = 1;" });
    expect(await b.page.evaluate(() => [window.__nur, window.__klein])).toEqual([undefined, 1]);
    await a.page.addScriptTag({ type: "module", content: GROSS("window.__modul = typeof global1224;") }); await a.page.waitForFunction(() => window.__modul === "undefined");
    await b.ctx.setOffline(true); const g = await b.page.addScriptTag({ content: GROSS("window.__off = (window.__off || 0) + 1;") });
    expect(await b.page.evaluate(() => window.__off)).toBe(1); expect(await g.evaluate((e) => e.tagName)).toBe("SCRIPT");
    await a.ctx.close(); await b.ctx.close();
  }, 60000);
});
