// MESURE SEULE (M6.PERF, lenteur 15.11) — non versionné. Monde de banc local, jamais staging/prod.
// Liste chaque appel à l'ouverture (clic connexion → calme) puis au clic Wochenplan (data-view=plan),
// avec instant de départ, durée, nom (RPC / table), clés demandées. --latenz N : N ms par aller-retour.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import process from "node:process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const viele = (n) => { const a = []; for (let i = 0; i < process.argv.length; i++) { if (process.argv[i] !== n) continue; for (let j = i + 1; j < process.argv.length && !process.argv[j].startsWith("--"); j++) a.push(process.argv[j]); } return a; };
const CPU = Number(arg("cpu", 4)); const LAT = Number(arg("latenz", 300)); const ROLLE = arg("rolle", "master");
const VORHER = arg("vorher", "stamm"); const ZIEL = arg("ziel", "plan");
const DIST = path.resolve(arg("dist", "/tmp/claude-0/dist-prod505")); const OUT = arg("json", "/tmp/claude-0/trace.json");
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
  const { build } = await import("vite"); const base = (await import(path.join(process.cwd(), "vite.config.js"))).default;
  const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  await build({ ...cfg, configFile: false, root: process.cwd(), logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true, sourcemap: false, minify: false } });
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  let body = fs.readFileSync(f); if (path.basename(f) === "sw.js") body = Buffer.from(String(body).replaceAll("__BUILD__", SW_SUFFIX || MARKE));
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); res.end(body); });
let SW_SUFFIX = "alt-build";
const MARKE = (/assets\/index-([A-Za-z0-9_-]+)\.js/.exec(fs.readFileSync(path.join(DIST, "index.html"), "utf8")) || [])[1];
await new Promise((r) => server.listen(0, "127.0.0.1", r)); const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: () => {} });
const SCH = viele("--schalter"); if (SCH.length) { const k = {}; for (const s of SCH) { const i = s.indexOf("="); if (i > 0) k[s.slice(0, i)] = s.slice(i + 1); }
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(k)]); }
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))); const konto = KONTEN.find((k) => k.drole === ROLLE);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "allow", locale: "de-DE", timezoneId: "Europe/Berlin" });
await ctx.addInitScript(() => { window.__mutT = 0; const an = () => new MutationObserver(() => { window.__mutT = performance.now(); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); if (document.documentElement) an(); else document.addEventListener("readystatechange", an, { once: true }); });
await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; } const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
  ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } })); }); });
let phase = "avant"; let T0 = Date.now(); const appels = []; let offen = 0;
const beschreiben = (u, body) => { const p = u.pathname.replace("/rest/v1", ""); let was = p; let cles = "";
  try { const b = body ? JSON.parse(body) : null; if (b && typeof b === "object") { const k = b.p_keys || b.p_key || b.keys || b.p_kaesten || b.p_tabellen; if (k) cles = JSON.stringify(k).slice(0, 160); else cles = Object.keys(b).join(","); } } catch { /* corps non JSON */ }
  if (!p.startsWith("/rpc/")) { const q = decodeURIComponent(u.search); const km = /key=(?:eq\.|in\.)?([^&]+)/.exec(q); if (km) cles = km[1].slice(0, 160); else cles = q.slice(0, 120); }
  return { was, cles }; };
await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
  if (url.startsWith(APP.slice(0, -1))) return route.continue(); if (!url.startsWith(FAKE)) return route.abort();
  offen++; const t = Date.now(); const ph = phase; const u = new URL(url); const d = beschreiben(u, r.postData());
  let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: String(e) }; }
  if (LAT) await warten(LAT);
  try { await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); } finally { offen--; }
  let gr = null; if (d.was === "/rpc/kv_zeilen_lesen") { try { gr = JSON.parse(a.body).map((z) => z.key + "=" + (z.quelle === "zeilen" ? "zeilen" : (z.grund || "blob"))); } catch { gr = ["?"]; } }
  appels.push({ gr, phase: ph, debut: t - T0, ms: Date.now() - t, m: r.method(), ...d, s: a.status, ko: Math.round((a.body || "").length / 102.4) / 10 }); });
let page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
async function ruhe(still = 1500, max = 90000) { const t0 = Date.now(); let seit = Date.now(); let l = await page.evaluate(() => window.__mutT);
  for (;;) { await warten(100); const m = await page.evaluate(() => window.__mutT); if (m !== l || offen > 0) { l = m; seit = Date.now(); } if (Date.now() - seit >= still || Date.now() - t0 > max) return Date.now() - t0 - still; } }
await page.goto(APP, { waitUntil: "load" }); await page.waitForSelector("input[type=email]", { timeout: 120000 });
await page.evaluate(() => { const b = document.querySelector('[data-welt="disposition"]'); if (b) b.click(); });
await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
const res = {};
phase = "ouverture"; T0 = Date.now(); await page.evaluate(() => document.querySelector("form button[type=submit]").click());
await page.waitForSelector("[data-view]", { timeout: 120000 }); res.menuMs = Date.now() - T0; res.ouvertureMs = await ruhe();
res.vues = await page.evaluate(() => [...document.querySelectorAll("[data-view]")].map((b) => b.getAttribute("data-view")));
const boots = () => appels.filter((a) => a.m === "GET" && /app:demoglobal/.test(a.cles)).map((a) => a.phase + "@" + a.debut);
res.swAktiv = await page.evaluate(async () => { try { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); } catch (e) { return "err " + e.message; } });
async function wiederOeffnen(name, suffix) {
  SW_SUFFIX = suffix; await page.close(); phase = name; T0 = Date.now();
  page = await ctx.newPage(); const msgs = []; page.on("console", (m) => { if (/pwa|Neue Version/i.test(m.text())) msgs.push(m.text().slice(0, 120)); });
  let navs = 0; page.on("framenavigated", (fr) => { if (fr === page.mainFrame()) navs++; });
  await page.goto(APP, { waitUntil: "load" });
  await warten(25000);
  return { navs, msgs };
}
res.r1 = await wiederOeffnen("reouv_meme_build", "alt-build");
res.r2 = await wiederOeffnen("reouv_apres_deploiement", "");
res.r3 = await wiederOeffnen("reouv_suivante", "");
res.boots = boots();
res.appels = appels; fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ sw: res.swAktiv, r1: res.r1, r2: res.r2, r3: res.r3, boots: res.boots }));
await browser.close(); server.close(); await db.close();
