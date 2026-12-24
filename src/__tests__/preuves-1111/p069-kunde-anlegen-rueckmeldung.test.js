// ROUGE VOULU : « Anlegen » d'un Kunde sans nom ne dit rien, et le refus d'un doublon s'affiche hors de l'écran, loin du bouton — à verdir par la correction dans src/modules/verwaltung/components/KundenStammdaten.jsx (l. 124 et l. 200-201)
//
// Parcours 069 (Geschäftsführung · Stammdaten › Kunden › NEUER KUNDE), joué en
// local à 390×844 : « Anlegen » champ vide → rien (un `title` au survol
// seulement) ; « ␣␣infrago␣␣ » (InfraGo existe) → rien de visible : le refus
// « Diesen Kunden gibt es in den Stammdaten schon » est posé en TÊTE de la
// section, mesuré 555 px au-dessus du bord de l'écran.
// Banc de comportement dans un vrai navigateur : le composant est empaqueté
// (rolldown, comme le build) et rendu par react-dom dans Chromium.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import process from "node:process";
import path from "node:path";
import { einSkript } from "../mod-gemeinsam-1111/_chromium.js";

const WURZEL = process.cwd();
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null, page = null, grund = "";

// Une maison réelle a des dizaines de Kunden : la liste sépare le haut de la section du bouton.
const STAMM = { kunden: ["InfraGo", "Fwd", "DB Bahnbau", "Spitzke", "Leonhard Weiss", "Sonstige", ...Array.from({ length: 24 }, (_, i) => `P069 Kunde ${i + 1}`)],
  kundenStammdaten: [{ name: "InfraGo", lnwTyp: "infrago" }, { name: "Fwd", lnwTyp: "fwd" }] };

beforeAll(async () => {
  try {
    const dir = mkdtempSync(path.join(os.tmpdir(), "p069-kunde-"));
    const eintrag = path.join(dir, "eintrag.jsx");
    writeFileSync(eintrag, `import { createElement } from ${JSON.stringify(path.join(WURZEL, "node_modules/react/index.js"))}; import { createRoot } from ${JSON.stringify(path.join(WURZEL, "node_modules/react-dom/client.js"))};
import K from ${JSON.stringify(path.join(WURZEL, "src/modules/verwaltung/components/KundenStammdaten.jsx"))};
window.__start = (stamm) => createRoot(document.getElementById("w")).render(createElement(K, { stammdaten: stamm, setStammdaten: () => {}, darfSchreiben: true, toast: () => {} }));`);
    const { rolldown } = await import("rolldown");
    writeFileSync(path.join(dir, "b.js"), await einSkript((zusatz) => rolldown({ input: eintrag, cwd: WURZEL, platform: "browser", logLevel: "silent",
      transform: { define: { "process.env.NODE_ENV": JSON.stringify("production"), "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": JSON.stringify("production") } },
      moduleTypes: { ".js": "jsx" }, plugins: [{ name: "vite-reste-leer",   // 23.12 : ce que seul Vite sait charger (feuilles .css, « ?worker » de pdf.js) rend un module vide, comme dans _chromium.js
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null),
        load: (id) => (/\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null) }, ...zusatz] })));   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage(); const fehlerSeite = []; page.on("pageerror", (e) => fehlerSeite.push(String(e).slice(0, 200)));
    // de quoi remplir l'écran au-dessus, comme dans la page Stammdaten
    await page.setContent(`<!doctype html><html><body style="margin:0"><div style="height:1200px">…</div><div id="w"></div></body></html>`);
    await page.addScriptTag({ type: "module", content: readFileSync(path.join(dir, "b.js"), "utf8") }); await page.waitForFunction(() => window.__start || null, null, { timeout: 30000 }).catch(() => {});
    if (fehlerSeite.length) throw new Error("Bündel: " + fehlerSeite.join(" | ")); await page.evaluate((s) => window.__start(s), STAMM);
    await page.waitForSelector("[data-testid=kst-neu-ok]");
  } catch (e) { grund = String((e && e.message) || e).replace(/\n\s*/g, " ").slice(0, 300); }
}, 120000);
afterAll(async () => { if (browser) await browser.close(); });

/** Clique « Anlegen » comme au téléphone (le bouton amené à l'écran), puis
 *  rend chaque message (role=alert) avec sa position et celle du bouton. */
async function anlegen(name) {
  await page.fill("[data-testid=kst-neu-name]", name);
  await page.locator("[data-testid=kst-neu-ok]").scrollIntoViewIfNeeded();
  await page.click("[data-testid=kst-neu-ok]");
  await page.waitForTimeout(150);
  return page.evaluate(() => [...document.querySelectorAll("[role=alert]")].map((e) => {
    const r = e.getBoundingClientRect();
    return { text: e.innerText, imBild: r.bottom > 0 && r.top < window.innerHeight, top: Math.round(r.top), knopf: Math.round(document.querySelector("[data-testid=kst-neu-ok]").getBoundingClientRect().top) };
  }));
}

describe("Parcours 069 · Kunden — « Anlegen » répond là où l'on regarde", () => {
  it("le banc a son navigateur", () => { expect(grund, grund).toBe(""); });

  it("sans nom : une phrase visible dit pourquoi rien n'est créé", async () => {
    const meldungen = await anlegen("");
    expect(meldungen.filter((m) => /Namen/.test(m.text) && Math.abs(m.top - m.knopf) < 200), JSON.stringify(meldungen)).not.toEqual([]);
  });

  it("doublon « ␣␣infrago␣␣ » : le refus se lit à l'écran, à côté du bouton", async () => {
    const meldungen = await anlegen("  infrago  ");
    expect(meldungen.some((m) => /gibt es/.test(m.text)), "aucun refus du tout").toBe(true);
    // à 390×844, le doigt est sur le bouton : la réponse doit être à moins de 200 px de lui (mesuré dans l'app : 555 px AU-DESSUS du bord de l'écran)
    expect(meldungen.filter((m) => /gibt es/.test(m.text) && Math.abs(m.top - m.knopf) < 200), JSON.stringify(meldungen)).not.toEqual([]);
  });
});
