// ============================================================
//  AUDIT gemeinsam 11.11.2026 — L'OUTIL DES BANCS DE COMPORTEMENT.
//  La maison n'a pas de DOM dans vitest : les VRAIS composants sont
//  assemblés (rolldown, celui de vite) avec une petite entrée, posés dans un
//  vrai Chromium (Playwright, comme hotfix4-signatur-pad-layout) et l'on y
//  joue les vrais gestes. Sans Chromium : le banc le dit et se tait.
// ============================================================
import { existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const PFAD = [process.env.CHROME_PATH].find((p) => p && existsSync(p));
// n°186 (M6 ojns, M8 21.11) : horloge du navigateur par variable d'environnement — BANC_UHR=2027-01-15T12:00:00+01:00
// fige Date/Date.now() de chaque page à cet instant (les minuteries tournent) ; sans la variable, l'heure réelle, comme avant.
const UHR = process.env.BANC_UHR ? new Date(process.env.BANC_UHR) : null;
if (UHR && Number.isNaN(UHR.getTime())) throw new Error(`BANC_UHR illisible : ${process.env.BANC_UHR}`);
export const bancUhr = () => UHR;

/** Assemble `quelle` (un module JS/JSX, chemins d'import depuis la racine du dépôt : "src/…") en un script autonome. */
export async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".mod-gemeinsam-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "css-leer", load(id) { return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        // Les imports d'actifs Vite (`?url`, `?raw`, `?worker`, ex. le worker de pdf.js, src/lib/pdfjsLaden.js) ne se
        // chargent pas hors de Vite (UNLOADABLE_DEPENDENCY) : ils rendent un module vide, comme dans le harnais a2-ma-0607.
        // Un tel import faisait déjà échouer l'assemblage : aucune scène qui s'assemblait ne change.
        resolveId: (src, von) => (/\?(url|raw|worker|inline)$/.test(src) || (src === "./pont.js" && /\/lib\/vernetzung\/pontHoerer\.js$/.test(von || "")) ? "\0leer:" + src : null) }],   /* ROUGES 1218 : LOT 56 — le pont chargé à la demande (clé vernetzung:pont_1218 AN seulement) tire tous les dépôts (pont.gen.js) ; un script unique ne peut pas le découper : vide ici, comme un actif ?worker */
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** Ouvre Chromium ; rend { browser, seite(skript, {breite, hoehe, css}) } ou { grund }. */
export async function chromiumOeffnen() {
  try {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
    const seite = async (skript, { breite = 1280, hoehe = 900, css = "", touch = false } = {}) => {
      const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: touch });
      if (UHR) await ctx.clock.setFixedTime(UHR);
      await ctx.route(/^https?:\/\//, (r) => r.abort());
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
