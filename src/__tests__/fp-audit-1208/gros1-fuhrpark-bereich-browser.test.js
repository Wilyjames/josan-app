// ============================================================
//  AUDIT gros-1 (08.12) — FuhrparkBereich.jsx, constats visibles, clé fuhrpark:audit_fix_1208.
//  Scène : buehne/fuhrpark-bereich.html (VRAI FuhrparkBereich, VRAIE feuille, démo, aucun réseau, DONNÉES INVENTÉES).
//  Chaque constat : AN corrigé, AUS l'écran d'hier. n°25 NON RETENU : ListenFilter dit déjà « Keine Treffer für … »
//  quand la recherche vide la liste des Ereignisse (capture avant/fzereignis-*) ; l'ajout aurait doublé le message.
//  BANC_BILDER=<dossier> : captures 440 / 1280, clair / sombre, AUS (avant) et AN (après).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/fp-audit-1208/buehne/fuhrpark-bereich.html";
const JETZT = "2026-12-08T11:00:00.000Z";   // horloge de la page figée (la scène date ses lignes autour du 08.12)
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

const oeffnen = async (view, { an = false, breite = 1280, dunkel = false } = {}) => {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 956 : 900 }, isMobile: mobil, hasTouch: mobil, locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: dunkel ? "dark" : "light" });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(JETZT));
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?view=${view}${an ? "&an=1" : ""}${dunkel ? "&dunkel=1" : ""}`);
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 60000 });
  await page.locator(".content .sec").first().waitFor({ timeout: 30000 });
  return { page, ctx, fehler };
};
const waehlen = async (page, label, option) => {
  await page.locator("label.lbl", { hasText: label }).locator(".jw-knopf").first().click();
  await page.getByRole("option", { name: option }).first().click();
};
const suchen = async (page, text) => { await page.locator(".lfilter-feld").first().fill(text); await page.waitForTimeout(400); };
const kostenFormular = async (page) => { await page.getByRole("button", { name: /Kfz-Kosten/ }).first().click(); await page.locator("[data-anker='fuhrpark-kfzkosten-erfassen']").waitFor(); };

describe("gros-1 · FuhrparkBereich (navigateur)", () => {
  it("n°1 Kfz-Kosten : changer de véhicule rend le lien à l'Ereignis (AN) ; AUS il reste", async () => {
    for (const an of [true, false]) {
      const { page, ctx, fehler } = await oeffnen("fzkosten", { an });
      await kostenFormular(page);
      await waehlen(page, "Fahrzeug", /XX-AB 101/);
      await waehlen(page, "Gehört zu Ereignis", /300/);
      await waehlen(page, "Fahrzeug", /XX-CD 202/);
      await waehlen(page, "Fahrzeug", /XX-AB 101/);
      const wert = await page.locator("label.lbl", { hasText: "Gehört zu Ereignis" }).locator(".jw-wert").innerText();
      await ctx.close();
      expect(fehler).toEqual([]);
      if (an) expect(wert).toMatch(/keinem Ereignis/); else expect(wert).toMatch(/300/);
    }
  }, 120000);

  it("n°22 Versicherung : « gekündigt » n'est plus vert (AN) ; AUS vert", async () => {
    for (const an of [true, false]) {
      const { page, ctx } = await oeffnen("fzversicherung", { an });
      const chip = page.locator("tr", { hasText: "V-200" }).locator(".kf-chip").first();
      const kl = await chip.getAttribute("class");
      const aktiv = await page.locator("tr", { hasText: "V-100" }).locator(".kf-chip").first().getAttribute("class");
      await ctx.close();
      expect(aktiv).toContain("gruen");
      if (an) expect(kl).toContain("rot"); else expect(kl).toContain("gruen");
    }
  }, 120000);

  it("n°35 + n°24 Protokolle : bouton fermé au TÜV expiré ; recherche sans procès-verbal → « keine Treffer » (AN) ; AUS la section disparaît", async () => {
    for (const an of [true, false]) {
      const { page, ctx } = await oeffnen("fzprotokoll", { an });
      const zu = await page.locator("[data-anker='fuhrpark-protokoll-unterschreiben'][data-id='fz-a']").isDisabled();
      const offenB = await page.locator("[data-anker='fuhrpark-protokoll-unterschreiben'][data-id='fz-b']").isDisabled();
      await suchen(page, "XX-AB");   // le véhicule A est trouvé, aucun de SES procès-verbaux : la section ne doit pas disparaître sans un mot
      const leer = await page.locator("[data-anker='fp.protokolle-keine-treffer']").count();
      const sektion = await page.locator("[data-anker='fp.protokolle']").count();
      await ctx.close();
      expect(offenB).toBe(false);
      expect(zu).toBe(an);
      expect(leer).toBe(an ? 1 : 0);
      expect(sektion).toBe(an ? 1 : 0);
    }
  }, 120000);

  it("n°23 ADAC : un double appui n'envoie qu'une écriture (AN)", async () => {
    const { page, ctx } = await oeffnen("fzadac", { an: true });
    await page.locator("[data-anker='fuhrpark-adac-bearbeiten'][data-id='fz-a']").click();
    await page.locator("label.lbl", { hasText: "ADAC-Nr." }).locator("input").fill("T-0009");
    await page.locator("[data-anker='fuhrpark-adac-speichern']").dblclick();
    await page.waitForTimeout(800);
    const ok = (await page.evaluate(() => window.__toasts)).filter((x) => /ADAC gespeichert/.test(x.t)).length;
    const err = (await page.evaluate(() => window.__toasts)).filter((x) => x.art === "err").length;
    await ctx.close();
    expect(ok).toBe(1);
    expect(err).toBe(0);
  }, 120000);
});

const BILDER = process.env.BANC_BILDER || "";
describe.skipIf(!BILDER)("gros-1 · captures 440 / 1280, clair / sombre, avant (AUS) / après (AN)", () => {
  for (const view of ["fzkosten", "fzversicherung", "fzprotokoll"]) {
    it(`capture ${view}`, async () => {
      for (const an of [false, true]) for (const breite of [440, 1280]) for (const dunkel of [false, true]) {
        const ordner = path.join(BILDER, an ? "apres" : "avant"); fs.mkdirSync(ordner, { recursive: true });
        const { page, ctx, fehler } = await oeffnen(view, { an, breite, dunkel });
        if (view === "fzkosten") { await kostenFormular(page); await waehlen(page, "Fahrzeug", /XX-AB 101/); }
        if (view === "fzprotokoll") await suchen(page, "XX-AB");
        await page.waitForTimeout(400);
        const quer = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        const name = `${view}-${breite}-${dunkel ? "dunkel" : "hell"}.png`;
        await page.screenshot({ path: path.join(ordner, name), fullPage: true });
        fs.appendFileSync(path.join(BILDER, "messung.txt"), `${an ? "apres" : "avant"}/${name} queruebersatz=${quer} fehler=${fehler.length ? fehler.join(" | ") : "-"}\n`);
        await ctx.close();
        if (an) expect(quer, `${name} : défilement horizontal`).toBeLessThanOrEqual(0);
      }
    }, 300000);
  }
});
