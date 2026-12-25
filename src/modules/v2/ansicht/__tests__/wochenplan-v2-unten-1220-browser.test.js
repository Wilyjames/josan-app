// ============================================================
//  P-WOCHENPLAN-V2-UNTEN (n°122/123/124, 20.12.2026) — le Wochenplan dans Chromium 390, scène INVENTÉE de taille réelle :
//  150 personnes, 40 Baustellen (KW 51/2026), chaque jour 4 postes. Le VRAI relais du Wochenplan (f5bAppHosts.PlanZwilling →
//  planHost) est monté comme dans App.jsx l. 5724 : lui D'ABORD, puis la racine du planning (`.dispo-plan[data-anker="plan"]`).
//  PlanEdit vit dans App.jsx (épinglé, non exporté) : la scène pose à sa place une racine de planning minimale (40 Kästen),
//  la même pour AUS et AN. Carte de clés : WP_KARTE=<tsv> (carte réelle de la prod), sinon les clés V2 du Wochenplan.
//  Mesure (WP_MESS=<json>) : temps du rendu jusqu'au planning peint, tâches longues, hauteur avant le planning.
//  Captures 390 (WP_CAPTURES=<dossier>). Aucune requête réseau, aucune personne réelle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHALTER = "fix:wochenplan_v2_unten_1220";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto}";
const BASIS = { "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_terrain_1217": "an", "concept:v2_libellen_1218": "an",
  "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_dossier_1217": "an" };
