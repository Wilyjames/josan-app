#!/usr/bin/env node
// ============================================================
//  I104b C2-LANGSAM-GETEILT (19.12.2026) — BANC DE DÉMARRAGE RÉEL, AVANT → APRÈS. OUTIL DE MESURE, PAS DE CODE D'APP.
//  Sert DEUX `dist/` déjà bâtis (build factice : toutes les VITE_SUPABASE_* = https://faux.supabase.co), l'un sans,
//  l'autre avec l'interrupteur de build perf:huelle_ohne_pont_1219, sous le MÊME frein :
//    · Fast 3G de Chromium (CDP Network.emulateNetworkConditions : 562,5 ms, 180 000 o/s descendant, 84 375 o/s montant),
//      appliqué aux fichiers statiques (vrai serveur http local, gzip) ; Supabase = le double PgRest sur la Welt de la
//      boot-bank (scripts/r33/boot-bank), servi par route (hors frein, identique des deux côtés) ;
//    · 390 × 844, mobile, CPU ×4 ; kalt (contexte neuf, sans cache, sans Service Worker).
//  Mesure (ms depuis page.goto) : masque, « bedienbar » (kein .boot, menu là, kein « Lädt … »), Ko gz statiques jusque-là.
//  Après « bedienbar » + 3 s de calme : l'EMPREINTE DOM (balises + classes + texte, chiffres masqués) — elle doit être
//  identique AVANT et APRÈS. Toute `pageerror` compte : il en faut 0.
//  --pont an : read_from met concept:vernetzung_1217, vernetzung:ereignis_1217, vernetzung:pont_1218 à « an » (le pont
//  s'installe : pont.js et sa fermeture sont chargés après la carte) — on vérifie 0 pageerror aussi sous AN.
//    node src/__tests__/c2-langsam-geteilt-1219/boot-echt.mjs --avant <dist> --apres <dist> [--rollen chefin,master]
//        [--laeufe 2] [--tz Europe/Berlin] [--pont an]
//  Sortie 0 = empreintes identiques ET 0 pageerror ET tous bedienbar ; 1 = rouge ; 2 = banc cassé (hôte réel, Welt…).
//  DONNÉES INVENTÉES. Rien ne sort de localhost : toute autre adresse est coupée et comptée.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DISTS = { avant: path.resolve(arg("avant", "")), apres: path.resolve(arg("apres", "")) };
const ROLLEN = String(arg("rollen", "chefin,master")).split(",");
const LAEUFE = Number(arg("laeufe", 2));
const TZ = arg("tz", process.env.TZ || "Europe/Berlin");
const PONT = arg("pont", "aus") === "an";
const FAKE = "https://faux.supabase.co";
const HOST = "bank.staging.localhost";
const FAST3G = { offline: false, latency: 562.5, downloadThroughput: 180000, uploadThroughput: 84375 };
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

// le build doit être factice : aucune adresse *.supabase.co autre que faux.supabase.co
for (const [n, d] of Object.entries(DISTS)) {
  if (!fs.existsSync(path.join(d, "index.html"))) { console.error(`BANC CASSÉ : --${n} sans index.html`); process.exit(2); }
  for (const f of fs.readdirSync(path.join(d, "assets")).filter((x) => x.endsWith(".js"))) {
    const t = fs.readFileSync(path.join(d, "assets", f), "utf8");
    const h = [...t.matchAll(/https:\/\/([a-z0-9-]+)\.supabase\.co/g)].map((m) => m[1]).filter((x) => x !== "faux");
    if (h.length) { console.error(`BANC CASSÉ : ${n}/${f} porte une adresse Supabase non factice`); process.exit(2); }
  }
}

// --- serveurs statiques (un par dist), gzip ---
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".woff2": "font/woff2" };
let statisch = [];
async function serveur(DIST) {
  const GZ = new Map();
  const s = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    if (!GZ.has(f)) GZ.set(f, zlib.gzipSync(fs.readFileSync(f), { level: 6 }));
    const gz = GZ.get(f);
    statisch.push({ k: path.relative(DIST, f), b: gz.length, t: performance.now() });
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip", "cache-control": "no-store" });
    res.end(gz);
  });
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  return { s, url: `http://${HOST}:${s.address().port}/` };
}
const SRV = { avant: await serveur(DISTS.avant), apres: await serveur(DISTS.apres) };

