// ============================================================
//  DESIGN PREMIUM 1218 — la mise en page premium dans Chromium (scène browser/planspiel.jsx ?design=1, feuille de l'app, ville générée).
//   ① clé AUS : la porte et la ville d'aujourd'hui — aucune feuille ps1215-design, aucun data-pl-design, aucune étiquette
//      retirée, l'en-tête dans le flux, les onglets dans le flux ;
//   ② AN, 1280 : la ville de bord à bord dans la porte ; les onglets, le titre et les outils flottent sans se toucher ; chaque
//      onglet reste cliquable (rien ne le couvre) ; les étiquettes sont posées ; aucune étiquette visible n'est coupée par un
//      panneau de verre ; aucune erreur de console ;
//   ③ AN, 390 / 768 / 1024 / 1280 / 1440 / 1920, clair et sombre, la fiche « Baustellen » ouverte : aucun défilement
//      horizontal ; en-tête sans chevauchement ; au-delà du téléphone, la barre des questions reste à gauche de la fiche et
//      la fiche commence sous l'en-tête ; au téléphone, la fiche est la feuille du bas, au-dessus de la barre ; aucun libellé
//      de la barre ne déborde ; aucune étiquette visible sous un panneau ;
//   ④ AN, plein écran : la ville couvre la fenêtre, le titre et les outils flottent, on en sort ;
//   ⑤ (tourne toujours ; RELEVES=<dossier>, sinon un dossier temporaire) : les captures « après » (390 et 1280, clair et sombre, échelle 2, la fenêtre) — la même scène que
//      les captures « avant » (docs/plan-1217/planspiel-design/avant : ?p=chefin&an=1&pult=1&live=1), plus ?design=1 ; « avant »
//      tenait dans la fenêtre (la page n'était pas plus haute), « après » montre la même fenêtre : le Steuerpult, sous la ville,
//      n'est pas dans le cadre, ni avant ni après. Et les autres largeurs de la règle (768, 1440, 1920, clair et sombre,
//      échelle 1) dans <dossier>/largeurs.
//  DONNÉES INVENTÉES (Baustellen, personnes : « (erfunden) »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const RELEVES = process.env.RELEVES || "";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ design = true, bau = false, breite = 1280, hoehe = 900, dark = false, query = "p=chefin&an=1", skala = 1, warten = 900 } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: skala });
  const page = await context.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${query}${bau ? "&bau=1" : ""}${design ? "&design=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  await page.waitForTimeout(warten);
  return { context, page, fehler };
};

// les boîtes de la mise en page, et les étiquettes visibles qu'un panneau de verre couvrirait
const lage = (page) => page.evaluate(() => {
  const pl = document.querySelector(".ps1215 .pl.pl-in-app"), tor = pl.closest(".ps1215-tor"), reiter = tor ? tor.querySelector(":scope > .seg2") : null;
  const r = (e) => { if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 ? { l: b.left, r: b.right, o: b.top, u: b.bottom, w: b.width, h: b.height } : null; };
  const q = (s) => r(pl.querySelector(s));
  const voll = pl.classList.contains("pl-voll");
  const decken = [".pl-titel", ".pl-werk", ".pl-fragen", ".pl-zeichen", ".pl-start", ".pl-seite", ".pl-spiel"].map(q).filter(Boolean);
  if (!voll && r(reiter)) decken.push(r(reiter));
  const schnitt = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.u, b.u) - Math.max(a.o, b.o) > 1;
  const chips = [...pl.querySelectorAll(".o.chip")];
  const sichtbar = chips.filter((g) => { const c = getComputedStyle(g); return c.display !== "none" && c.visibility !== "hidden"; });
  const unterGlas = sichtbar.filter((g) => { const b = r(g); return b && decken.some((d) => schnitt(b, d)); }).map((g) => g.dataset.o);
  const fragen = pl.querySelector(".pl-fragen");
  return {
    design: !!(window.PL && window.PL.design), attr: pl.getAttribute("data-pl-design"), stile: document.querySelectorAll("style#ps1215-design").length,
    unter: pl.querySelectorAll(".pl-unter").length, oben: pl.style.getPropertyValue("--pl-oben"), voll,
    kopfPos: getComputedStyle(pl.querySelector(".pl-kopf")).position, reiterPos: reiter ? getComputedStyle(reiter).position : null,
    tor: r(tor), pl: r(pl), buehne: q(".pl-buehne"), reiter: voll ? null : r(reiter), titel: q(".pl-titel"), werk: q(".pl-werk"), fragen: q(".pl-fragen"), seite: q(".pl-seite"),
    gestellt: chips.filter((g) => /translate\((?!0 0\))/.test(g.getAttribute("transform") || "")).length,
    sichtbar: sichtbar.length, unterGlas,
    ueber: fragen ? [...fragen.querySelectorAll("button")].filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.dataset.frage) : [],
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
  };
});
const schnitt = (a, b) => !!(a && b) && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.u, b.u) - Math.max(a.o, b.o) > 1;
const knips = async (page, name, wohin = RELEVES) => { if (!wohin) return null; const ziel = path.join(wohin, path.dirname(name)); fs.mkdirSync(ziel, { recursive: true }); const datei = path.join(wohin, `${name}.png`); await page.screenshot({ path: datei }); return datei; };

