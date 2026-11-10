// Outil de parcours 096 (Administrator master · Dokumente, Pflichten, Sperre) — pas un banc.
// Build de prod local, monde de banc PGlite (scripts/r33/boot-bank), réseau bloqué hors 127.0.0.1 et du double Supabase.
// Exporte start({viewport}) → { p, ctx, db, fehlerConsole, ende }. DONNÉES INVENTÉES.
process.env.TZ = process.env.TZ || "UTC";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
export const DIST = path.resolve(process.env.P096_DIST || path.join(process.env.BANK_TMP || "/tmp", "josan-p096-dist"));

export async function bauen() {
  if (fs.existsSync(path.join(DIST, "index.html"))) return;
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
  const { build } = await import("vite");
  const base = (await import(path.join(process.cwd(), "vite.config.js"))).default;
  const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  await build({ ...cfg, configFile: false, root: process.cwd(), logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
}

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf" };

export async function start({ viewport = { width: 1366, height: 768 }, vorbereiten, drole = "master" } = {}) {
  await bauen();
  const server = http.createServer((req, res) => {
    let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  const { db } = await weltBauen({});
  if (vorbereiten) await vorbereiten(db);
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  const konto = KONTEN.find((k) => k.drole === drole);
  const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
  const ctx = await browser.newContext({ viewport, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block", hasTouch: viewport.width < 800, isMobile: viewport.width < 800 });
  const fremd = [], anfragen = [];
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    anfragen.push(`${r.method()} ${url.slice(FAKE.length, FAKE.length + 140)} → ${a.status}` + (process.env.P096_BODY && (/rpc\/(app_state_schreibbar|app_state_eigen_schreiben|app_state_eigen_viele_lesen|kv_tabellen_lesen)/.test(url) || /verwaltung/.test(decodeURIComponent(url))) ? "\n   REQ " + String(r.postData()).slice(0, 600) + "\n   RES " + String(a.body).slice(0, 600) : ""));
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const fehlerConsole = [];
  const p = await ctx.newPage();
  p.on("console", (m) => { if (m.type() === "error") fehlerConsole.push(m.text().slice(0, 300)); });
  p.on("pageerror", (e) => fehlerConsole.push("PAGEERROR " + String(e).slice(0, 300)));
  await p.goto(APP); await p.waitForSelector("input[type=email]", { timeout: 120000 });
  if (drole !== "mitarbeiter") await p.getByText("Disposition", { exact: true }).first().click();
  await p.fill("input[type=email]", konto.email); await p.fill("input[type=password]", PASSWORT);
  await p.evaluate(() => document.querySelector("form button[type=submit]").click());
  await p.waitForTimeout(6000);
  const ende = async () => { await browser.close(); server.close(); await db.close(); };
  return { p, ctx, db, APP, fehlerConsole, fremd, anfragen, ende, konto };
}
