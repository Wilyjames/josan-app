// ZWILLING-SMART-2 (Chef, 25.12.2026, 22:3x) · « voir ce qui s'est passé les 5 dernières heures » : über Mitternacht, ohne Leerlauf, nichts ausgelassen, nichts erfunden. Erfundene Welt.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { inDieStadt } from "../stadt.js"; import { filmZielNehmen, filmZielSetzen } from "../../../planspielFassung/host/filmZiel.js";
import { FUENF_MS, LES_MS, LEERE_MS, MIN, sicht, spielSchritt, vorWann, zeileVon } from "../strom.js";
const zeile = (id, ts, x = {}) => ({ id, ts, domaene: "plan", aktion: "uhrzeit_geaendert", akteur: "Ada Beispiel", rolle: "einsatzleiter", ref: null, details: null, ...x });

describe("ohne Leerlauf abspielen", () => {
  const lauf = (zeiten, ab, ende, dt = 100) => { let s = { k: ab, halt: 0 }, t = 0; const da = [], leer = []; while (s.k < ende && t < 1e7) { s = spielSchritt(s, dt, zeiten, ende); t += dt; if (zeiten.includes(s.k) && da.at(-1)?.k !== s.k) da.push({ k: s.k, t }); if (s.leer && leer.at(-1) !== s.leer) leer.push(s.leer); } return { da, t, leer }; };
  it("jeder Vorgang wird gezeigt und bleibt lesbar stehen ; Stunden ohne Vorgang dauern höchstens gut eine Sekunde und werden genannt", () => {
    const h = 3600000, z = [10 * MIN, 10 * MIN + 1000, 4 * h], r = lauf(z, 0, 5 * h); expect(r.da.map((x) => x.k)).toEqual(z); r.da.slice(1).forEach((x, i) => expect(x.t - r.da[i].t).toBeGreaterThanOrEqual(LES_MS));
    expect(r.t).toBeLessThan(12000); expect(r.leer).toEqual([10 * MIN, 4 * h - z[1], h]);
  });
  it("ein langsames Gerät überspringt keinen Vorgang ; kein Vorgang : gleich am Ende", () => { const z = [1000, 2000, 3000]; expect(lauf(z, 0, 4000, 5000).da.map((x) => x.k)).toEqual(z); expect(lauf([], 0, FUENF_MS).t).toBeLessThan(2000); expect(LEERE_MS).toBeGreaterThan(MIN); });
});
it("das Alter in Worten, und nichts vor der Grenze", () => {
  expect([0, 59e3, 12 * MIN, 59 * MIN, 60 * MIN, 239 * MIN, -5000].map((d) => vorWann(1e9 - d, 1e9))).toEqual([["gerade eben", null], ["gerade eben", null], ["vor {n} Min.", 12], ["vor {n} Min.", 59], ["vor {n} Std.", 1], ["vor {n} Std.", 3], ["gerade eben", null]]);
  const l = ["10:00", "09:00"].map((u) => zeileVon(zeile(u, `2026-12-25T${u}:00Z`))); expect(sicht(l, undefined, null, Date.parse("2026-12-25T09:30:00Z")).zeilen.map((x) => x.id)).toEqual(["10:00"]);
});

