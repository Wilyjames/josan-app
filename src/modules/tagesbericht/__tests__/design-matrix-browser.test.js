// ============================================================
//  TAGESBERICHT · DESIGN TB.2 R2 (k97p M3, lots 5/6) — MonatsMatrix MESURÉE dans Chromium, pas lue dans la feuille.
//  Le banc ⑥ de design-tag-zwei ne lisait que le texte de la feuille : il restait vert alors que les chiffres des
//  personnes restaient centrés (button.tb-matrix-zelle est une grille place-items:center, text-align:right n'y fait rien).
//  Ici, la VRAIE MonatsMatrix sous la VRAIE feuille de l'app, à 1500 px :
//   ① clé AN (.tb-modul[data-design]) : pour chaque colonne de mois, le bord droit du texte de l'en-tête, des chiffres
//     de chaque personne (le <button>) et de TEAM GESAMT tombent à 2 px près ;
//   ② clé AUS : le rendu d'hier — en-tête, chiffres des personnes et TEAM GESAMT centrés dans leur case (2 px près).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/matrix.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

/** Pour chaque matrice et chaque colonne de mois : la case et le texte (Range) de l'en-tête, des personnes, de TEAM GESAMT. */
async function messen(design) {
  const page = await browser.newPage({ viewport: { width: 1500, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE + (design ? "?design=1" : ""));
  await page.waitForSelector("div.tb-matrix[data-matrix=stunden] tr[data-person=TEAM]", { timeout: 90000 });
  const m = await page.evaluate(() => {
    const text = (el) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 3) });
      const n = w.nextNode(); if (!n) return null;
      const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
      return { l: b.left, r: b.right };
    };
    const box = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, r: b.right }; };
    return [...document.querySelectorAll("div.tb-matrix[data-matrix]")].map((mx) => {
      const kopf = [...mx.querySelectorAll("thead tr > th")];
      const monate = kopf.filter((th) => !th.classList.contains("tb-matrix-summe")).slice(1);
      return {
        art: mx.dataset.matrix,
        modulDesign: mx.closest(".tb-modul").hasAttribute("data-design"),
        spalten: monate.map((th) => {
          const i = kopf.indexOf(th);
          const zelle = (tr) => tr.children[i];
          return {
            kopf: { zelle: box(th), text: text(th) },
            personen: [...mx.querySelectorAll("tbody tr[data-person]:not([data-person=TEAM])")]
              .map((tr) => ({ zelle: box(zelle(tr)), knopf: box(zelle(tr).querySelector("button.tb-matrix-zelle")), text: text(zelle(tr)) })),
            team: (() => { const td = zelle(mx.querySelector("tr[data-person=TEAM]")); return { zelle: box(td), text: text(td) }; })(),
          };
        }),
        scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
  });
  await page.close();
  return m;
}
const mitte = (b) => (b.l + b.r) / 2;

describe("R2 · MonatsMatrix au PC (1500 px), mesurée dans Chromium", () => {
  it("① clé AN : les chiffres des personnes et de TEAM GESAMT sous le bord droit de leur en-tête (≤ 2 px)", async () => {
    const matrizen = await messen(true);
    expect(matrizen.map((x) => x.art)).toEqual(["tage", "stunden"]);
    for (const mx of matrizen) {
      expect(mx.modulDesign).toBe(true);
      expect(mx.spalten).toHaveLength(11);
      for (const [i, sp] of mx.spalten.entries()) {
        const ort = mx.art + " · Monat " + (i + 1);
        // l'en-tête est bien à droite (pas centré) : son texte finit près du bord droit de sa case
        expect(sp.kopf.zelle.r - sp.kopf.text.r, ort + " · en-tête collé à droite").toBeLessThan((sp.kopf.zelle.r - sp.kopf.zelle.l - (sp.kopf.text.r - sp.kopf.text.l)) / 2 - 2);
        for (const [p, z] of sp.personen.entries())
          expect(Math.abs(z.text.r - sp.kopf.text.r), ort + " · personne " + p + " (écart " + (z.text.r - sp.kopf.text.r).toFixed(1) + " px)").toBeLessThanOrEqual(2);
        expect(Math.abs(sp.team.text.r - sp.kopf.text.r), ort + " · TEAM GESAMT").toBeLessThanOrEqual(2);
      }
    }
  }, 180000);

  it("② clé AUS : le rendu d'hier — en-tête, personnes et TEAM GESAMT centrés dans leur case (≤ 2 px)", async () => {
    const matrizen = await messen(false);
    for (const mx of matrizen) {
      expect(mx.modulDesign).toBe(false);
      for (const [i, sp] of mx.spalten.entries()) {
        const ort = mx.art + " · Monat " + (i + 1);
        expect(Math.abs(mitte(sp.kopf.text) - mitte(sp.kopf.zelle)), ort + " · en-tête").toBeLessThanOrEqual(2);
        for (const [p, z] of sp.personen.entries()) expect(Math.abs(mitte(z.text) - mitte(z.knopf)), ort + " · personne " + p).toBeLessThanOrEqual(2);
        expect(Math.abs(mitte(sp.team.text) - mitte(sp.team.zelle)), ort + " · TEAM GESAMT").toBeLessThanOrEqual(2);
      }
    }
  }, 180000);
});
