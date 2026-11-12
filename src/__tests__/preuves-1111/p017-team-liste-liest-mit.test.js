// BANC (vert sur la prod 145305cc56, la faute est corrigée) : au téléphone, la LISTE des chats de Team marque « gelesen » les messages de « Ganzes Team » et du dernier fil 1:1 ouvert, sans que le fil soit ouvert (pas de pastille, l'expéditeur voit « lu ») — à verdir par la correction dans src/modules/dispoteam/komm/KommTeam.jsx (l. 768, 778, 783 : la garde `(ansicht === "thread" || !mobil)` de la l. 787)
// ============================================================
//  PARCOURS 017 (11.11.2026) · Teamleiter · Team / Chat — banc NAVIGATEUR (Chromium, Vite).
//  L'écran Team réel (TeamChat → KommTeam) monté en mode démo (browser/bank.jsx), données
//  ERFUNDEN, AUCUN réseau hors 127.0.0.1 (toute autre requête est coupée et comptée).
//  Vu dans l'app (monde de banc local, compte teamleiter, 390×844) : l'Einsatzleiter écrit dans
//  « Ganzes Team » pendant que le Teamleiter regarde la liste → `dispo_gruppe_vermerken(gelesen)`
//  part en < 10 s, la ligne n'a jamais de pastille ; même chose pour un message direct reçu
//  après « Zurück » (readBy contient le Teamleiter).
//  ① / ② ROUGES aujourd'hui ; ③ / ④ témoins (le fil OUVERT se lit toujours) VERTS avant et après.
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

async function oeffnen(telefon = true) {
  const ctx = await browser.newContext(telefon ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE);
  await page.waitForSelector('[data-anker="team.chat"]', { timeout: 90000 });
  await warten(1500);
  return page;
}
const listeSichtbar = (page) => page.evaluate(() => { const b = [...document.querySelectorAll(".row")].find((x) => /^Ganzes Team/.test(x.innerText.trim())); const r = b && b.getBoundingClientRect(); return !!r && r.width > 0 && r.left >= 0 && r.left < window.innerWidth; });
const zeile = (page, re) => page.locator(".row").filter({ hasText: re }).first();

describe("Parcours 017 · la liste ne lit pas à la place du Teamleiter", () => {
  it("① téléphone, LISTE affichée : un message de l'Einsatzleiter dans « Ganzes Team » reste NON LU", async () => {
    const page = await oeffnen(true);
    expect(await listeSichtbar(page), "la liste des chats est à l'écran").toBe(true);
    await page.evaluate(() => window.__bank.elGruppe("g-neu", "Wer übernimmt Tor 5?"));
    await warten(3000);
    expect(await listeSichtbar(page), "toujours la liste, aucun fil ouvert").toBe(true);
    expect(await page.evaluate(() => window.__bank.gruppeGelesen("g-neu")), "vermerk « gelesen » du Teamleiter posé sans fil ouvert").toBe(false);
    expect(await zeile(page, /^Ganzes Team/).locator(".badge").count(), "la ligne « Ganzes Team » porte la pastille du non-lu").toBe(1);
    await page.context().close();
  }, 120000);

  it("② téléphone : fil 1:1 ouvert puis « Zurück » ; le message direct qui arrive ensuite reste NON LU", async () => {
    const page = await oeffnen(true);
    await zeile(page, /Egon Einsatz/).click();
    await page.waitForSelector("#chead", { timeout: 10000 });
    await page.locator("#chead button[aria-label=Zurück]").click();
    await warten(800);
    expect(await listeSichtbar(page), "retour à la liste").toBe(true);
    await page.evaluate(() => window.__bank.elDm("d-neu", "Bitte kurz zurückrufen."));
    await warten(3000);
    expect(await page.evaluate(() => window.__bank.dmGelesen("d-neu")), "readBy contient le Teamleiter alors qu'il regarde la liste").toBe(false);
    expect(await zeile(page, /Egon Einsatz/).locator(".badge").count(), "la ligne du collègue porte la pastille").toBe(1);
    await page.context().close();
  }, 120000);

  it("③ témoin : téléphone, fil « Ganzes Team » OUVERT → le message est lu", async () => {
    const page = await oeffnen(true);
    await zeile(page, /^Ganzes Team/).click();
    await page.waitForSelector("#chead", { timeout: 10000 });
    await page.evaluate(() => window.__bank.elGruppe("g-auf", "Schlüssel liegt im Container."));
    await warten(3000);
    expect(await page.evaluate(() => window.__bank.gruppeGelesen("g-auf"))).toBe(true);
    await page.context().close();
  }, 120000);

  it("④ témoin : bureau (deux colonnes), « Ganzes Team » ouvert à droite → le message est lu", async () => {
    const page = await oeffnen(false);
    await zeile(page, /^Ganzes Team/).click();
    await warten(800);
    await page.evaluate(() => window.__bank.elGruppe("g-pc", "Kran ab 8 Uhr frei."));
    await warten(3000);
    expect(await page.evaluate(() => window.__bank.gruppeGelesen("g-pc"))).toBe(true);
    await page.context().close();
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 120000);
});
