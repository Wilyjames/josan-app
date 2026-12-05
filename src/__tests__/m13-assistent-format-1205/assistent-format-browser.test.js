// ============================================================
//  M13 · 05.12.2026 · AUDIT ASSISTENT (décision M3 08:20Z) — V8 et V9, sous la carte de PROD EXACTE
//  (fixtures/carte-prod-afd5b1e51c-0801.json, md5 vérifié dans la page), Administrator, 390, clair et sombre.
//  V8 : aucun libellé en CAPITALES dans le Josan-Assistent (« DAS WICHTIGSTE FÜR HEUTE », « JOSAN », « GEMEINT »,
//       « ZEIT », « FREI », « ABWESENDE », « ZU BEACHTEN », « FRAGE »…), sauf les sigles de qualification
//       (.ja-pille « 100 SI ») ; aucun emoji (🔊 🎤) dans la vue.
//  V9 : la page ne déroule plus 29 531 px : borne 8 000 px à 390 (après : ~4 900) ; le catalogue garde
//       toutes ses phrases dans le DOM et une recherche ouvre les domaines.
//  ROUGE sur afd5b1e51c, vert après.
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


async function oeffne(dunkel) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  for (let n = 0; n < 480 && !(await page.locator("[data-view=assistent]").count()); n++) {
    const p = page.getByText("Administrator", { exact: true }).first();
    if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  const ist = await page.evaluate(`import("/src/data/backendFlag.js").then((m) => { m._readFromFuerBank(${JSON.stringify(KARTE)}); const z = m.konfigZuletzt() || {};
    return "{\\n" + Object.keys(z).sort().map((k) => JSON.stringify(k) + ": " + JSON.stringify(z[k])).join(",\\n") + "\\n}"; })`);
  expect(md5(ist), "carte de prod dans la page").toBe(md5(form(KARTE)));
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector("[data-view=assistent]").click());
  await page.waitForSelector('[data-anker="katalog"]', { timeout: 60000 });
  await page.waitForTimeout(2500);
  return { ctx, page };
}

describe("M13 · audit Assistent — V8 sans capitales ni emoji, V9 page courte", () => {
  for (const dunkel of [false, true]) {
    it(`390 ${dunkel ? "sombre" : "clair"}`, async () => {
      const { ctx, page } = await oeffne(dunkel);
      const r = await page.evaluate(() => {
        const zone = [document.querySelector('[data-anker="assistent.tor"]'), document.querySelector('[data-anker="katalog.tor"]')].filter(Boolean);
        const gross = [], emo = [];
        for (const z of zone) {
          for (const e of z.querySelectorAll("*")) {
            if (!e.checkVisibility()) continue;
            if (getComputedStyle(e).textTransform === "uppercase" && e.textContent.trim() && !e.closest(".ja-pille")) gross.push(e.className + " «" + e.textContent.trim().slice(0, 30) + "»");
          }
          const w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT); let n;
          while ((n = w.nextNode())) if (/\p{Extended_Pictographic}/u.test(n.textContent) && n.parentElement.checkVisibility()) emo.push(n.textContent.trim().slice(0, 12));
        }
        return { zonen: zone.length, gross: [...new Set(gross)], emo: [...new Set(emo)], hoehe: document.documentElement.scrollHeight,
          saetze: document.querySelectorAll('[data-anker^="katalog-satz-"]').length };
      });
      expect(r.zonen, "assistent.tor et katalog.tor rendus").toBe(2);
      expect(r.gross, "aucun libellé en CAPITALES (hors sigles)").toEqual([]);
      expect(r.emo, "aucun emoji").toEqual([]);
      expect(r.hoehe, "hauteur de page à 390").toBeLessThanOrEqual(8000);
      expect(r.saetze, "le catalogue garde ses phrases").toBeGreaterThan(100);
      await page.fill('[data-anker="katalog-suche"]', "Monat");
      await page.waitForTimeout(600);
      const offen = await page.evaluate(() => [...document.querySelectorAll('[data-anker^="katalog-satz-"]')].filter((e) => e.checkVisibility()).length);
      expect(offen, "une recherche montre ses phrases").toBeGreaterThan(0);
      await ctx.close();
    }, 300000);
  }
  it("aucune requête hors de 127.0.0.1", () => { expect(fremd).toEqual([]); });
});
