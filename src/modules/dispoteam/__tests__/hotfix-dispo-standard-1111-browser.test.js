// ============================================================
//  11.11.2026 · HOTFIX « Team Dispo s'ouvre DE FAÇON STANDARD menu caché » (ordre de le propriétaire 14:55Z, fenêtre A.hotfix-dispo).
//  Remplace le banc hotfix-dispo-kopf-vollbild-1111 (le Vollbild n'est plus propre au bouton du haut : il vaut pour TOUTE entrée).
//  Banc NAVIGATEUR (Chromium + vite, monde local ?dev=dispo&welt=komm, Geschäftsführung ; aucun réseau hors 127.0.0.1).
//  Rouge sur 5f5420910f : après un « Zurück », Team se rouvrait menus visibles (choix gardé en sessionStorage) par le menu
//  latéral, la bande (« Team & Nachrichten » / cartes : dispoteam:oeffnen) et le lien profond.
//  Attendu : chaque entrée ouvre Team en Vollbild ; « Zurück » montre les menus pour CETTE ouverture seulement.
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

async function start(w, h, opt = {}) {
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
  team: !!document.querySelector("#komm-maquette #rail"),
  voll: document.documentElement.hasAttribute("data-komm-voll"),
  zurueck: !!document.querySelector('[data-anker="team.vollbild.zurueck"]'),
  pfad: location.pathname,
}));
const teamDa = async (page) => { await page.waitForSelector("#komm-maquette #rail", { state: "attached", timeout: 90000 }); await page.waitForTimeout(500); };
// Quitter Team par le menu latéral (visible une fois les menus montrés), vers le premier autre écran.
const woanders = async (page) => {
  await page.evaluate(() => { const v = [...document.querySelectorAll(".side [data-view]")].find((e) => e.getAttribute("data-view") !== "showroom"); v.click(); });
  await page.waitForFunction(() => !document.querySelector("#komm-maquette #rail"), null, { timeout: 30000 });
  await page.waitForTimeout(300);
};
const ENTREES = {
  "menu latéral": (page) => page.evaluate(() => document.querySelector('.side [data-view="showroom"]').click()),
  "bouton Team du haut": (page) => page.click('[data-anker="dispoteam.kopf"]'),
  "« Team & Nachrichten » (dispoteam:oeffnen)": (page) => page.evaluate(() => window.dispatchEvent(new CustomEvent("dispoteam:oeffnen", { detail: { email: "" } }))),
  "carte de personne (dispoteam:oeffnen + adresse)": (page) => page.evaluate(() => window.dispatchEvent(new CustomEvent("dispoteam:oeffnen", { detail: { email: "kollege@example.test" } }))),
};

for (const [name, w, h] of [["bureau 1440×900", 1440, 900], ["iPad paysage 1180×820", 1180, 820]]) {
  describe(`HOTFIX Team standard menu caché · ${name}`, () => {
    it("chaque entrée ouvre Team en Vollbild ; « Zurück » montre les menus pour cette ouverture seulement", async () => {
      const page = await start(w, h);
      expect((await zustand(page)).team, "départ : un autre écran").toBe(false);
      let teamPfad = "";
      for (const [entree, oeffnen] of Object.entries(ENTREES)) {
        await oeffnen(page);
        await teamDa(page);
        const z = await zustand(page);
        expect(z.voll, `${entree} : Vollbild (menu caché) à l'ouverture`).toBe(true);
        expect(z.zurueck, `${entree} : « Zurück » en tête`).toBe(true);
        teamPfad = z.pfad;
        await page.click('[data-anker="team.vollbild.zurueck"]');
        await page.waitForTimeout(400);
        const m = await zustand(page);
        expect(m.voll, `${entree} : « Zurück » montre les menus`).toBe(false);
        expect(m.team, `${entree} : on reste sur Team`).toBe(true);
        await woanders(page);
      }
      // Échap montre aussi les menus ; puis l'adresse de Team (lien profond, Retour du navigateur) repart menu caché.
      await ENTREES["menu latéral"](page); await teamDa(page);
      await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur()); await page.keyboard.press("Escape"); await page.waitForTimeout(400);
      expect((await zustand(page)).voll, "Échap montre les menus").toBe(false);
      // Adresse de Team relue (lien / Retour du navigateur : popstate → ortAnwenden) — le monde dev ne garde pas l'adresse au rechargement.
      await woanders(page);
      await page.goBack();
      await teamDa(page);
      expect((await zustand(page)).voll, "adresse de Team (" + teamPfad + ") : Vollbild").toBe(true);
      await page.context().close();
    }, 300000);
  });
}

describe("HOTFIX Team standard menu caché · téléphone 390×844", () => {
  it("au téléphone, Team s'ouvre déjà en plein écran (comportement d'avant, inchangé)", async () => {
    const page = await start(390, 844, { isMobile: true, hasTouch: true });
    await page.evaluate(() => document.querySelector('[data-anker="dispoteam.kopf"]').click());
    await teamDa(page);
    expect((await zustand(page)).voll).toBe(true);
    await page.context().close();
  }, 240000);
});
