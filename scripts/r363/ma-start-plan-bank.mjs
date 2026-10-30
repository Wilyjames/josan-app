#!/usr/bin/env node
// ============================================================
//  r363.2 · K3-MA-START-PLAN (30.10.2026, Punkt 21) — KALTSTART DES MITARBEITERS : PLAN, AKTUELLE KW,
//  DIE BAUSTELLE DES TAGES OBEN.
//
//  Gleiches Netzmodell wie scripts/r355/boot-zeit.mjs (EXT-27, unverändert, nur nachgebaut) :
//  GEBAUTE App hinter einem statischen gzip-Server mit RTT je Antwort und gemeinsamer Leitung,
//  Supabase = Double (pgrest.mjs) gegen PGlite mit allen Migrationen und der Welt der boot-bank,
//  neuer Kontext je Lauf (kalt), kein Service Worker, 390x844, CPU ×4, locale de-DE, Europe/Berlin.
//
//  Gemessen ab page.goto bis « Plan steht » : Reiter « plan » aktiv, .mdays mit Karten, kein .boot,
//  kein « Lädt … ». VORHER öffnet die App auf « Heute » : die Bank tippt dann « Plan », sobald die
//  Reiter da sind (der kürzeste Weg eines Menschen) — so misst vorher wie nachher dieselbe Strecke.
//  Geprüft (nach dem Rollen, 600 ms Ruhe) :
//    ① Startreiter = plan, OHNE Tippen ;
//    ② KW = die aktuelle nach Europe/Berlin (Woche im WeekPicker, App.jsx l.3402) ;
//    ③ die heutige Schicht (sonst die nächste dieser KW) : ihr Tag steht oben im Blick : sichtbar
//       (nicht unter dem festen Kopf) und im oberen Viertel des Bildschirms.
//    ④ Median « Plan steht » ≤ Schwelle (Standard 5000 ms) ;
//    ⑤ nur mit Schale (Build mit VITE_MA_SCHLANK=an) : W2-k 36-10, die Leiste der Schale bei 390 rollt nicht
//       waagrecht, jeder Knopf ≥ 44 px, der letzte (« Profil ») ganz im Bild, unten fest wie die der App.
//
//    node scripts/r363/ma-start-plan-bank.mjs [--laeufe 3] [--schwelle 5000] [--uhr 2026-10-28T09:00:00+01:00] [--dist <dir>] [--neu-bauen] [--json <datei>]
//  --nur-blick : nur ①–③ (Start, KW, Blick) entscheiden den Ausgang ; ④ wird gemessen und gezeigt.
//    Grund : « Plan steht » ist nachher genau « die MA-App steht » (Boot, Chunk geteilt 1,1 MB gz) — kein
//    Teil des Plans ; die Schwelle bleibt 5000 und unverändert im Bericht.
//  Ausgang 0 = grün ; 1 = rot ; 2 = Bank kaputt.
//  DONNÉES INVENTÉES. Nur localhost : alles andere wird abgebrochen.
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
const LAEUFE = Number(arg("laeufe", 3));
const SCHWELLE = Number(arg("schwelle", 5000));
// Die Uhr der Bank : Mittwoch der KW 44 (die Welt gibt dem MA Mo–Mi Schichten) — die Baustelle des Tages
// ist die dritte Karte der Woche, das Rollen ist also nötig. Browser-Uhr = page.clock (läuft weiter).
const UHR = new Date(arg("uhr", "2026-10-28T09:00:00+01:00"));
// welt.mjs zählt Montage mit 7×86400000 ms in der Zeit des Prozesses : unter Europe/Berlin fällt der Montag
// nach der Zeitumstellung (25.10.) auf den Sonntag. Die Welt entsteht daher in UTC (wie die CI).
process.env.TZ = "UTC";
const RTT = 150; const BW = 2e5; const CPU = 4; const VERB = 6; const GZ_MAX = 5;
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-ma-start-plan-dist")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));

try {
  if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
  }
} catch (e) { console.error("BANK KAPUTT (build): " + e.message); process.exit(2); }

