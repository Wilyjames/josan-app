#!/usr/bin/env node
// ============================================================
//  K3-PERF-LOHN-2 · 30.10.2026 — LOHN-MESSUNG (#20 6521808308, Modul Lohn).
//  MESSWERKZEUG, KEIN APP-CODE. Kopie der Bank scripts/r355/boot-zeit.mjs
//  (gleiches Netzmodell, gleiche Welt, gleiche Geräte) mit zwei Zusätzen :
//    · --ma N : so viele Mitarbeiter wie Staging (weltBauen({ ma })) ;
//    · Ansichten des Lohn-Moduls mit ihren typischen Aktionen, je Aktion :
//      Zeit bis Inhalt, Zeit bis ruhig, Anfragen (n, KB gz), lange Tasks
//      (Summe, max) im Aktionsfenster :
//        lohnauto : öffnen, Reiter Verlauf/Nachweis/Büro/Abzüge/Klärung/
//                   Konditionen/Monat, Monat wechseln, Filter (Suche) ;
//        loehne   : öffnen, Filter, Speichern (Std.-Feld tippen) ;
//        lohnmonat: öffnen, Monat wechseln, Filter ;
//      « warm » = dieselbe Ansicht ein zweites Mal öffnen (Cache, Chunk da).
//    node scripts/k3-perf-lohn/lohn-messung.mjs [--rollen lohn] [--geraete desktop,390] [--laeufe 3]
//        [--ma 66] [--ansichten lohnauto,loehne,lohnmonat] [--dist <dir>] [--json <datei>]
//  Ausgang 0 = gemessen ; 2 = Bank kaputt. DONNÉES INVENTÉES, nur localhost.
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
const ROLLEN = String(arg("rollen", "lohn")).split(",");
const MA = Number(arg("ma", 66));
const GERAETE = String(arg("geraete", "desktop,390")).split(",");
const LAEUFE = Number(arg("laeufe", 3));
const RTT = Number(arg("rtt", 150));
const BW = Number(arg("bw", 1.5e6));          // Bytes/s, gemeinsame Leitung
const VERB = Number(arg("verbindungen", 6));
const CPU = Number(arg("cpu", 4));            // nur Gerät 390
const SCHWELLE = Number(arg("schwelle", 5000));
const GZ_MAX = Number(arg("gz-max", 5));
const NACHLAUF = Number(arg("nachlauf", 0));
const ANSICHTEN = String(arg("ansichten", "")).split(",").filter(Boolean);   // lohnmonat, kraftstoff (Koordinator #20, 18:4xZ)   // ms nach « bedienbar » weiter mitschreiben (Ruhe-Fenster)
const ROOT = process.cwd();
// --ma-schlank an|aus (R3.5.5, Schalter ma_schlank) : Standard AUS — der Bank-Host ist ein Staging-Host, ohne den Build-Wert wäre der Schalter AN.
const MA_SCHLANK = arg("ma-schlank", "aus") === "an" ? "an" : "aus";
// --kodierung br (R3.5.5 EXT-52, 28.10., Folge 1 #20 6481288946) : Staging/Prod liefern die Chunks per Brotli (Cloudflare).
// Die Leitung rechnet dann mit der Brotli-Größe (Qualität 11, statische Assets) ; der Körper bleibt gzip, weil Chromium
// über http://localhost kein br anbietet — gemessen wird die Übertragungszeit, nicht der Decoder. Standard gz : wie bisher.
const KODIERUNG = arg("kodierung", "gz") === "br" ? "br" : "gz";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-bootzeit-dist" + (MA_SCHLANK === "an" ? "-ma-schlank" : ""))));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const GERAET = { desktop: { viewport: { width: 1280, height: 800 }, cpu: 1 }, 390: { viewport: { width: 390, height: 844 }, cpu: CPU, mobil: true } };

