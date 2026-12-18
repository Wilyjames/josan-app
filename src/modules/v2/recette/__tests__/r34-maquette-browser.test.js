// V2-RECETTE · R34 (concept §18.3) sur la maquette L3 (docs/v2-1216/maquette/index.html, R-D) : « la même décision à
// 390, 768, 1 440 et 1 920 pixels, thèmes clair et sombre, clavier et langues actives → montants et unités lisibles,
// accès aux commandes, retour au contexte, aucun statut porté seulement par la couleur ».
// Chromium (Playwright préinstallé), page locale, aucun réseau. Données de la maquette : inventées.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SEITE = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "../../../../../docs/v2-1216/maquette/index.html")).href;
const BREITEN = [390, 768, 1440, 1920];
const THEMEN = ["hell", "dunkel"];
let browser;

beforeAll(async () => {
  const { chromium } = await import("playwright");
  browser = await chromium.launch();
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function oeffnen(breite, thema, bild = "varianten") {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1, javaScriptEnabled: true });
  await ctx.route(/^(?!file:)/, (r) => r.abort());                        // aucun réseau
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.goto(`${SEITE}${thema === "dunkel" ? "?thema=dunkel" : ""}#${bild}`);
  await page.waitForSelector("#haupt .karte");
  return { ctx, page, fehler };
}

// contraste WCAG d'un élément contre le premier fond opaque de ses ancêtres
const KONTRAST = `(sel) => {
  const rgb = (s) => (s.match(/[\\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length === 3 || (c.length === 4 && c[3] === 1)) return c.slice(0, 3); } return rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3); };
  return [...document.querySelectorAll(sel)].filter((e) => e.offsetParent && e.textContent.trim()).map((e) => {
    const a = lum(rgb(getComputedStyle(e).color).slice(0, 3)), b = lum(fond(e));
    return { text: e.textContent.trim().slice(0, 40), k: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 };
  });
}`;

describe("R34 · même décision, quatre largeurs, deux thèmes", () => {
  for (const breite of BREITEN) for (const thema of THEMEN) {
    it(`R34 · ${breite} px · ${thema} : lisible sans défilement horizontal, montants avec unité, statuts avec mot et icône, contraste ≥ 4,5`, async () => {
      const { ctx, page, fehler } = await oeffnen(breite, thema);
      try {
        expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(thema === "dunkel" ? "dark" : "light");
        const breiteDok = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(breiteDok).toBeLessThanOrEqual(breite);
        // montants : chaque € et chaque Std. visible tient dans la fenêtre, police ≥ 12 px
        const zahlen = await page.evaluate((b) => {
          const out = [];
          const w = document.createTreeWalker(document.getElementById("haupt"), NodeFilter.SHOW_TEXT);
          for (let n = w.nextNode(); n; n = w.nextNode()) {
            if (!/\d\s?(€|Std\.)/.test(n.nodeValue)) continue;
            const el = n.parentElement; if (!el.offsetParent) continue;
            const r = el.getBoundingClientRect();
            out.push({ t: n.nodeValue.trim().slice(0, 30), px: parseFloat(getComputedStyle(el).fontSize), drin: r.left >= -1 && r.right <= b + 1 });
          }
          return out;
        }, breite);
        expect(zahlen.length).toBeGreaterThan(0);
        expect(zahlen.filter((z) => !z.drin || z.px < 12)).toEqual([]);
        const text = await page.evaluate(() => document.getElementById("haupt").innerText);
        expect(text).not.toMatch(/\d\s?h\b/);                              // « Std. », jamais « h »
        // statuts : jamais la couleur seule (mot + icône), sur Lage où vivent les verdicts
        await page.click('#reiter button[data-geh="lage"]');
        await page.click("#haupt details summary");
        const vds = await page.evaluate(() => [...document.querySelectorAll("#haupt .vd")].filter((e) => e.offsetParent).map((e) => { const i = e.querySelector("svg"); const r = i && i.getBoundingClientRect(); return { wort: e.textContent.trim(), icon: !!r && r.width > 0 && r.height > 0 && getComputedStyle(i).visibility !== "hidden" }; }));
        expect(vds.length).toBeGreaterThan(0);
        for (const v of vds) { expect(v.icon).toBe(true); expect(v.wort).toMatch(/^(bereit|zu bestätigen|nicht möglich)$/); }
        const k = await page.evaluate(`(${KONTRAST})("#haupt .vd, #haupt p, #haupt b, #reiter button")`);
        expect(k.filter((x) => x.k < 4.5)).toEqual([]);
        expect(fehler).toEqual([]);
      } finally { await ctx.close(); }
    }, 60000);
  }
});

describe("R34 · clavier, retour au contexte, langue", () => {
  it("R34 · clavier seul : la navigation atteint les commandes, Entrée ouvre la vue, le focus revient au contenu ; retour à la Lage", async () => {
    const { ctx, page, fehler } = await oeffnen(390, "hell", "lage");
    try {
      expect(await page.evaluate(() => document.documentElement.lang)).toBe("de");
      // Tab jusqu'au bouton « Varianten vergleichen » de la barre, puis Entrée
      let gefunden = false;
      for (let i = 0; i < 40 && !gefunden; i += 1) {
        await page.keyboard.press("Tab");
        gefunden = await page.evaluate(() => document.activeElement && document.activeElement.dataset && document.activeElement.dataset.geh === "varianten");
      }
      expect(gefunden).toBe(true);
      const fokusSichtbar = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== "none");
      expect(fokusSichtbar).toBe(true);
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => location.hash === "#varianten");
      expect(await page.evaluate(() => document.activeElement.id)).toBe("haupt");
      expect(await page.evaluate(() => document.querySelector('#reiter [aria-current="page"]').dataset.geh)).toBe("varianten");
      // retour au contexte : depuis le Wochenplan, le verdict renvoie à la Lage
      await page.goto(`${SEITE}#wochenplan`);
      await page.waitForSelector("#haupt .karte");
      const pop = await page.$("#haupt .vpop");
      expect(pop).toBeTruthy();
      await pop.focus();
      await page.keyboard.press("Enter");
      const zurueck = await page.$('#wpPop button[data-geh="lage"]');
      expect(zurueck).toBeTruthy();
      await zurueck.focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => location.hash === "#lage");
      expect(await page.evaluate(() => document.getElementById("haupt").innerText)).toMatch(/69 Std\. noch zu klären/);
      // thème au clavier
      await page.focus("#thema");
      await page.keyboard.press("Enter");
      expect(await page.evaluate(() => [document.documentElement.dataset.theme, document.getElementById("thema").getAttribute("aria-pressed")])).toEqual(["dark", "true"]);
      expect(fehler).toEqual([]);
    } finally { await ctx.close(); }
  }, 60000);
});
