// ============================================================
//  M13 · 05.12.2026 · AUDIT LN (relance M3 07:55Z) — Abrechnung › Rechnungen à 390, sous la carte de PROD EXACTE
//  (fixtures/carte-prod-afd5b1e51c-0801.json, md5 vérifié dans la page).
//  V6 : le titre « Rechnung zuordnen — Manuell · A-Nummer · Leistungszeitraum » se coupait après « A- » (« A- » en fin
//  de ligne, « Nummer » à la suivante). Mesure : le « A » et le « N » de « A-Nummer » sont sur la même ligne.
//  Rouge sur afd5b1e51c, vert après (trait d'union insécable U+2011, mêmes mots).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { readFileSync } from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const KARTE = JSON.parse(readFileSync(path.join(HIER, "fixtures/carte-prod-afd5b1e51c-0801.json"), "utf8"));
const form = (m) => "{\n" + Object.keys(m).sort().map((k) => JSON.stringify(k) + ": " + JSON.stringify(m[k])).join(",\n") + "\n}";
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex").slice(0, 12);
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });


describe("M13 · audit LN — Rechnungen 390 : « A-Nummer » ne se coupe pas", () => {
  for (const dunkel of [false, true]) {
    it(`390 ${dunkel ? "sombre" : "clair"}`, async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
      await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
      const page = await ctx.newPage();
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
      await page.goto(basis + "/?dev=dispo&welt=komm");
      for (let n = 0; n < 480 && !(await page.locator("[data-view=ln]").count()); n++) {
        const p = page.getByText("Administrator", { exact: true }).first();
        if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(250);
      }
      const ist = await page.evaluate(`import("/src/data/backendFlag.js").then((m) => { m._readFromFuerBank(${JSON.stringify(KARTE)}); const z = m.konfigZuletzt() || {};
        return "{\\n" + Object.keys(z).sort().map((k) => JSON.stringify(k) + ": " + JSON.stringify(z[k])).join(",\\n") + "\\n}"; })`);
      expect(md5(ist), "carte de prod dans la page").toBe(md5(form(KARTE)));
      await page.waitForTimeout(800);
      await page.evaluate(() => document.querySelector("[data-view=ln]").click());
      for (const re of ["^Abrechnung", "^Rechnungen"]) {
        await page.waitForFunction((q) => [...document.querySelectorAll("button")].some((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())), re, { timeout: 60000 });
        await page.evaluate((q) => [...document.querySelectorAll("button")].find((e) => e.offsetParent && new RegExp(q).test(e.textContent.trim())).click(), re);
        await page.waitForTimeout(1200);
      }
      const r = await page.evaluate(() => {
        const t = [...document.querySelectorAll(".sec-t")].find((e) => /Rechnung zuordnen/.test(e.textContent));
        if (!t) return null;
        const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
        let node; while ((node = w.nextNode()) && !/A.Nummer/.test(node.textContent));
        if (!node) return null;
        const i = node.textContent.search(/A.Nummer/);
        const top = (k) => { const g = document.createRange(); g.setStart(node, k); g.setEnd(node, k + 1); return Math.round(g.getBoundingClientRect().top); };
        return { a: top(i), n: top(i + 2) };
      });
      await ctx.close();
      expect(r, "le titre est rendu").not.toBe(null);
      expect(r.n, "« A- » et « Nummer » sur la même ligne").toBe(r.a);
    }, 300000);
  }
  it("aucune requête hors de 127.0.0.1", () => { expect(fremd).toEqual([]); });
});
