// Repris du parcours 002 (a/parcours-002-1111 @c1b97df843) pour la revue ma-design.
// Parcours 002 — un vite local + Chromium (préinstallé) pour monter de vrais composants (_montage.jsx).
// Réseau : seul le vite local répond, tout le reste est coupé. Pas un banc.
import process from "node:process";
import { createRequire } from "node:module";
import { devEnvPruefen, supaLeer, startOptionen, wsZu } from "../_garde-aide-navigateur.mjs";

const req = createRequire(import.meta.url);
// 12.11.2026 (M1.ba-14, garde des aides) : headless-shell par défaut (plus de Chrome complet), WebSocket coupés, VITE_SUPABASE_* aux adresses mortes de banc-ohne-prod, et vérifiées.

export async function browserStarten({ zeit = null } = {}) {
  const { createServer } = await import("vite");
  const server = await createServer({ root: process.cwd(), logLevel: "error", define: supaLeer(), server: { host: "127.0.0.1", port: 0, strictPort: false, hmr: false } });
  devEnvPruefen(server);
  await server.listen();
  const url = `http://127.0.0.1:${server.httpServer.address().port}`;
  const { chromium } = req("playwright");
  const browser = await chromium.launch(startOptionen());
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.route("**/*", (r) => (r.request().url().startsWith(url) ? r.continue() : r.abort())); await wsZu(ctx);
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message || e)));
  if (zeit) await page.clock.install({ time: zeit });
  // Une page de l'origine du vite, sans l'app : le manifeste (fichier statique), puis un document vide.
  await page.goto(url + "/package.json", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => { document.documentElement.innerHTML = "<head><meta charset=utf-8></head><body></body>"; });
  // Préambule de @vitejs/plugin-react (comme index.html le reçoit du serveur).
  // (code en TEXTE : vitest réécrirait un import() écrit dans une fonction)
  await page.evaluate(`(async () => { const r = await import("/@react-refresh"); r.injectIntoGlobalHook(window); window.$RefreshReg$ = () => {}; window.$RefreshSig$ = () => (t) => t; window.__vite_plugin_react_preamble_installed__ = true; })()`).catch(() => {});
  const montage = (fn, arg) => page.evaluate(`(async () => { const m = await import("/src/__tests__/mod-rev-ma-design-1111/_montage.jsx"); return m[${JSON.stringify(fn)}](${JSON.stringify(arg ?? null)} ?? undefined); })()`);
  const stoppen = async () => { await browser.close().catch(() => {}); await server.close().catch(() => {}); };
  return { page, montage, fehler, stoppen, url };
}
