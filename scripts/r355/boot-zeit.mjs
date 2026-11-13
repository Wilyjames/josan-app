#!/usr/bin/env node
// ============================================================
//  R3.5.5 · EXT-27 · BOOT-ZEIT (28.10.2026) — Boot ≤ 5 s.
//
//  Befund (Login-Sweep Staging 3.5.4, 17:51Z) : Boot 7–9 s für master, lohn,
//  qm, chefin. Ziel aus dem Perf-Audit 3.3 : ≤ 5 s bis zur ersten bedienbaren
//  Ansicht.
//
//  Die boot-bank (scripts/r33/boot-bank/bank.mjs) misst ab dem Klick auf
//  « Anmelden » und liefert die STATISCHEN Dateien ungebremst von localhost :
//  der Download der Chunks (4 MB gz) fällt dort aus der Messung. Hier läuft
//  alles unter EINEM Netzmodell :
//    · GEBAUTE App (vite build, Schein-Staging-Adresse) hinter einem
//      statischen Server mit gzip, RTT je Antwort und einer gemeinsamen
//      Leitung (Bytes/s, fair geteilt wie TCP) ; der Browser hält selbst die 6 Verbindungen
//      je Host (HTTP/1.1) ;
//    · Supabase beantwortet das Double (pgrest.mjs) gegen PGlite mit ALLEN
//      Migrationen und der Welt der boot-bank (welt.mjs : 17 Wochen,
//      state:dokumente ≈ 8,6 MB …), über dieselbe Leitung, 6 Verbindungen ;
//    · kalt : neuer Kontext je Lauf, kein Cache, kein Service Worker ;
//    · Gerät « desktop » 1280x800, « 390 » 390x844 mit CPU ×4.
//  Gemessen ab page.goto : Maske (E-Mail-Feld da), Klick (sofort), bedienbar
//  (kein .boot, Menü da, kein « Lädt … » im Inhalt), Requests je Welle
//  bis bedienbar, Bytes, lange Tasks.
//
//    node scripts/r355/boot-zeit.mjs [--rollen master,lohn,chefin,mitarbeiter] [--geraete desktop,390]
//        [--laeufe 3] [--rtt 150] [--bw 1.5e6] [--cpu 4] [--schwelle 5000] [--dist <dir>] [--neu-bauen]
//        [--json <datei>] [--verbose] [--nachlauf 3000] [--gz-max 5] [--vorlauf master|nein] [--dokumente kv|dual|tables] [--ansichten lohnmonat,kraftstoff] [--kraftstoff-saat 12] [--unterschriften 60] [--kopf-alt] [--archivwochen 40] [--archiv-schalter an] [--ma-schlank an] [--kodierung br]
//  Ausgang 0 = alle Mediane ≤ Schwelle ; 1 = über der Schwelle (rot) ; 2 = Bank kaputt.
//  DONNÉES INVENTÉES. Kein echtes Konto, kein Netz : alles außer localhost wird abgebrochen.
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
const ROLLEN = String(arg("rollen", "master,lohn,chefin,mitarbeiter")).split(",");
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
const DOK_ANFRAGE = /(^|[(,"\[])(demo:)?state:dokumente([),"\]]|$)/;   // Anfragen, die die ganze Zeile state:dokumente tragen (KV, auch im Bündel)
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
  for (const a of ANSICHTEN) ansichten[a] = ev.bedienbar != null ? await ansichtMessen(page, a, () => reqs.length + statisch.length) : null;
  const nach = [...statisch.filter((x) => x.s > (ev.bedienbar ?? 1e9)).map((x) => ({ ...x, typ: "S" })), ...reqs.filter((x) => x.s > (ev.bedienbar ?? 1e9)).map((x) => ({ ...x, typ: "R" }))]
    .sort((a, b) => a.s - b.s).map((x) => `${String(x.s).padStart(5)}-${String(x.e).padEnd(5)} ${x.typ} ${x.m && x.m !== "GET" ? x.m + " " : ""}${x.k} ${Math.round(x.b / 1024)}KB gz ${Math.round((x.roh || x.b) / 1024)}KB roh`);
  await ctx.close();
  const bis = ev.bedienbar ?? 1e9;
  const vor = (l) => l.filter((x) => x.s <= bis);
  const st = vor(statisch); const sb = vor(reqs);
  const sum = (l) => l.reduce((a, x) => a + x.b, 0);
  return {
    rolle: drole, geraet, ...ev, login_bis_bedienbar: ev.bedienbar != null ? ev.bedienbar - klick : null,
    statisch_n: st.length, statisch_kb_gz: Math.round(sum(st) / 1024), statisch_kb_roh: Math.round(st.reduce((a, x) => a + x.roh, 0) / 1024),
    kopf_roh: reqs.filter((x) => /koepfe/.test(x.k)).map((x) => x.roh), kopf_gz: reqs.filter((x) => /koepfe/.test(x.k)).map((x) => x.b),
    supabase_n: sb.length, supabase_kb_gz: Math.round(sum(sb) / 1024), supabase_kb_roh: Math.round(sb.reduce((a, x) => a + (x.roh || 0), 0) / 1024),
    // ganze Sitzung bis Ruhe (mit --nachlauf) : alle Supabase-Antworten und die, die state:dokumente tragen
    gesamt_kb_roh: Math.round(reqs.reduce((a, x) => a + (x.roh || 0), 0) / 1024),
    dok_n: reqs.filter((x) => DOK_ANFRAGE.test(x.k)).length, dok_kb_roh: Math.round(reqs.filter((x) => DOK_ANFRAGE.test(x.k)).reduce((a, x) => a + (x.roh || 0), 0) / 1024), wellen: wellen(sb.filter((x) => x.s >= klick)), datei_n: sb.filter((x) => DATEI_ANFRAGE.test(x.k)).length,
    lt_summe: lt.filter(([t]) => t <= bis).reduce((a, [, d]) => a + d, 0), lt_max: Math.max(0, ...lt.filter(([t]) => t <= bis).map(([, d]) => d)),
    fremd: fremd.length, fehler: reqs.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.k}`).slice(0, 8),
    ablauf: [...st.map((x) => ({ ...x, typ: "S" })), ...sb.map((x) => ({ ...x, typ: "R" }))].sort((a, b) => a.s - b.s)
      .map((x) => `${String(x.s).padStart(5)}-${String(x.e).padEnd(5)} ${x.typ} ${x.m && x.m !== "GET" ? x.m + " " : ""}${x.k} ${Math.round(x.b / 1024)}KB`),
    nach, ansichten,
  };
}

/** Eine Ansicht öffnen (Menü wie die Scroll-Bank, .side button) und bis « bedienbar » messen ; dann die Geste. */
async function ansichtMessen(page, name, zaehler) {
  const ruhig = async (bis = 20000, still = 400) => { const ende = performance.now() + bis; let n = -1; let seit = performance.now();
    while (performance.now() < ende) { const m = zaehler(); if (m !== n) { n = m; seit = performance.now(); } else if (performance.now() - seit > still) return true; await warten(25); } return false; };
  const warteBis = async (fn, argu, ms = 20000) => page.waitForFunction(fn, argu, { timeout: ms, polling: 25 }).then(() => true).catch(() => false);
  const laedtNicht = () => !/Lädt …|Lade …|wird geladen/i.test((document.querySelector("main, .main, .content") || document.body).innerText || "");
  const menue = { lohnmonat: "Lohn-Monat", kraftstoff: "Kraftstoff" }[name];
  await ruhig(8000);
  const t0a = performance.now();
  const ok = await page.evaluate((l) => { const b = [...document.querySelectorAll(".side button, nav.side-nav button")].find((x) => x.innerText.replace(/\s+\d+$/, "").trim() === l); if (b) b.click(); return !!b; }, menue);
  if (!ok) return { fehlt: menue };
  const aus = {};
  if (name === "lohnmonat") {
    if (!(await warteBis(`document.querySelector(".mp-l") && (${laedtNicht})()`))) return { kaputt: "kein .mp-l" };
    aus.oeffnen = Math.round(performance.now() - t0a);
    await ruhig(); aus.oeffnen_ruhig = Math.round(performance.now() - t0a - 400);
    const vorher = await page.evaluate(() => document.querySelector(".mp-l").innerText);
    const t1 = performance.now();
    await page.evaluate(() => { const b = [...document.querySelectorAll(".mp button")].find((x) => !x.disabled); if (b) b.click(); });
    if (!(await warteBis(`document.querySelector(".mp-l") && document.querySelector(".mp-l").innerText !== ${JSON.stringify(vorher)} && (${laedtNicht})()`))) return { ...aus, kaputt: "Monat wechselt nicht" };
    aus.wechsel = Math.round(performance.now() - t1);
    await ruhig(); aus.wechsel_ruhig = Math.round(performance.now() - t1 - 400);
  } else if (name === "kraftstoff") {
    if (!(await warteBis(`document.querySelector('[data-anker="kraftstoff.reiter-anfragen"]') && (${laedtNicht})()`))) return { kaputt: "kein Leitstand" };
    aus.oeffnen = Math.round(performance.now() - t0a);
    const liste = await warteBis(`document.querySelector('[data-anker="kraftstoff.anfrage"]')`, undefined, 8000);
    aus.liste = liste ? Math.round(performance.now() - t0a) : null;
    await ruhig(); aus.oeffnen_ruhig = Math.round(performance.now() - t0a - 400);
    aus.anfragen = await page.evaluate(() => document.querySelectorAll('[data-anker="kraftstoff.anfrage"]').length);
    // « Antrag öffnen » : die Karte steht inline ; « Annehmen » öffnet das Entscheidungsfeld (lokal, schreibt nichts).
    if (aus.anfragen > 0) {
      const t2 = performance.now();
      await page.evaluate(() => { const b = document.querySelector('[data-anker="kraftstoff.anfrage"] [data-anker="kraftstoff.anfrage.annehmen"]'); if (b) b.click(); });
      aus.antrag = (await warteBis(`document.querySelector('[data-anker="kraftstoff.anfrage"] .kf-lt-akt .bst-ok')`, undefined, 8000)) ? Math.round(performance.now() - t2) : null;
      await page.evaluate(() => { const b = [...document.querySelectorAll('[data-anker="kraftstoff.anfrage"] .btn-ghost')].find((x) => /Abbrechen/.test(x.innerText)); if (b) b.click(); });
    }
  }
  return aus;
}

/** Wellen : wie viele Requests nacheinander warten (Start nach dem Ende eines früheren). */
function wellen(l) {
  let n = 0; let grenze = -1;
  for (const x of [...l].sort((a, b) => a.s - b.s)) if (x.s >= grenze) { n++; grenze = Math.min(...l.filter((y) => y.s >= x.s).map((y) => y.e)); }
  return n;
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
    ansichten: ANSICHTEN.length ? Object.fromEntries(ANSICHTEN.flatMap((a) => ["oeffnen", "oeffnen_ruhig", "liste", "antrag", "anfragen", "wechsel", "wechsel_ruhig"].map((k) => [a + "." + k, median(l.map((x) => x.ansichten && x.ansichten[a] && x.ansichten[a][k]))]).filter(([, v]) => v != null))) : undefined,
    statisch_kb_gz: median(l.map((x) => x.statisch_kb_gz)), supabase_n: median(l.map((x) => x.supabase_n)), supabase_kb_gz: median(l.map((x) => x.supabase_kb_gz)),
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
for (const z of zeilen) if (z.ansichten) console.log("ANSICHTEN", z.rolle, z.geraet, JSON.stringify(z.ansichten));
if (zeilen.some((z) => z.fremd > 0)) { console.error("BANK KAPUTT: Anfragen nach außen."); process.exit(2); }
if (zeilen.some((z) => z.bedienbar == null)) { console.error("ROT: eine Rolle wird nicht bedienbar."); process.exit(1); }
const rot = zeilen.filter((z) => z.bedienbar > SCHWELLE);
if (rot.length) { console.error(`ROT: Boot über ${SCHWELLE} ms : ` + rot.map((z) => `${z.rolle}/${z.geraet} ${z.bedienbar}`).join(", ")); process.exit(1); }
console.log(`GRÜN: alle Mediane ≤ ${SCHWELLE} ms.`);
