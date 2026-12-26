// 26.12.2026 · VIER APPS (SMART-3) — « Weiter in » und die Ankunft, im Browser gedrückt. Die Türen sind Zähler. ERFUNDENE Namen.
import { afterAll, beforeAll, expect, it } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
const BUEHNE = `
import { createElement as h } from "react"; import { createRoot } from "react-dom/client";
import Weiter from "src/components/vierApps/Weiter.jsx"; import Ankunft from "src/components/vierApps/Ankunft.jsx"; import { reiseLegen } from "src/lib/vierApps/reise.js";
const S = { art: "baustelle", id: "", name: "Musterstadt Gbf", tag: "2026-12-21" }; let root = null, n = 0; history.pushState = (_s, _t, u) => { window.__pfad = u; };   // die Bühne ist about:blank : dort gibt es keine Adressen
window.__zeig = ({ was = "weiter", allow = ["lage", "showroom", "assistent", "mein_zwilling"], an = true, kaputt = false, reise = null }) => { window.__weg = []; if (root) root.unmount(); root = createRoot(document.getElementById("wurzel"));
  const host = { view: "lage", drole: "x", weeks: [], oeffne: (z) => { window.__weg.push(z.view); } };
  const T = { host: () => host, darf: (v) => allow.includes(v), an: () => an, wer: () => ({}), jetzt: () => new Date(), stadtFuer: async () => () => true, stadt: async () => true, faden: async () => { if (kaputt) throw new Error("x"); return { faden: "team" }; }, teamFaden: async (f) => { window.__weg.push(f); }, wily: async () => true };
  if (reise) reiseLegen({ app: "team", sache: S, von: { app: "smart", pfad: "/lage?x=1", hoehe: 0, eintrag: null }, wahl: [{ faden: "dm:a@x.test", name: "A" }] });
  root.render(was === "weiter" ? h(Weiter, { key: ++n, von: "smart", sache: S, ohne: ["zwilling"], tueren: T }) : h(Ankunft, { key: ++n, app: "team", tueren: T })); };`;
let c, p;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) p = await c.seite(await buendeln(BUEHNE)); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
const zeig = async (o) => { await p.evaluate((x) => window.__zeig(x), o || {}); await p.waitForTimeout(80); }, apps = () => p.locator("button[data-app]").evaluateAll((l) => l.map((b) => b.dataset.app)), leer = () => p.evaluate(() => document.getElementById("wurzel").innerHTML === ""), weg = () => p.evaluate(() => window.__weg);
it("nur die anderen Anwendungen, nur die erlaubten ; Schalter aus : nichts", async (ctx) => {
  if (!c.browser) return ctx.skip(); await zeig(); expect(await apps()).toEqual(["team", "wily"]); expect(await p.locator("[data-app=team]").getAttribute("aria-label")).toBe("Team: Musterstadt Gbf, 21.12.2026");
  await zeig({ allow: ["lage"] }); expect(await leer()).toBe(true); await zeig({ an: false }); expect(await leer()).toBe(true);
});
it("ein Druck öffnet Team auf seinem Chat ; geht es nicht auf, steht es da", async (ctx) => {
  if (!c.browser) return ctx.skip(); await zeig(); await p.click("[data-app=team]"); await p.waitForTimeout(80); expect(await weg()).toEqual(["showroom", "team"]);
  await zeig({ kaputt: true }); await p.click("[data-app=team]"); await p.getByText("Team ließ sich gerade nicht öffnen.").waitFor(); expect(await weg()).toEqual([]);
});
it("die Ankunft : Sache und Tag, die Wahl, « Zurück zu Smart » ; ohne Sache nichts", async (ctx) => {
  if (!c.browser) return ctx.skip(); await zeig({ was: "ankunft", reise: false }); expect(await p.locator(".va-an .va-wahl").count()).toBe(0); await zeig({ was: "ankunft", reise: true });
  expect(await p.locator(".va-kopf b").innerText()).toBe("Musterstadt Gbf, 21.12.2026"); expect(await apps()).toEqual(["wily", "zwilling"]);
  await p.locator(".va-wahl button").click(); await p.waitForTimeout(50); expect(await weg()).toEqual(["dm:a@x.test"]); expect(await p.locator(".va-wahl").count()).toBe(0);
  expect(await p.locator(".va-zurueck").innerText()).toBe("Zurück zu Smart"); await p.click(".va-zurueck"); await p.waitForTimeout(50); expect(await leer()).toBe(true); expect(await p.evaluate(() => window.__pfad)).toBe("/lage?x=1");
});