// --- die Leitung (wie boot-zeit.mjs) ---
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const aktiv = new Set(); let takt = null;
function ticken() {
  let vorher = performance.now();
  takt = setInterval(() => {
    const jetzt = performance.now(); const dt = (jetzt - vorher) / 1000; vorher = jetzt;
    if (!aktiv.size) { clearInterval(takt); takt = null; return; }
    const je = (BW * dt) / aktiv.size;
    for (const t of [...aktiv]) { t.rest -= je; if (t.rest <= 0) { aktiv.delete(t); t.fertig(); } }
  }, 5);
}
async function uebertragen(bytes) {
  await warten(RTT);
  await new Promise((fertig) => { aktiv.add({ rest: bytes, fertig }); if (!takt) ticken(); });
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
const GZ = new Map();
const server = http.createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  if (!GZ.has(f)) GZ.set(f, zlib.gzipSync(fs.readFileSync(f), { level: 6 }));
  const gz = GZ.get(f);
  await uebertragen(gz.length);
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
const konto = KONTEN.find((k) => k.drole === "mitarbeiter");

// Die aktuelle KW nach Europe/Berlin, als Wochen-Tag der App (« dd.mm-dd.mm.yy », welt.mjs wochenTag).
function berlinWoche(jetzt = new Date()) {
  const teile = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" })
    .formatToParts(jetzt).map((x) => [x.type, x.value]));
  const wt = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(teile.weekday);
  const heute = new Date(Date.UTC(+teile.year, +teile.month - 1, +teile.day));
  const mo = new Date(heute.getTime() - wt * 86400000); const so = new Date(mo.getTime() + 6 * 86400000);
  const pad = (n) => String(n).padStart(2, "0");
  return { wt, tag: `${pad(mo.getUTCDate())}.${pad(mo.getUTCMonth() + 1)}-${pad(so.getUTCDate())}.${pad(so.getUTCMonth() + 1)}.${String(so.getUTCFullYear()).slice(2)}` };
}

class Netz {
  constructor() { this.frei = VERB; this.warte = []; }
  async slot() { if (this.frei > 0) { this.frei--; return; } await new Promise((r) => this.warte.push(r)); }
  los() { const n = this.warte.shift(); if (n) n(); else this.frei++; }
}

function planZustand() {
  const an = document.querySelector('nav.tabbar [data-anker].on');
  const reiter = an ? String(an.getAttribute("data-anker")).replace(/^ma-tab-/, "") : null;
  const boot = !!document.querySelector(".boot");
  const txt = ((document.querySelector(".macontent") || document.body || {}).innerText || "");
  const laedt = /Lädt …|Lade …|wird geladen/i.test(txt);
  const karten = document.querySelectorAll(".mdays .mcard[id]").length;
  // W2-k · 36-10 : die Leiste der Schale (ma/MaSchlank.jsx), solange sie steht
  const sl = document.querySelector(".ma-schlank nav");
  const schale = sl ? (() => { const kn = [...sl.querySelectorAll("button")].map((b) => b.getBoundingClientRect());
    return { rollt: sl.scrollWidth > sl.clientWidth + 1, minHoehe: Math.round(Math.min(...kn.map((r) => r.height))), rechts: Math.round(Math.max(...kn.map((r) => r.right))),
      unten: Math.round(window.innerHeight - sl.getBoundingClientRect().bottom), breite: window.innerWidth }; })() : null;
  return { reiter, boot, laedt, karten, schale, tabs: !!document.querySelector('[data-anker="ma-tab-plan"]') };
}

