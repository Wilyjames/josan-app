// ============================================================
//  REVUE dispoteam (11.11.2026) — l'ANCIENNE fenêtre (DispoTeamPanel / DispoGruppe) au NAVIGATEUR (Chromium, Vite),
//  scène browser/alt.jsx (mode démo, données inventées, aucun réseau hors 127.0.0.1). La prod ne l'ouvre plus
//  (DispoTeamKopf.jsx) ; rien n'est retiré, les fautes sont corrigées :
//   B2  un envoi raté (« erneut senden ») disparaissait quand on changeait de fil puis revenait ;
//   B5  la citation d'un message retiré montrait encore son texte (1:1 et groupe) ;
//   B8  la barre de réactions ouverte (appui long / clic droit) restait ouverte — et plusieurs à la fois ;
//   B13 le groupe ramenait en bas à chaque nouveau message, même quand on lisait plus haut.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/rev-dispoteam-1111/browser/alt.html";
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

async function oeffnen(param = "", breite = 1280, hoehe = 820) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE + "?" + param);
  await page.waitForSelector('[data-anker="dispoteam.fenster"]', { timeout: 90000 });
  return page;
}

describe("Revue dispoteam · ancienne fenêtre", () => {
  it("B2 · un envoi raté reste dans SON fil quand on change de fil et qu'on revient", async () => {
    const page = await oeffnen();
    await page.waitForSelector(".dt-ta");
    await page.evaluate(() => window.__bank.sendenScheitert(true));
    await page.fill(".dt-ta", "Bitte Schichtliste prüfen");
    await page.press(".dt-ta", "Enter");
    await page.waitForSelector('[data-haken="fehler"]', { timeout: 10000 });
    await page.click('[data-anker="dispoteam.kollege.clara.conrad@example.test"]');
    await warten(600);
    expect(await page.locator('[data-haken="fehler"]').count(), "le fil de Clara n'a pas l'envoi raté de Ben").toBe(0);
    await page.click('[data-anker="dispoteam.kollege.ben.bauer@example.test"]');
    await warten(600);
    expect(await page.locator('[data-haken="fehler"]').count(), "de retour chez Ben : l'envoi raté est encore là").toBe(1);
    expect(await page.locator(".dt-faden").innerText()).toContain("Bitte Schichtliste prüfen");
    // et « erneut senden » marche encore : le réseau revient, le message part, la marque disparaît
    await page.evaluate(() => window.__bank.sendenScheitert(false));
    await page.click(".dt-nochmal");
    await page.waitForFunction(() => !document.querySelector('[data-haken="fehler"]'), null, { timeout: 10000 });
    await page.waitForFunction(() => window.__bank.liste.some((m) => m.text === "Bitte Schichtliste prüfen"), null, { timeout: 10000 }).catch(() => {});
    expect(await page.evaluate(() => window.__bank.liste.map((m) => m.text)), "le message est parti").toContain("Bitte Schichtliste prüfen");
    await page.close();
  }, 120000);

  it("B5 · 1:1 — la citation d'un message retiré ne montre plus son texte", async () => {
    const page = await oeffnen();
    await page.waitForSelector('[data-anker="dispoteam.zitat.z1"]');
    const t = await page.locator('[data-anker="dispoteam.zitat.z1"]').innerText();
    expect(t).toContain("Nachricht zurückgenommen");
    expect(t).not.toContain("4711");
    await page.close();
  }, 120000);

  it("B5 · groupe — la citation d'un message retiré ne montre plus son texte (ni dans la page)", async () => {
    const page = await oeffnen("start=gruppe");
    await page.waitForSelector('[data-anker="dispoteam.zitat.g0"]', { timeout: 20000 });
    expect(await page.locator('[data-anker="dispoteam.zitat.g0"]').innerText()).toContain("Nachricht zurückgenommen");
    expect(await page.evaluate(() => document.body.innerText.includes("geheim123"))).toBe(false);
    await page.close();
  }, 120000);

  it("B8 · la barre de réactions ouverte se referme au toucher ailleurs dans le fil, et une seule est ouverte", async () => {
    const page = await oeffnen();
    await page.waitForSelector('[data-msg-id="z3"] .dt-blase');
    await page.click('[data-msg-id="z3"] .dt-blase', { button: "right" });
    await warten(200);
    expect(await page.locator('[data-msg-id="z3"].dt-leiste-an').count(), "témoin : ouverte").toBe(1);
    await page.click('[data-msg-id="z2"] .dt-blase', { button: "right" });
    await warten(200);
    expect(await page.locator(".dt-msg.dt-leiste-an").count(), "une seule barre ouverte").toBe(1);
    const box = await page.locator(".dt-faden").boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + 8);
    await warten(200);
    expect(await page.locator(".dt-msg.dt-leiste-an").count(), "toucher ailleurs referme").toBe(0);
    await page.close();
  }, 120000);

  it("B13 · groupe : qui lit plus haut n'est pas ramené en bas par un nouveau message ; en bas, on suit", async () => {
    const page = await oeffnen("start=gruppe", 1280, 700);
    await page.waitForSelector('[data-msg-id="g60"]', { timeout: 20000 });
    await warten(500);
    await page.evaluate(() => { const f = document.querySelector(".dt-faden"); f.scrollTop = 0; f.dispatchEvent(new Event("scroll")); });
    await warten(300);
    await page.evaluate(() => window.__bank.gruppeNeu("n1"));
    await page.waitForSelector('[data-msg-id="n1"]', { timeout: 10000 });
    await warten(500);
    expect(await page.evaluate(() => document.querySelector(".dt-faden").scrollTop), "on lisait en haut : on y reste").toBeLessThan(50);
    // témoin : en bas, un nouveau message est suivi
    await page.evaluate(() => { const f = document.querySelector(".dt-faden"); f.scrollTop = f.scrollHeight; f.dispatchEvent(new Event("scroll")); });
    await warten(300);
    await page.evaluate(() => window.__bank.gruppeNeu("n2"));
    await page.waitForSelector('[data-msg-id="n2"]', { timeout: 10000 });
    await warten(500);
    expect(await page.evaluate(() => { const f = document.querySelector(".dt-faden"); return f.scrollHeight - f.scrollTop - f.clientHeight; })).toBeLessThan(80);
    await page.close();
    expect(fremd).toEqual([]);
  }, 120000);
});
