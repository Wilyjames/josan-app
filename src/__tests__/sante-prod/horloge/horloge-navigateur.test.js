// ============================================================
//  SENTINELLE de l'horloge déplacée, côté NAVIGATEUR (L-REFUS-8 · 1, 12.11.2026 ; verdict de A, 7ox0).
//  Un rejeu daté qui n'avance que l'horloge de Node laisse la page Playwright au jour réel : un banc
//  navigateur « vert » au 29.02.2028 ne prouverait rien. setup-horloge.mjs pose donc l'instant déplacé
//  dans chaque contexte ouvert par le banc.
//   N1  avec BANC_HORLOGE : browser.newContext → la page lit l'instant demandé, et son horloge avance ;
//   N2  avec BANC_HORLOGE : browser.newPage (contexte implicite) → idem ;
//   N3  sans BANC_HORLOGE : la page lit l'heure réelle (rien n'est posé).
// ============================================================
import { describe, it, expect, afterEach, afterAll } from "vitest";
import process from "node:process";
import { existsSync } from "node:fs";
import { chromium } from "playwright";

// 23.12 : le Chromium de la machine d'abord (même idiome que les autres bancs navigateur), sinon celui de Playwright.
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
const SETUP = "./setup-horloge.mjs";
const DateAvant = globalThis.Date;
const envAvant = process.env.BANC_HORLOGE;
let n = 0;
const poser = async (instant) => {
  if (instant == null) delete process.env.BANC_HORLOGE; else process.env.BANC_HORLOGE = instant;
  await import(/* @vite-ignore */ `${SETUP}?navigateur=${++n}`);
};
const browsers = [];
const starten = async () => { const b = await chromium.launch(PFAD ? { executablePath: PFAD } : {}); browsers.push(b); return b; };
const seiteZeit = (p) => p.evaluate(() => [new Date().toISOString(), Date.now()]);
afterEach(() => {
  globalThis.Date = DateAvant;
  if (envAvant == null) delete process.env.BANC_HORLOGE; else process.env.BANC_HORLOGE = envAvant;
});
afterAll(async () => { for (const b of browsers) await b.close().catch(() => {}); });

describe("horloge déplacée : le navigateur suit", () => {
  it("N1 · newContext : la page lit l'instant demandé, et l'horloge avance", async () => {
    await poser("2028-02-29T10:00:00.000Z");
    const b = await starten();
    const ctx = await b.newContext();
    const p = await ctx.newPage(); await p.setContent("<p>banc</p>");
    const [iso, t0] = await seiteZeit(p);
    expect(iso.slice(0, 13)).toBe("2028-02-29T10");
    await new Promise((r) => setTimeout(r, 300));
    const [, t1] = await seiteZeit(p);
    expect(t1).toBeGreaterThan(t0);
    expect(await p.evaluate(() => new Promise((r) => setTimeout(() => r("minuteur"), 50)))).toBe("minuteur");
  }, 60000);

  it("N2 · newPage (contexte implicite) : idem", async () => {
    await poser("2026-12-31T23:30:00.000Z");
    const b = await starten();
    const p = await b.newPage(); await p.setContent("<p>banc</p>");
    const [iso] = await seiteZeit(p);
    expect(iso.slice(0, 13)).toBe("2026-12-31T23");
  }, 60000);

  it("N3 · sans BANC_HORLOGE : l'heure réelle", async () => {
    await poser(null);
    const b = await starten();
    const p = await b.newPage(); await p.setContent("<p>banc</p>");
    const [, t] = await seiteZeit(p);
    expect(Math.abs(t - DateAvant.now())).toBeLessThan(60000);
  }, 60000);
});
