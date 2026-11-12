// ============================================================
//  11.11.2026 · HOTFIX « Team s'ouvre AVEC LA BARRE DE RUBRIQUES CACHÉE » (ordre de le propriétaire, capture au bureau,
//  josan-cockpit.de, profil Dispo, Team ouvert : « quand on ouvre Team, version desktop, version Dispo, ça s'ouvre
//  avec les menus cachés », en montrant la barre du haut de Team : « je parle de CE menu »).
//  CE MENU : la barre de rubriques de Team (#rail) — Chats, Meldungen, Postfach, Aufgaben, Anträge, Anforderung, Anfragen.
//  Banc NAVIGATEUR (Chromium + vite, monde local ?dev=dispo&welt=komm, Geschäftsführung ; aucun réseau hors 127.0.0.1),
//  sur le modèle de hotfix-dispo-standard-1111-browser.test.js. 1440×900, 1180×820 (bureau et tablette) et 390×844 (téléphone).
//
//  ROUGE sur la base 9a67ffc849 : au bureau et sur tablette Team s'ouvrait data-kopf="auf" (barre de rubriques TOUJOURS
//  visible), le choix était gardé d'une ouverture à l'autre (localStorage komm.team.kopf), le chevron près de « Chats »
//  ne faisait que 40 px de haut et, replié, sa pastille ne portait RIEN (railFest : la somme des non-lus du rail était
//  comptée nulle au bureau).
//  ATTENDU : barre repliée à CHAQUE ouverture (bureau et tablette), un seul geste nommé la rend et la recache, le geste
//  porte la somme des non-lus cachés, rien n'est gardé d'une ouverture à l'autre ; clavier et lecture d'écran ; clair et
//  sombre ; TÉLÉPHONE INCHANGÉ (replié à l'ouverture comme avant, choix toujours gardé par appareil) ; Vollbild inchangé.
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

const KNOPF = '#left>.lh [data-anker^="team.kopf.umschalten."]';

async function seite(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Geschäftsführung", { exact: true }).first().click();
  await page.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 90000 });
  return page;
}
const teamOeffnen = async (page) => {
  await page.evaluate(() => document.querySelector('[data-view="showroom"]').click());
  await page.waitForSelector("#komm-maquette #app", { state: "attached", timeout: 90000 });
  await page.waitForTimeout(900);
};
// Quitter Team vers le premier autre écran du menu latéral (montré par « Zurück »).
const woanders = async (page) => {
  await page.evaluate(() => { const z = document.querySelector('[data-anker="team.vollbild.zurueck"]'); if (z) z.click(); });
  await page.waitForTimeout(300);
  await page.evaluate(() => { const v = [...document.querySelectorAll(".side [data-view]")].find((e) => e.getAttribute("data-view") !== "showroom"); v.click(); });
  await page.waitForFunction(() => !document.querySelector("#komm-maquette #app"), null, { timeout: 30000 });
  await page.waitForTimeout(300);
};

const etat = (page) => page.evaluate((sel) => {
  const app = document.querySelector("#komm-maquette #app");
  const rail = document.querySelector("#komm-maquette #rail");
  const k = document.querySelector(sel);
  const kb = k && k.getBoundingClientRect();
  const z = k && k.querySelector('[data-anker="team.kopf.zahl"]');
  const arch = document.querySelector("#clist>.arch small");
  return {
    kopf: app && app.getAttribute("data-kopf"),
    railVu: !!(rail && rail.getClientRects().length),
    suchVu: !!(document.querySelector("#komm-maquette #left .search") || {}).getClientRects?.().length,
    voll: document.documentElement.hasAttribute("data-komm-voll"),
    zurueck: !!document.querySelector('[data-anker="team.vollbild.zurueck"]'),
    knopf: k ? { exp: k.getAttribute("aria-expanded"), lbl: k.getAttribute("aria-label") || "", ctrl: k.getAttribute("aria-controls") || "", w: Math.round(kb.width), h: Math.round(kb.height) } : null,
    zahl: z ? Number(z.textContent) : null,
    zahlFond: z ? getComputedStyle(z).backgroundColor : "",
    railSumme: [...document.querySelectorAll("#rail .rb .c")].reduce((a, e) => a + (Number(e.textContent) || 0), 0),
    archiv: arch ? Number(arch.textContent) || 0 : 0,
    gardé: localStorage.getItem("komm.team.kopf"),
  };
}, KNOPF);

