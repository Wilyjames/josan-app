// GARDIEN (plus « .rouge ») : cette faute est corrigée sur la tête du train express — le banc n'est plus là pour prouver
// le rouge mais pour empêcher le retour. Le rouge d'origine, chiffré, est gardé dans le commentaire ci-dessous et dans
// HOTFIX-TEAM-CSS/RAPPORT.md (branche de travail m2/hotfix-team-css-1111).
// ROUGE VOULU : au bureau, quitter le Vollbild de Team (« Zurück ») laisse au cadre la hauteur du plein écran (100 % de la fenêtre) alors qu'il commence 57 px plus bas : la page défile de 57 px, la saisie sort de l'écran, et la marge de 36 px du contenu revient de chaque côté — à verdir par HOTFIX-TEAM-CSS/3-dispoteam-rahmenhoehe-vollbild.patch (src/modules/dispoteam/komm/KommTeam.jsx, useResthoehe l. 411–412 : remesurer quand <html data-komm-voll> change)
// ============================================================
//  HOTFIX-TEAM-CSS-3 (le propriétaire, 11.11.2026 : « hotfix css Team dispo (computer et tel) c'est une catastrophe ») —
//  banc NAVIGATEUR (Chromium, Vite), scène browser/team.jsx (écran Team réel dans la coque, mode démo, aucun réseau).
//  Vu dans l'app (build de prod local, monde de banc, 1900×980, 9 profils sur 15) : après « Zurück », cadre = 316,57,1548×980,
//  hauteur du document 1037 pour une fenêtre de 980, zone de saisie à y = 978. Cause : useResthoehe (KommTeam.jsx) pose
//  la hauteur en style et ne remesure qu'au redimensionnement de la fenêtre.
//  La règle jugée : dans les deux modes, le bas du cadre Team = le bas de la fenêtre (± 1 px) et la page ne défile pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-team-css-1111/browser/team.html";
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

const mass = (page) => page.evaluate(() => { const b = document.querySelector("#komm-maquette").getBoundingClientRect(); const c = document.querySelector(".content").getBoundingClientRect();
  return { voll: document.documentElement.hasAttribute("data-komm-voll"), oben: Math.round(b.top), unten: Math.round(b.bottom), links: Math.round(b.left - c.left), rechts: Math.round(c.right - b.right), fenster: window.innerHeight, seite: document.documentElement.scrollHeight }; });

describe("HOTFIX-TEAM-CSS-3 · Team au bureau : le cadre tient dans la fenêtre, en Vollbild et hors Vollbild", () => {
  for (const [w, h] of [[1900, 980], [1440, 900]]) {
    it(`${w}×${h} : après « Zurück », puis après « Vollbild », le bas du cadre = le bas de la fenêtre`, async () => {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
      await page.goto(basis + SEITE);
      await page.locator('[data-anker="team.vollbild.zurueck"]').waitFor({ timeout: 90000 });
      const a = await mass(page);
      expect(a.voll, "témoin : au bureau, Team s'ouvre en Vollbild").toBe(true);
      expect(Math.abs(a.unten - a.fenster), "Vollbild à l'ouverture").toBeLessThanOrEqual(1);
      await page.locator('[data-anker="team.vollbild.zurueck"]').click();
      await page.locator('[data-anker="team.vollbild.an"]').waitFor({ timeout: 10000 });
      await page.waitForTimeout(300);
      const b = await mass(page);
      expect(b.voll).toBe(false);
      expect(b.oben, "témoin : hors Vollbild, la bande du Ressort est au-dessus de Team").toBeGreaterThan(20);
      expect(b.unten - b.fenster, `hors Vollbild : le cadre dépasse la fenêtre (bas ${b.unten}, fenêtre ${b.fenster})`).toBeLessThanOrEqual(1);
      expect(b.seite - b.fenster, "hors Vollbild : la page défile").toBeLessThanOrEqual(1);
      expect(b.links + b.rechts, "hors Vollbild : Team va d'un bord à l'autre du contenu (pas de marge revenue)").toBeLessThanOrEqual(2);
      await page.locator('[data-anker="team.vollbild.an"]').click();
      await page.locator('[data-anker="team.vollbild.zurueck"]').waitFor({ timeout: 10000 });
      await page.waitForTimeout(300);
      const c = await mass(page);
      expect(Math.abs(c.unten - c.fenster), `retour en Vollbild : bas du cadre ${c.unten}, fenêtre ${c.fenster}`).toBeLessThanOrEqual(1);
      await page.close();
      expect(fremd).toEqual([]);
    }, 120000);
  }
});
