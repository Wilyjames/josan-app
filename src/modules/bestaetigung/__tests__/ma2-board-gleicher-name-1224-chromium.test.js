// MA-2 · 24.12.2026 — Board « Unbestätigt » mit zwei Personen gleichen Namens : das echte Board in Chromium, echte Klicks.
// « Rückmeldung erfassen » öffnet nur die angeklickte Zeile, und die Antwort gilt nur für sie. Erfundene Welt.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "src/data/queryClient.js";
import { setDemo, sGet, sSet } from "src/lib/storage.js";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { CONF2_KEY, CONF_KEY } from "src/modules/bestaetigung/repository.js";
import { wochenStatus, wKey } from "src/modules/bestaetigung/logic.js";
import { weekEinsaetze } from "src/lib/woche.js";
import Board from "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx";
const N = "Kim Muster", TAG = "KW02-2027";
const kasten = (ort, tage, maId, name) => ({ titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? ort : "")), days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { uhrzeit: "07:00-15:00", auftraggeber: "X" } : {})),
  pers: [{ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: name, funktion: "Sakra", maId }])) }] });
window.__meldungen = [];
window.__zeigen = ({ an, zweite }) => {
  setDemo(true); _readFromFuerBank(an ? { "ma:homonym_kein_namensrueckfall": "an" } : {});
  const week = { tag: TAG, monday: new Date(2027, 0, 11), blocks: [kasten("Nord", [1, 2], "k1", N), kasten("Sued", [1, 3], "k2", zweite || N)] };
  const data = { weeks: [week], stammdaten: { mitarbeiter: [{ id: "k1", name: N, tel: "+490001" }, { id: "k2", name: zweite || N, tel: "+490002" }] } };
  window.__stand = async () => { const m = wochenStatus(week, (await sGet(CONF_KEY, {})) || {}, (await sGet(CONF2_KEY, {})) || {}); return weekEinsaetze(week).map((e) => e.maId + ":" + e.tag + ":" + ((m.get(e.id) || {}).st || "offen")).sort(); };
  const Scene = () => { const [conf, setConf] = useState({}), [msgs, setMsgs] = useState([]);
    return h(Board, { week, wi: 0, data, drole: "chefin", waState: { [wKey(TAG, N)]: "x", [wKey(TAG, zweite || N)]: "x" }, conf, setConf: (v) => { setConf(v); sSet(CONF_KEY, v); }, msgs, setMsgs, toast: (t) => window.__meldungen.push(String(t)) }); };
  createRoot(document.getElementById("wurzel")).render(h(QueryClientProvider, { client: queryClient }, h(Scene)));
};`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE, { horsScene: ["src/lib/v2Zufuhr.js", "src/modules/zwillingNeu/kern/anschluss.js#berechnetPorten", "src/modules/planspielFassung/vorbereiten/stadt.js"] }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
async function board(o = {}) {
  const kx = await c.browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await kx.newPage(), rot = [];
  page.setDefaultTimeout(8000); page.on("console", (m) => { if (m.type() === "error") rot.push(m.text()); });
  await kx.clock.setFixedTime(new Date("2027-01-08T12:00:00+01:00")); await kx.route(/^https?:\/\//, (q) => q.abort());
  await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript }); await page.evaluate((x) => window.__zeigen(x), { an: true, ...o });
  const zeilen = page.locator(".ub-row"); await zeilen.first().waitFor();
  return { page, zeilen, rot, zu: () => kx.close() };
}
const ERFASSEN = '[data-anker="einsatzleiter-unbest-rueckmeldung-erfassen"]', GANZ = "Ganze Woche bestätigt";
const wa = (z) => z.locator("a.btn-wa").evaluateAll((l) => l.map((a) => new URL(a.href).searchParams.get("text")));
describe("Board, zwei Personen mit gleichem Namen", () => {
  it("jede Zeile zählt nur ihre Schichten, und die Erinnerung trägt nur ihren Plan", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await board(), t = await s.zeilen.allInnerTexts();
    expect(t).toHaveLength(2); for (const x of t) expect(x).toMatch(/0\/2/);
    const [a, b] = await wa(s.zeilen);
    expect(a).toContain("Nord"); expect(a).not.toContain("Sued"); expect(b).toContain("Sued"); expect(b).not.toContain("Nord");
    expect(s.rot.filter((x) => /same key/.test(x))).toEqual([]); await s.zu();
  }, 60000);
  it("« Rückmeldung erfassen » öffnet eine Zeile, « Ganze Woche bestätigt » gilt nur für sie", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await board();
    await s.zeilen.nth(1).locator(ERFASSEN).click(); expect(await s.page.getByText(GANZ).count()).toBe(1);
    await s.zeilen.nth(1).getByText(GANZ).click();
    await expect.poll(() => s.zeilen.count(), { timeout: 8000 }).toBe(1);
    expect(await s.zeilen.nth(0).innerText()).toMatch(/0\/2/); expect((await wa(s.zeilen))[0]).toContain("Nord");
    expect(await s.page.evaluate(() => window.__stand())).toEqual(["k1:1:offen", "k1:2:offen", "k2:1:bestaetigt", "k2:3:bestaetigt"]);
    await s.zeilen.nth(0).locator(ERFASSEN).click(); await s.zeilen.nth(0).getByText(GANZ).click();
    await expect.poll(() => s.zeilen.count(), { timeout: 8000 }).toBe(0);
    expect(await s.page.evaluate(() => window.__stand())).toEqual(["k1:1:bestaetigt", "k1:2:bestaetigt", "k2:1:bestaetigt", "k2:3:bestaetigt"]); await s.zu();
  }, 60000);
  it("zwei verschiedene Namen, Schalter aus : wie bisher", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const s = await board({ an: false, zweite: "Sascha Probe" });
    expect((await s.zeilen.allInnerTexts()).map((x) => /0\/2/.test(x))).toEqual([true, true]);
    await s.zeilen.nth(0).locator(ERFASSEN).click(); expect(await s.page.getByText(GANZ).count()).toBe(1); await s.zu();
  }, 60000);
});