// ---------------------------------------------------------------- bureau et tablette
for (const [nom, w, h] of [["bureau 1440×900", 1440, 900], ["tablette 1180×820", 1180, 820]]) {
  describe(`HOTFIX rubriques de Team · ${nom}`, () => {
    it("① la barre de rubriques est cachée à CHAQUE ouverture, sans mémoire d'une ouverture à l'autre", async () => {
      const page = await seite(w, h);
      await teamOeffnen(page);
      const a = await etat(page);
      expect(a.kopf, "à l'ouverture : bloc du haut replié").toBe("zu");
      expect(a.railVu, "à l'ouverture : la barre de rubriques est cachée").toBe(false);
      expect(a.voll, "le Vollbild de la prod est intact").toBe(true);
      expect(a.zurueck, "« Zurück » du Vollbild toujours en tête").toBe(true);
      expect(a.gardé, "rien n'est gardé au bureau").toBe(null);

      // le geste la montre ; on quitte Team et on revient : repliée de nouveau.
      await page.click(KNOPF); await page.waitForTimeout(400);
      expect((await etat(page)).railVu, "le geste montre la barre").toBe(true);
      expect((await etat(page)).gardé, "montrer la barre ne garde rien au bureau").toBe(null);
      await woanders(page);
      await teamOeffnen(page);
      expect((await etat(page)).railVu, "2ᵉ ouverture : cachée de nouveau").toBe(false);

      // un choix « auf » gardé par un ancien appareil ne l'emporte plus au bureau.
      await page.evaluate(() => localStorage.setItem("komm.team.kopf", "auf"));
      await woanders(page);
      await teamOeffnen(page);
      const c = await etat(page);
      expect(c.kopf, "un ancien « auf » gardé ne rouvre plus la barre").toBe("zu");
      expect(c.railVu).toBe(false);
      await page.context().close();
    }, 300000);

    it("② un seul geste nommé la montre et la recache ; il porte la somme des non-lus cachés", async () => {
      const page = await seite(w, h);
      await teamOeffnen(page);
      const a = await etat(page);
      expect(a.knopf, "le chevron près de « Chats » est là").not.toBe(null);
      expect(a.knopf.exp, "replié : aria-expanded=false").toBe("false");
      expect(a.knopf.ctrl, "aria-controls désigne la barre").toContain("rail");
      expect(a.knopf.h, "cible de la maison : 44 px au moins").toBeGreaterThanOrEqual(44);
      expect(a.knopf.w).toBeGreaterThanOrEqual(44);
      expect(a.knopf.lbl, "nommé pour la lecture d'écran").toMatch(/Bereiche (einblenden|ausblenden)/);

      // la somme : rien de perdu. On montre la barre pour lire les pastilles, on la recache, on compare.
      await page.click(KNOPF); await page.waitForTimeout(400);
      const o = await etat(page);
      expect(o.kopf, "montrée").toBe("auf");
      expect(o.railVu).toBe(true);
      expect(o.knopf.exp, "montrée : aria-expanded=true").toBe("true");
      expect(o.railSumme, "les pastilles du rail sont justes quand la barre est montrée").toBeGreaterThan(0);
      const attendu = o.railSumme + o.archiv;

      await page.click(KNOPF); await page.waitForTimeout(400);
      const f = await etat(page);
      expect(f.kopf, "un second geste la recache").toBe("zu");
      expect(f.railVu).toBe(false);
      expect(f.zahl, "la pastille du geste porte la somme des non-lus cachés").toBe(attendu);
      expect(f.knopf.lbl, "la somme est dite au lecteur d'écran").toContain(String(attendu));
      await page.context().close();
    }, 300000);

    it("③ clavier et lecture d'écran ; clair et sombre", async () => {
      const page = await seite(w, h);
      await teamOeffnen(page);
      // le geste est atteignable au clavier, avec un focus visible
      await page.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
      let trouve = false;
      for (let i = 0; i < 40 && !trouve; i += 1) {
        await page.keyboard.press("Tab");
        trouve = await page.evaluate((sel) => { const k = document.querySelector(sel); return !!k && document.activeElement === k; }, KNOPF);
      }
      expect(trouve, "le geste est atteint au clavier, dans l'ordre de la page").toBe(true);
      const sicht = await page.evaluate((sel) => { const k = document.querySelector(sel); const s = getComputedStyle(k); return { fv: k.matches(":focus-visible"), outline: s.outlineStyle + " " + s.outlineWidth, ombre: s.boxShadow }; }, KNOPF);
      expect(sicht.fv, "focus visible au clavier").toBe(true);
      expect(sicht.outline !== "none 0px" || sicht.ombre !== "none", "le focus se voit (contour ou ombre)").toBe(true);
      await page.keyboard.press("Enter"); await page.waitForTimeout(400);
      expect((await etat(page)).railVu, "Entrée montre la barre").toBe(true);
      await page.keyboard.press("Enter"); await page.waitForTimeout(400);
      expect((await etat(page)).railVu, "Entrée la recache").toBe(false);

      // sombre : le geste et sa pastille restent peints (fond opaque), la barre reste cachée à l'ouverture
      for (const theme of ["dark", "light"]) {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await page.waitForTimeout(250);
        const e = await etat(page);
        expect(e.railVu, `${theme} : barre cachée`).toBe(false);
        expect(e.knopf.h, `${theme} : cible de 44`).toBeGreaterThanOrEqual(44);
        expect(e.zahlFond, `${theme} : la pastille de la somme est peinte`).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
      }
      await page.context().close();
    }, 300000);
  });
}

// ---------------------------------------------------------------- téléphone : INCHANGÉ
describe("HOTFIX rubriques de Team · téléphone 390×844 : inchangé", () => {
  it("replié à l'ouverture comme avant, et le choix reste gardé par appareil", async () => {
    const page = await seite(390, 844);
    await teamOeffnen(page);
    const a = await etat(page);
    expect(a.kopf, "téléphone : replié à l'ouverture, comme avant le hotfix").toBe("zu");
    expect(a.railVu).toBe(false);
    expect(a.gardé, "rien de gardé tant qu'on n'a rien choisi").toBe(null);
    expect(a.zahl, "la pastille du geste porte déjà la somme (comportement de prod)").toBeGreaterThan(0);

    await page.click(KNOPF); await page.waitForTimeout(400);
    const o = await etat(page);
    expect(o.railVu, "le geste montre la barre").toBe(true);
    expect(o.gardé, "téléphone : le choix est gardé par appareil, comme avant").toBe("auf");

    await woanders(page);
    await teamOeffnen(page);
    expect((await etat(page)).railVu, "téléphone : le choix gardé l'emporte à la réouverture, comme avant").toBe(true);
    await page.context().close();
  }, 300000);
});