describe("DESIGN PREMIUM 1218 · la mise en page premium, Chromium", () => {
  it("① clé AUS : la porte et la ville d'aujourd'hui", async () => {
    const { context, page, fehler } = await oeffnen({ design: false });
    const l = await lage(page);
    expect(l).toMatchObject({ design: false, attr: null, stile: 0, unter: 0, oben: "", voll: false });
    expect(l.kopfPos).not.toBe("absolute");
    expect(l.reiterPos).not.toBe("absolute");
    expect(l.buehne.o).toBeGreaterThan(l.titel.u);   // l'en-tête au-dessus de la ville, comme avant
    expect(fehler).toEqual([]);
    await context.close();
  }, 300000);

  it("② AN, 1280 : la ville de bord à bord, l'en-tête flottant, les onglets cliquables, aucune étiquette coupée", async () => {
    const { context, page, fehler } = await oeffnen({});
    const l = await lage(page);
    expect(l).toMatchObject({ design: true, attr: "premium", stile: 1, voll: false, kopfPos: "absolute", reiterPos: "absolute" });
    expect(l.oben).toMatch(/^\d+(\.\d+)?rem$/);
    // de bord à bord : la scène est la porte entière (à un trait près)
    for (const k of ["l", "r", "o", "u"]) { expect(Math.abs(l.pl[k] - l.tor[k])).toBeLessThanOrEqual(2); expect(Math.abs(l.buehne[k] - l.pl[k])).toBeLessThanOrEqual(1); }
    // les trois îlots flottent sans se toucher, dans la porte
    expect(schnitt(l.reiter, l.titel)).toBe(false); expect(schnitt(l.reiter, l.werk)).toBe(false); expect(schnitt(l.titel, l.werk)).toBe(false);
    for (const b of [l.reiter, l.titel, l.werk, l.fragen]) { expect(b.l).toBeGreaterThanOrEqual(l.pl.l); expect(b.r).toBeLessThanOrEqual(l.pl.r); }
    // chaque onglet de la porte : c'est lui qu'on touche en son centre
    expect(await page.evaluate(() => [...document.querySelectorAll(".ps1215-tor > .seg2 button")].map((b) => { const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === b || b.contains(e)); }))).toEqual([true, true]);
    expect(l.gestellt).toBeGreaterThan(20);
    expect(l.sichtbar).toBeGreaterThan(20);
    expect(l.unterGlas).toEqual([]);
    expect(l.sw).toBe(l.cw);
    expect(fehler).toEqual([]);
    await context.close();
  }, 300000);

  for (const dark of [false, true]) {
    it(`③ AN, six largeurs, ${dark ? "sombre" : "clair"}, la fiche « Baustellen » ouverte`, async () => {
      for (const breite of [390, 768, 1024, 1280, 1440, 1920]) {
        const { context, page, fehler } = await oeffnen({ bau: true, breite, hoehe: breite === 390 ? 844 : 900, dark });
        const vor = await lage(page);
        expect([breite, vor.sw]).toEqual([breite, vor.cw]);
        expect([breite, schnitt(vor.reiter, vor.titel), schnitt(vor.reiter, vor.werk), schnitt(vor.titel, vor.werk)]).toEqual([breite, false, false, false]);
        expect([breite, vor.unterGlas]).toEqual([breite, []]);
        await page.click('.ps1215 .pl-fragen button[data-frage="baustellen"]');
        await page.waitForTimeout(900);
        const l = await lage(page);
        expect(l.seite).not.toBeNull();
        expect([breite, l.sw]).toEqual([breite, l.cw]);
        expect([breite, l.ueber]).toEqual([breite, []]);
        if (breite >= 761) {
          expect([breite, l.fragen.r <= l.seite.l]).toEqual([breite, true]);
          expect([breite, l.seite.o >= Math.max(l.titel.u, l.werk.u)]).toEqual([breite, true]);
        } else {
          expect([breite, l.seite.u <= l.fragen.o + 1]).toEqual([breite, true]);
          expect([breite, l.seite.o >= l.titel.u]).toEqual([breite, true]);
        }
        expect([breite, l.unterGlas]).toEqual([breite, []]);
        expect([breite, fehler]).toEqual([breite, []]);
        await context.close();
      }
    }, 900000);
  }

  it("④ AN, plein écran : la ville couvre la fenêtre, le titre et les outils flottent, on en sort", async () => {
    const { context, page, fehler } = await oeffnen({});
    await page.click(".ps1215 .pl-wk.voll");
    await page.waitForTimeout(900);
    const l = await lage(page);
    expect(l.voll).toBe(true);
    expect([l.pl.l, l.pl.o, Math.round(l.pl.w), Math.round(l.pl.h)]).toEqual([0, 0, 1280, 900]);
    expect(schnitt(l.titel, l.werk)).toBe(false);
    expect(l.unterGlas).toEqual([]);
    await page.click(".ps1215 .pl-wk.voll");
    await page.waitForTimeout(900);
    const z = await lage(page);
    expect(z.voll).toBe(false);
    expect(z.unterGlas).toEqual([]);
    expect(fehler).toEqual([]);
    await context.close();
  }, 300000);

  // 19.12 (COORD 04:42Z : un « skipped » compte rouge) : ⑤ tourne TOUJOURS ; sans RELEVES, les captures vont dans un dossier
  // temporaire effacé à la fin — le test vérifie que la ville s'ouvre, que chaque capture est écrite (> 1 ko), aucune erreur (seul
  // le canal temps réel vers le port mort de la scène est écarté, règle de montagen-browser-1218)
  it("⑤ les captures « après » (même scène que « avant », plus ?design=1 ; RELEVES, sinon un dossier temporaire)", async () => {
    const HAFEN_TOT = /^WebSocket connection to 'ws:\/\/127\.0\.0\.1:9\/realtime\/|^\[realtime\] rechte_rt : Kanal abgewiesen/;
    const wohin = RELEVES || fs.mkdtempSync(path.join(os.tmpdir(), "design-1218-"));
    const bilder = [];
    try {
      for (const breite of [390, 1280, 768, 1440, 1920]) for (const dark of [false, true]) {
        const paar = breite === 390 || breite === 1280;   // la paire avant/après : échelle 2 ; les autres largeurs : échelle 1
        const { context, page, fehler } = await oeffnen({ query: "p=chefin&an=1&pult=1&live=1", breite, hoehe: breite === 390 ? 844 : 900, dark, skala: paar ? 2 : 1, warten: 2500 });
        try {
          expect(await page.evaluate(() => !!document.querySelector(".ps1215 .pl.pl-in-app[data-pl-design]"))).toBe(true);
          bilder.push(await knips(page, `${paar ? "" : "largeurs/"}${breite}-${dark ? "dunkel" : "hell"}`, wohin));
          expect([breite, dark, fehler.filter((t) => !HAFEN_TOT.test(t))]).toEqual([breite, dark, []]);
        } finally { await context.close(); }
      }
      expect(bilder.length).toBe(10);
      for (const b of bilder) expect(fs.statSync(b).size, b).toBeGreaterThan(1000);
    } finally { if (!RELEVES) fs.rmSync(wohin, { recursive: true, force: true }); }
  }, 600000);
});