let db;
try { ({ db } = await weltBauen({ log: () => {} })); } catch (e) { console.error("BANC CASSÉ (Welt) : " + e.message); process.exit(2); }
if (PONT) await db.query(`update public.app_config set value = value || '{"concept:vernetzung_1217":"an","vernetzung:ereignis_1217":"an","vernetzung:pont_1218":"an"}'::jsonb where key = 'read_from'`);
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));

function zustand() {
  const nav = document.querySelector("nav.side-nav, .ma-nav, nav.tabbar, [data-anker='ma-tabbar']");
  const txt = (document.body && document.body.innerText) || "";
  return { nav: !!nav, boot: !!document.querySelector(".boot"), maske: !!document.querySelector("input[type=email]"), laedt: /Lädt …|Lade …|wird geladen/i.test(txt.replace(/⚠ STAGING · TEST/g, "")) };
}
// l'empreinte : la forme du DOM et son texte, chiffres masqués (l'heure, les compteurs de minutes)
function abdruck() {
  const z = [];
  const gehen = (e, t) => { if (!e || e.nodeType !== 1) return; const n = e.tagName.toLowerCase(); if (n === "script" || n === "style") return;
    z.push(" ".repeat(t) + n + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).sort().join(".") : ""));
    for (const k of e.children) gehen(k, t + 1); };
  gehen(document.body, 0);
  return { form: z.join("\n"), text: ((document.body && document.body.innerText) || "").replace(/\d/g, "#") };
}

