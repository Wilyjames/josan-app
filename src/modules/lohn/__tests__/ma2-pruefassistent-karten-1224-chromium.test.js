// MA-2 · 24.12.2026 — Prüfassistent « Nach Person » : zwei Personen mit gleichem Namen haben zwei Karten, jede mit IHREN Punkten
// und IHREM Betrag. Das echte Panel in Chromium, echte Klicks. Namen und Beträge erfunden.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { pruefGedaechtnis } from "../pruefassistent.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import PruefassistentPanel from "src/modules/lohn/components/PruefassistentPanel.jsx";
const N = "Kim Muster";
const schicht = (id, tag, std, brutto) => ({ id, date: tag, baustelle: "Probe", kunde: "Probe", von: "08:00", bis: "16:30", net: std * 60, weekTag: "KW49-2026", block: 1, tag: 2, durchgefuehrt: true, L: { netMin: std * 60, von: "08:00", bis: "16:30", brutto, ist: true, zuschlaege: { list: [], sum: 0 } } });
const zeile = (maId, name, std, brutto, tag, ohneSatz = 0) => ({ name, maId, netMin: std * 60, brutto, zuschlagSum: 0, ohneSatz, rows: [schicht(maId + tag, tag, std, brutto)] });
window.__zeigen = (ohneSatz, zweite) => {
  const res = { monat: "2026-12", rows: [zeile("k1", N, 8, 160, "2026-12-01", ohneSatz), zeile("k2", zweite || N, 10, 250, "2026-12-02", ohneSatz)] };
  const statusMap = new Map(res.rows.map((r) => [r.rows[0].id, { st: "bestaetigt" }]));
  createRoot(document.getElementById("wurzel")).render(h(PruefassistentPanel, { res, monat: "2026-12", statusMap, sd: { mitarbeiter: res.rows.map((r) => ({ id: r.maId, name: r.name, vertrag: "Vollzeit" })) },
    kraftstoff: [{ maId: "k1", maName: N, betrag: 11 }, { maId: "k2", maName: zweite || N, betrag: 22 }], onZiel: () => {} }));
};`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE, { horsScene: ["src/lib/v2Zufuhr.js", "src/modules/zwillingNeu/kern/anschluss.js#berechnetPorten", "src/modules/zwillingNeu/mein/DossierEinzeln.jsx", "src/modules/planspielFassung/vorbereiten/stadt.js"] }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
async function karten({ ohneSatz = 0, zweite = "" } = {}) {
  const kx = await c.browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await kx.newPage();
  page.setDefaultTimeout(8000);
  await kx.clock.setFixedTime(new Date("2026-12-27T12:00:00+01:00")); await kx.route(/^https?:\/\//, (q) => q.abort());
  await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript }); await page.evaluate(([o, z]) => window.__zeigen(o, z), [ohneSatz, zweite]);
  await page.locator('[data-anker="lohn-pruef-nach-person"]').click();
  return { page, kopf: page.locator(".kf-item", { has: page.locator(".kf-item-h .kf-item-t") }), zu: () => kx.close() };
}
describe("Prüfassistent, zwei Personen mit gleichem Namen", () => {
  it("zwei Karten, jede mit ihrem Kraftstoff-Abzug und ihrem Betrag", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await karten(), t = await s.kopf.allInnerTexts();
    expect(t).toHaveLength(2); for (const x of t) expect(x).toContain("Kim Muster");
    expect(t[0]).toMatch(/11,00/); expect(t[0]).not.toMatch(/22,00/); expect(t[1]).toMatch(/22,00/); expect(t[1]).not.toMatch(/11,00/);
    await s.kopf.nth(1).getByRole("button", { name: "Wie kommt der Betrag zustande?" }).click();
    expect(await s.kopf.nth(1).innerText()).toMatch(/250,00/); expect(await s.kopf.nth(0).innerText()).not.toMatch(/160,00|250,00/);
    await s.kopf.nth(0).getByRole("button", { name: "Wie kommt der Betrag zustande?" }).click();
    expect(await s.kopf.nth(0).innerText()).toMatch(/160,00/); expect(await s.kopf.nth(1).innerText()).not.toMatch(/250,00/);
    await s.zu();
  }, 60000);
  it("beide ohne Stundensatz : zwei Zeilen « Null-Euro-Schicht »", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await karten({ ohneSatz: 1 });
    expect((await s.kopf.allInnerTexts()).filter((x) => /Null-Euro-Schicht/i.test(x))).toHaveLength(2);
    await s.zu();
  }, 60000);
  it("zwei verschiedene Namen : wie immer, je eine Karte", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await karten({ zweite: "Sascha Probe" }), t = await s.kopf.allInnerTexts();
    expect(t.map((x) => /Kim Muster/.test(x))).toEqual([true, false]); await s.zu();
  }, 60000);
  it("« Kommt wieder » : einmal bei der einen, einmal bei der anderen ist keine Wiederholung", () => {
    const m = (monat, ...ids) => ({ monat, anomalien: ids.map((maId) => ({ name: "Kim Muster", maId, typ: "kraftstoff_abzug_offen" })) });
    expect(pruefGedaechtnis([m("2026-12", "k1"), m("2026-11", "k2")]).wiederholt).toEqual([]);
    expect(pruefGedaechtnis([m("2026-12", "k1", "k2"), m("2026-11", "k2")]).wiederholt.map((w) => w.monate)).toEqual([["2026-12", "2026-11"]]);
    expect(pruefGedaechtnis([m("2026-12", "k1"), m("2026-11", "")]).wiederholt).toHaveLength(1);   // ohne Nummer gilt der Name, wie bisher
  });
});
