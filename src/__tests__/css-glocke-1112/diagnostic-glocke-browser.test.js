// Diagnostic jetable (W10-glocke) : quels boutons d'action le panneau offre-t-il, par profil ?
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });
describe("diagnostic glocke", () => {
  it("quels profils offrent quelles actions", async () => {
    let txt = "";
    for (const profil of ["Einsatzleitung"]) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
      const page = await ctx.newPage();
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); return r.abort(); });
      try {
        await page.goto(basis + "/?dev=dispo&welt=komm");
        await page.getByText(profil, { exact: true }).first().click({ timeout: 120000 });
        await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
        await page.waitForTimeout(1500);
        await page.evaluate(() => document.querySelector('[data-anker="schale-glocke-knopf"]')?.click());
        await page.waitForTimeout(1200);
        for (const onglet of ["Heute", "Woche", "Monat", "Alle"]) {
          await page.evaluate((o) => {
            const panel = document.querySelector('[data-anker="schale-glocke-panel"]');
            const b = [...panel.querySelectorAll("button")].find((e) => (e.textContent || "").trim() === o);
            if (b) b.click();
          }, onglet);
          await page.waitForTimeout(700);
          for (const breite of [1280, 1920]) {
            await page.setViewportSize({ width: breite, height: 900 });
            await page.waitForTimeout(400);
            const r = await page.evaluate(() => {
              const panel = document.querySelector('[data-anker="schale-glocke-panel"]');
              if (!panel) return { absent: true };
              const zone = (el, wo) => { const p = getComputedStyle(el, wo); if (!p || p.content === "none" || p.position !== "absolute") return null; const r = el.getBoundingClientRect(); const z = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; }; return { w: Math.max(r.width, (r.right - z(p.right)) - (r.left + z(p.left))), h: Math.max(r.height, (r.bottom - z(p.bottom)) - (r.top + z(p.top))) }; };
              const b = [];
              for (const el of panel.querySelectorAll('[data-anker^="glocke.aktion-"]')) {
                const rr = el.getBoundingClientRect();
                let w = rr.width, h = rr.height, par = "";
                for (const wo of ["::before", "::after"]) { const z = zone(el, wo); if (z && (z.h > h || z.w > w)) { w = Math.max(w, z.w); h = Math.max(h, z.h); par = wo; } }
                b.push(`${el.getAttribute("data-anker")} brut ${Math.round(rr.width)}x${rr.height.toFixed(1)}` + (par ? ` -> ${w.toFixed(1)}x${h.toFixed(1)} par ${par}` : ""));
              }
              return { actions: [...new Set([...panel.querySelectorAll('[data-anker^="glocke.aktion-"]')].map((e) => e.getAttribute("data-anker")))], b: [...new Set(b)].slice(0, 6) };
            });
            txt += `\n=== ${profil} · onglet ${onglet} · ${breite}px\n  actions : ${(r.actions || []).join(", ") || "AUCUNE"}\n  ` + (r.b || []).join("\n  ") + "\n";
          }
        }
      } catch (e) { txt += `\n=== ${profil}\n  ERREUR ${String(e.message || e).slice(0, 80)}\n`; }
      await ctx.close();
    }
    fs.writeFileSync(process.env.DIAG_OUT, txt);
    expect(true).toBe(true);
  }, 600000);
});
