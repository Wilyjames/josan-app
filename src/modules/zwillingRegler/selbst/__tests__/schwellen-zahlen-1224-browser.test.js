// Z4 (24.12.2026) — la carte « Ab wie vielen Fällen? » dans Chromium (scène browser/schwellen.jsx) : clé éteinte, gestes, refus, 360 / 768 / 1440, clair et sombre.
// Z4_CAPTURES=<dossier> : les images.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../.."), BILDER = process.env.Z4_CAPTURES || "";
const KARTE = "[data-anker='zwilling.regler.schwellen-zahlen']";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = `http://127.0.0.1:${server.httpServer.address().port}/src/modules/zwillingRegler/selbst/__tests__/browser/schwellen.html?`; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });
const seite = async (query, [width, height] = [360, 780]) => {
  const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: BILDER ? 2 : 1 }); p.fehler = []; p.on("pageerror", (e) => p.fehler.push(String(e)));
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await p.goto(basis + query); await p.waitForSelector("[data-autonomie='a1']", { timeout: 90000 }); if (query.includes("an=1")) await p.waitForSelector(KARTE); return p;
};
const zahlen = (p) => p.locator(`${KARTE} output`).allInnerTexts();

describe("la carte des trois nombres", () => {
  it("clé éteinte : rien n'est lu, pas de carte", async () => { const p = await seite(""); await p.waitForTimeout(300); expect(await p.locator(KARTE).count()).toBe(0); expect(await p.evaluate(() => window.__rufe)).toEqual([]); await p.close(); }, 120000);
  it("l'Administrator : + prépare, « Speichern » écrit, la liste dit aussitôt le nouveau nombre", async () => {
    const p = await seite("an=1"), z = p.locator("[data-zahl='stufe3_faelle']"); expect(await zahlen(p)).toEqual(["ab 10 Ausführungen", "ab 30 Ausführungen", "ab 5 Fälle"]);
    expect(await p.locator("[data-autonomie='a1']").innerText()).toContain("noch 2 Läufe"); expect(await z.getByText("Speichern").count()).toBe(0);
    await z.getByRole("button", { name: "mehr" }).click(); await z.getByRole("button", { name: "mehr" }).click(); expect((await p.evaluate(() => window.__rufe)).length).toBe(1);
    await z.getByText("Speichern").click(); await p.getByText("noch 4 Läufe").waitFor(); expect((await zahlen(p))[0]).toBe("ab 12 Ausführungen"); expect(await z.innerText()).toContain("Standard: 10"); expect(await z.getByText("Speichern").count()).toBe(0);
    expect((await p.evaluate(() => window.__rufe))[1]).toEqual(["zwilling_schwelle_setzen", { p_schluessel: "stufe3_faelle", p_wert: 12, p_grund: null }]); expect(p.fehler).toEqual([]); await p.close();
  }, 120000);
  it("un autre profil lit sans bouton ; pas lu : aucun nombre ; refus : dit, la valeur préparée reste", async () => {
    const a = await seite("an=1&darf=0"); expect(await zahlen(a)).toHaveLength(3); expect(await a.locator(`${KARTE} button`).count()).toBe(0); await a.close();
    const b = await seite("an=1&lesen=0"); expect(await zahlen(b)).toEqual([]); expect(await b.locator(KARTE).innerText()).toContain("nicht gelesen"); await b.close();
    const c = await seite("an=1&refus=1"), z = c.locator("[data-zahl='stufe5_faelle']"); await z.getByRole("button", { name: "weniger" }).click(); await z.getByText("Speichern").click(); await z.locator("[role=alert]").waitFor(); expect(await z.innerText()).toContain("ab 4 Fälle"); await c.close();
  }, 120000);
  for (const g of [[360, 780], [768, 1024], [1440, 900]]) for (const dark of ["0", "1"]) it(`${g[0]} ${dark === "1" ? "dunkel" : "hell"} : rien ne déborde, boutons à toucher assez grands`, async () => {
    const p = await seite(`an=1&dark=${dark}`, g); await p.locator("[data-zahl='stufe3_faelle']").getByRole("button", { name: "mehr" }).click();
    const m = await p.evaluate((k) => ({ breit: document.documentElement.scrollWidth - window.innerWidth, klein: [...document.querySelectorAll(`${k} button`)].filter((b) => b.getBoundingClientRect().height < 44).map((b) => b.textContent), raus: [...document.querySelectorAll(`${k} *`)].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 1).length, verboten: document.querySelectorAll(`${k} select`).length }), KARTE);
    if (BILDER) await p.screenshot({ path: path.join(BILDER, `schwellen-${g[0]}-${dark === "1" ? "dunkel" : "hell"}.png`) , fullPage: true });
    expect(m).toEqual({ breit: 0, klein: [], raus: 0, verboten: 0 }); expect(p.fehler).toEqual([]); await p.close();
  }, 120000);
});
