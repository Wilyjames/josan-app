// ============================================================
//  U-STYLES-PREP 1111 — outil commun des bancs du préparateur CSS.
//  Le banc juge le `src` désigné par la variable d'environnement
//  U_STYLES_PREP_SRC (dossier qui contient styles.js et styles/) ; sans elle,
//  le `src` du dépôt. On le joue ROUGE sur le dépôt, puis VERT sur une copie
//  corrigée fabriquée HORS du dépôt :
//    U_STYLES_PREP_SRC=<scratch>/vert/src npx vitest run src/__tests__/u-styles-prep-1111/<banc>
//  Sans navigateur dans le conteneur, le banc le dit et se tait.
// ============================================================
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { startOptionen, wsZu } from "../_garde-aide-navigateur.mjs";

export const SRC = path.resolve(process.env.U_STYLES_PREP_SRC || "src");
export const lies = (rel) => readFileSync(path.join(SRC, rel), "utf8");
export const zeile = (rel, n) => lies(rel).split("\n")[n - 1];
export const lade = (rel) => import(/* @vite-ignore */ pathToFileURL(path.join(SRC, rel)).href);

// 12.11.2026 (M1.ba-14, garde des aides) : headless-shell par défaut (plus de Chrome complet), WebSocket coupés (CSS seule : aucun paquet de l'app).
export async function chromiumStarten() {
  try {
    const { chromium } = await import("playwright");
    return { browser: await chromium.launch(startOptionen()), grund: "" };
  } catch (e) { return { browser: null, grund: String((e && e.message) || e).split("\n")[0] }; }
}
export const GROESSEN = [
  { name: "390", viewport: { width: 390, height: 844 }, mobil: true },
  { name: "820", viewport: { width: 820, height: 1180 }, mobil: false },
  { name: "1440", viewport: { width: 1440, height: 900 }, mobil: false },
];
export async function seite(browser, g, html) {
  const ctx = await browser.newContext({ viewport: g.viewport, deviceScaleFactor: 1, ...(g.mobil ? { isMobile: true, hasTouch: true } : {}) });
  await ctx.route(/^https?:\/\//, (r) => r.abort()); await wsZu(ctx);
  const page = await ctx.newPage();
  await page.setContent(html);
  return { ctx, page };
}
