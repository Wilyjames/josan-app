// AUDIT 08.12.2026 — construit et sert la scène buehne.jsx (même recette que mod-mab3-1111/tank-buehne.mjs),
// avec deux doublures : lib/files.js (prepFile commandé) et kraftstoff/ocr.js (lecture qui tombe).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { workerOhneNetz } from "../../../../scripts/lib/worker-ohne-netz.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const STUB_FILES = path.join(ICI, "files-stub.js");
const STUB_OCR = path.join(ICI, "ocr-stub.js");

function doublures() {
  return { name: "doublures", enforce: "pre", async resolveId(src, importer) {
    if (!importer || importer === STUB_FILES || importer === STUB_OCR) return null;
    if (/\/lib\/files\.js$/.test(src)) return STUB_FILES;
    if (/(^|\/)ocr\.js$/.test(src) && /kraftstoff|maB3/.test(importer)) return STUB_OCR;
    return null;
  } };
}

export async function buehneStarten() {
  const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "fp-audit-1208-"));
  const HTML = `.fp-buehne-${process.pid}-${path.basename(out)}.html`;
  const html = path.join(ICI, HTML);
  let server = null, browser = null;
  try {
    fs.writeFileSync(html, '<!doctype html><html data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="./buehne.jsx"></script></body></html>');
    const { build } = await import("vite");
    const react = (await import("@vitejs/plugin-react")).default;
    await build({ configFile: false, root: ICI, base: "./", logLevel: "error", plugins: [doublures(), react()],
      worker: { format: "es", plugins: () => [workerOhneNetz()] },   // comme l'app (vite.config.js) : sans cela chaque Worker emporte l'app entière, > 13 Go de mémoire
      define: { "import.meta.env.VITE_SUPABASE_URL": JSON.stringify("http://localhost:1"), "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify("factice") },
      build: { outDir: out, emptyOutDir: true, chunkSizeWarningLimit: 1e9, rollupOptions: { input: html } } });
  } catch (e) {
    return { grund: "build : " + String((e && e.message) || e).split("\n")[0] };
  } finally { try { fs.rmSync(html); } catch { /* déjà parti */ } }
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
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
  } catch (e) {
    server.close();
    return { grund: "chromium : " + String((e && e.message) || e).split("\n")[0] };
  }
  /** Une page neuve sur une scène (`#beleg`, `#teil`, …), `?an=1` allume la clé du visible, `?dunkel=1` le thème sombre. */
  const seite = async (szene, { breite = 440, hoehe = 956, an = false, dunkel = false } = {}) => {
    const mobil = breite < 600;
    const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: mobil, hasTouch: mobil, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1, colorScheme: dunkel ? "dark" : "light" });
    await ctx.route("**/*", (r) => (r.request().url().startsWith(basis) ? r.continue() : r.abort()));
    const page = await ctx.newPage();
    const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e)));
    await page.goto(basis + "?" + (an ? "an=1&" : "") + (dunkel ? "dunkel=1" : "") + "#" + szene);
    await page.waitForSelector("[data-szene-bereit]", { timeout: 30000 });
    return { page, ctx, fehler, mobil };
  };
  const schliessen = async () => { if (browser) await browser.close(); server.close(); fs.rmSync(out, { recursive: true, force: true }); };
  return { seite, schliessen };
}