const karteLesen = () => (process.env.WP_KARTE ? Object.fromEntries(fs.readFileSync(process.env.WP_KARTE, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")).map(([k, v]) => [k, v])) : { ...BASIS });

const BUEHNE = `
import { createElement as h, Fragment } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen } from "src/lib/rechteSpeicher.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import * as ZwVh from "src/modules/zwillingRegler/f5bAppHosts.js";
const MA = 150, BS = 40, F = ["SIPO", "SAKRA"];
const ids = Array.from({ length: MA }, (_, i) => "e" + String(i).padStart(3, "0"));
const UHR = ["06:00-14:00", "14:00-22:00", "22:00-06:00", "07:00-15:30"];
function stand() {
  const blocks = Array.from({ length: BS }, (_, b) => {
    const days = Array.from({ length: 7 }, (_, t) => ({ uhrzeit: UHR[(b + t) % 4] }));
    const titles = Array(7).fill("Baustelle Bank " + String(b + 1).padStart(2, "0"));
    const pers = Array.from({ length: 4 }, (_, j) => ({ perDay: Array.from({ length: 7 }, (_, t) => {
      const n = (b * 4 + j + t * 7) % MA; return { gemeldet: "MA-" + ids[n], maId: ids[n], funktion: F[j % 2] }; }) }));
    return { titles, days, soll: [{ funktion: "SIPO", anzahl: 2 }, { funktion: "SAKRA", anzahl: 2 }], pers };
  });
  const week = { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks };
  const tage = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];
  return { weeks: [week], week, sd: { mitarbeiter: ids.map((id, i) => ({ id, name: "Person MA-" + id, kuerzel: "MA-" + id })) },
    verf: Object.fromEntries(ids.map((id) => [id, Object.fromEntries(tage.map((d) => [d, "ja"]))])), antraege: [],
    qualis: ids.map((id, i) => ({ maId: id, name: "Prüfungsschein " + F[i % 2], ablauf: "2027-06-30" })) };
}
const STAND = stand();
function Planung() {
  return h("div", { className: "dispo-plan", "data-anker": "plan" }, h("h2", null, "Wochenplan KW 51"),
    STAND.week.blocks.map((b, i) => h("div", { key: i, className: "kasten", "data-kasten": i }, b.titles[0])));
}
window.__zeigen = (karte, rolle) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  akteurLeserSetzen(() => ({ name: "", rolle: rolle[0], drole: rolle[1] }));
  setRechteZeilen(["ansicht.plan", "ansicht.antr", "ansicht.lage"].map((permission) => ({ rolle: rolle[1], permission })));
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__lt = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ type: "longtask" }); } catch (e) { /* sans PerformanceObserver */ }
  const t0 = performance.now();
  window.__root.render(h(QueryClientProvider, { client: new QueryClient() }, h(Fragment, null, h(ZwVh.PlanZwilling, { ...STAND }), h(Planung))));
  return new Promise((ok) => { setTimeout(() => ok(-1), 60000); const warte = () => { const p = document.querySelector('.dispo-plan[data-anker="plan"] [data-kasten]');
    if (!p) return requestAnimationFrame(warte); requestAnimationFrame(() => setTimeout(() => ok(Math.round(performance.now() - t0)), 0)); }; warte(); });
};
`;
const ROLLE = (process.env.WP_ROLLE || "geschaeftsfuehrung:chefin").split(":");
const ZIEL = process.env.WP_CAPTURES ? path.resolve(process.env.WP_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite() {
  const ctx = await c.browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const relevé = () => { const p = document.querySelector('.dispo-plan[data-anker="plan"]'); const r = p.getBoundingClientRect();
  return { planObenPx: Math.round(r.top + window.scrollY), seiteHoehe: document.documentElement.scrollHeight, longtasks: window.__lt.length, longtaskMs: window.__lt.reduce((a, x) => a + x, 0), groessteMs: Math.max(0, ...window.__lt),
    analyse: !!document.querySelector('[data-anker="wochenplan.analyse"]'), knoepfeVorPlan: [...document.querySelectorAll("button")].filter((b) => b.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING).length,
    titel: [...document.querySelectorAll(".v2e-ueber, summary, h2, h3")].slice(0, 40).map((e) => (e.innerText || "").trim().slice(0, 60)) }; };

describe("Wochenplan 390 · scène réelle (150 personnes, 40 Baustellen)", () => {
  if (process.env.WP_SWEEP) it("balayage : une clé éteinte à la fois", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const aus = [];
    for (const k of ["", ...process.env.WP_SWEEP.split(",")]) {
      const page = await seite();
      const t = await page.evaluate(([kk, r]) => window.__zeigen(kk, r), [{ ...karteLesen(), [SCHALTER]: "aus", ...(k ? { [k]: "aus" } : {}) }, ROLLE]);
      const m = await page.evaluate(relevé);
      aus.push({ aus: k || "(carte prod)", bisPlanMs: t, longtaskMs: m.longtaskMs, groessteMs: m.groessteMs, planObenPx: m.planObenPx });
      console.error(JSON.stringify(aus.at(-1)));
      await page.context().close();
    }
    fs.writeFileSync(process.env.WP_SWEEP_OUT, JSON.stringify(aus, null, 1));
  }, 3600000);
  for (const wert of ["aus", "an"]) {
    it(`mesure et capture · clé ${wert}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const karte = { ...karteLesen(), ...Object.fromEntries(String(process.env.WP_EXTRA || "").split(",").filter(Boolean).map((x) => x.split("="))), [SCHALTER]: wert };
      const messungen = [];
      let page;
      for (let runde = 0; runde < Number(process.env.WP_RUNDEN || 3); runde++) {
        page = await seite();
        const bisPlan = await page.evaluate(([k, r]) => window.__zeigen(k, r), [karte, ROLLE]);
        if (bisPlan < 0) throw new Error("planning jamais peint : " + JSON.stringify(page.fehler).slice(0, 800) + " buendel=" + String(await page.evaluate(() => window.__buendelFehler || "")));
        await page.waitForTimeout(1500);
        messungen.push({ runde, bisPlanMs: bisPlan, ...(await page.evaluate(relevé)) });
        if (runde < Number(process.env.WP_RUNDEN || 3) - 1) await page.context().close();
      }
      expect(page.fehler, "aucune erreur").toEqual([]);
      expect(page.anfragen, "aucune requête").toEqual([]);
      if (process.env.WP_MESS) fs.writeFileSync(`${process.env.WP_MESS}-${wert}.json`, JSON.stringify(messungen, null, 1));
      if (ZIEL) { fs.mkdirSync(ZIEL, { recursive: true }); await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: path.join(ZIEL, `wochenplan-390-${wert}.png`) }); }
      if (wert === "an") {
        // les trois lignes sont SOUS le planning, visibles sans clic ; « heute » et « verdikt » fermées : aucune de leurs piles V2 n'est montée.
        // Depuis 754925b115f (Chef, 25.12. : « comme avant »), « hinweise » s'ouvre SEULE quand la page en approche : ses cartes à elle ne comptent pas ici,
        // et plus bas on exige qu'elle s'ouvre sans clic.
        const lage = await page.evaluate(() => { const p = document.querySelector('.dispo-plan[data-anker="plan"]'); const a = document.querySelector('[data-anker="wochenplan.analyse"]');
          return { nachPlan: !!(a && (p.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING)), v2: [...document.querySelectorAll('[data-anker="v2.wochenplan.band"], .v2e-karte')].filter((x) => !x.closest('[data-block="hinweise"]')).length, bloecke: document.querySelectorAll('[data-anker="wochenplan.analyse.block"]').length }; });
        expect(lage).toEqual({ nachPlan: true, v2: 0, bloecke: 3 });
        const kopf = await page.locator('[data-anker="wochenplan.analyse.block.kopf"]').allInnerTexts();
        expect(kopf.length).toBe(3);
        for (const k of ["heute", "verdikt"]) {
          expect(await page.locator(`[data-block="${k}"] [data-anker="wochenplan.analyse.block.kopf"]`).getAttribute("aria-expanded"), `${k} : fermé`).toBe("false");
          expect(await page.locator(`[data-block="${k}"] [data-anker="wochenplan.analyse.block.zahl"]`).count(), `${k} : pas de nombre avant l'ouverture`).toBe(0);
          expect(await page.locator(`[data-block="${k}"] [data-anker="wochenplan.analyse.block.koerper"]`).count(), `${k} : fermé, rien monté`).toBe(0);
        }
        if (ZIEL) { await page.locator('[data-anker="wochenplan.analyse"]').scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(ZIEL, "wochenplan-390-an-analyse.png") }); }
        const oeffnen = [];
        for (const k of ["heute", "verdikt", "hinweise"]) {
          const t0 = await page.evaluate(() => performance.now());
          const kopfK = page.locator(`[data-block="${k}"] [data-anker="wochenplan.analyse.block.kopf"]`);
          if (k === "hinweise") { await kopfK.scrollIntoViewIfNeeded(); await page.waitForSelector(`[data-block="hinweise"] [aria-expanded="true"]`, { timeout: 10000 }); }   // sans clic
          else await kopfK.click();
          await page.waitForFunction((kk) => { const b = document.querySelector(`[data-block="${kk}"] [data-anker="wochenplan.analyse.block.koerper"]`); const x = b ? (b.textContent || "").trim() : ""; return x && !/wird geladen/.test(x); }, k, { timeout: 60000 });   // le contenu est là, calculé
          const z = page.locator(`[data-block="${k}"] [data-anker="wochenplan.analyse.block.zahl"]`);
          oeffnen.push({ block: k, ms: Math.round((await page.evaluate(() => performance.now())) - t0), zahl: (await z.count()) ? await z.innerText() : null });
        }
        expect(oeffnen.every((o) => o.zahl === null || Number(o.zahl) > 0), "un nombre, ou rien ; jamais un faux 0 : " + JSON.stringify(oeffnen)).toBe(true);
        if (process.env.WP_MESS) fs.writeFileSync(`${process.env.WP_MESS}-oeffnen.json`, JSON.stringify(oeffnen, null, 1));
        expect(page.fehler, "aucune erreur à l'ouverture").toEqual([]);
      }
      await page.context().close();
    }, 300000);
  }
});
