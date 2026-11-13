#!/usr/bin/env node
// ============================================================
//  R3.5.5 · K3-WARM · WARMSTART (28.10.2026) — O01, übernommen von EXT-52.
//
//  boot-zeit.mjs misst KALT (kein Cache, kein SW, gzip, no-store). Prod/Staging
//  liefern JS mit Brotli und « cache-control: public, max-age=31536000,
//  immutable ». Hier dasselbe Netzmodell (RTT, gemeinsame Leitung), aber :
//    · statischer Server mit Brotli ; /assets/* immutable, Seiten und sw.js no-cache (ETag, 304) ;
//    · KEIN Playwright-Routing (es schaltet den HTTP-Cache ab) : das
//      Supabase-Double läuft als eigener http-Server (Build zeigt dorthin) ;
//    · je Lauf ein Kontext : Erstbesuch mit Login bis bedienbar + Ruhe
//      (SW installiert, Cache gefüllt), dann NEUE Seite = Warmstart (Sitzung
//      gespeichert, kein Login), gemessen ab page.goto bis bedienbar.
//  Modi (--modi) : sw (HTTP-Cache + SW), http (SW blockiert, nur HTTP-Cache).
//  Gemessen : bedienbar, Antworten aus SW / HTTP-Cache / Netz, Netz-Bytes,
//  ScriptDuration + TaskDuration (CDP), lange Tasks.
//    node scripts/r355/warm-zeit.mjs [--rollen mitarbeiter] [--geraete 390] [--modi sw,http] [--laeufe 3] [--schwelle 3000] [--bis schale|app] [--dokumente kv|dual|tables]
//  Ausgang 0 = alle Mediane ≤ Schwelle ; 1 = rot ; 2 = Bank kaputt. DONNÉES INVENTÉES, nur localhost.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const ROLLEN = String(arg("rollen", "mitarbeiter")).split(",");
const GERAETE = String(arg("geraete", "390")).split(",");
const LAEUFE = Number(arg("laeufe", 3));
const RTT = Number(arg("rtt", 150));
const BW = Number(arg("bw", 1.5e6));          // Bytes/s, gemeinsame Leitung
const VERB = Number(arg("verbindungen", 6));
const CPU = Number(arg("cpu", 4));            // nur Gerät 390
const SCHWELLE = Number(arg("schwelle", 3000));
const GZ_MAX = Number(arg("gz-max", 5));
const NACHLAUF = Number(arg("nachlauf", 0));
const ANSICHTEN = String(arg("ansichten", "")).split(",").filter(Boolean);   // lohnmonat, kraftstoff (Koordinator #20, 18:4xZ)   // ms nach « bedienbar » weiter mitschreiben (Ruhe-Fenster)
const ROOT = process.cwd();
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-warmzeit-dist")));
const SB_PORT = Number(arg("sb-port", 54391));
const SB_HOST = "sb.bank.localhost";
const FAKE = `http://${SB_HOST}:${SB_PORT}`;
const MODI = String(arg("modi", "sw,http")).split(",");
// --bis app (K3-BOOT, 29.10., Befund Staging #35 6485009356) : bedienbar erst, wenn die volle App die
// Schale des schlanken MA-Einstiegs (.ma-schlank) abgelöst hat. Standard « schale » : wie bisher.
const BIS = arg("bis", "schale") === "app" ? "app" : "schale";
// K4 (29.10., Remount-Befund ma_schlank) : --app-verzoegern N hält den App-Chunk beim Warmstart N ms zurück (no-store,
// am Server, kein route()) — das Profil kommt vor der App, die Weiche nimmt die Schale. --token-erneuern : nach
// « bedienbar » ein TOKEN_REFRESHED wie aus einem zweiten Tab (BroadcastChannel von supabase-js) ; gezählt werden
// ein Remount der App (ihr Menü verschwindet) und die Supabase-Requests danach. Standard : beides aus, wie bisher.
const APP_VZ = Number(arg("app-verzoegern", 0));
const TOKEN_NEU = flag("token-erneuern");
let phase = "erst";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const GERAET = { desktop: { viewport: { width: 1280, height: 800 }, cpu: 1 }, 390: { viewport: { width: 390, height: 844 }, cpu: CPU, mobil: true } };