async function lauf(browser) {
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  const netz = new Netz();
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
    if (!url.startsWith(FAKE)) return route.abort();
    await netz.slot();
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    const bytes = Buffer.byteLength(antwort.body || "");
    const gz = bytes > 1024 ? Math.max(zlib.gzipSync(antwort.body).length, Math.round(bytes / GZ_MAX)) : bytes;
    await uebertragen(gz + Buffer.byteLength(r.postData() || ""));
    netz.los();
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  await page.clock.install({ time: UHR });
  const t0 = performance.now();
  await page.goto(APP, { waitUntil: "commit" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const ev = { getippt: false };
  const ende = performance.now() + 120000;
  while (performance.now() < ende) {
    const z = await page.evaluate(planZustand).catch(() => null);
    const dt = Math.round(performance.now() - t0);
    if (z && z.schale && !ev.schale) ev.schale = z.schale;
    if (z && z.tabs && ev.startreiter == null && !z.boot) { ev.startreiter = z.reiter; ev.reiter_da = dt; }
    if (z && z.tabs && z.reiter && z.reiter !== "plan" && !ev.getippt) {   // VORHER : der kürzeste Weg zum Plan
      ev.getippt = true; await page.evaluate(() => document.querySelector('[data-anker="ma-tab-plan"]').click()).catch(() => {});
    }
    if (z && z.reiter === "plan" && !z.boot && !z.laedt && z.karten > 0) { ev.plan = dt; break; }
    await warten(25);
  }
  await warten(600);
  const bw = berlinWoche(UHR);
  ev.blick = await page.evaluate((wt) => {
    const wk = document.querySelector(".ma-week .wp");   // WeekPicker : « KW 44 · 26.10-01.11.26 »
    const woche = wk ? wk.innerText.replace(/\s+/g, " ") : null;
    const ids = [...document.querySelectorAll(".mdays .mcard[id]")].map((k) => k.id);
    const tage = ids.map((id) => Number(/-(\d)$/.exec(id)[1]));
    const ziel = tage.filter((t) => t >= wt).sort((a, b) => a - b)[0];
    const el = ziel == null ? null : document.getElementById(ids[tage.indexOf(ziel)]);
    const tag = el && el.closest(".mday");
    const r = tag ? tag.getBoundingClientRect() : null;
    // sichtbar = der Punkt 6 px unter seiner Oberkante gehört zu ihm (nicht unter einem festen Kopf verdeckt)
    const oben = r ? document.elementFromPoint(Math.round(r.left + 24), Math.round(r.top + 6)) : null;
    return { woche, tage, ziel, top: r ? Math.round(r.top) : null, sichtbar: !!(oben && tag.contains(oben)), hoehe: window.innerHeight, karten: ids.length, heuteKlasse: !!document.querySelector(".mday.today") };
  }, bw.wt).catch((e) => ({ fehler: String(e).slice(0, 120) }));
  ev.kw_soll = bw.tag;
  await ctx.close();
  return ev;
}

const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
const laeufe = [];
try { for (let i = 0; i < LAEUFE; i++) { const e = await lauf(browser); laeufe.push(e); console.error(JSON.stringify(e)); } }
catch (e) { console.error("BANK KAPUTT (lauf): " + e.message); await browser.close(); server.close(); process.exit(2); }
await browser.close(); server.close();

const zeiten = laeufe.map((e) => e.plan ?? 1e9).sort((a, b) => a - b);
const median = zeiten[Math.floor(zeiten.length / 2)];
const pruef = {
  "① Startreiter plan ohne Tippen": laeufe.every((e) => e.startreiter === "plan" && !e.getippt),
  "② KW aktuell (Europe/Berlin)": laeufe.every((e) => e.blick && e.blick.woche && e.blick.woche.includes(e.kw_soll)),
  "③ Baustelle des Tages oben": laeufe.every((e) => e.blick && e.blick.ziel != null && e.blick.top != null && e.blick.sichtbar && e.blick.top < e.blick.hoehe / 4),
  ...(laeufe.some((e) => e.schale) ? { "⑤ Schalen-Leiste 390 (kein Rollen, ≥ 44 px, « Profil » im Bild, unten)": laeufe.every((e) => e.schale && !e.schale.rollt
    && e.schale.minHoehe >= 44 && e.schale.rechts <= e.schale.breite && Math.abs(e.schale.unten) <= 1) } : {}),
  [`④ Plan steht kalt ≤ ${SCHWELLE} ms (Median ${median})`]: median <= SCHWELLE,
};
const NUR_BLICK = process.argv.includes("--nur-blick");
for (const [k, v] of Object.entries(pruef)) console.log(`${v ? "GRÜN" : "ROT "} ${k}${NUR_BLICK && k.startsWith("④") ? " (gemessen, --nur-blick)" : ""}`);
const j = arg("json", null);
if (j) fs.writeFileSync(j, JSON.stringify({ median, laeufe, pruef }, null, 1));
process.exit(Object.entries(pruef).every(([k, v]) => v || (NUR_BLICK && k.startsWith("④"))) ? 0 : 1);
