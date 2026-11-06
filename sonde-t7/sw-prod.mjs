// Sonde T7 · build de production + vrai /sw.js : le chunk ausstandDatei est-il là hors ligne ?
import { chromium } from "/home/user/josan-app/node_modules/playwright/index.mjs";
const BASE = process.argv[2] || "http://127.0.0.1:5198";
const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage();
await ctx.route("**/*", (r) => (/^https?:\/\/(127\.0\.0\.1|localhost)/.test(r.request().url()) ? r.continue() : r.abort()));
await p.goto(BASE + "/", { waitUntil: "load" }); await p.waitForTimeout(4000); await p.reload({ waitUntil: "load" }); await p.waitForTimeout(6000);
const info = await p.evaluate(async () => {
  const ctl = !!navigator.serviceWorker && !!navigator.serviceWorker.controller;
  const urls = []; for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) urls.push(r.url.replace(location.origin, "")); }
  return { swAktiv: ctl, cacheJs: urls.filter((u) => u.endsWith(".js")).length, appImCache: urls.some((u) => /\/assets\/App-/.test(u)), ausstandImCache: urls.filter((u) => /ausstandDatei/.test(u)) };
});
const chunk = (await (await fetch(BASE + "/index.html")).text(), null);
await ctx.setOffline(true);
const NAME = process.argv[3];
const importHorsLigne = await p.evaluate(async (NAME) => {
  const n = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /ausstandDatei/.test(u)) || null;
  // nom haché tiré du chunk App déjà chargé
  const app = performance.getEntriesByType("resource").map((e) => e.name).find((u) => /\/assets\/App-/.test(u));
  let name = NAME || null; if (!name && app) { try { const t = await (await fetch(app)).text(); name = (t.match(/ausstandDatei-[A-Za-z0-9_-]+\.js/) || [null])[0]; } catch (e) { name = "App illisible: " + e.message; } }
  if (!name) return { name, app, deja: n };
  try { await import("/assets/" + name); return { name, ok: true }; } catch (e) { return { name, ok: false, fehler: String(e.message).slice(0, 140) }; }
}, NAME);
await ctx.setOffline(false);
const importEnLigne = await p.evaluate(async (NAME) => { try { await import("/assets/" + NAME + "?en-ligne"); return true; } catch (e) { return String(e.message).slice(0,140); } }, NAME);
console.log(JSON.stringify({ info, importHorsLigne, importEnLigne }, null, 1)); await b.close();
