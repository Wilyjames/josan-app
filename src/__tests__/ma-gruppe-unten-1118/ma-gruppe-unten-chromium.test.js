// ============================================================
//  18.11.2026 · 1129i (c) (M6) — la cloche MA ouvre bien le groupe, mais le fil démarrait en HAUT (messages anciens) :
//  TeamGruppe.jsx ne défilait jamais, alors que le fil à deux (TeamFil.jsx) défile jusqu'au dernier message.
//  Remède (retour au style prévu, sans clé) : la liste .mx-msgs défile d'elle-même jusqu'au dernier message, à
//  l'ouverture et à chaque nouveau message — la liste seule, pas la page (leçon MJ-T2, MaChatSchichten.jsx).
//  Banc NAVIGATEUR (Chromium, Vite), scène browser/gruppe.jsx (composant RÉEL, feuilles RÉELLES, 30 messages ERFUNDEN) :
//    ① à l'ouverture : la liste déborde (elle peut défiler) et elle est EN BAS ; le dernier message est visible dans la
//       liste ; la page, elle, n'a pas bougé ;
//    ② un nouveau message arrive : la liste est de nouveau en bas, il est visible.
//  Rouge sur f89a34820a (① scrollTop 0), vert avec. Rien ne sort de 127.0.0.1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/ma-gruppe-unten-1118/browser/gruppe.html";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

const lage = (page) => page.evaluate(() => {
  const b = document.querySelector('[data-anker="team.ma.gruppe"] .mx-msgs');
  const bms = b.querySelectorAll(".mx-bm"); const letzte = bms[bms.length - 1];
  const br = b.getBoundingClientRect(), lr = letzte.getBoundingClientRect();
  return { ueberlauf: b.scrollHeight - b.clientHeight, abstandUnten: Math.round(b.scrollHeight - b.clientHeight - b.scrollTop),
    letzteSichtbar: lr.top >= br.top - 1 && lr.bottom <= br.bottom + 1, letzteText: letzte.textContent, seite: window.scrollY, n: bms.length };
});

describe("MA › Team › groupe : le fil s'ouvre sur le dernier message (Chromium, composant réel)", () => {
  for (const [breite, hoehe] of [[390, 844], [1280, 800]]) {
    it(`${breite}×${hoehe} : ① ouverture en bas ; ② nouveau message, toujours en bas`, async () => {
      const page = await browser.newPage({ viewport: { width: breite, height: hoehe }, ...(breite < 700 ? { isMobile: true, hasTouch: true } : {}) });
      try {
        await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
        await page.goto(basis + SEITE);
        await page.waitForSelector('[data-anker="team.ma.gruppe"] .mx-msgs .mx-bm', { timeout: 90000 });
        await page.waitForTimeout(300);
        let m = await lage(page);
        expect(m.n, "les 30 messages").toBe(30);
        expect(m.ueberlauf, "la liste déborde (elle peut défiler)").toBeGreaterThan(200);
        expect(m.abstandUnten, "① à l'ouverture, la liste est en bas (px restants)").toBeLessThanOrEqual(2);
        expect(m.letzteSichtbar, `① le dernier message est visible (${m.letzteText})`).toBe(true);
        expect(m.seite, "la page n'a pas défilé").toBe(0);
        await page.evaluate(() => { const b = document.querySelector(".mx-msgs"); b.scrollTop = 0; window.__mehr(); });
        await page.waitForTimeout(300);
        m = await lage(page);
        expect(m.n, "31 messages").toBe(31);
        expect(m.abstandUnten, "② nouveau message : la liste est en bas").toBeLessThanOrEqual(2);
        expect(m.letzteSichtbar, `② le nouveau message est visible (${m.letzteText})`).toBe(true);
      } finally { await page.close(); }
    }, 300000);
  }
});
