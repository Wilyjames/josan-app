// Le paquet de la scène de banc (vite, dossier temporaire) et une page Chromium sans réseau.
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { workerOhneNetz } from "../../../../../../../scripts/lib/worker-ohne-netz.mjs";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
export async function buehneBauen() {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "p22b-"));
  const vorher = process.env.NODE_ENV; process.env.NODE_ENV = "production";   // sinon baut @vitejs/plugin-react unter vitest die Entwicklungsfassung
  try { await build({ configFile: false, logLevel: "error", mode: "production", plugins: [react()], worker: { plugins: () => [workerOhneNetz()], rolldownOptions: { output: { codeSplitting: false } } }, /* comme vite.config.js : un Worker de calcul (planspielFassung/direkt/hintergrund.js) tient en un fichier */ define: { "process.env.NODE_ENV": '"production"', "import.meta.env.VITE_SUPABASE_URL": '"https://bank.supabase.co"', "import.meta.env.VITE_SUPABASE_ANON_KEY": '"x"' },
    build: { outDir: aus, emptyOutDir: true, minify: false, lib: { entry: path.resolve("src/modules/planspiel1215/host/plan1222/profile/__tests__/_buehne.jsx"), formats: ["es"], fileName: () => "b.js" } } }); } finally { process.env.NODE_ENV = vorher; }
  return aus;
}
export async function buehneSeite(browser, aus, opt = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "de-DE", timezoneId: "Europe/Berlin", reducedMotion: "reduce", ...opt }), page = await ctx.newPage(), fremd = [], fehler = [];
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.host !== "bank.lokal") { fremd.push(u.href); return r.abort(); }
    if (u.pathname === "/") return r.fulfill({ contentType: "text/html", body: '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>:root{--jf:system-ui,sans-serif}body{margin:0}</style></head><body></body><script type="module" src="/b.js"></script></html>' });
    const f = path.join(aus, path.basename(u.pathname)); return fs.existsSync(f) ? r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: "" }); });
  page.on("pageerror", (e) => fehler.push(String(e.message)));
  await page.goto("http://bank.lokal/"); await page.waitForFunction(() => typeof window.malen === "function");
  return Object.assign(page, { fremd, fehler });
}
