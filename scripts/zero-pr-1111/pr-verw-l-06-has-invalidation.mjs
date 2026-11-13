#!/usr/bin/env node
// ============================================================
//  PR-verw-l-06 (M2.p-verw-l / M2.ouv-profils, 11.11.2026) — SONDE À COMPTE, rouge sur la prod 32h @9a67ffc849.
//  Material › Materialverfolgung, liste de 200 lignes (jeu gonflé, --saat 400) : UNE frappe dans le filtre
//  (« a ») ne doit restyler QUE la barre de recherche et la liste filtrée, pas le document entier.
//  Mesure : DevTools Tracing, évènements UpdateLayoutTree → args.elementCount (éléments restylés), comparés au
//  nombre d'éléments du document. Un COMPTE, aucune borne de temps.
//    Rouge sur 32h : 16 894 éléments restylés pour une frappe (= tout le document) ; 7 si l'on neutralise les
//    532 règles :has() de la page (cause : ensemble d'invalidation :has « sous-arbre entier »).
//    Dossier : docs/inventaire-zero/verw-l-06-has-invalidation.md
//  Règle (VERT) : éléments restylés par la frappe < 10 % des éléments du document ; idem pour l'insertion
//  d'un <span> dans .fsearch-bar (le geste « bouton × qui apparaît »), mesurée à part.
//  Sans réseau : build local, monde PGlite (scripts/r33/boot-bank), Chromium, tout hors 127.0.0.1 coupé.
//    TZ=UTC node scripts/zero-pr-1111/pr-verw-l-06-has-invalidation.mjs [--dist <build>] [--saat 400]
//  Code 0 = vert, 1 = rouge, 2 = banc cassé. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { saeen } from "./verw-l-saat.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const eigen = arg("dist") ? null : fs.mkdtempSync(path.join(process.env.BANK_TMP || os.tmpdir(), "pr-verw-l-06-"));
const DIST = path.resolve(arg("dist") || path.join(eigen, "dist"));
const SAAT = Number(arg("saat", 400));
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const ende = (code) => { if (eigen) fs.rmSync(eigen, { recursive: true, force: true }); process.exit(code); };

try {
  if (!fs.existsSync(path.join(DIST, "index.html"))) execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
} catch (e) { console.error("BANC CASSÉ (build) : " + e.message); ende(2); }

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip" }); res.end(zlib.gzipSync(fs.readFileSync(f), { level: 1 })); });
await new Promise((r) => server.listen(0, "127.0.0.1", r)); const PORT = server.address().port;

let db;
try { ({ db } = await weltBauen({ ma: 86, log: () => {} })); if (SAAT > 0) await saeen(db, SAAT, { jahre: 2, masterId: (KONTEN.find((k) => k.drole === "master") || {}).id }); }
catch (e) { console.error("BANC CASSÉ (welt) : " + e.message); server.close(); ende(2); }
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));

const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
let code = 2;
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; } const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else if (["heartbeat", "access_token", "phx_leave"].includes(event)) a({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(`http://${HOST}:${PORT}`) || url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    if (!url.startsWith(FAKE)) return route.abort();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  await page.goto(`http://${HOST}:${PORT}/`); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  const k = KONTEN.find((x) => x.drole === "material");
  await page.fill("input[type=email]", k.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav", { timeout: 120000 }); await warten(4000);
  for (let i = 0; i < 12 && !(await page.evaluate(() => !!document.querySelector('nav.side-nav button[data-view="matverfolgung"]'))); i++) {
    await page.evaluate(() => { const h = [...document.querySelectorAll("nav.side-nav .side-grp:not(.gopen) button.side-grp-h")]; const n = (window.__g = ((window.__g ?? -1) + 1) % Math.max(1, h.length)); if (h[n]) h[n].click(); }); await warten(200); }
  await page.evaluate(() => document.querySelector('nav.side-nav button[data-view="matverfolgung"]').click());
  await page.waitForSelector(".mat-verf .fsearch-bar input", { timeout: 60000 }); await warten(4000);
  const spur = async (geste) => {
    const sp = []; const sm = (e) => { for (const x of e.value) sp.push(x); }; cdp.on("Tracing.dataCollected", sm);
    const fertig = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
    await page.evaluate(() => void document.body.offsetHeight);
    await cdp.send("Tracing.start", { traceConfig: { includedCategories: ["devtools.timeline"] } });
    await geste(); await page.evaluate(() => void document.body.offsetHeight); await warten(1500);
    await cdp.send("Tracing.end"); await fertig; cdp.off("Tracing.dataCollected", sm);
    return Math.max(0, ...sp.filter((x) => x.name === "UpdateLayoutTree").map((x) => (x.args && x.args.elementCount) || 0));
  };
  const dok = await page.evaluate(() => document.getElementsByTagName("*").length);
  const zeilen = await page.evaluate(() => document.querySelectorAll(".mat-verf tr").length);
  await page.focus(".mat-verf .fsearch-bar input"); await warten(500);
  const frappe = await spur(() => page.keyboard.type("a"));
  await page.keyboard.press("Backspace"); await warten(1500);
  const einfuegen = await spur(() => page.evaluate(() => { window.__s = document.createElement("span"); document.querySelector(".mat-verf .fsearch-bar").appendChild(window.__s); }));
  await page.evaluate(() => window.__s.remove());
  const grenze = Math.round(dok / 10);
  const rot = frappe >= grenze || einfuegen >= grenze;
  console.log(JSON.stringify({ faute: "PR-verw-l-06", ecran: "Material › Materialverfolgung", lignes: zeilen, elements_document: dok, restyles_frappe: frappe, restyles_insertion: einfuegen, regle: "< 10 % du document" }));
  console.log(rot ? `ROUGE : une frappe restyle ${frappe} éléments sur ${dok} (insertion : ${einfuegen})` : `VERT : frappe ${frappe}, insertion ${einfuegen} éléments restylés sur ${dok}`);
  code = zeilen < 50 ? 2 : (rot ? 1 : 0);
  if (code === 2) console.error("BANC CASSÉ : liste trop courte (" + zeilen + " lignes)");
} catch (e) { console.error("BANC CASSÉ : " + (e && e.stack || e)); code = 2; }
await browser.close(); server.close(); ende(code);
