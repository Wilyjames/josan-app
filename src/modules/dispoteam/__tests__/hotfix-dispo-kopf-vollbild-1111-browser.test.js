// ============================================================
//  11.11.2026 · HOTFIX « bouton Team de la barre du haut → Team en VOLLBILD » (ordre de Wilfrid).
//  Fenêtre A.hotfix-dispo. Banc NAVIGATEUR (Chromium + vite, monde local ?dev=dispo&welt=komm, Geschäftsführung ;
//  aucun réseau hors 127.0.0.1). Rouge sur eadc4e6a19 : après un « Zurück » plus tôt dans la session (choix « aus »),
//  le clic sur [data-anker="dispoteam.kopf"] ouvrait Team SANS le plein écran.
//  Attendu : bureau (1440×900, iPad paysage 1180×820) — le clic ouvre Team ET le Vollbild ; « Zurück » ramène à l'écran
//  d'où l'on vient et rend le choix de session d'avant ; téléphone — inchangé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

async function bureau(w, h, opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...opt });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Geschäftsführung", { exact: true }).first().click();
  await page.waitForSelector('[data-anker="dispoteam.kopf"]', { state: "attached", timeout: 90000 });
  await page.waitForTimeout(800);
  return page;
}
const zustand = (page) => page.evaluate(() => ({
  team: !!document.querySelector("#komm-maquette"),
  voll: document.documentElement.hasAttribute("data-komm-voll"),
  zurueck: !!document.querySelector('[data-anker="team.vollbild.zurueck"]'),
  pfad: location.pathname,
  wahl: sessionStorage.getItem("komm.team.vollbild"),
}));

for (const [name, w, h] of [["bureau 1440×900", 1440, 900], ["iPad paysage 1180×820", 1180, 820]]) {
  describe(`HOTFIX bouton Team → Vollbild · ${name}`, () => {
    it("un clic sur dispoteam.kopf ouvre Team en Vollbild, même après un « Zurück » plus tôt ; « Zurück » ramène à l'écran d'avant", async () => {
      const page = await bureau(w, h);
      const vor = await zustand(page);
      expect(vor.team, "départ : un autre écran que Team").toBe(false);
      await page.evaluate(() => sessionStorage.setItem("komm.team.vollbild", "aus"));   // l'utilisateur avait quitté le Vollbild plus tôt
      await page.click('[data-anker="dispoteam.kopf"]');
      await page.waitForSelector("#komm-maquette #rail", { state: "attached", timeout: 90000 });
      await page.waitForTimeout(500);
      const im = await zustand(page);
      expect(im.team, "Team ouvert").toBe(true);
      expect(im.voll, "Vollbild actif en un seul geste").toBe(true);
      expect(im.zurueck, "la sortie « Zurück » est là").toBe(true);
      const kopfSichtbar = await page.evaluate(() => { const e = document.querySelector('[data-anker="dispoteam.kopf"]'); return !!e && e.getBoundingClientRect().width > 0; });
      expect(kopfSichtbar, "la Kopfleiste est masquée en Vollbild").toBe(false);
      await page.click('[data-anker="team.vollbild.zurueck"]');
      await page.waitForTimeout(600);
      const nach = await zustand(page);
      expect(nach.team, "« Zurück » quitte Team").toBe(false);
      expect(nach.voll).toBe(false);
      expect(nach.pfad, "retour à l'écran d'où l'on vient").toBe(vor.pfad);
      expect(nach.wahl, "le choix de session d'avant est rendu (le menu latéral ne change pas)").toBe("aus");
      // Le menu latéral : inchangé — avec « aus », Team s'ouvre sans Vollbild.
      await page.evaluate(() => document.querySelector('[data-view="showroom"]').click());
      await page.waitForSelector("#komm-maquette #rail", { state: "attached", timeout: 90000 });
      await page.waitForTimeout(400);
      expect((await zustand(page)).voll, "menu latéral : comportement d'avant").toBe(false);
      // Déjà sur Team, sans Vollbild : le clic Kopf l'active sur place ; « Zurück » le quitte et reste sur Team.
      await page.evaluate(() => document.querySelector('[data-anker="dispoteam.kopf"]').click());
      await page.waitForTimeout(400);
      expect((await zustand(page)).voll, "sur Team : le clic Kopf active le Vollbild").toBe(true);
      await page.click('[data-anker="team.vollbild.zurueck"]');
      await page.waitForTimeout(400);
      const fin = await zustand(page);
      expect(fin.team).toBe(true);
      expect(fin.voll).toBe(false);
      await page.context().close();
    }, 240000);
  });
}

describe("HOTFIX bouton Team → Vollbild · téléphone 390×844", () => {
  it("au téléphone, le clic Kopf garde le comportement d'avant (pas d'écriture du choix, pas de retour)", async () => {
    const page = await bureau(390, 844, { isMobile: true, hasTouch: true });
    await page.evaluate(() => sessionStorage.setItem("komm.team.vollbild", "aus"));
    const da = await page.evaluate(() => { const e = document.querySelector('[data-anker="dispoteam.kopf"]'); if (!e) return false; e.click(); return true; });
    expect(da).toBe(true);
    await page.waitForSelector("#komm-maquette #rail", { state: "attached", timeout: 90000 });
    await page.waitForTimeout(400);
    const z = await zustand(page);
    expect(z.team).toBe(true);
    expect(z.wahl, "au téléphone, le clic n'écrit pas le choix de session").toBe("aus");
    expect(z.voll, "au téléphone, Team est plein écran comme avant (HOTFIX 10.11)").toBe(true);
    await page.context().close();
  }, 240000);
});
