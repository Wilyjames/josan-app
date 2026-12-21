// BANC (vert sur la prod 145305cc56, la faute est corrigée) : dans un groupe Team (et dans « Alle Mitarbeiter » au-delà de 2000 signes), un texte trop long + Entrée ne fait RIEN, sans un mot — à verdir par la correction dans src/modules/dispoteam/komm/KommTeam.jsx (l. 234 : `maxLength={bearbeitenMax}` ; l. 827 et 835 : avertissement au lieu de `if (!t) return false;` muet)
// ============================================================
//  PARCOURS 017 (11.11.2026) · Teamleiter · Team — banc NAVIGATEUR (scène browser/bank.jsx,
//  mode démo, aucun réseau hors 127.0.0.1). Vu dans l'app (monde de banc local) : « Alle
//  Mitarbeiter », 2404 signes, Entrée → aucune requête, aucun toast, le bouton reste actif.
//  Règle jugée : après Entrée, soit le texte est parti (zone vidée), soit un avertissement le dit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
const fremd = [];
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

describe("Parcours 017 · groupe Team : un texte trop long n'est jamais refusé en silence", () => {
  it("① 4100 signes + Entrée : le texte part, ou un avertissement s'affiche", async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
    await page.goto(basis + "/src/__tests__/preuves-1111/p017-browser/bank.html");
    await page.waitForSelector('[data-anker="team.chat"]', { timeout: 90000 });
    await page.locator(".row").filter({ hasText: /Brückensanierung/ }).first().click();
    const ta = page.locator("textarea#text");
    await ta.waitFor({ timeout: 10000 });
    await ta.fill("Abnahme " + "y".repeat(4092));
    await ta.press("Enter");
    await new Promise((r) => setTimeout(r, 2500));
    const leer = (await ta.inputValue()) === "";
    const toasts = await page.evaluate(() => window.__bank.toasts.length);
    expect(leer || toasts > 0, "ni envoyé ni averti : Entrée sans effet visible").toBe(true);
    await page.close();
    expect(fremd).toEqual([]);
  }, 120000);
});
