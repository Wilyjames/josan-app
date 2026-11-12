// PROFIL LOHN / BÜRO — axe F (M2.p-lohn-f, 11.11.2026) — sonde locale.
// Build de prod local + monde de banc PGlite (scripts/r33/boot-bank) + Chromium, réseau bloqué hors 127.0.0.1.
// Reprise de l'outil du parcours 068 (src/__tests__/parcours-068-1111/sonde.mjs), avec trois tailles et un mode « wache ».
// Aucun staging, aucune prod. Comptes fictifs p-rolle-<rôle>@bank.test, montants de banc.
//   TZ=UTC node scripts/profils-1111/lohn-f-sonde.mjs <skript.mjs> [--rolle lohn] [--groesse 390|820|1440] [--uhr ISO]
//   TZ=UTC node scripts/profils-1111/lohn-f-sonde.mjs --wache <dossier>     (joue chaque *.mjs déposé, écrit <nom>.out.json)
// Un skript : export default async ({ page, anmelden, db, KONTEN, log, rpc, fremd, APP }) => objet  → « ERGEBNIS {json} ».
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-lohn-f-dist")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
export const GROESSEN = { 390: { width: 390, height: 844, mobil: true }, 820: { width: 820, height: 1180, mobil: true }, 1440: { width: 1440, height: 900, mobil: false } };
if (!fs.existsSync(path.join(DIST, "index.html"))) {
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
  const { build } = await import("vite");
  const base = (await import(path.join(process.cwd(), "vite.config.js"))).default;
  const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  await build({ ...cfg, configFile: false, root: process.cwd(), logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
}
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
const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const rest = new PgRest(db, nutzer);
const fremd = [], log = [], rpc = [], anfragen = [];
const UHR = arg("uhr", null);
const zustand = { offline: false };

/** Ouvre un contexte à la taille demandée et connecte le compte du rôle. Rend { page, ctx }. */
async function anmelden(rolle = "lohn", groesse = 1440) {
  const g = GROESSEN[groesse] || GROESSEN[1440];
  const konto = KONTEN.find((k) => k.drole === rolle);
  if (!konto) throw new Error("kein Konto für " + rolle);
  const ctx = await browser.newContext({ viewport: { width: g.width, height: g.height }, isMobile: g.mobil, hasTouch: g.mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", acceptDownloads: true });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else a({}); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    if (zustand.offline) return route.abort("internetdisconnected");
    anfragen.push(`${rolle} ${r.method()} ${url.replace(FAKE, "").slice(0, 140)}`);
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    if (a.status >= 400) rpc.push(`${rolle} ${a.status} ${r.method()} ${url.replace(FAKE, "").slice(0, 120)} :: ${String(a.body).slice(0, 160)}`);
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") log.push(`[${rolle} ${m.type()}] ${m.text().slice(0, 240)}`); });
  page.on("pageerror", (e) => log.push(`[${rolle} pageerror] ` + String(e.message).slice(0, 300)));
  if (UHR) await page.clock.install({ time: new Date(UHR) });
  await page.goto(APP, { waitUntil: "load" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (rolle !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=password]"), null, { timeout: 60000 }).catch(() => log.push("LOGIN: Passwortfeld noch da"));
  await page.waitForTimeout(5000);
  return { page, ctx, konto };
}

const werkzeug = { anmelden, db, KONTEN, log, rpc, fremd, anfragen, APP, zustand, GROESSEN, browser };
const WACHE = arg("wache", null);
let code = 0;
if (WACHE) {
  // Mode « wache » : une session par (rôle, taille) gardée ouverte ; chaque <nom>.mjs déposé est joué une fois.
  fs.mkdirSync(WACHE, { recursive: true });
  const offen = new Map();
  werkzeug.sitzung = async (rolle = "lohn", groesse = 1440) => { const k = rolle + "@" + groesse; if (!offen.has(k)) offen.set(k, await anmelden(rolle, groesse)); return offen.get(k); };
  werkzeug.schliessen = async (rolle = "lohn", groesse = 1440) => { const k = rolle + "@" + groesse; const s = offen.get(k); if (s) { await s.ctx.close(); offen.delete(k); } };
  fs.writeFileSync(path.join(WACHE, "BEREIT"), APP);
  for (;;) {
    if (fs.existsSync(path.join(WACHE, "STOP"))) break;
    const f = fs.readdirSync(WACHE).filter((n) => n.endsWith(".mjs")).sort()[0];
    if (!f) { await new Promise((r) => setTimeout(r, 300)); continue; }
    const voll = path.join(WACHE, f); const aus = voll.replace(/\.mjs$/, ".out.json");
    const l0 = log.length, r0 = rpc.length; let erg;
    try { const skript = (await import(voll + "?t=" + Date.now())).default; erg = { ok: true, erg: await skript(werkzeug) }; }
    catch (e) { erg = { ok: false, fehler: String(e && e.stack || e).slice(0, 3000) }; }
    erg.console = [...new Set(log.slice(l0))].slice(0, 40); erg.http = [...new Set(rpc.slice(r0))].slice(0, 40); erg.fremd = fremd.length;
    fs.renameSync(voll, voll + ".fait");
    fs.writeFileSync(aus, JSON.stringify(erg, null, 1));
  }
} else {
  const { page, ctx, konto } = await anmelden(arg("rolle", "lohn"), Number(arg("groesse", 1440)));
  const skript = (await import(path.resolve(process.argv[2]))).default;
  try {
    const erg = await skript({ ...werkzeug, page, ctx, konto });
    if (erg && typeof erg === "object") console.log("ERGEBNIS " + JSON.stringify(erg)); else code = erg || 0;
  } catch (e) { console.log("SKRIPT FEHLER " + e.stack); code = 2; }
  console.log("--- console:\n" + [...new Set(log)].slice(0, 60).join("\n"));
  console.log("--- http>=400:\n" + [...new Set(rpc)].slice(0, 60).join("\n"));
  console.log("--- fremd: " + fremd.length + (fremd.length ? " " + fremd.slice(0, 5).join(" ") : ""));
}
await browser.close(); server.close(); await db.close();
process.exit(code);
