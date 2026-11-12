// PARCOURS 068 (11.11.2026) — sonde locale : Geschäftsführung (drole chefin), zone Lohn / Statistik / Dokumentation / Bücher.
// Build de prod local, monde de banc PGlite (scripts/r33/boot-bank), réseau bloqué hors 127.0.0.1. Aucun staging, aucune prod.
// node src/__tests__/parcours-068-1111/sonde.mjs <skript.mjs> [--rolle chefin] [--mobil] [--uhr 2026-12-01T00:30:00+01:00]
// Un skript rend un objet → imprimé « ERGEBNIS {json} » (lu par les bancs *.rouge.test.js via spawnSync).
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";
import { envTot, markeDa, markeSetzen, paketPruefen, startOptionen } from "../_garde-aide-navigateur.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-p068-dist")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
// 12.11.2026 (M1.ba-14, garde des aides) : headless-shell par défaut (plus de Chrome complet), WebSocket coupés ; le build ne reçoit AUCUNE VITE_SUPABASE_* du conteneur
// (seul le faux hôte) ; un dist sans la marque de ce build est rebâti ; le dist est vérifié.
const ENV_VORHER = { ...process.env };
for (const k of Object.keys(process.env)) if (/^VITE_SUPABASE_/.test(k)) delete process.env[k];
if (!fs.existsSync(path.join(DIST, "index.html")) || !markeDa(DIST)) {
  Object.assign(process.env, { ...envTot(), VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
  const { build } = await import("vite");
  const base = (await import(path.join(process.cwd(), "vite.config.js"))).default;
  const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  await build({ ...cfg, configFile: false, root: process.cwd(), logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
  markeSetzen(DIST);
}
paketPruefen(DIST, ENV_VORHER);
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: () => {} });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const ROLLE = arg("rolle", "chefin");
const konto = KONTEN.find((k) => k.drole === ROLLE);
const browser = await chromium.launch(startOptionen([`--host-resolver-rules=MAP ${HOST} 127.0.0.1`]));
const mobil = process.argv.includes("--mobil");
const ctx = await browser.newContext({ viewport: mobil ? { width: 390, height: 844 } : { width: 1366, height: 768 }, isMobile: mobil, hasTouch: mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
const rest = new PgRest(db, nutzer);
const fremd = [], log = [], rpc = [];
await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
  const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 }))}); else a({}); }); });
await ctx.route("**/*", async (route) => {
  const r = route.request(); const url = r.url();
  if (url.startsWith(APP.slice(0, -1))) return route.continue();
  if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
  if (globalThis.__p068Offline) return route.abort("internetdisconnected");   // hors ligne : le double PgRest ne répond plus (setOffline seul laisse passer route.fulfill)
  let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  if (a.status >= 400) rpc.push(`${a.status} ${r.method()} ${url.replace(FAKE, "").slice(0, 120)} :: ${String(a.body).slice(0, 160)}`);
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
});
const page = await ctx.newPage();
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") log.push(`[${m.type()}] ${m.text().slice(0, 240)}`); });
page.on("pageerror", (e) => log.push("[pageerror] " + String(e.message).slice(0, 300)));
const UHR = arg("uhr", null);   // horloge simulée (ISO avec décalage), ex. 2026-12-01T00:30:00+01:00
if (UHR) await page.clock.install({ time: new Date(UHR) });
await page.goto(APP, { waitUntil: "load" });
await page.waitForSelector("input[type=email]", { timeout: 120000 });
if (ROLLE !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
await page.fill("input[type=email]", konto.email);
await page.fill("input[type=password]", PASSWORT);
await page.evaluate(() => document.querySelector("form button[type=submit]").click());
await page.waitForFunction(() => !document.querySelector("input[type=password]"), null, { timeout: 60000 }).catch(() => console.log("LOGIN: Passwortfeld noch da"));
await page.waitForTimeout(6000);
const skript = (await import(path.resolve(process.argv[2]))).default;
let code = 0;
try {
  const erg = await skript({ page, ctx, db, konto, KONTEN, log, rpc, APP });
  if (erg && typeof erg === "object") console.log("ERGEBNIS " + JSON.stringify(erg)); else code = erg || 0;
} catch (e) { console.log("SKRIPT FEHLER " + e.stack); code = 2; }
console.log("--- console:\n" + [...new Set(log)].slice(0, 60).join("\n"));
console.log("--- http>=400:\n" + [...new Set(rpc)].slice(0, 60).join("\n"));
if (fremd.length) console.log("--- fremd: " + fremd.slice(0, 5).join(" "));
await browser.close(); server.close(); await db.close();
process.exit(code);
