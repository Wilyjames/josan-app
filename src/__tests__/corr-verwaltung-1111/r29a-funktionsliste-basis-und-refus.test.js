// ============================================================
//  R29A-4 (moitié écran) et R29A-5 — STAMMDATEN › « Mitarbeiter nach Funktion
//  einordnen » (FunktionsListe), joué dans un vrai navigateur à 390×844.
//
//  R29A-4 — DEUX BUREAUX, UNE FICHE. L'écran envoie la liste ENTIÈRE qu'il
//  voit (`[...z.bestaetigt, code]`) et la porte la pose : un écran périmé
//  efface l'ajout fait entre-temps par un autre poste. L'écran dit désormais
//  sur quelle liste il s'appuyait (`basis`) ; la porte (tiers 2,
//  funktionenRepository.js) n'ajoute alors que ce qui a été AJOUTÉ.
//
//  R29A-5 — LE REFUS HORS ÉCRAN. Un refus de la porte (« Diese Personalakte
//  gibt es nicht mehr », mois clos …) s'écrivait en TÊTE de la liste : avec
//  30 fiches, le doigt est 30 cartes plus bas et ne voit rien (même défaut
//  que P069-11). Attendu : le refus se lit dans la carte où l'on a cliqué.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { einSkript } from "../mod-gemeinsam-1111/_chromium.js";   // LOT 3d : un seul morceau
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import process from "node:process";
import path from "node:path";

const WURZEL = process.cwd();
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null, page = null, grund = "";

const STAMM = { mitarbeiter: [...Array.from({ length: 30 }, (_, i) => ({ id: "R29A-" + String(i + 1).padStart(2, "0"), name: `R29A Person ${String(i + 1).padStart(2, "0")}`, funktionen: ["150 SA"] }))] };
const LETZTE = "R29A-30";

beforeAll(async () => {
  try {
    const dir = mkdtempSync(path.join(os.tmpdir(), "r29a-fnl-"));
    const eintrag = path.join(dir, "eintrag.jsx");
    writeFileSync(eintrag, `import { createElement } from ${JSON.stringify(path.join(WURZEL, "node_modules/react/index.js"))}; import { createRoot } from ${JSON.stringify(path.join(WURZEL, "node_modules/react-dom/client.js"))};
import ${JSON.stringify(path.join(WURZEL, "src/data/backendFlag.js"))}; import F from ${JSON.stringify(path.join(WURZEL, "src/modules/verwaltung/components/FunktionsListe.jsx"))};
window.__rufe = [];
window.__start = (stamm, refus) => createRoot(document.getElementById("w")).render(createElement(F, { stammdaten: stamm, qualis: [], wochen: [], heute: "2026-11-11", maFunktionen: null, darfSchreiben: true, toast: () => {},
  onUebernehmen: async (a) => { window.__rufe.push(JSON.parse(JSON.stringify(a))); if (window.__refus) throw new Error(window.__refus); return {}; },
  onZuruecknehmen: async () => ({}) }));`);
    const { rolldown } = await import("rolldown");
    writeFileSync(path.join(dir, "b.js"), await einSkript((zusatz) => rolldown({ input: eintrag, cwd: WURZEL, platform: "browser", logLevel: "silent",
      transform: { define: { "process.env.NODE_ENV": JSON.stringify("production"), "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": JSON.stringify("production") } },   // LOT 3d : rolldown 1.x lit define ici (au premier niveau : ignoré, avec avertissement)
      moduleTypes: { ".js": "jsx" },
      // LOT 3d : le graphe de FunktionsListe tire du CSS et le worker de pdf.js (?worker, ?url) : modules vides, comme mod-gemeinsam-1111/_chromium.js
      plugins: [...zusatz, { name: "leer", resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null), load: (id) => (/\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null) }] })));   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)   // r29a 16.11 : l'entrée tire backendFlag.js en STATIQUE — sinon rolldown garde un 2e chunk (supabase) et refuse le format IIFE ; mesuré : codeSplitting:false / inlineDynamicImports ne suffisent pas
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage(); const fehlerSeite = []; page.on("pageerror", (e) => fehlerSeite.push(String(e).slice(0, 200)));
    await page.setContent(`<!doctype html><html><body style="margin:0"><div id="w"></div></body></html>`);
    await page.addScriptTag({ content: readFileSync(path.join(dir, "b.js"), "utf8") });
    if (fehlerSeite.length) throw new Error("Bündel: " + fehlerSeite.join(" | ")); await page.evaluate((s) => window.__start(s), STAMM);
    await page.waitForSelector(`[data-testid=fnl-zuordnen-${LETZTE}]`);
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 120000);
afterAll(async () => { if (browser) await browser.close(); });

/** Coche une fonction de la dernière carte et clique « Zuordnen », comme au téléphone. */
async function zuordnen(refus) {
  await page.evaluate((r) => { window.__refus = r || ""; window.__rufe = []; }, refus);
  const kasten = page.locator(`[data-testid^="fnl-wahl-${LETZTE}-"]`).first();
  await kasten.scrollIntoViewIfNeeded();
  if (!(await kasten.isChecked())) await kasten.check();
  const knopf = page.locator(`[data-testid=fnl-zuordnen-${LETZTE}]`);
  await knopf.scrollIntoViewIfNeeded();
  await knopf.click();
  await page.waitForTimeout(200);
  return page.evaluate((id) => ({
    rufe: window.__rufe,
    meldungen: [...document.querySelectorAll("[role=alert]")].map((e) => {
      const r = e.getBoundingClientRect();
      return { text: e.innerText, top: Math.round(r.top), imBild: r.bottom > 0 && r.top < window.innerHeight,
        knopf: Math.round(document.querySelector(`[data-testid=fnl-zuordnen-${id}]`).getBoundingClientRect().top) };
    }),
  }), LETZTE);
}

describe("R29A-4 / R29A-5 · FunktionsListe — la base voyage, le refus se lit là où l'on clique", () => {
  it("le banc a son navigateur", () => { expect(grund, grund).toBe(""); });

  it("R29A-5 : le refus de la porte se lit à l'écran, près du bouton cliqué (30e carte, 390×844)", async () => {
    const { meldungen } = await zuordnen("Diese Personalakte gibt es nicht mehr");
    expect(meldungen.some((m) => /Personalakte gibt es nicht mehr/.test(m.text)), "aucun refus du tout").toBe(true);
    expect(meldungen.filter((m) => /Personalakte gibt es nicht mehr/.test(m.text) && m.imBild && Math.abs(m.top - m.knopf) < 300), JSON.stringify(meldungen)).not.toEqual([]);
  });

  it("R29A-4 : « Zuordnen » dit à la porte sur quelle liste l'écran s'appuyait", async () => {
    const { rufe } = await zuordnen("");
    expect(rufe).toHaveLength(1);
    expect(rufe[0].maId).toBe(LETZTE);
    expect(rufe[0].basis, "la liste confirmée que l'écran montrait").toEqual(["150 SA"]);
    expect(rufe[0].codes.slice(0, 1)).toEqual(["150 SA"]);
    expect(rufe[0].codes).toHaveLength(2);
  });

  it("R29A-4 : « Übernehmen » d'un Vorschlag porte aussi `basis` (lecture de source)", () => {
    const SRC = readFileSync(path.join(WURZEL, "src/modules/verwaltung/components/FunktionsListe.jsx"), "utf8");
    expect(SRC).toMatch(/rufen\("uebernehmen", \{ maId: z\.maId, codes: \[\.\.\.z\.bestaetigt, v\.code\], basis: \[\.\.\.z\.bestaetigt\] \}\)/);
  });
});
