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
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { buendeln } from "../mod-gemeinsam-1111/_chromium.js";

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
    const { chromium } = await import("playwright");
    // Sous vitest NODE_ENV vaut « test » : le JSX sortirait en runtime de dev face à un React de prod.
    const vorher = process.env.NODE_ENV; process.env.NODE_ENV = "production";
    // D3 19.12 (C) : vite 8 lib iife (rolldown 1.1.5) laisse des import() à part → « IIFE not supported for code-splitting builds »
    // (rouge déjà avant A61). L'assemblage du banc commun (_chromium.js buendeln : rolldown + einSkript, un seul morceau) le remplace ;
    // un assemblage impossible y lève dans la page, jamais un vert. `build` (vite) n'est plus appelé.
    const code = await buendeln(quelle.replaceAll("@src/", "src/")).finally(() => { if (vorher === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = vorher; });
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
