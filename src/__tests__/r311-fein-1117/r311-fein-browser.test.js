// ============================================================
//  17.11.2026 (ordre du coordinateur : « toute l'app n'est plus raffinée comme avant sur grand écran »).
//  BANC NAVIGATEUR : Vite + Chromium, monde local ?dev=dispo (aucune requête hors 127.0.0.1),
//  Disposition › Wochenplan, rôle Administrator. Trois états, posés par le VRAI poseur
//  (responsiveGesamtEinsetzen) après _readFromFuerBank :
//    AUS   : aucune clé — le rendu d'avant R3.1.1 ;
//    R311  : ui:responsive_gesamt = "an" — la prod d'aujourd'hui ;
//    FEIN  : + ui:responsive_gesamt_fein = "an" — le correctif.
//  Mesuré à 390, 1440, 1600, 1920, 2560 px :
//   (a) TÉMOIN : sous R311, à 1600 et 1920 px, --fs-md, le texte et le menu grandissent (la cause) ;
//   (b) FEIN à 1600 et 1920 px = AUS, au pixel près des mesures (tailles, menu, largeur du contenu) ;
//   (c) sous 1600 px (390, 1440), FEIN = R311 : le téléphone et le portable ne bougent pas ;
//   (d) à 2560 px, FEIN reste au-dessus d'AUS (×1,1) et sous R311 (×1,3) ;
//   (e) aucune barre horizontale ; la feuille est bornée à html[data-r311][data-r311-fein].
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser;
const fremd = [];
const M = { AUS: {}, R311: {}, FEIN: {} };
const BREITEN = [[390, 844], [1440, 900], [1600, 900], [1920, 1080], [2560, 1440]];
const KEYS = { AUS: {}, R311: { "ui:responsive_gesamt": "an" }, FEIN: { "ui:responsive_gesamt": "an", "ui:responsive_gesamt_fein": "an" } };

const MESSEN = `(() => {
  const b = getComputedStyle(document.body); const main = document.querySelector("main");
  const side = document.querySelector("aside, nav.side, .side, .sidebar");
  const txt = [...(main ? main.querySelectorAll("*") : [])].filter((e) => e.children.length === 0 && (e.textContent || "").trim() && e.getBoundingClientRect().width > 0);
  const summe = txt.reduce((s, e) => s + parseFloat(getComputedStyle(e).fontSize), 0);
  const groesse = (v) => { const e = document.createElement("span"); e.style.fontSize = "var(" + v + ")"; document.body.appendChild(e); const f = getComputedStyle(e).fontSize; e.remove(); return f; };
  void b;
  return { md: groesse("--fs-md"), sm: groesse("--fs-sm"), xl: groesse("--fs-xl"),
    mittel: txt.length ? Math.round(100 * summe / txt.length) / 100 : 0, mainW: main ? Math.round(main.getBoundingClientRect().width) : 0,
    sideW: side ? Math.round(side.getBoundingClientRect().width) : 0,
    quer: document.documentElement.scrollWidth > innerWidth, attrs: [...document.documentElement.attributes].map((a) => a.name).filter((n) => n.startsWith("data-r311")).sort().join(",") };
})()`;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"),
    logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  const basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 180000 });
  await page.getByText("Disposition", { exact: true }).filter({ visible: true }).first().click({ timeout: 60000 });
  await page.waitForTimeout(3000);
  for (const zustand of ["AUS", "R311", "FEIN"]) {
    await page.evaluate(`(async () => {
      const F = await import("/src/data/backendFlag.js"); const S = await import("/src/styles/responsiveGesamtSchalter.js");
      for (const a of ["data-r311", "data-r311-fein"]) document.documentElement.removeAttribute(a);
      F._readFromFuerBank(${JSON.stringify(KEYS[zustand])}); S.responsiveGesamtEinsetzen(document);
    })()`);
    for (const [w, h] of BREITEN) {
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(900);
      M[zustand][w] = await page.evaluate(MESSEN);
      if (process.env.MESSUNG && w >= 1440) await page.screenshot({ path: path.join(process.env.MESSUNG, zustand + "-" + w + ".png") });   // seulement sur demande
    }
    await page.setViewportSize({ width: 1600, height: 900 });
  }
  await ctx.close();
  if (process.env.MESSUNG) fs.writeFileSync(path.join(process.env.MESSUNG, "messung.json"), JSON.stringify(M, null, 1));
}, 600000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

const px = (v) => parseFloat(v);
// Le texte moyen bouge de quelques centièmes entre deux mesures (horloge, notification) : tolérance 0,15 px, sur lui seul.
const gleich = (a, b, msg) => {
  const ohne = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== "attrs" && k !== "mittel"));
  const ra = ohne(a), rb = ohne(b), ma = a.mittel, mb = b.mittel;
  expect(ra, msg + " " + JSON.stringify(a) + " / " + JSON.stringify(b)).toEqual(rb);
  expect(Math.abs(ma - mb), msg + " texte moyen " + ma + " / " + mb).toBeLessThanOrEqual(0.15);
};
describe("R3.1.1 fein : le grand écran retrouve ses tailles, le téléphone ne bouge pas", () => {
  it("les trois états sont bien posés par le poseur", () => {
    expect(M.AUS[1600].attrs).toBe("");
    expect(M.R311[1600].attrs).toBe("data-r311");
    expect(M.FEIN[1600].attrs).toBe("data-r311,data-r311-fein");
  });
  it("(a) TÉMOIN : sous R311, à 1600 et 1920 px, tout grandit (la cause)", () => {
    for (const w of [1600, 1920]) {
      expect(px(M.R311[w].md), w + " " + JSON.stringify(M.R311[w])).toBeGreaterThan(px(M.AUS[w].md));
      expect(M.R311[w].mittel, w).toBeGreaterThan(M.AUS[w].mittel);
      expect(M.R311[w].mainW, w).toBeLessThan(M.AUS[w].mainW);
    }
  });
  it("(b) FEIN à 1600 et 1920 px = AUS (tailles, texte moyen, largeur du contenu)", () => {
    for (const w of [1600, 1920]) {
      gleich(M.FEIN[w], M.AUS[w], "FEIN/AUS " + w);
    }
  });
  it("(c) sous 1600 px (390, 1440), FEIN = R311 : rien ne bouge au téléphone ni au portable", () => {
    for (const w of [390, 1440]) {
      gleich(M.FEIN[w], M.R311[w], "FEIN/R311 " + w);
    }
  });
  it("(d) à 2560 px, FEIN reste entre AUS et R311", () => {
    expect(px(M.FEIN[2560].md)).toBeGreaterThan(px(M.AUS[2560].md));
    expect(px(M.FEIN[2560].md)).toBeLessThan(px(M.R311[2560].md));
  });
  it("(e) aucune barre horizontale ; la feuille est bornée à html[data-r311][data-r311-fein]", () => {
    for (const z of ["AUS", "R311", "FEIN"]) for (const [w] of BREITEN) expect(M[z][w].quer, z + " " + w).toBe(false);
    const css = fs.readFileSync(path.join(WURZEL, "src/styles/responsiveGesamtFein.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const sels = css.match(/[^{}]+(?=\{)/g).map((s) => s.trim()).filter((s) => !s.startsWith("@"));
    expect(sels.length).toBe(2);
    for (const s of sels) expect(s).toBe("html[data-r311][data-r311-fein]");
  });
});
