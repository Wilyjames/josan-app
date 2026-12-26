// « Mein Überblick » hinter der Stadt (hinterStadt.jsx) in Chromium: Er ruht, solange die Stadt offen ist, und steht danach genau da, wo er war. Nur erfundene Angaben.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { createElement as h, useEffect, useReducer, useState } from "react";
import { createRoot } from "react-dom/client";
import HinterStadt from "src/modules/planspielFassung/host/hinterStadt.jsx";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { STADT, UEBERBLICK, teilSetzen, useTeil } from "src/lib/zwillingModul1224.js";
window.__z = { gemalt: 0, hoert: 0, wert: 0 }; const hoerer = new Set(); let karte = { "nav:zwilling_modul_1224": "an", "zwilling:nach_planspiel_1223": "an", "planspiel:app_ruht_1223": "an" };
schalterLeserSetzen(() => karte); if (window.__alt) karte = { ...karte, "planspiel:app_ruht_1223": "alt" };
window.__teil = (s) => teilSetzen(s ? STADT : UEBERBLICK); window.__wert = (n) => { window.__z.wert = n; hoerer.forEach((f) => f()); };
function Schirm() { const [, neu] = useReducer((x) => x + 1, 0), [auf, setAuf] = useState(false); window.__z.gemalt++;
  useEffect(() => { hoerer.add(neu); window.__z.hoert++; neu(); return () => { hoerer.delete(neu); window.__z.hoert--; }; }, []);
  return h("section", { id: "schirm" }, h("button", { id: "auf", onClick: () => setAuf(true) }, auf ? "offen" : "zu"), h("input", { id: "feld" }), h("p", { id: "wert" }, String(window.__z.wert)), h("div", { style: { height: 3000 } }), h("b", { id: "marke" }, "hier")); }
const Hinter = () => h(HinterStadt, null, h(Schirm)); function Rahmen() { const s = useTeil() === STADT; return h("div", null, s ? null : h("div", { style: { height: 62 } }, "Kopf"), h(Hinter), h("i", null)); }
createRoot(document.getElementById("wurzel")).render(h(Rahmen));
`;
let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG, { umgebung: "({})" }); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });
const auf = async (vor = "") => { const p = await C.seite(vor + skript); await p.waitForSelector("#schirm"); await p.addStyleTag({ content: "html{scroll-behavior:smooth}" }); await p.click("#auf"); await p.fill("#feld", "geschrieben"); await p.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" })); return p; };
const oben = (p) => p.evaluate(() => Math.round(document.getElementById("marke").getBoundingClientRect().top));

describe("hinter der Stadt", () => {
  it("die Stadt ist offen: der Schirm ist weg vom Bild, hört nicht mehr zu und malt nicht im selben Zug", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await auf(); expect(await p.evaluate(() => window.__z.hoert)).toBe(1);
    await p.evaluate(() => window.__teil(1)); await p.waitForTimeout(200); expect(await p.evaluate(() => [window.__z.hoert, document.getElementById("schirm").getBoundingClientRect().height])).toEqual([0, 0]);
    const vor = await p.evaluate(() => window.__z.gemalt); await p.evaluate(() => { for (let i = 1; i < 6; i++) window.__wert(i); }); await p.waitForTimeout(200); expect(await p.evaluate(() => window.__z.gemalt)).toBe(vor);
  }, 60000);
  it("die Stadt geht zu: derselbe Platz im Bild (auch wenn der Kopf der App kam und ging), Text und Offenes stehen noch, die Zahl ist neu", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await auf(), vor = await oben(p); await p.evaluate(() => window.__teil(1)); await p.waitForTimeout(200); await p.evaluate(() => window.__wert(7)); await p.evaluate(() => window.__teil(0)); await p.waitForTimeout(300);
    expect(Math.abs((await oben(p)) - vor)).toBeLessThanOrEqual(1);
    expect(await p.evaluate(() => [document.getElementById("auf").textContent, document.getElementById("feld").value, document.getElementById("wert").textContent])).toEqual(["offen", "geschrieben", "7"]);
  }, 60000);
  it("wer gleich danach selbst rollt, behält die Hand", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await auf(); await p.evaluate(() => window.__teil(1)); await p.waitForTimeout(200); await p.evaluate(() => window.__teil(0)); await p.waitForTimeout(60); await p.mouse.move(100, 100); await p.mouse.wheel(0, 500); await p.waitForTimeout(1500); expect(await p.evaluate(() => window.scrollY)).toBeGreaterThan(1200);
  }, 60000);
  it("Schlüssel aus: der Schirm bleibt wie gestern im Bild und hört weiter zu", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await auf("window.__alt = 1;"); await p.evaluate(() => window.__teil(1)); await p.waitForTimeout(200); expect(await p.evaluate(() => [window.__z.hoert, document.getElementById("schirm").getBoundingClientRect().height > 0])).toEqual([1, true]);
  }, 60000);
});