try {
  if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    execSync(`node node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
} catch (e) { console.error("BANK KAPUTT (build): " + e.message); process.exit(2); }

// --- die Leitung : gemeinsame Bandbreite, fair geteilt (wie TCP), RTT je Antwort ---
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const aktiv = new Set();
let takt = null;
function ticken() {
  let vorher = performance.now();
  takt = setInterval(() => {
    const jetzt = performance.now(); const dt = (jetzt - vorher) / 1000; vorher = jetzt;
    if (!aktiv.size) { clearInterval(takt); takt = null; return; }
    const je = (BW * dt) / aktiv.size;
    for (const t of [...aktiv]) { t.rest -= je; if (t.rest <= 0) { aktiv.delete(t); t.fertig(); } }
  }, 5);
}
async function uebertragen(bytes, abbruch = null) {
  // Der Abbruch zählt ab dem ersten Byte der Anfrage (auch während der RTT).
  let weg = false; let stop = () => { weg = true; };
  if (abbruch) abbruch(() => stop());
  await warten(RTT);
  if (weg) return;
  await new Promise((fertig) => { const t = { rest: bytes, fertig }; aktiv.add(t); if (!takt) ticken();
    stop = () => { if (aktiv.delete(t)) fertig(); }; });
}

// --- statischer Server (SPA, Brotli und Cache-Kopf wie Cloudflare) ---
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
const BR = new Map();
let statisch = [];   // je Lauf zurückgesetzt : was ÜBER DAS NETZ kam
let t0 = 0;
const server = http.createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  if (!BR.has(f)) { const roh = fs.readFileSync(f); BR.set(f, { roh: roh.length, br: zlib.brotliCompressSync(roh, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }), etag: '"' + roh.length.toString(16) + "-" + fs.statSync(f).mtimeMs.toString(16) + '"' }); }
  const { roh, br, etag } = BR.get(f);
  const gehasht = p.startsWith("/assets/");
  const appChunk = APP_VZ > 0 && /^\/assets\/App-[^/]*\.js$/.test(p);
  if (appChunk && phase === "warm") await warten(APP_VZ);
  const nicht = !gehasht && req.headers["if-none-match"] === etag;
  const s = performance.now() - t0;
  let weg = false;
  await uebertragen(nicht ? 200 : br.length + 300, (stop) => res.on("close", () => { if (!res.writableEnded) { weg = true; stop(); } }));
  if (weg) return;
  statisch.push({ k: (nicht ? "304 " : "") + path.relative(DIST, f), s: Math.round(s), e: Math.round(performance.now() - t0), b: nicht ? 200 : br.length, roh: nicht ? 0 : roh });
  const kopf = { "content-type": MIME[path.extname(f)] || "application/octet-stream", etag,
    "cache-control": appChunk ? "no-store" : gehasht ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate" };
  if (nicht) { res.writeHead(304, kopf); return res.end(); }
  res.writeHead(200, { ...kopf, "content-encoding": "br" });
  res.end(br);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://${HOST}:${PORT}/`;

let db;
try { ({ db } = await weltBauen({ log: (s) => console.error("[welt] " + s) })); }
catch (e) { console.error("BANK KAPUTT (welt): " + e.message); process.exit(2); }
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
// --kraftstoff-saat N (Koordinator #35 6478107849) : N erfundene, offene Kraftstoff-Anträge (state:fuelreq), damit
// « Antrag öffnen » messbar ist. ERFUNDEN : Namen « Bank Person », Beträge, Orte.
if (Number(arg("kraftstoff-saat", 0)) > 0) {
  const sd = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
  const ma = (sd.mitarbeiter || []).slice(0, 6);
  const anfragen = Array.from({ length: Number(arg("kraftstoff-saat")) }, (_, i) => ({ id: "bank-fr-" + i, maId: String(ma[i % ma.length].id), name: ma[i % ma.length].name,
    status: "eingereicht", createdAt: new Date(Date.now() - (i + 1) * 3600e3).toISOString(), datum: "2026-10-27", baustelle: "Nord", von: "Karlsruhe", nach: "Mannheim",
    km: 70 + i, betragVorschlag: 40 + i, betragFreigegeben: null }));
  await db.query(`insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 9100)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify({ anfragen, konten: {} })]);
}

// --unterschriften N (H5, Koordinator #35 6479296747) : die ersten N Fiches von state:dokumente bekommen EINE
// Unterschrift mit einem erfundenen Strich (≈ 6 KB PNG als data URL), damit die Kopf-Lesung den Strich trägt (vorher) oder nicht (nachher).
if (Number(arg("unterschriften", 0)) > 0) {
  const liste = JSON.parse((await db.query("select value from public.app_state where key = 'state:dokumente'")).rows[0].value);
  const strich = (i) => "data:image/png;base64," + Buffer.from(Array.from({ length: 4500 }, (_, j) => (j * 31 + i * 7) % 256)).toString("base64");
  for (let i = 0; i < Math.min(liste.length, Number(arg("unterschriften"))); i++) liste[i].unterschriften = [{ zone: "sakra", name: "Bank Person", maId: "ma-" + (i % 4), zeit: "2026-10-27T10:00:00Z", bild: strich(i), geraet: "tablet", von: "lnb" }];
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:dokumente'", [JSON.stringify(liste)]);
}
// --archivwochen N (P17) : N erfundene Wochen VOR dem Fenster (Montage ab 02.06.2025, > 240 Tage vor heute),
// in KV und Tabellen (plan_woche_schreiben als master), vorn im plan:index. --archiv-schalter an : read_from.archive_auf_abruf = true.
if (Number(arg("archivwochen", 0)) > 0) {
  const pad = (n) => String(n).padStart(2, "0");
  const wTag = (m) => { const so = new Date(m.getTime() + 6 * 86400000); return `${pad(m.getDate())}.${pad(m.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`; };
  const idx = JSON.parse((await db.query("select value from public.app_state where key = 'plan:index'")).rows[0].value);
  const vorlage = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + idx[idx.length - 1]])).rows[0].value);
  const master = KONTEN.find((k) => k.drole === "master");
  const neu = [];
  for (let i = 0; i < Number(arg("archivwochen")); i++) {
    const m = new Date(2025, 5, 2 + 7 * i); const tag = wTag(m); neu.push(tag);
    const w = { ...vorlage, tag, monday: m.toISOString() };
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", ["plan:week:" + tag, JSON.stringify(w)]);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null)", [tag, JSON.stringify(w)]); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  }
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'plan:index'", [JSON.stringify([...neu, ...idx])]);
  console.error(`[welt] Archivwochen: ${neu.length} (${neu[0]} … ${neu[neu.length - 1]})`);
}
if (arg("archiv-schalter", "aus") === "an") await db.query(`update public.app_config set value = value || '{"archive_auf_abruf":true}'::jsonb where key = 'read_from'`);
// --dateien-file kv|dual|storage (K3-STORAGE 29.10.2026, EXT-28 S2 §6.2 Schritt 5) : read_from.dateien_file wie in Prod ; ohne = nicht gesetzt (kv).
const DATEIEN_FILE = arg("dateien-file", null);
const DATEI_ANFRAGE = /(^|[(,"])(demo:)?file:|kv_dateien_stand|\/storage\/v1\//;   // Anfragen der Familie file bis bedienbar (KV, Stand, Bucket)
if (DATEIEN_FILE != null) {
  if (!["kv", "dual", "storage"].includes(DATEIEN_FILE)) { console.error("--dateien-file kv|dual|storage"); process.exit(2); }
  await db.query("update public.app_config set value = value || jsonb_build_object('dateien_file', $1::text) where key = 'read_from'", [DATEIEN_FILE]);
}
// --dokumente kv|dual|tables (K4-GPT-PERF-D2, #43 6517876057 Punkt 5) : read_from["kvs:dokumente"] wie der D2-Schalter ; ohne = nicht gesetzt (kv).
const DOKUMENTE_MODUS = arg("dokumente", null);
if (DOKUMENTE_MODUS != null) {
  if (!["kv", "dual", "tables"].includes(DOKUMENTE_MODUS)) { console.error("--dokumente kv|dual|tables"); process.exit(2); }
  await db.query("update public.app_config set value = value || jsonb_build_object('kvs:dokumente', $1::text) where key = 'read_from'", [DOKUMENTE_MODUS]);
}
const DOK_ANFRAGE = /(^|[(,"\[])(demo:)?state:dokumente([),"\]]|$)/;   // Anfragen, die die ganze Zeile state:dokumente tragen
// --kopf-alt : die Köpfe nach der Regel VOR 20261030350100 (ihr Rückweg, aus dem Kopf der Migration) — die Vorher-Messung.
if (flag("kopf-alt")) {
  const mig = fs.readFileSync(path.join(ROOT, "supabase/migrations/20261030350100_ext27_dokument_kopf_ohne_bild.sql"), "utf8");
  await db.exec(mig.split("\n").filter((z) => /^-- {3}/.test(z)).map((z) => z.slice(5)).join("\n").replace(/\$f\$/g, "$$$$"));
  await db.query("select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at) from public.app_state a where a.key = 'state:dokumente'");
}

class Netz {
  constructor() { this.frei = VERB; this.warte = []; }
  async slot() { if (this.frei > 0) { this.frei--; return; } await new Promise((r) => this.warte.push(r)); }
  los() { const n = this.warte.shift(); if (n) n(); else this.frei++; }
}

// --- Supabase-Double als eigener Server (kein Routing im Browser : es schaltete den HTTP-Cache ab) ---
let rest = null; let reqs = []; const netz = new Netz();
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PATCH,PUT,DELETE,OPTIONS", "access-control-expose-headers": "*" };
const sb = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") { res.writeHead(204, { ...CORS, "access-control-max-age": "86400" }); return res.end(); }
  const teile = []; for await (const c of req) teile.push(c);
  const body = teile.length ? Buffer.concat(teile).toString("utf8") : null;
  const url = FAKE + req.url;
  const s = performance.now() - t0;
  await netz.slot();
  let antwort;
  try { antwort = await rest.behandeln({ method: req.method, url, headers: req.headers, body }); }
  catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  const bytes = Buffer.byteLength(antwort.body || "");
  const gz = bytes > 1024 ? Math.max(zlib.gzipSync(antwort.body).length, Math.round(bytes / GZ_MAX)) : bytes;
  await uebertragen(gz + Buffer.byteLength(body || ""));
  netz.los();
  const u = new URL(url);
  reqs.push({ k: decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || u.pathname.replace(/^\/(rest|auth)\/v1\//, "")).slice(0, 110), m: req.method, s: Math.round(s), e: Math.round(performance.now() - t0), b: gz, roh: bytes, st: antwort.status });
  res.writeHead(antwort.status, { "content-type": "application/json", ...CORS, ...(antwort.headers || {}) });
  res.end(antwort.body);
});
sb.on("upgrade", (_q, sock) => sock.destroy());   // Realtime : im Modell nicht verbunden (wie ein Funkloch), boot wartet nicht darauf
await new Promise((r, f) => { sb.once("error", f); sb.listen(SB_PORT, "127.0.0.1", r); });

/** Im Browser : ist die erste Ansicht bedienbar ? */
function zustand() {
  const nav = document.querySelector("nav.side-nav, .ma-nav, nav.tabbar, [data-anker='ma-tabbar']");
  const boot = !!document.querySelector(".boot");
  const maske = !!document.querySelector("input[type=email]");
  const txt = (document.body && document.body.innerText) || "";
  const laedt = /Lädt …|Lade …|wird geladen/i.test(txt.replace(/⚠ STAGING · TEST/g, ""));
  return { nav: !!nav, boot, maske, laedt, schale: !!document.querySelector(".ma-schlank") };
}
async function bisBedienbar(page, ev) {
  const ende = performance.now() + 120000;
  while (performance.now() < ende) {
    const z = await page.evaluate(zustand).catch(() => null);
    if (z && z.schale && ev.schale == null) ev.schale = Math.round(performance.now() - t0);
    if (z && !z.maske && !z.boot && z.nav && !z.laedt && (BIS === "schale" || !z.schale)) { ev.bedienbar = Math.round(performance.now() - t0); return; }
    await warten(25);
  }
}
async function ruhe(still = 3000, max = 60000) {
  const ende = performance.now() + max; let n = -1; let seit = performance.now();
  while (performance.now() < ende) { const m = reqs.length + statisch.length; if (m !== n) { n = m; seit = performance.now(); } else if (performance.now() - seit > still) return; await warten(100); }
}

async function messen(drole, geraet, browser, modus) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const g = GERAET[geraet];
  rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: g.viewport, isMobile: !!g.mobil, hasTouch: !!g.mobil, serviceWorkers: modus === "sw" ? "allow" : "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  // 1. Erstbesuch (ungemessen) : Login, bedienbar, Ruhe — SW installiert, Caches gefüllt.
  const p1 = await ctx.newPage();
  phase = "erst"; reqs = []; statisch = []; t0 = performance.now();
  await p1.goto(APP, { waitUntil: "commit" });
  await p1.waitForSelector("input[type=email]", { timeout: 120000 });
  if (drole !== "mitarbeiter") await p1.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await p1.fill("input[type=email]", konto.email);
  await p1.fill("input[type=password]", PASSWORT);
  await p1.evaluate(() => document.querySelector("form button[type=submit]").click());
  const ev1 = {}; await bisBedienbar(p1, ev1);
  await ruhe();
  const sw1 = await p1.evaluate(async () => { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); const c = await caches.keys().catch(() => []);
    let n = 0; for (const k of c) n += (await (await caches.open(k)).keys()).length; return { aktiv: !!(r && r.active), kontrolliert: !!(navigator.serviceWorker && navigator.serviceWorker.controller), eintraege: n }; }).catch(() => null);
  const erst = { bedienbar: ev1.bedienbar, netz_n: statisch.length, netz_kb: Math.round(statisch.reduce((a, x) => a + x.b, 0) / 1024) };
  await p1.close();
  // 2. Warmstart : neue Seite im selben Kontext (Sitzung, HTTP-Cache, SW bleiben).
  const page = await ctx.newPage();
  if (TOKEN_NEU) await page.addInitScript(() => { window.__menue = []; let war = null; const sieh = () => { const a = [...document.querySelectorAll("nav.side-nav, .ma-nav, nav.tabbar, [data-anker='ma-tabbar']")].some((n) => !n.closest(".ma-schlank"));
    if (a !== war) { window.__menue.push([Math.round(performance.now()), a]); war = a; } }; new MutationObserver(sieh).observe(document, { childList: true, subtree: true }); });
  await page.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true }); } catch { /* kein longtask */ } });
  const cdp = await ctx.newCDPSession(page);
  if (g.cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: g.cpu });
  await cdp.send("Performance.enable");
  const herkunft = { sw: 0, cache: 0, netz: 0 }; const app = `http://${HOST}:${PORT}`;
  page.on("requestfinished", async (r) => { if (!r.url().startsWith(app)) return; const res = await r.response().catch(() => null); if (!res) return;
    if (res.fromServiceWorker()) herkunft.sw++; else herkunft.alle = (herkunft.alle || 0) + 1; });
  phase = "warm"; reqs = []; statisch = []; t0 = performance.now();
  await page.goto(APP, { waitUntil: "commit" });
  const ev = {}; await bisBedienbar(page, ev);
  const m = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
  const lt = await page.evaluate(() => window.__lt || []).catch(() => []);
  if (NACHLAUF && ev.bedienbar != null) await ruhe(NACHLAUF);   // K4-GPT-PERF-D2 : dok_* zählt auch, was nach « bedienbar » bis zur Ruhe kommt
  const bis = ev.bedienbar ?? 1e9;
  const st = statisch.filter((x) => x.s <= bis); const sbq = reqs.filter((x) => x.s <= bis);
  const js = st.filter((x) => /\.m?js$/.test(x.k));
  let remount = null; let nachRefreshSb = null;
  if (TOKEN_NEU && ev.bedienbar != null) {
    await ruhe();
    const vorM = (await page.evaluate(() => window.__menue.length).catch(() => 0)); const vorR = reqs.length;
    await page.evaluate(() => { const k = Object.keys(localStorage).find((x) => /-auth-token$/.test(x)); if (!k) throw new Error("kein auth-token");
      const c = new BroadcastChannel(k); c.postMessage({ event: "TOKEN_REFRESHED", session: JSON.parse(localStorage.getItem(k)) }); c.close(); });
    await warten(1500); await ruhe();
    remount = (await page.evaluate(() => window.__menue).catch(() => [])).slice(vorM).filter(([, a]) => !a).length;
    nachRefreshSb = reqs.length - vorR;
  }
  await ctx.close();
  const nichtSw = herkunft.alle || 0;
  return { rolle: drole, geraet, modus, bedienbar: ev.bedienbar ?? null, schale: ev.schale ?? null, erst, sw: sw1,
    aus_sw: herkunft.sw, aus_http_cache: Math.max(0, nichtSw - st.length), uebers_netz: st.length, netz_js_n: js.length, netz_kb: Math.round(st.reduce((a, x) => a + x.b, 0) / 1024),
    supabase_n: sbq.length, supabase_kb: Math.round(sbq.reduce((a, x) => a + x.b, 0) / 1024), supabase_kb_roh: Math.round(sbq.reduce((a, x) => a + (x.roh || 0), 0) / 1024),
    dok_n: reqs.filter((x) => DOK_ANFRAGE.test(x.k)).length, dok_kb_roh: Math.round(reqs.filter((x) => DOK_ANFRAGE.test(x.k)).reduce((a, x) => a + (x.roh || 0), 0) / 1024), datei_n: sbq.filter((x) => DATEI_ANFRAGE.test(x.k)).length,
    script_ms: Math.round((m.ScriptDuration || 0) * 1000), task_ms: Math.round((m.TaskDuration || 0) * 1000),
    lt_summe: lt.filter(([t]) => t <= bis).reduce((a, [, d]) => a + d, 0), lt_max: Math.max(0, ...lt.filter(([t]) => t <= bis).map(([, d]) => d)),
    ...(TOKEN_NEU ? { remount, nach_refresh_sb: nachRefreshSb } : {}),
    fremd: rest.fremd.length, netz: st.map((x) => `${x.s}-${x.e} ${x.k} ${Math.round(x.b / 1024)}KB`), sb: sbq.map((x) => `${x.s}-${x.e} ${x.m} ${x.k} ${x.st}`) };
}

const median = (l) => { const s = l.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
let browser;
try { browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1, MAP ${SB_HOST} 127.0.0.1`] }); }
catch (e) { console.error("BANK KAPUTT (chromium): " + e.message); process.exit(2); }
const zeilen = []; const alle = [];
for (const geraet of GERAETE) for (const rolle of ROLLEN) for (const modus of MODI) {
  const l = [];
  for (let i = 0; i < LAEUFE; i++) { const e = await messen(rolle, geraet, browser, modus); l.push(e); alle.push(e);
    const { netz, sb: s2, ...kurz } = e; console.error(JSON.stringify(kurz)); if (flag("verbose") && i === 0) console.error(["  netz:", ...netz, "  supabase:", ...s2].join("\n")); }
  const md = (k) => median(l.map((x) => x[k]));
  zeilen.push({ rolle, geraet, modus, bis: BIS, bedienbar: md("bedienbar"), schale: md("schale"), aus_sw: md("aus_sw"), aus_http_cache: md("aus_http_cache"), uebers_netz: md("uebers_netz"), netz_kb: md("netz_kb"),
    supabase_n: md("supabase_n"), supabase_kb: md("supabase_kb"), supabase_kb_roh: md("supabase_kb_roh"), dok_n: md("dok_n"), dok_kb_roh: md("dok_kb_roh"), datei_n: md("datei_n"), script_ms: md("script_ms"), task_ms: md("task_ms"), lt_summe: md("lt_summe"), fremd: Math.max(...l.map((x) => x.fremd)),
    ...(TOKEN_NEU ? { remount: Math.max(...l.map((x) => x.remount ?? 99)), nach_refresh_sb: Math.max(...l.map((x) => x.nach_refresh_sb ?? 999)) } : {}) });
}
await browser.close(); server.close(); sb.close(); await db.close();
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ rtt: RTT, bw: BW, cpu: CPU, laeufe: LAEUFE, zeilen, alle }, null, 1));
console.log(`\nWARMSTART (Median aus ${LAEUFE}, RTT ${RTT} ms, ${BW / 1e6} MB/s, 390 = CPU ×${CPU}, Brotli + immutable, Schwelle ${SCHWELLE} ms)`);
console.log("Rolle".padEnd(12), "Gerät".padEnd(6), "Modus".padEnd(5), "bedienb".padStart(8), "SW".padStart(4), "HTTP$".padStart(6), "Netz".padStart(5), "NetzKB".padStart(7), "SB n".padStart(5), "SB KB".padStart(6), "Script".padStart(7), "Task".padStart(6), "LT".padStart(6));
for (const z of zeilen) console.log(z.rolle.padEnd(12), z.geraet.padEnd(6), z.modus.padEnd(5), String(z.bedienbar).padStart(8), String(z.aus_sw).padStart(4), String(z.aus_http_cache).padStart(6), String(z.uebers_netz).padStart(5), String(z.netz_kb).padStart(7), String(z.supabase_n).padStart(5), String(z.supabase_kb).padStart(6), String(z.script_ms).padStart(7), String(z.task_ms).padStart(6), String(z.lt_summe).padStart(6));
if (zeilen.some((z) => z.bedienbar == null)) { console.error("ROT: nicht bedienbar."); process.exit(1); }
const rot = zeilen.filter((z) => z.bedienbar > SCHWELLE);
if (rot.length) { console.error(`ROT: Warmstart über ${SCHWELLE} ms : ` + rot.map((z) => `${z.rolle}/${z.geraet}/${z.modus} ${z.bedienbar}`).join(", ")); process.exit(1); }
console.log(`GRÜN: alle Mediane ≤ ${SCHWELLE} ms.`);
