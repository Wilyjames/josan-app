// S6-PLANEN lot 2 — « nicht beurteilbar » et Plan / Ist dans Chromium : le geste montre d'abord, n'envoie qu'après « Senden ».
// PS_BILD=<dossier> : pose les images. Données inventées.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync, mkdirSync } from "node:fs";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
const EIGEN = ["planung/planungSmart.css", "gemeinsam/gemeinsam.css"].map((f) => readFileSync(`src/modules/planenSmart/${f}`, "utf8")).join("\n");
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { UnklarGruppen, IstLuecken } from "src/modules/planenSmart/planung/Luecken.jsx";
const e = (id, name, d) => ({ id, name, date: new Date(2026, 11, d), von: "08:00", bis: "16:00", baustelle: "Musterstadt Nord" });
window.__gesendet = [];
const stellen = async (a) => { window.__gesendet.push(a); return { neu: true, ohne_konto: a.an[0] === "ma:ma2" ? ["ma:ma2"] : [] }; };
createRoot(document.getElementById("wurzel")).render(h("div", null,
  h("div", { className: "geld-banner reihe" }, h("b", null, "Unterkunft-Fälle"), h("span", { className: "wchip amber" }, "3× nicht beurteilbar"),
    h(UnklarGruppen, { onAdressen: () => { window.__adressen = true; }, faelle: [{ name: "Adel Muster", start: "", addr: "Weg 1", baustelle: "Musterstadt Nord" }, { name: "Ion Muster", start: "", addr: "Weg 1", baustelle: "Musterstadt Nord" }, { name: "Paula Muster", start: "Heim 1", addr: "", baustelle: "Beispielhausen Süd" }] })),
  h("div", { className: "geld-banner reihe" }, h("b", null, "Plan / Ist"), h("span", { className: "wchip amber" }, "keine Ist-Zeiten erfasst"),
    h(IstLuecken, { jetztMs: Date.parse("2026-12-23T12:00:00+01:00"), ist: {}, stellen, maIdVon: (n) => ({ "Adel Muster": "ma1", "Ion Muster": "ma2" }[n] || null),
      einsaetze: [e("a", "Adel Muster", 21), e("b", "Adel Muster", 22), e("c", "Ion Muster", 21), e("d", "Ion Muster", 24)] }))));
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 60000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
describe("S6 lot 2 · les bandeaux", () => {
  for (const [breite, dunkel] of [[360, false], [360, true], [1440, false]]) it(`${breite}${dunkel ? " sombre" : ""}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kx = await c.browser.newContext({ viewport: { width: breite, height: breite < 600 ? 780 : 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: process.env.PS_BILD ? 2 : 1 });
    const page = await kx.newPage(); page.setDefaultTimeout(8000); const fehler = []; page.on("pageerror", (x) => fehler.push(String(x && x.message)));
    await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${EIGEN}</style></head><body><div id="wurzel"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    const bild = async (n) => { if (process.env.PS_BILD) { mkdirSync(process.env.PS_BILD, { recursive: true }); await page.screenshot({ path: `${process.env.PS_BILD}/${n}-${breite}${dunkel ? "-dunkel" : ""}.png`, fullPage: true }); } };
    expect(await page.locator('[data-anker="planung.ist-luecken"]').innerText()).toMatch(/3 beendete Schichten haben keine Ist-Zeiten\. 1 Schicht ist noch nicht zu Ende\./);
    await page.getByRole("button", { name: "Ist-Zeiten anfordern (2)" }).click();
    expect(await page.evaluate(() => window.__gesendet)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await bild("luecken");
    await page.getByRole("button", { name: "Senden", exact: true }).click();
    await page.locator('[data-anker="josan.bitte-bericht"]').waitFor();
    expect(await page.locator('[data-anker="josan.bitte-bericht"]').innerText()).toMatch(/Gefragt: Adel Muster\.[\s\S]*keinen Zugang zur App[^:]*: Ion Muster\./);
    expect((await page.evaluate(() => window.__gesendet)).map((a) => [a.typ, a.an])).toEqual([["erinnerung", ["ma:ma1"]], ["erinnerung", ["ma:ma2"]]]);
    await page.getByRole("button", { name: "Adressen eintragen" }).click();
    expect(await page.evaluate(() => window.__adressen)).toBe(true);
    expect(fehler).toEqual([]); await kx.close();
  }, 40000);
});
