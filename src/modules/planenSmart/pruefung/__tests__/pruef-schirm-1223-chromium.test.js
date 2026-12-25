// S6-PLANEN lot 4 — le VRAI PruefassistentPanel dans Chromium : clé éteinte = le HTML d'hier ; allumée = question, geste, annonce, mémoire. Rien ne part sans le deuxième clic.
// PS_BILD=<dossier> : pose les images. Données inventées (_lohn.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync, mkdirSync } from "node:fs";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EIGEN = ["pruefung/pruefung.css", "gemeinsam/gemeinsam.css"].map((f) => readFileSync(`src/modules/planenSmart/${f}`, "utf8")).join("\n");
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import PruefassistentPanel from "src/modules/lohn/components/PruefassistentPanel.jsx";
import { monate, SD, abschlussWelt } from "src/modules/planenSmart/pruefung/__tests__/_lohn.js";
window.__weg = []; window.__ziel = [];
window.__zeigen = (an, darf, mehr) => {
  const K = an ? { "josan:zwilling_eins_1223": "an" } : {}; _readFromFuerBank(K); schalterLeserSetzen(() => K);
  const M = monate(), A = abschlussWelt({ mehr });
  createRoot(document.getElementById("wurzel")).render(h(PruefassistentPanel, { res: M.res, monat: "2026-12", sd: SD, statusMap: M.statusMap, vorschuesse: M.vorschuesse, kraftstoff: M.kraftstoff, vormonate: M.vormonate, vormonatBrutto: 900, offenIm: A.offenIm, ...(mehr ? { pruefung: A.pruefung } : {}), onZiel: (z) => window.__ziel.push(z), profil: "lohn", darf,
    relais: { profil: "lohn", kontoId: "k1", akteur: { name: "Lohn Beispiel", rolle: "lohn" }, tueren: { sende: async (n) => { window.__weg.push(n); return n; }, logEreignis: async () => {} } } }));
};
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE, { horsScene: ["src/lib/v2Zufuhr.js", "src/modules/zwillingNeu/kern/anschluss.js#berechnetPorten", "src/modules/planspielFassung/vorbereiten/stadt.js"] }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
async function schirm({ an = true, darf = true, breite = 360, dunkel = false, mehr = false } = {}) {
  const kx = await c.browser.newContext({ viewport: { width: breite, height: breite < 600 ? 780 : 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: process.env.PS_BILD ? 2 : 1 });
  await kx.clock.setFixedTime(new Date("2026-12-27T12:00:00+01:00"));
  const netz = [], fehler = []; await kx.route(/^https?:\/\//, (q) => { netz.push(q.request().url()); return q.abort(); });
  const page = await kx.newPage(); page.setDefaultTimeout(8000); page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${EIGEN}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript }); await page.evaluate(([a, d, m]) => window.__zeigen(a, d, m), [an, darf, mehr]);
  await page.locator('[data-anker="lohn-pruefassistent"]').waitFor();
  const A = (x) => page.locator(`[data-anker="${x}"]`);
  return { page, A, frag: async (t) => { await A("lohn-pruef-frage-feld").fill(t); await A("lohn-pruef-frage-los").click(); await A("lohn-pruef-antwort").waitFor(); return A("lohn-pruef-antwort").innerText(); },
    bild: async (n, ziel) => { if (!process.env.PS_BILD) return; mkdirSync(process.env.PS_BILD, { recursive: true }); if (ziel) await ziel.evaluate((x) => x.scrollIntoView({ block: "start" })); await page.screenshot({ path: `${process.env.PS_BILD}/s6-pruef-${n}-${breite}${dunkel ? "-dunkel" : ""}.png` }); },
    zu: async () => { expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true); expect(netz).toEqual([]); expect(fehler.filter((t) => !/^Failed to resolve module specifier /.test(t))).toEqual([]); await kx.close(); } };
}
describe("S6 lot 4 · le Prüfassistent à l'écran", () => {
  for (const [breite, dunkel] of [[360, false], [360, true], [768, false], [1440, false]]) it(`${breite}${dunkel ? " sombre" : ""}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await schirm({ breite, dunkel });
    expect(await s.A("lohn-pruef-vorschau").innerText()).toMatch(/Monatsende: 31\.12\.2026\.[\s\S]*3 Ursachen\.[\s\S]*2 gelaufene Schichten sind noch nicht bestätigt\./); await s.bild("kopf");
    expect(await s.frag("Welche Ist-Zeiten fehlen?")).toMatch(/1 Ist-Zeit fehlt \(1 Person\)[\s\S]*Adel Muster · 03\.12\.2026 · Hanau/);
    expect(await s.frag("Was war im Vormonat anders?")).toMatch(/November 2026 → Dezember 2026/); await s.bild("antwort", s.A("lohn-pruef-frage"));
    await s.bild("gesten", s.A("lohn-pruef-ursachen"));
    expect(await s.A("lohn-pruef-orte").innerText()).toMatch(/Beispielnetz: Schichten nicht bestätigt in 2 von 2 Monaten/); await s.bild("gedaechtnis", s.A("lohn-pruef-gedaechtnis"));
    await s.zu();
  }, 60000);
  it("les gestes : montrer, puis envoyer ; sauter à la personne sans taux", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await schirm(), k = s.A("lohn-pruef-geste-kraftstoff_abzug_offen");
    await k.getByRole("button", { name: /Schick das an/ }).click(); expect(await s.page.evaluate(() => window.__weg)).toEqual([]); expect(await k.innerText()).not.toMatch(/€/); await s.bild("relais", k);
    await s.A("josan.relais-senden").click(); await k.getByText("Gesendet an").waitFor();
    const weg = await s.page.evaluate(() => window.__weg); expect(weg).toHaveLength(1); expect(weg[0].an).toBe("dispo:kraftstoff"); expect(JSON.stringify(weg[0])).not.toMatch(/€|45/);
    await s.A("lohn-pruef-satz").click(); expect(await s.page.evaluate(() => window.__ziel)).toEqual([{ view: "loehne", name: "Ion Muster" }]);
    const b = s.A("lohn-pruef-geste-nicht_bestaetigt"); await b.getByRole("button", { name: /An Bestätigung erinnern/ }).click(); expect(await b.innerText()).toMatch(/Malik Beispiel[\s\S]*11\.12\.2026 · Kandel/); await s.zu();
  }, 60000);
  it("A6 · la clôture comptée une fois : la phrase de tête, la réponse et la demande disent les mêmes Schichten", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await schirm({ mehr: true }), kopf = await s.A("lohn-pruef-beifahrer").innerText();
    expect(kopf).toMatch(/4\s*Schichten sind nicht bestätigt/); expect(kopf).toMatch(/1\s*Ist-Zeit ist nicht entschieden/);
    expect(await s.frag("Welche Schichten sind nicht bestätigt?")).toMatch(/^4 Schichten nicht bestätigt \(2 Personen\)/);
    const o = s.A("lohn-pruef-offen"); await o.getByRole("button", { name: "An Bestätigung erinnern (2)" }).click(); const t = await o.innerText();
    expect(t).toMatch(/Malik Beispiel[\s\S]*18\.12\.2026 · Kandel/); expect(t).not.toMatch(/19\.12\.2026/);   // abgelehnt : on ne redemande pas
    await s.bild("offen", o); await s.zu();
  }, 60000);
  it("lecture seule : répondre oui, demander non ; clé éteinte : rien de nouveau", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const l = await schirm({ darf: false }); expect(await l.frag("Welche Ist-Zeiten fehlen?")).toMatch(/Anfordern kann nur/); expect(await l.page.locator('[data-anker^="josan."]').count()).toBe(0); await l.zu();
    const a = await schirm({ an: false }); expect(await a.page.locator('[data-anker^="josan."], [class*="psp-"], [data-anker="lohn-pruef-frage"]').count()).toBe(0); await a.zu();
  }, 60000);
});
