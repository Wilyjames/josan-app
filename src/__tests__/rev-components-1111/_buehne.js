// ============================================================
//  PARCOURS 093 (11.11.2026) — LA SCÈNE : un vrai composant React de l'app,
//  rendu par le vrai React dans un vrai Chromium, sans l'app entière.
//
//  La maison n'a pas de DOM au banc (ni jsdom ni happy-dom). Pour juger un
//  GESTE (double tap, frappe au clavier) il faut pourtant des événements :
//  `buehne(entree)` assemble un petit point d'entrée avec vite (même
//  transformation JSX que l'app), le pose dans une page vide et rend la page.
//  Le réseau est coupé (aucune requête ne sort). Sans Chromium (et seulement alors), `grund` le dit et le banc se tait.
// ============================================================
import { existsSync, mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ROOT = path.resolve(SRC, "..");
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));

/** `quelle` : le code d'un module JSX ; `@src/` y désigne le dossier src/. Il doit poser `window.__start()`. */
export async function buehne(quelle) {
  let browser = null;
  // le point d'entrée vit sous node_modules/.cache (ignoré de git) : les paquets se résolvent depuis la racine
  const cache = path.join(ROOT, "node_modules", ".cache"); mkdirSync(cache, { recursive: true });
  const ordner = mkdtempSync(path.join(cache, "parcours093-"));
  try {
    const { build } = await import("vite");
    const { chromium } = await import("playwright");
    const entree = path.join(ordner, "entree.jsx");
    writeFileSync(entree, quelle.replaceAll("@src/", SRC.split(path.sep).join("/") + "/"));
    // Sous vitest NODE_ENV vaut « test » : le JSX sortirait en runtime de dev face à un React de prod.
    const vorher = process.env.NODE_ENV; process.env.NODE_ENV = "production";
    // M13, 04.12 : depuis 1e415d5a45, certains graphes portent un cycle atteint par import() ; avec le tree-shaking,
    // rolldown garde une 2e chunk et refuse l'IIFE. Seulement sur ce refus, la scène est reconstruite SANS tree-shaking
    // (le code à effets est gardé dans les deux cas) et l'await mort de ma-design/seedPalette.js (DEV=false) est
    // neutralisé, comme dans les bancs p099. Les scènes qui se construisaient déjà ne changent pas.
    const bauen = (ohneTreeshake) => build({ configFile: false, root: ROOT, logLevel: "silent", mode: "production",
      define: { "process.env.NODE_ENV": '"production"' },
      ...(ohneTreeshake ? { plugins: [{ name: "palette-await-tot", transform: (code, id) => (/ma-design[\\/]seedPalette\.js$/.test(id) ? code.replace("? await (async", "? (async") : null) }] } : {}),
      build: { write: false, minify: false, lib: { entry: entree, formats: ["iife"], name: "Buehne" },
        ...(ohneTreeshake ? { rolldownOptions: { treeshake: false } } : {}) } });
    const r = await bauen(false)
      .catch((e) => { if (!/not supported for code-splitting builds/.test(String(e && e.message))) throw e; return bauen(true); })
      .finally(() => { if (vorher === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = vorher; });
    const code = (Array.isArray(r) ? r[0] : r).output[0].code;
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.route(/^https?:\/\//, (rt) => rt.abort());
    const page = await ctx.newPage();
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 300)));
    await page.setContent('<!doctype html><html lang="de"><body><div id="root"></div></body></html>');
    await page.addScriptTag({ content: code });
    await page.evaluate(() => window.__start());
    await page.waitForTimeout(100);
    return { page, fehler, zu: async () => { await browser.close(); rmSync(ordner, { recursive: true, force: true }); } };
  } catch (e) {
    if (browser) await browser.close().catch(() => {});
    rmSync(ordner, { recursive: true, force: true });
    // Seule l'absence du navigateur excuse le banc ; un assemblage cassé est une faute du banc, jamais un vert.
    if (PFAD || !/Executable doesn't exist|browserType\.launch/.test(String(e && e.message))) throw e;
    return { page: null, grund: String((e && e.message) || e).slice(0, 300), zu: async () => {} };
  }
}