const EINGANG = `
import { createElement as h } from "react"; import { createRoot } from "react-dom/client"; import { LiveBand } from "src/modules/zwillingNeu/live/Live1225.jsx";
const root = createRoot(document.getElementById("wurzel"));
window.__auf = (zeilen, jetzt, abAm = null) => { const t0 = performance.now(), basis = Date.parse(jetzt); window.__fragen = []; window.__stadt = [];
  const porten = { quelle: { da: () => true, lesen: async (a) => { window.__fragen.push(a); return { eintraege: zeilen.filter((z) => z.ts >= a.von), abgeschnitten: abAm != null, abAm }; }, horchen: () => () => {} }, jetzt: () => basis + performance.now() - t0, sieht: () => true, oeffnen: () => null, stadt: (...a) => { window.__stadt.push(a); return null; }, stadtDa: () => true };
  root.render(h(LiveBand, { key: Math.random(), profil: "chefin", porten })); };
`, UMGEBUNG = '({ VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bank", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bank" })';
let C, skript; beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG, { umgebung: UMGEBUNG }); }, 120000); afterAll(async () => { if (C && C.browser) await C.browser.close(); });
// 01:00 in Berlin ist 00:00 UTC
const EINS = "2026-12-26T00:00:00Z", NACHT = [zeile("z1", "2026-12-25T18:30:00.000Z"), zeile("a", "2026-12-25T19:30:00.000Z", { aktion: "x1" }), zeile("b", "2026-12-25T22:15:00.000Z", { aktion: "x2" }), zeile("c", "2026-12-25T23:40:00.000Z", { aktion: "x3" })];
const LAGE = '[data-anker="zwilling.live.lage"]', TEMPO = '[data-anker="zwilling.live.tempo"]';
async function band(ctx, ...a) {
  if (C.grund) return ctx.skip(); const p = await C.seite(skript); await p.waitForFunction(() => !!window.__auf); await p.evaluate((x) => window.__auf(...x), a); await p.waitForSelector(LAGE);
  const text = (s) => p.locator(s).first().textContent(), ids = () => p.evaluate(() => [...document.querySelectorAll("[data-live]")].map((x) => x.dataset.live)), druck = (g) => p.locator(`[data-geste="${g}"]`).click(), folge = async (ms) => { const l = [], t0 = Date.now(); while (Date.now() - t0 < ms) { const x = await p.evaluate(([T]) => ({ ids: [...document.querySelectorAll("[data-live]")].map((e) => e.dataset.live).join(), wort: (document.querySelector(T) || {}).textContent, stand: document.querySelector("section").dataset.stand }), [TEMPO]); if (JSON.stringify(l.at(-1)) !== JSON.stringify(x)) l.push(x); if (x.stand === "jetzt") break; await p.waitForTimeout(40); } return l; };
  return { p, text, ids, druck, folge };
}
it("« In der Stadt ansehen » : mit Film die Minute und kein Haus, ohne Film das Haus ; ging sie nicht auf, bleibt keine Minute liegen", () => {
  const auf = [], P = (an, geht = true) => ({ film: (am) => filmZielSetzen(am, () => an), auf: (z) => { auf.push(z); return geht; } });
  expect(inDieStadt("fuhrpark", 1000, P(true))).toBe(true); expect(filmZielNehmen()).toBe(1000); expect(inDieStadt("fuhrpark", 2000, P(false))).toBe(true); expect(filmZielNehmen()).toBe(null); expect(auf).toEqual([null, { haus: "fuhrpark" }]); expect(inDieStadt("fuhrpark", 3000, P(true, false))).toBe(false); expect(filmZielNehmen()).toBe(null);
});
describe("das Band", () => {
  it("um 01:00 reicht das Bild bis 20:00 am Vortag ; es sagt, seit wann nichts Neues kam, und zeigt die letzten Zeilen mit ihrem Alter", async (ctx) => {
    const b = await band(ctx, NACHT, EINS); expect(Date.parse((await b.p.evaluate(() => window.__fragen))[0].von)).toBeLessThanOrEqual(Date.parse("2026-12-25T19:00:00Z")); expect(await b.ids()).toEqual(["c", "b", "a"]);
    expect(await b.text(LAGE)).toBe("Seit 00:40 nichts Neues · 3 Vorgänge in 5 Stunden"); expect(await b.text('[data-live="c"] time')).toBe("00:40:00vor 20 Min."); expect(await b.text('[data-live="a"] time')).toBe("20:30:00vor 4 Std.");
  }, 60000);
  it("ein Druck : der Zeiger steht fünf Stunden zurück, die Leiste deckt sie ab, Abspielen und Jetzt sind da, und was kommt, ist schon zu lesen", async (ctx) => {
    const b = await band(ctx, NACHT, EINS); expect(await b.p.locator('[data-geste="live-abspielen"]').count()).toBe(0); await b.druck("live-fuenf"); await b.p.waitForSelector('[data-geste="live-abspielen"]');
    const r = await b.p.locator('input[type="range"]').evaluate((e) => [e.min, e.max, e.value].map(Number)); expect(r[1] - r[0]).toBeGreaterThanOrEqual(FUENF_MS - 1000); expect(r[1] - r[0]).toBeLessThan(FUENF_MS + 2 * MIN); expect(r[2] - r[0]).toBeLessThan(MIN);
    expect(await b.text(".zlv-uhr")).toMatch(/^gestern, 20:00:0\d$/); expect(await b.text('[data-geste="live-jetzt"]')).toBe("Jetzt"); expect(await b.ids()).toEqual(["a", "b", "c"]); expect(await b.text(".zlv")).toContain("Als Nächstes"); await b.druck("live-jetzt"); expect(await b.p.locator('input[type="range"]').count()).toBe(0); expect(await b.p.locator("section").getAttribute("data-stand")).toBe("jetzt");
  }, 60000);
  it("Abspielen : eine Zeile nach der anderen, die Leere wird übersprungen und genannt, am Ende ist wieder jetzt", async (ctx) => {
    const b = await band(ctx, NACHT, EINS); await b.druck("live-fuenf"); await b.druck("live-abspielen"); const l = await b.folge(20000), ids = l.map((x) => x.ids).filter((x, i, a) => x && x !== a[i - 1]);
    expect(ids.slice(-3)).toEqual(["a", "b,a", "c,b,a"]); expect(l.at(-1).stand).toBe("jetzt"); expect(l.some((x) => /^Übersprungen: 2 Std\. 45 Min\. ohne Vorgang$/.test(x.wort || ""))).toBe(true);
  }, 60000);
  it("Echtzeit : eine Sekunde ist eine Sekunde ; bis zum nächsten Vorgang steht seine Uhrzeit da", async (ctx) => {
    const b = await band(ctx, NACHT, EINS); await b.druck("live-fuenf"); await b.druck("live-echt"); await b.druck("live-abspielen"); await b.p.waitForTimeout(4000); expect(await b.text(".zlv-uhr")).toMatch(/^gestern, 20:00:0[3-6]$/); expect(await b.text(TEMPO)).toBe("Eine Sekunde ist eine Sekunde. Nächster Vorgang um 20:30");
  }, 60000);
  it("der Knopf in den Details gibt der Stadt die Minute seiner Zeile mit", async (ctx) => {
    const b = await band(ctx, NACHT, EINS); await b.p.locator('[data-live="b"] .zlv-text').click(); await b.druck("live-stadt"); expect(await b.p.evaluate(() => window.__stadt)).toEqual([["wochenplan", Date.parse("2026-12-25T22:15:00Z")]]);
  }, 60000);
  it("nichts in fünf Stunden : gesagt ; mehr als gelesen werden kann : « Mindestens »", async (ctx) => {
    const b = await band(ctx, [], EINS); expect(await b.text(".zlv")).toContain("In den letzten 5 Stunden ist nichts geschehen."); expect(await b.text(LAGE)).toBe("0 Vorgänge in 5 Stunden");
    const v = await band(ctx, NACHT, EINS, Date.parse("2026-12-25T19:20:00Z")); expect(await v.text(LAGE)).toContain("Mindestens 3 Vorgänge");
  }, 60000);
});
