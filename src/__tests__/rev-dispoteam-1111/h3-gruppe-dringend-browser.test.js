// ============================================================
//  REVUE dispoteam (11.11.2026) · F20-H3 — « Dringend » dans un groupe Team. Avant : le bouton n'était pas offert
//  (mod-dispoteam 8, parce que gruppenServer.senden n'avait pas d'argument dringend) ; rev-chat 6 (6ec991eb58)
//  l'ajoute (team_gruppe_dringend_senden, Verwalter seul). Attendu : le Verwalter du groupe a « Dringend »,
//  le message part dringend et sa bulle est marquée. Écran Team réel, mode démo (groupes demo de chat/gruppen.js,
//  où « moi » est Verwalter), aucun réseau. Données inventées.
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

describe("rev dispoteam F20-H3 · Dringend dans un groupe Team (Verwalter)", () => {
  it("le Verwalter a « Dringend » ; le message part dringend et sa bulle est marquée", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
    await page.goto(basis + "/src/__tests__/mod-dispoteam-1111/browser/bank.html");
    await page.waitForSelector('[data-anker="team.chat"]', { timeout: 90000 });
    await page.locator(".row").filter({ hasText: "Projekt Brückensanierung Nord" }).first().click();
    await page.waitForSelector("textarea#text", { timeout: 10000 });
    await page.waitForTimeout(800);
    expect(await page.locator("button.urgb").count(), "le bouton « Dringend » est offert au Verwalter").toBe(1);
    await page.click("button.urgb");
    await page.fill("textarea#text", "Kran steht still, bitte sofort melden");
    await page.press("textarea#text", "Enter");
    await page.waitForFunction(() => [...document.querySelectorAll(".bub.urgent")].some((b) => b.innerText.includes("Kran steht still")), null, { timeout: 10000 });
    await page.close();
    expect(fremd).toEqual([]);
  }, 120000);
});
