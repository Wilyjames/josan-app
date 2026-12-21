// BANC (vert sur la prod 145305cc56, la faute est corrigée) : dans Team, un message plus long que la limite du serveur part COUPÉ sans un mot (Ganzes Team : 4100 signes tapés, 4000 envoyés) ; dans « Alle Mitarbeiter » (> 2000) la touche Entrée ne fait rien, sans message — à verdir par la correction dans src/modules/dispoteam/komm/KommTeam.jsx (l. 234 : `maxLength={bearbeitenMax}` sur la zone de saisie ; l. 827 et 835 : un avertissement au lieu de `return false` muet)
// ============================================================
//  PARCOURS 017 (11.11.2026) · Teamleiter · Team / Chat — banc NAVIGATEUR (Chromium, Vite),
//  scène browser/bank.jsx (écran Team réel, mode démo, aucun réseau hors 127.0.0.1).
//  Vu dans l'app (monde de banc local, compte teamleiter, 390×844) : 6004 signes collés dans
//  « Ganzes Team » → le destinataire lit 4000 signes, la fin a disparu (gruppe.js:152
//  `clean(text).slice(0, 4000)`), aucun avertissement ; la zone de saisie n'a pas de maxLength
//  alors que la modification d'un message, elle, connaît la borne (« Text zu lang »).
//  La règle jugée : ce qui part est EXACTEMENT ce que la zone de saisie montrait, ou rien ne
//  part, un avertissement s'affiche et le texte reste dans la zone. Données ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/preuves-1111/p017-browser/bank.html";
let server, browser, basis;
const fremd = [];
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

describe("Parcours 017 · Team : un texte trop long n'est jamais coupé en silence", () => {
  it("① « Ganzes Team », 4100 signes tapés : ce qui part = ce que montrait la zone, sinon avertissement et texte gardé", async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
    await page.goto(basis + SEITE);
    await page.waitForSelector('[data-anker="team.chat"]', { timeout: 90000 });
    await page.locator(".row").filter({ hasText: /^Ganzes Team/ }).first().click();
    const ta = page.locator("textarea#text");
    await ta.waitFor({ timeout: 10000 });
    await ta.fill("Lagebericht " + "x".repeat(4088));   // 4100 signes
    const gezeigt = await ta.inputValue();
    await ta.press("Enter");
    await warten(2500);
    const gesendet = await page.evaluate(() => window.__bank.gruppeLetzte());
    const toasts = await page.evaluate(() => window.__bank.toasts.slice());
    const bleibt = await ta.inputValue();
    if (gesendet == null) {
      expect(toasts.length, "rien n'est parti : un avertissement doit le dire").toBeGreaterThan(0);
      expect(bleibt, "rien n'est parti : le texte reste dans la zone").toBe(gezeigt);
    } else {
      expect(gesendet.length, "signes envoyés / signes montrés").toBe(gezeigt.trim().length);
      expect(gesendet).toBe(gezeigt.trim());
    }
    await page.close();
    expect(fremd).toEqual([]);
  }, 120000);
});
