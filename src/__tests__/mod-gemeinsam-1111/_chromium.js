// ============================================================
//  AUDIT gemeinsam 11.11.2026 — L'OUTIL DES BANCS DE COMPORTEMENT.
//  La maison n'a pas de DOM dans vitest : les VRAIS composants sont
//  assemblés (rolldown, celui de vite) avec une petite entrée, posés dans un
//  vrai Chromium (Playwright, comme hotfix4-signatur-pad-layout) et l'on y
//  joue les vrais gestes. Sans Chromium : le banc le dit et se tait.
// ============================================================
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { supaLeer, textPruefen, startOptionen, wsZu } from "../_garde-aide-navigateur.mjs";

// 12.11.2026 (M1.ba-14, garde des aides) : headless-shell par défaut (plus de Chrome complet), WebSocket coupés, VITE_SUPABASE_* aux adresses mortes de banc-ohne-prod, paquet vérifié.

/** Assemble `quelle` (un module JS/JSX, chemins d'import depuis la racine du dépôt : "src/…") en un script autonome. */
export async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".mod-gemeinsam-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"', ...supaLeer() } },
      plugins: [{ name: "css-leer", load(id) { return /\.css$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return textPruefen(output[0].code, "buendeln") && output[0].code;   // une valeur du conteneur : le banc ÉCHOUE
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** Ouvre Chromium ; rend { browser, seite(skript, {breite, hoehe, css}) } ou { grund }. */
export async function chromiumOeffnen() {
  try {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch(startOptionen(["--disable-gpu", "--disable-dev-shm-usage"]));
    const seite = async (skript, { breite = 1280, hoehe = 900, css = "", touch = false } = {}) => {
      const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: touch });
      await ctx.route(/^https?:\/\//, (r) => r.abort()); await wsZu(ctx);
      const page = await ctx.newPage();
      const fehler = [];
      page.on("pageerror", (e) => fehler.push(String(e && e.message)));
      await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
      await page.addScriptTag({ content: skript });
      page.fehler = fehler;
      return page;
    };
    return { browser, seite };
  } catch (e) { return { grund: String((e && e.message) || e).split("\n")[0] }; }
}