async function lauf(seite, drole, browser) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "de-DE", timezoneId: TZ });
  const page = await ctx.newPage();
  const fehler = []; const fremd = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message || e).slice(0, 200)));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", FAST3G);
  const ausloeser = [];   // BOOT_ECHT_SPUR : qui demande geteilt-spaet (pile de l'initiateur, positions dans dist)
  if (process.env.BOOT_ECHT_SPUR) cdp.on("Network.requestWillBeSent", (e) => { if (!/geteilt-spaet-[\w-]{8}\.js$/.test(e.request.url)) return;
    const fr = []; for (let st = e.initiator && e.initiator.stack; st; st = st.parent) for (const c of st.callFrames || []) fr.push(`${c.url.replace(/.*\/assets\//, "assets/")}:${c.lineNumber}:${c.columnNumber}`);
    ausloeser.push(fr.slice(0, 25).join(" | ")); });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const ant = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") ant({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") ant({}); }); });
  if (process.env.BOOT_ECHT_SPUR) await page.addInitScript(() => { window.__ausl = []; const ap = Node.prototype.appendChild;
    Node.prototype.appendChild = function (k) { try { const h = k && (k.href || k.src); if (h && /geteilt-spaet-[\w-]{8}\.js/.test(h)) window.__ausl.push(new Error().stack); } catch { /* rien */ } return ap.call(this, k); }; });
  const basis = SRV[seite].url;
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(basis)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 80)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  statisch = [];
  const t0 = performance.now();
  await page.goto(basis, { waitUntil: "commit" });
  await page.waitForSelector("input[type=email]", { timeout: 180000 });
  const maske = Math.round(performance.now() - t0);
  if (drole !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let bedienbar = null; const ende = performance.now() + 240000;
  while (performance.now() < ende) { const z = await page.evaluate(zustand).catch(() => null);
    if (z && !z.maske && !z.boot && z.nav && !z.laedt) { bedienbar = Math.round(performance.now() - t0); break; } await warten(25); }
  const bisB = t0 + (bedienbar ?? 1e9);
  const kb = Math.round(statisch.filter((x) => x.t <= bisB).reduce((a, x) => a + x.b, 0) / 1024);
  const geteilt = statisch.some((x) => x.t <= bisB && /assets\/geteilt-[\w-]{8}\.js$/.test(x.k));
  // calme : 3 s sans nouveau fichier ni nouvelle requête (au plus 60 s)
  let n = -1, seit = performance.now(); const bisR = performance.now() + 60000;
  while (performance.now() < bisR) { const m = statisch.length; if (m !== n) { n = m; seit = performance.now(); } else if (performance.now() - seit > 3000) break; await warten(100); }
  const pont = statisch.some((x) => /assets\/pont-[\w-]{8}\.js$/.test(x.k));
  const a = bedienbar != null ? await page.evaluate(abdruck).catch(() => null) : null;
  if (process.env.BOOT_ECHT_SPUR) for (const x of await page.evaluate(() => window.__ausl || []).catch(() => [])) ausloeser.push(String(x).split("\n").slice(1, 14).map((z) => z.trim().replace(/^at /, "").replace(/http:\/\/[^/]+\//, "")).join(" | "));
  await ctx.close();
  if (process.env.BOOT_ECHT_SPUR) { const d = process.env.BOOT_ECHT_SPUR; fs.mkdirSync(d, { recursive: true }); const k = `${seite}-${drole}-${Date.now()}`;
    fs.writeFileSync(path.join(d, k + ".dateien.txt"), statisch.map((x) => `${x.t <= bisB ? "B" : "n"} ${Math.round((x.t - t0))} ${x.k} ${Math.round(x.b / 1024)}`).join("\n"));
    fs.writeFileSync(path.join(d, k + ".ausloeser.txt"), ausloeser.join("\n"));
    if (a) { fs.writeFileSync(path.join(d, k + ".form.txt"), a.form); fs.writeFileSync(path.join(d, k + ".text.txt"), a.text); } }
  return { maske, bedienbar, kb, geteilt, pont, fehler, fremd: fremd.length, abdruck: a };
}

const browser = await chromium.launch();
const med = (l) => { const s = l.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const h = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
let rot = false;
console.log(`BOOT-ECHT · 390 · Fast 3G + CPU ×4 · TZ ${TZ} · pont ${PONT ? "AN" : "AUS"} · ${LAEUFE} Läufe (médiane)`);
for (const rolle of ROLLEN) {
  const r = { avant: [], apres: [] };
  for (const seite of ["avant", "apres"]) await lauf(seite, rolle, browser);   // Vorlauf jeté : le 1er login change la Welt (empreinte), et chauffe le processus
  for (let i = 0; i < LAEUFE; i++) for (const seite of ["avant", "apres"]) r[seite].push(await lauf(seite, rolle, browser));   // alterné : même charge machine
  const z = {};
  for (const seite of ["avant", "apres"]) { const l = r[seite];
    z[seite] = { maske: med(l.map((x) => x.maske)), bedienbar: med(l.map((x) => x.bedienbar)), kb: med(l.map((x) => x.kb)), fehler: l.flatMap((x) => x.fehler), fremd: l.reduce((a, x) => a + x.fremd, 0),
      nie: l.filter((x) => x.bedienbar == null).length, form: [...new Set(l.map((x) => x.abdruck && h(x.abdruck.form)))], text: [...new Set(l.map((x) => x.abdruck && h(x.abdruck.text)))], pont: l.map((x) => x.pont) }; }
  const gleich = z.avant.form.length === 1 && z.apres.form.length === 1 && z.avant.form[0] === z.apres.form[0] && z.avant.text.length === 1 && z.apres.text.length === 1 && z.avant.text[0] === z.apres.text[0];
  console.log(`${rolle.padEnd(8)} avant : masque ${z.avant.maske} ms, bedienbar ${z.avant.bedienbar} ms, ${z.avant.kb} Ko gz | après : masque ${z.apres.maske} ms, bedienbar ${z.apres.bedienbar} ms, ${z.apres.kb} Ko gz | Δ bedienbar ${z.apres.bedienbar != null && z.avant.bedienbar != null ? z.apres.bedienbar - z.avant.bedienbar : "?"} ms, Δ ${z.apres.kb - z.avant.kb} Ko gz`);
  console.log(`         empreinte DOM ${gleich ? "IDENTIQUE" : "DIFFÉRENTE"} (forme ${z.avant.form.join("/")} → ${z.apres.form.join("/")}, texte ${z.avant.text.join("/")} → ${z.apres.text.join("/")}) · pageerror ${z.avant.fehler.length}/${z.apres.fehler.length} · hors localhost ${z.avant.fremd}/${z.apres.fremd} · pont chargé ${z.avant.pont.join(",")}/${z.apres.pont.join(",")}`);
  for (const f of [...z.avant.fehler.map((x) => "avant: " + x), ...z.apres.fehler.map((x) => "après: " + x)].slice(0, 6)) console.log("         pageerror " + f);
  if (!gleich || z.avant.fehler.length || z.apres.fehler.length || z.avant.nie || z.apres.nie || z.avant.fremd || z.apres.fremd) rot = true;
}
await browser.close();
for (const s of Object.values(SRV)) s.s.close();
console.log(rot ? "ROUGE" : "VERT");
process.exit(rot ? 1 : 0);
