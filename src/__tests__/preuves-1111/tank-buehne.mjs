// ============================================================
//  PARCOURS 003 (11.11.2026) — CONSTRUIT ET SERT LA SCÈNE tank-buehne.jsx.
//  vite build (plugin react seul) dans un dossier temporaire, serveur local
//  sur 127.0.0.1, Chromium avec tout autre réseau coupé. Sans navigateur ou
//  sans build, `grund` le dit (le banc se tait, comme ext11.ma-mobil-390).
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { supaLeer, paketPruefen, startOptionen, wsZu } from "../_garde-aide-navigateur.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url));

export async function buehneStarten() {
  // 12.11.2026 (M1.ba-14, garde des aides) : headless-shell par défaut (plus de Chrome complet), WebSocket coupés, VITE_SUPABASE_* aux adresses mortes de banc-ohne-prod, paquet vérifié.
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "parcours-003-"));
  const HTML = `.tank-buehne-${process.pid}-${path.basename(out)}.html`;   // un nom par build : les fichiers de bancs tournent en parallèle
  const html = path.join(ICI, HTML);
  let server = null, browser = null;
  try {
    fs.writeFileSync(html, '<!doctype html><html data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="./tank-buehne.jsx"></script></body></html>');
    const { build } = await import("vite");
    const react = (await import("@vitejs/plugin-react")).default;
    await build({ configFile: false, root: ICI, base: "./", logLevel: "error", plugins: [react()], define: supaLeer(),
      build: { outDir: out, emptyOutDir: true, chunkSizeWarningLimit: 1e9, rollupOptions: { input: html } } });
  } catch (e) {
    return { grund: "build : " + String((e && e.message) || e).split("\n")[0] };
  } finally { try { fs.rmSync(html); } catch { /* déjà parti */ } }
  paketPruefen(out);   // hors du try : une valeur du conteneur dans le paquet fait ÉCHOUER le banc, jamais taire
  server = http.createServer((q, r) => {
    let f = path.join(out, decodeURIComponent(new URL(q.url, "http://x").pathname));
    if (!f.startsWith(out) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(out, HTML);
    r.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : "text/html" });
    r.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const basis = `http://127.0.0.1:${server.address().port}/`;
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch(startOptionen());
  } catch (e) {
    server.close();
    return { grund: "chromium : " + String((e && e.message) || e).split("\n")[0] };
  }
  /** Une page neuve sur la scène (`#neu` ou `#beleg`), au téléphone ou au bureau. */
  const seite = async (szene, { breite = 390, hoehe = 844 } = {}) => {
    const mobil = breite < 600;
    const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: mobil, hasTouch: mobil, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
    await ctx.route("**/*", (r) => (r.request().url().startsWith(basis) ? r.continue() : r.abort())); await wsZu(ctx);
    const page = await ctx.newPage();
    const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e)));
    await page.goto(basis + "#" + szene);
    await page.waitForSelector(".mx-sheet.on", { timeout: 30000 });
    return { page, ctx, fehler, mobil };
  };
  const schliessen = async () => { if (browser) await browser.close(); server.close(); fs.rmSync(out, { recursive: true, force: true }); };
  return { seite, schliessen };
}

/** Ce qu'un doigt toucherait au centre de l'élément (le texte du bouton touché). */
export const amPunkt = (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return t ? ((t.closest("button") || t).textContent || "").trim() : null;
}, sel);
