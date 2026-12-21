// ============================================================
//  M13 · 05.12.2026 · F3 de l'audit (décision M3 08:20Z) — « josan.vorwarnen » ALLUMÉ ET MUET.
//  Sous la carte de PROD EXACTE (fixtures/carte-prod-afd5b1e51c-0801.json, md5 vérifié dans la page) :
//  josan.vorwarnen = ein, planung:arbzg_streng = aus (la sorte ArbZG RESTE muette, ordre de la propriétaire).
//  Profil Geschäftsführung (chefin, visé par la sorte « Rückstand »). Une source présente : le registre des
//  écarts (cache react-query NK_QK, la même lecture que l'écran Abweichungen) avec UNE mesure en retard.
//  Attendu : la Lage porte au moins une ligne « Josan warnt vor » (data-art=rueckstand), aucune ligne ArbZG.
//  ROUGE sur afd5b1e51c : la coque ne passait aucune source → 0 ligne. Vert après (modules/assistent/vorwarnQuellen.js).
//  Aucune écriture : le registre n'est pas touché, seule la copie en mémoire de la page est posée.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { readFileSync } from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const KARTE = JSON.parse(readFileSync(path.join(HIER, "fixtures/carte-prod-afd5b1e51c-0801.json"), "utf8"));
const form = (m) => "{\n" + Object.keys(m).sort().map((k) => JSON.stringify(k) + ": " + JSON.stringify(m[k])).join(",\n") + "\n}";
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex").slice(0, 12);
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });


const NK = [{ id: "nk-m13-banc", erfasstAm: "2026-11-02T08:00:00Z", status: "offen", text: "Banc M13",
  massnahmen: [{ id: "m-1", art: "korrektur", text: "Banc", frist: "2026-11-20", verantwortlich: "qm" }] }];

describe("M13 · F3 josan.vorwarnen — la Lage parle quand une source est là", () => {
  it("Geschäftsführung, 1280 : ≥ 1 ligne Rückstand, 0 ligne ArbZG", async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
    const page = await ctx.newPage();
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
    await page.goto(basis + "/?dev=dispo&welt=komm");
    for (let n = 0; n < 480 && !(await page.locator("[data-view=lage]").count()); n++) {
      const p = page.getByText("Geschäftsführung", { exact: true }).first();
      if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(250);
    }
    const ist = await page.evaluate(`import("/src/data/backendFlag.js").then((m) => { m._readFromFuerBank(${JSON.stringify(KARTE)}); const z = m.konfigZuletzt() || {};
      return "{\\n" + Object.keys(z).sort().map((k) => JSON.stringify(k) + ": " + JSON.stringify(z[k])).join(",\\n") + "\\n}"; })`);
    expect(md5(ist), "carte de prod dans la page").toBe(md5(form(KARTE)));
    await page.evaluate(`Promise.all([import("/src/data/queryClient.js"), import("/src/lib/audit/nichtkonformitaeten.js")])
      .then(([q, r]) => { q.queryClient.setQueryData(r.NK_QK, ${JSON.stringify(NK)}); })`);
    const zeilen = async () => page.evaluate(() => ({
      rueckstand: document.querySelectorAll('[data-anker="lage.heute-zuerst.warnung"][data-art="rueckstand"]').length,
      arbzg: document.querySelectorAll('[data-anker="lage.heute-zuerst.warnung"][data-art="arbzg"]').length,
      text: [...document.querySelectorAll('[data-anker="lage.heute-zuerst.warnung"]')].map((e) => e.innerText.replace(/\s+/g, " ")).join(" | "),
    }));
    let r = null;
    for (let n = 0; n < 4; n++) {     // la Lage se redessine à l'entrée et à chaque minute : on y entre à nouveau
      for (const v of ["abweichungen", "lage"]) {
        await page.evaluate((x) => { const b = document.querySelector(`.side [data-view=${x}]`) || document.querySelector(`[data-view=${x}]`); if (b) b.click(); }, v);
        await page.waitForTimeout(1500);
      }
      r = await zeilen();
      if (r.rueckstand) break;
    }
    await ctx.close();
    expect(r.arbzg, "ArbZG reste muette (planung:arbzg_streng = aus)").toBe(0);
    expect(r.rueckstand, "au moins une ligne Josan warnt vor (Rückstand) — " + r.text).toBeGreaterThanOrEqual(1);
  }, 600000);
  it("aucune requête hors de 127.0.0.1", () => { expect(fremd).toEqual([]); });
});