try {
  if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    execSync(`node node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: MA_SCHLANK } });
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

// --- statischer Server (SPA, gzip wie Cloudflare) ---
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
const GZ = new Map();
let statisch = [];   // je Lauf zurückgesetzt
let t0 = 0;
const server = http.createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  if (!GZ.has(f)) { const roh = fs.readFileSync(f); GZ.set(f, { roh: roh.length, gz: zlib.gzipSync(roh, { level: 6 }),
    br: KODIERUNG === "br" ? zlib.brotliCompressSync(roh, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: roh.length } }).length : 0 }); }
  const { roh, gz, br } = GZ.get(f);
  const leitung = KODIERUNG === "br" ? Math.min(br, gz.length) : gz.length;
  const s = performance.now() - t0;
  let weg = false;
  await uebertragen(leitung, (stop) => res.on("close", () => { if (!res.writableEnded) { weg = true; stop(); } }));
  if (weg) return;
  statisch.push({ k: path.relative(DIST, f), s: Math.round(s), e: Math.round(performance.now() - t0), b: leitung, roh });
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip", "cache-control": "no-store" });
  res.end(gz);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://${HOST}:${PORT}/`;

let db;
try { ({ db } = await weltBauen({ ma: MA, log: (s) => console.error("[welt] " + s) })); }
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

/** Im Browser : ist die erste Ansicht bedienbar ? */
function zustand() {
  const nav = document.querySelector("nav.side-nav, .ma-nav, nav.tabbar, [data-anker='ma-tabbar']");
  const boot = !!document.querySelector(".boot");
  const maske = !!document.querySelector("input[type=email]");
  const txt = (document.body && document.body.innerText) || "";
  const laedt = /Lädt …|Lade …|wird geladen/i.test(txt.replace(/⚠ STAGING · TEST/g, ""));
  return { nav: !!nav, boot, maske, laedt };
}

async function messen(drole, geraet, browser, nachlauf = NACHLAUF) {
  const konto = KONTEN.find((k) => k.drole === drole);
  if (!konto) throw new Error("Rolle unbekannt: " + drole);
  const g = GERAET[geraet];
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: g.viewport, isMobile: !!g.mobil, hasTouch: !!g.mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true }); } catch { /* kein longtask */ } });
  if (g.cpu > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: g.cpu }); }
  // --initiator <regex> (Diagnose) : JS-Aufrufer der passenden Anfragen auf stderr (unminifizierter Build zeigt die Namen).
  if (arg("initiator")) { const re = new RegExp(arg("initiator")); const cdpN = await ctx.newCDPSession(page); await cdpN.send("Network.enable"); await cdpN.send("Debugger.enable"); await cdpN.send("Debugger.setAsyncCallStackDepth", { maxDepth: 64 });
    const kette = (st) => { const f = []; for (let x = st; x; x = x.parent) for (const c of x.callFrames) f.push((c.functionName || "?") + "@" + c.url.split("/").pop() + ":" + c.lineNumber); return f; };
    cdpN.on("Network.requestWillBeSent", (e) => { if (re.test(e.request.url)) console.error("INITIATOR " + Math.round(performance.now() - t0) + " " + e.request.url.slice(-60) + "\n   " + kette(e.initiator && e.initiator.stack).slice(0, 40).join("\n   ")); }); }
  if (arg("initiator")) await page.addInitScript((q) => { const re = new RegExp(q); const f0 = window.fetch; window.__ini = [];
    window.fetch = function (u, o) { const url = String((u && u.url) || u); if (re.test(url)) window.__ini.push(url.slice(-50) + "\n" + String(new Error().stack).split("\n").slice(1, 40).join("\n")); return f0.apply(this, arguments); }; }, arg("initiator"));
  const netz = new Netz();
  const reqs = []; const fremd = [];
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://${HOST}:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    const s = performance.now() - t0;
    await netz.slot();
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    const bytes = Buffer.byteLength(antwort.body || "");
    // PostgREST antwortet gzip. Die Füllwerte der Welt (« x » × 640) packen sich ~100× ; echtes JSON 4–8× :
    // höchstens Faktor GZ_MAX (Standard 5), sonst wäre ein 8-MB-Schlüssel im Modell gratis.
    const gz = bytes > 1024 ? Math.max(zlib.gzipSync(antwort.body).length, Math.round(bytes / GZ_MAX)) : bytes;
    await uebertragen(gz + Buffer.byteLength(r.postData() || ""));
    netz.los();
    const u = new URL(url);
    const k = decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || u.pathname.replace(/^\/(rest|auth)\/v1\//, ""));
    let bodyKey = "";
    try { const b = JSON.parse(r.postData() || "null"); const z = Array.isArray(b) ? b[0] : b; bodyKey = z ? String(z.key || z.p_key || (Array.isArray(z.p_keys) ? z.p_keys.slice(0, 3).join("+") + (z.p_keys.length > 3 ? "+…" + z.p_keys.length : "") : "")) : ""; } catch { /* kein JSON */ }
    reqs.push({ k: (bodyKey && r.method() !== "GET" ? k + "[" + bodyKey + "]" : k).slice(0, 110), m: r.method(), s: Math.round(s), e: Math.round(performance.now() - t0), b: gz, roh: bytes, st: antwort.status });
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  statisch = [];
  t0 = performance.now();
  await page.goto(APP, { waitUntil: "commit" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  const maske = Math.round(performance.now() - t0);
  if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); }
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const klick = Math.round(performance.now() - t0);
  const ev = { maske, klick };
  const ende = performance.now() + 120000;
  while (performance.now() < ende) {
    const z = await page.evaluate(zustand).catch(() => null);
    const dt = Math.round(performance.now() - t0);
    if (z && !z.maske && !z.boot && z.nav && ev.menue == null) ev.menue = dt;
    if (z && !z.maske && !z.boot && z.nav && !z.laedt) { ev.bedienbar = dt; break; }
    await warten(25);
  }
  const lt = await page.evaluate(() => window.__lt || []).catch(() => []);
  if (nachlauf && ev.bedienbar != null) { const bisN = performance.now() + 60000; let n = -1; let seit = performance.now();
    while (performance.now() < bisN) { const m = reqs.length + statisch.length; if (m !== n) { n = m; seit = performance.now(); } else if (performance.now() - seit > nachlauf) break; await warten(100); } }
  const ansichten = {};
  // --profil <datei> (Diagnose) : CPU-Profil der Ansichten (CDP Profiler), Selbstzeit je Funktion in <datei>.txt.
  const prof = arg("profil") ? await ctx.newCDPSession(page) : null;
  const perf = await ctx.newCDPSession(page); await perf.send("Performance.enable");
  if (prof) { await prof.send("Profiler.enable"); await prof.send("Profiler.setSamplingInterval", { interval: 200 }); if (!arg("profil-aktion")) await prof.send("Profiler.start"); }
  for (const a of ANSICHTEN) ansichten[a] = ev.bedienbar != null ? await ansichtMessen(page, a, () => reqs.length + statisch.length, { reqs, statisch, t0: () => t0, prof, perf }) : null;
  if (prof) { const { profile } = await prof.send("Profiler.stop"); const selbst = new Map(); const dt = profile.timeDeltas || []; const knoten = new Map(profile.nodes.map((n) => [n.id, n]));
    (profile.samples || []).forEach((id, i) => { const n = knoten.get(id); const k = (n.callFrame.functionName || "(anon)") + " " + n.callFrame.url.split("/").pop() + ":" + n.callFrame.lineNumber; selbst.set(k, (selbst.get(k) || 0) + (dt[i] || 0) / 1000); });
    fs.writeFileSync(arg("profil") + "-" + drole + "-" + geraet + ".txt", [...selbst].sort((x, y) => y[1] - x[1]).slice(0, 80).map(([k, v]) => v.toFixed(1).padStart(8) + " ms  " + k).join("\n") + "\n");
    fs.writeFileSync(arg("profil") + "-" + drole + "-" + geraet + ".cpuprofile", JSON.stringify(profile)); }
  const nach = [...statisch.filter((x) => x.s > (ev.bedienbar ?? 1e9)).map((x) => ({ ...x, typ: "S" })), ...reqs.filter((x) => x.s > (ev.bedienbar ?? 1e9)).map((x) => ({ ...x, typ: "R" }))]
    .sort((a, b) => a.s - b.s).map((x) => `${String(x.s).padStart(5)}-${String(x.e).padEnd(5)} ${x.typ} ${x.m && x.m !== "GET" ? x.m + " " : ""}${x.k} ${Math.round(x.b / 1024)}KB gz ${Math.round((x.roh || x.b) / 1024)}KB roh`);
  if (arg("initiator")) console.error("FETCH-STACK\n" + (await page.evaluate(() => (window.__ini || []).join("\n----\n")).catch(() => "")));
  await ctx.close();
  const bis = ev.bedienbar ?? 1e9;
  const vor = (l) => l.filter((x) => x.s <= bis);
  const st = vor(statisch); const sb = vor(reqs);
  const sum = (l) => l.reduce((a, x) => a + x.b, 0);
  return {
    rolle: drole, geraet, ...ev, nach_kb: Math.round(reqs.filter((x) => x.s > bis).reduce((a, x) => a + x.b, 0) / 1024), nach_koepfe: reqs.filter((x) => x.s > bis && /koepfe/.test(x.k)).length, login_bis_bedienbar: ev.bedienbar != null ? ev.bedienbar - klick : null,
    statisch_n: st.length, statisch_kb_gz: Math.round(sum(st) / 1024), statisch_kb_roh: Math.round(st.reduce((a, x) => a + x.roh, 0) / 1024),
    kopf_roh: reqs.filter((x) => /koepfe/.test(x.k)).map((x) => x.roh), kopf_gz: reqs.filter((x) => /koepfe/.test(x.k)).map((x) => x.b),
    supabase_n: sb.length, supabase_kb_gz: Math.round(sum(sb) / 1024), wellen: wellen(sb.filter((x) => x.s >= klick)), datei_n: sb.filter((x) => DATEI_ANFRAGE.test(x.k)).length,
    lt_summe: lt.filter(([t]) => t <= bis).reduce((a, [, d]) => a + d, 0), lt_max: Math.max(0, ...lt.filter(([t]) => t <= bis).map(([, d]) => d)),
    fremd: fremd.length, fehler: reqs.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.k}`).slice(0, 8),
    ablauf: [...st.map((x) => ({ ...x, typ: "S" })), ...sb.map((x) => ({ ...x, typ: "R" }))].sort((a, b) => a.s - b.s)
      .map((x) => `${String(x.s).padStart(5)}-${String(x.e).padEnd(5)} ${x.typ} ${x.m && x.m !== "GET" ? x.m + " " : ""}${x.k} ${Math.round(x.b / 1024)}KB`),
    nach, ansichten,
  };
}

/** K3-PERF-LOHN-2 : eine Ansicht des Lohn-Moduls öffnen und ihre typischen Aktionen messen.
 *  Je Aktion : ms bis Inhalt (bedingung), ms bis ruhig (400 ms ohne Anfrage), Anfragen n / KB gz,
 *  lange Tasks im Fenster (Summe, max), längstes Eingabe-Ereignis (Event Timing, ≥ 16 ms). */
const MENUE = { lohnauto: "Lohn", loehne: "Stundenlöhne", lohnmonat: "Lohn-Monat" };
async function ansichtMessen(page, name, zaehler, netz) {
  const ruhig = async (bis = 20000, still = 400) => { const ende = performance.now() + bis; let n = -1; let seit = performance.now();
    while (performance.now() < ende) { const m = zaehler(); if (m !== n) { n = m; seit = performance.now(); } else if (performance.now() - seit > still) return true; await warten(25); } return false; };
  const warteBis = async (fn, ms = 20000) => page.waitForFunction(fn, undefined, { timeout: ms, polling: 16 }).then(() => true).catch(() => false);
  const LAEDT = `!/Lädt …|Lade …|wird geladen/i.test((document.querySelector("main, .main, .content") || document.body).innerText || "") && !document.querySelector('[aria-busy="true"]')`;
  const aus = {};
  const metrik = async () => { if (!netz.perf) return null; const { metrics } = await netz.perf.send("Performance.getMetrics"); return Object.fromEntries(metrics.map((m) => [m.name, m.value])); };
  const delta = (a, b) => (a && b ? { script_ms: Math.round((b.ScriptDuration - a.ScriptDuration) * 1000), layout_ms: Math.round((b.LayoutDuration - a.LayoutDuration) * 1000),
    stil_ms: Math.round((b.RecalcStyleDuration - a.RecalcStyleDuration) * 1000), layouts: b.LayoutCount - a.LayoutCount, knoten: b.Nodes } : {});
  /** Eine Aktion messen. klick : im Browser ausgeführt ; fertig : JS-Ausdruck. */
  const aktion = async (key, klick, fertig, arg) => {
    const r0 = netz.reqs.length; const lt0 = await page.evaluate(() => { window.__ev = []; return (window.__lt || []).length; });
    if (netz.prof && process.argv.includes("--profil-aktion") && process.argv[process.argv.indexOf("--profil-aktion") + 1] === key) await netz.prof.send("Profiler.start");
    const m0 = await metrik();
    const tStart = performance.now();
    const ok = await page.evaluate(klick, arg);
    if (ok === false) { aus[key] = { fehlt: true, menue: await page.evaluate(() => [...document.querySelectorAll(".side button, nav.side-nav button")].map((x) => x.innerText.trim()).slice(0, 40)) }; return false; }
    const da = await warteBis(fertig);
    const t = Math.round(performance.now() - tStart);
    await ruhig();
    const tr = Math.round(performance.now() - tStart - 400);
    const neu = netz.reqs.slice(r0);
    const [lt, ev] = await page.evaluate((i) => [(window.__lt || []).slice(i).map(([, d]) => d), (window.__ev || [])], lt0);
    aus[key] = { ...delta(m0, await metrik()), ms: da ? t : null, ruhig: tr, req: neu.length, kb: Math.round(neu.reduce((a, x) => a + x.b, 0) / 1024),
      schreib: neu.filter((x) => x.m !== "GET").length, lt: lt.reduce((a, d) => a + d, 0), lt_max: Math.max(0, ...lt), ev_max: Math.max(0, ...ev),
      keys: [...new Set(neu.map((x) => (x.m !== "GET" ? x.m + " " : "") + x.k))].slice(0, 12) };
    return da;
  };
  const menueKlick = (l) => { const b = [...document.querySelectorAll(".side button, nav.side-nav button")].find((x) => x.innerText.replace(/\s+\d+$/, "").trim() === l); if (b) b.click(); return !!b; };
  const wegKlick = () => { const b = [...document.querySelectorAll(".side button, nav.side-nav button")].find((x) => /Dashboard|Übersicht|Cockpit|Start/.test(x.innerText)); if (b) { b.click(); return true; } return false; };
  await page.evaluate(() => { try { new PerformanceObserver((l) => { for (const e of l.getEntries()) (window.__ev = window.__ev || []).push(Math.round(e.duration)); }).observe({ type: "event", durationThreshold: 16, buffered: false }); } catch { /* kein Event Timing */ } });
  await ruhig(8000);
  if (Number(arg("vorher-warten", 0)) > 0) { await warten(Number(arg("vorher-warten"))); await ruhig(8000); }   // Diagnose : Boot-Nachzüge vom Schirm trennen
  const l = MENUE[name];
  if (name === "lohnauto") {
    const da = `document.querySelector('[data-anker="lohnauto"] .mp-l') && ${LAEDT}`;
    if (!(await aktion("oeffnen", menueKlick, da, l))) return aus;
    const reiter = (t) => { const b = [...document.querySelectorAll('[data-anker="lohnauto"] .seg2 button')].find((x) => x.innerText.trim() === t); if (!b) return false; b.click(); return true; };
    const vorher = await page.evaluate(() => document.querySelector('[data-anker="lohnauto"] .mp-l').innerText);
    await aktion("monat", () => { const b = [...document.querySelectorAll('[data-anker="lohnauto"] .mp button')].find((x) => !x.disabled); if (b) b.click(); return !!b; },
      `document.querySelector('[data-anker="lohnauto"] .mp-l') && document.querySelector('[data-anker="lohnauto"] .mp-l').innerText !== ${JSON.stringify(vorher)} && ${LAEDT}`);
    await aktion("filter", () => { const i = document.querySelector('[data-anker="lohnauto"] .lohn-bar input'); if (!i) return false;
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(i, "Bank Person 01"); i.dispatchEvent(new Event("input", { bubbles: true })); return true; },
      `document.querySelector('[data-anker="lohnauto"] .lohn-bar input').value === "Bank Person 01" && ${LAEDT}`);
    await page.evaluate(() => { const i = document.querySelector('[data-anker="lohnauto"] .lohn-bar input'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(i, ""); i.dispatchEvent(new Event("input", { bubbles: true })); });
    await ruhig();
    for (const [k, t] of [["verlauf", "Mitarbeiter-Verlauf"], ["nachweis", "Nachweis"], ["buero", "Büro"], ["abzuege", "Abzüge"], ["klaerung", "Klärung"], ["konditionen", "Konditionen"], ["zurueck_monat", "Lohn-Monat"]])
      await aktion("tab_" + k, reiter, `[...document.querySelectorAll('[data-anker="lohnauto"] .seg2 button.on')].some((x) => x.innerText.trim() === ${JSON.stringify(t)}) && ${LAEDT}`, t);
  } else if (name === "loehne") {
    const da = `document.querySelector("table.loehne") && ${LAEDT}`;
    if (!(await aktion("oeffnen", menueKlick, da, l))) return aus;
    // Stundenlöhne je Mitarbeiter : der Block wird beim Annähern gesetzt (SichtbarBlock) — hinscrollen gehört zur Geste.
    await aktion("liste", () => { window.scrollTo(0, document.body.scrollHeight); const m = document.querySelector("main, .main, .content"); if (m) m.scrollTop = m.scrollHeight; return true; },
      `[...document.querySelectorAll("input.inp.search")].some((x) => /Mitarbeiter suchen/.test(x.placeholder))`);
    await aktion("filter", () => { const i = [...document.querySelectorAll("input.inp.search")].find((x) => /Mitarbeiter suchen/.test(x.placeholder)); if (!i) return false;
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(i, "Bank Person 01"); i.dispatchEvent(new Event("input", { bubbles: true })); return true; },
      `[...document.querySelectorAll("input.inp.search")].some((x) => x.value === "Bank Person 01")`);
    // Speichern : Std. der ersten gefilterten Zeile tippen (Fokus, Wert, Blur) — wie ein Mensch, drei Tasten.
    const feld = page.locator("table.loehne tbody tr td.r input.inp.cell.lohn").nth(0);
    const zeile = await page.evaluate(() => { const t = [...document.querySelectorAll("table.loehne")].pop(); const i = t && t.querySelector("tbody tr td.r input.inp.cell.lohn"); return !!(i && !i.disabled); });
    if (zeile) {
      const std = page.locator("table.loehne").last().locator("tbody tr").first().locator("td.r input.inp.cell.lohn").first();
      await std.scrollIntoViewIfNeeded().catch(() => {});
      const r0 = netz.reqs.length; await page.evaluate(() => { window.__ev = []; }); const lt0 = await page.evaluate(() => (window.__lt || []).length);
      if (netz.prof && arg("profil-aktion") === "speichern") await netz.prof.send("Profiler.start");
      const m0 = await metrik();
      const tS = performance.now();
      await std.click(); await std.press("Control+a"); await std.pressSequentially("17,5", { delay: 120 }); await std.press("Tab");
      const tTipp = Math.round(performance.now() - tS);
      await ruhig(20000, 1500);
      const neu = netz.reqs.slice(r0);
      const [lt, ev] = await page.evaluate((i) => [(window.__lt || []).slice(i).map(([, d]) => d), (window.__ev || [])], lt0);
      aus.speichern = { ...delta(m0, await metrik()), tippen_ms: tTipp, ruhig: Math.round(performance.now() - tS - 1500), req: neu.length, kb: Math.round(neu.reduce((a, x) => a + x.b, 0) / 1024),
        schreib: neu.filter((x) => x.m !== "GET").length, lt: lt.reduce((a, d) => a + d, 0), lt_max: Math.max(0, ...lt), ev_max: Math.max(0, ...ev), ev_n: ev.length,
        keys: [...new Set(neu.map((x) => (x.m !== "GET" ? x.m + " " : "") + x.k))].slice(0, 12) };
    } else aus.speichern = { fehlt: true };
    void feld;
  } else if (name === "lohnmonat") {
    const da = `document.querySelector(".mp-l") && ${LAEDT}`;
    if (!(await aktion("oeffnen", menueKlick, da, l))) return aus;
    const vorher = await page.evaluate(() => document.querySelector(".mp-l").innerText);
    await aktion("monat", () => { const b = [...document.querySelectorAll(".mp button")].find((x) => !x.disabled); if (b) b.click(); return !!b; },
      `document.querySelector(".mp-l") && document.querySelector(".mp-l").innerText !== ${JSON.stringify(vorher)} && ${LAEDT}`);
  }
  // warm : weg und wieder hin (Cache, Chunk geladen).
  if (!arg("profil-aktion") && await page.evaluate(wegKlick)) { await ruhig(); await aktion("warm_oeffnen", menueKlick, name === "loehne" ? `document.querySelector("table.loehne") && ${LAEDT}` : `document.querySelector(".mp-l") && ${LAEDT}`, l); }
  return aus;
}

/** Wellen : wie viele Requests nacheinander warten (Start nach dem Ende eines früheren). */
function wellen(l) {
  let n = 0; let grenze = -1;
  for (const x of [...l].sort((a, b) => a.s - b.s)) if (x.s >= grenze) { n++; grenze = Math.min(...l.filter((y) => y.s >= x.s).map((y) => y.e)); }
  return n;
}

/** Median je Ansicht · Aktion · Kennzahl (Zahlen) ; keys aus dem ersten Lauf. */
function ansichtenMedian(laeufe) {
  const aus = {};
  for (const a of ANSICHTEN) for (const lauf of laeufe) for (const [akt, w] of Object.entries((lauf && lauf[a]) || {})) {
    const z = ((aus[a] = aus[a] || {})[akt] = aus[a][akt] || {});
    for (const [k, v] of Object.entries(w || {})) if (typeof v === "number" || v === null) (z[k] = z[k] || []).push(v); else if (!z[k]) z[k] = v;
  }
  for (const a of Object.values(aus)) for (const z of Object.values(a)) for (const k of Object.keys(z)) if (Array.isArray(z[k]) && typeof z[k][0] !== "string") z[k] = median(z[k]);
  return aus;
}
const median = (l) => { const s = l.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
let browser;
try { browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); }
catch (e) { console.error("BANK KAPUTT (chromium): " + e.message); process.exit(2); }
// VORLAUF (wie boot-bank) : ein ungemessener master-Boot bis zur Ruhe. Die frische Welt trägt Einmal-Nachzüge
// (Brett→Anschläge, Eventlog, Dokument-Rejeu …), die auf Staging längst gelaufen sind ; gemessen wird der Dauerzustand.
if (arg("vorlauf", "master") !== "nein") { const v = await messen(arg("vorlauf", "master"), "desktop", browser, 4000);
  console.error(`[vorlauf] ${v.rolle}: bedienbar ${v.bedienbar} ms, danach ${v.nach.length} Requests`); }
const alle = [];
const zeilen = [];
for (const geraet of GERAETE) for (const rolle of ROLLEN) {
  const l = [];
  for (let i = 0; i < LAEUFE; i++) {
    const e = await messen(rolle, geraet, browser);
    l.push(e); alle.push(e);
    const { ablauf, nach, ...kurz } = e;
    console.error(JSON.stringify(kurz));
    if (ANSICHTEN.length) console.log(`ANSICHT ${rolle}/${geraet} #${i + 1} ` + JSON.stringify(e.ansichten));
    if (flag("verbose") && i === 0) console.error(ablauf.join("\n") + (nach.length ? "\n  — nach bedienbar —\n" + nach.join("\n") : ""));
  }
  zeilen.push({ rolle, geraet, maske: median(l.map((x) => x.maske)), bedienbar: median(l.map((x) => x.bedienbar)), login: median(l.map((x) => x.login_bis_bedienbar)), netto: median(l.map((x) => (x.login_bis_bedienbar != null ? x.maske + x.login_bis_bedienbar : null))),
    ansichten: ANSICHTEN.length ? ansichtenMedian(l.map((x) => x.ansichten)) : undefined,
    nach_kb: median(l.map((x) => x.nach_kb)), nach_koepfe: median(l.map((x) => x.nach_koepfe)), statisch_kb_gz: median(l.map((x) => x.statisch_kb_gz)), supabase_n: median(l.map((x) => x.supabase_n)), supabase_kb_gz: median(l.map((x) => x.supabase_kb_gz)),
    wellen: median(l.map((x) => x.wellen)), datei_n: median(l.map((x) => x.datei_n)), lt_summe: median(l.map((x) => x.lt_summe)), fremd: Math.max(...l.map((x) => x.fremd)) });
}
await browser.close();
server.close();
await db.close();
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ rtt: RTT, bw: BW, verbindungen: VERB, cpu: CPU, laeufe: LAEUFE, zeilen, alle }, null, 1));
console.log(`\nBOOT-ZEIT (Median aus ${LAEUFE}, RTT ${RTT} ms, ${BW / 1e6} MB/s, ${VERB} Verb., 390 = CPU ×${CPU}, Schwelle ${SCHWELLE} ms)`);
// Netto = Maske + Login→bedienbar : ohne die Zeit, die das sofortige Ausfüllen auf den Hauptthread wartet
// (ein Mensch tippt Sekunden). Nur berichtet ; die Schwelle gilt für Boot (brutto, ab page.goto).
console.log("Rolle".padEnd(12), "Gerät".padEnd(8), "Maske".padStart(6), "Login→".padStart(7), "Netto".padStart(6), "Boot".padStart(6), "JS KB gz".padStart(9), "SB Req".padStart(7), "SB KB".padStart(6), "Wellen".padStart(7), "LT ms".padStart(6));
for (const z of zeilen) console.log(z.rolle.padEnd(12), z.geraet.padEnd(8), String(z.maske).padStart(6), String(z.login).padStart(7), String(z.netto).padStart(6), String(z.bedienbar).padStart(6), String(z.statisch_kb_gz).padStart(9), String(z.supabase_n).padStart(7), String(z.supabase_kb_gz).padStart(6), String(z.wellen).padStart(7), String(z.lt_summe).padStart(6));
for (const z of zeilen) console.log("NACH-BEDIENBAR", z.rolle, z.geraet, `Supabase ${z.nach_kb} KB gz, Köpfe-Lesungen ${z.nach_koepfe}`);
for (const z of zeilen) if (z.ansichten) for (const [a, akt] of Object.entries(z.ansichten)) for (const [k, w] of Object.entries(akt)) console.log("AKTION", z.rolle, z.geraet, (a + "." + k).padEnd(28), JSON.stringify(w));
if (zeilen.some((z) => z.fremd > 0)) { console.error("BANK KAPUTT: Anfragen nach außen."); process.exit(2); }
// --nach-max-kb N (K3-PERF-LOHN-2) : Supabase-Egress nach « bedienbar » (bis --nachlauf Ruhe) als Schwelle : rot darüber.
if (arg("nach-max-kb") != null) { const rotN = zeilen.filter((z) => z.nach_kb > Number(arg("nach-max-kb")));
  if (rotN.length) { console.error(`ROT: nach bedienbar über ${arg("nach-max-kb")} KB gz : ` + rotN.map((z) => `${z.rolle}/${z.geraet} ${z.nach_kb} KB`).join(", ")); process.exit(1); }
  console.log(`GRÜN: nach bedienbar ≤ ${arg("nach-max-kb")} KB gz.`); }
if (zeilen.some((z) => z.bedienbar == null)) { console.error("ROT: eine Rolle wird nicht bedienbar."); process.exit(1); }
const rot = zeilen.filter((z) => z.bedienbar > SCHWELLE);
if (rot.length) { console.error(`ROT: Boot über ${SCHWELLE} ms : ` + rot.map((z) => `${z.rolle}/${z.geraet} ${z.bedienbar}`).join(", ")); process.exit(1); }
console.log(`GRÜN: alle Mediane ≤ ${SCHWELLE} ms.`);
