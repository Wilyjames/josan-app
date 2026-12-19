// ============================================================
//  I146b (compte 2, 19.12.2026) — banc de la GARDE A61 de _chromium.js (a61Wache + a61Bewachen).
//  ① contre-épreuve : scène SANS FaulerBildschirm → porte vide relevée (faul, h), écran vide, page.fehler et ctx.close ROUGES ;
//    même chose pour hatRecht et meineProfile (rechte.js, fixProfileSicht1216.js absents).
//  ② remède : import * as … from "src/components/FaulerBildschirm.jsx" (+ rechte, fixProfileSicht1216) et porte remplie
//    EXPLICITEMENT → aucune lecture vide, écran monté NON VIDE, ctx.close passe.
//  ③ contre-épreuve voulue : window.__a61LeerErlaubt = true → la garde se tait (l'écran reste vide : c'était le faux vert).
//  ④ « ?worker&url » : rendu vide, l'assemblage passe.
//  ⑤ l'app n'est pas touchée : appTor.js du dépôt sans instrumentation, porte vide → null sans console.
//  Sans Chromium : le banc le dit et se tait. TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { chromiumOeffnen, buendeln } from "./_chromium.js";
import { appTorTeil, appHatRecht, appMeineProfile } from "../../modules/v2/kern/appTor.js";

const KOPF = `import { createElement as h } from "react"; import { createRoot } from "react-dom/client";
import { appFaul } from "src/modules/v2/kern/appFaul.js"; import { appHatRecht, appMeineProfile } from "src/modules/v2/kern/appTor.js";
const Klein = appFaul(() => Promise.resolve({ default: () => h("p", { "data-a61": "" }, "montiert") }), { still: true });
window.__zeigen = () => { window.__root = createRoot(document.getElementById("wurzel")); window.__root.render(h(Klein)); };
window.__rechte = () => [appHatRecht("baustellen.sehen", { role: "chefin" }), appMeineProfile({ role: "chefin" }).length];
`;
const OHNE = KOPF;
const MIT = `import * as __faul from "src/components/FaulerBildschirm.jsx"; import * as __rechte from "src/lib/rechte.js"; import * as __profile from "src/lib/fixProfileSicht1216.js";
import { appTorSetzen } from "src/modules/v2/kern/appTor.js"; import * as __react from "react";
appTorSetzen({ faul: __faul.default, h: __react.createElement, hatRecht: __rechte.hatRecht, meineProfile: __profile.meineProfile });
window.__appTeile = [__faul, __rechte, __profile].length;
` + KOPF;
const WORKER = `import w from "./gibt-es-nicht.js?worker&url"; import u from "./auch-nicht.js?url"; window.__worker = [typeof w, w, typeof u];`;

let c, ohne, mit, worker;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) [ohne, mit, worker] = await Promise.all([buendeln(OHNE), buendeln(MIT), buendeln(WORKER)]); }, 240000);
afterAll(async () => { if (c && c.browser) { const b = c.browser; c.browser = null; await b.close().catch(() => {}); } });

async function zeige(skript, { erlaubt = false } = {}) {
  const page = await c.seite((erlaubt ? "window.__a61LeerErlaubt = true;\n" : "") + skript, { breite: 1280 });
  await page.evaluate(() => window.__zeigen());
  await page.waitForTimeout(400);
  return page;
}

describe("① contre-épreuve : scène sans FaulerBildschirm → ROUGE", () => {
  it("faul et h relevés, écran vide, page.fehler et ctx.close rouges", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await zeige(ohne);
    expect(await page.evaluate(() => window.__a61Leer)).toEqual(["faul", "h"]);
    expect((await page.locator("#wurzel").innerText()).trim()).toBe("");
    expect(page.fehler.filter((t) => t.startsWith("[A61] porte vide"))).toEqual(["[A61] porte vide : faul", "[A61] porte vide : h"]);
    await expect(page.context().close()).rejects.toThrow(/porte A61 vide.*faul/);
  }, 120000);
  it("hatRecht et meineProfile relevés (rechte.js, fixProfileSicht1216.js absents) ; fermé, jamais deviné ouvert", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await c.seite(ohne, { breite: 1280 });
    expect(await page.evaluate(() => window.__rechte())).toEqual([false, 0]);
    expect(await page.evaluate(() => window.__a61Leer)).toEqual(["hatRecht", "meineProfile"]);
    await expect(page.context().close()).rejects.toThrow(/hatRecht ; .*meineProfile/);
  }, 120000);
});

describe("② remède : porte remplie explicitement → VERT POUR DE VRAI", () => {
  it("aucune lecture vide, faul est une fonction, écran monté non vide, ctx.close passe", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await zeige(mit);
    await page.locator("[data-a61]").waitFor({ timeout: 20000 });
    expect(await page.evaluate(() => window.__a61Leer || [])).toEqual([]);
    expect((await page.locator("#wurzel").innerText()).trim()).toBe("montiert");
    expect(page.fehler).toEqual([]);
    await expect(page.context().close()).resolves.toBeUndefined();
  }, 120000);
});

describe("③ contre-épreuve voulue : window.__a61LeerErlaubt", () => {
  it("la garde se tait ; l'écran reste vide (le faux vert d'avant la garde)", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await zeige(ohne, { erlaubt: true });
    expect(await page.evaluate(() => window.__a61Leer || [])).toEqual([]);
    expect((await page.locator("#wurzel").innerText()).trim()).toBe("");
    expect(page.fehler).toEqual([]);
    await expect(page.context().close()).resolves.toBeUndefined();
  }, 120000);
});

describe("④ ?worker&url", () => {
  it("rendu vide, l'assemblage passe", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    expect(worker).not.toMatch(/__buendelFehler/);
    const page = await c.seite(worker, { breite: 390 });
    expect(await page.evaluate(() => window.__worker)).toEqual(["string", "", "string"]);
    await page.context().close();
  }, 120000);
});

describe("⑤ l'app n'est pas touchée", () => {
  it("appTor.js du dépôt : porte vide → null / false / [] sans console ; ni « __a61 » ni « porte vide : » dans le fichier", () => {
    const warn = vi.spyOn(console, "error");
    expect([appTorTeil("faul"), appHatRecht("x", {}), appMeineProfile({})]).toEqual([null, false, []]);
    expect(warn).not.toHaveBeenCalled(); warn.mockRestore();
    expect(fs.readFileSync(path.resolve(__dirname, "../../modules/v2/kern/appTor.js"), "utf8")).not.toMatch(/__a61|porte vide :/);
  });
});
