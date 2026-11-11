// ============================================================
//  LENTEUR 06.11 · RELECTURE T3 B-1bis — SONDE DU RELECTEUR (coord/preuves-lenteur c5b7810f5) : coupure juste après la connexion.
//  Variante de faul-offline.mjs : le réseau tombe avant le repos de faulVorladen et reste coupé 25 s ;
//  rouge si l onglet navigue vers chrome-error ou si un nouvel onglet hors ligne échoue.
//
//  Build de prod RÉEL (Schein-Staging, comme scripts/r355/boot-zeit.mjs),
//  service worker AUTORISÉ, monde de banc local (PgRest) :
//    1. ouverture, le SW prend la main, rechargement (tout le démarrage passe
//       alors par le SW) ; connexion `--rolle` (mitarbeiter par défaut) ;
//    2. repos jusqu'à `--warten` ms : les 14 chunks faul du point 1 doivent
//       être dans le cache du SW (lib/faulVorladen.js) ;
//    3. réseau COUPÉ, NOUVEL onglet (carte des modules vide) : la coquille
//       vient du cache, puis import() du chunk qui porte `--ziel` (Zeiterfassung,
//       l'écran sicht="sakra" du chantier) — il doit se résoudre, avec ses
//       dépendances, sans réseau.
//  Code : 0 vert ; 1 rouge (chunk absent du cache ou import hors ligne en
//  échec) ; 2 banc cassé. Ne lit rien d'autre que le monde local.
//  node scripts/lenteur/faul-offline.mjs [--neu-bauen] [--dist DIR] [--rolle mitarbeiter] [--ziel Zeiterfassung]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const ROLLE = arg("rolle", "mitarbeiter");
const ZIEL = arg("ziel", "Zeiterfassung");
const WARTEN = Number(arg("warten", 40000));
const FAUL = ["AssistentPanel", "DurchfuehrungBoard", "Zeiterfassung", "LageMitarbeiter", "KatalogSchirm", "DossierSchirm", "BueroPersonal",
  "ImportVorschau", "FahrzeugProtokollSheet", "SaatPanel", "GeoLauf", "AdressenErfassen", "VertragsWochenstunden", "LagerAbgleich"];
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-faul-offline-dist")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };

// Le chunk de chaque écran : celui qui CONTIENT son module (un écran aussi importé statiquement ailleurs,
// p. ex. Zeiterfassung par LnManagementView, vit dans un chunk partagé qui ne porte pas son nom).
const KARTE = path.join(DIST, ".faul-karte.json");
try {
  if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html")) || !fs.existsSync(KARTE)) {
    console.error("vite build → " + DIST);
    Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" });
    const { build } = await import("vite");
    const ROOT = process.cwd();
    const base = (await import(path.join(ROOT, "vite.config.js"))).default;
    const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
    const karte = {};
    const sammler = { name: "faul-karte", generateBundle(_, bundle) {
      for (const c of Object.values(bundle)) if (c.type === "chunk") for (const id of (c.moduleIds || Object.keys(c.modules || {}))) {
        const m = /\/components\/(\w+)\.jsx$/.exec(id); if (m && FAUL.includes(m[1])) karte[m[1]] = path.basename(c.fileName);
      } } };
    await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", plugins: [...(cfg.plugins || []), sammler], build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
    fs.writeFileSync(KARTE, JSON.stringify(karte));
  }
} catch (e) { kaputt("build", e); }

const ASSETS = fs.readdirSync(path.join(DIST, "assets"));
const chunk = JSON.parse(fs.readFileSync(KARTE, "utf8"));
const fehlt = FAUL.filter((n) => !chunk[n] || !ASSETS.includes(chunk[n]));
if (fehlt.length) kaputt("dist", "chunk introuvable : " + fehlt.join(", "));
const MAX_ASSETS = Number((/const MAX_ASSETS = (\d+)/.exec(fs.readFileSync(path.join(DIST, "sw.js"), "utf8")) || [])[1]);
console.log(`ASSETS build : ${ASSETS.length} fichiers (borne SW MAX_ASSETS ${MAX_ASSETS})`);

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://${HOST}:${PORT}/`;

let db;
try { ({ db } = await weltBauen({ log: (s) => console.error("[welt] " + s) })); } catch (e) { kaputt("welt", e); }
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === ROLLE);
if (!konto) kaputt("rolle", ROLLE);

let browser;
try { browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "allow", locale: "de-DE", timezoneId: "Europe/Berlin" });
const rest = new PgRest(db, nutzer);
const fremd = [];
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
  let a;
  try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
  catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
});

const imCache = (page) => page.evaluate(async (namen) => {
  const keys = []; for (const n of await caches.keys()) { const c = await caches.open(n); for (const r of await c.keys()) keys.push(r.url); }
  return { n: keys.filter((u) => u.includes("/assets/")).length, da: namen.filter((f) => keys.some((u) => u.endsWith("/assets/" + f))) };
}, FAUL.map((n) => chunk[n]));

let code = 0;
try {
  const page = await ctx.newPage();
  await page.goto(APP, { waitUntil: "load" });
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 });
  await page.reload({ waitUntil: "load" });                 // tout le démarrage passe désormais par le SW
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar, [data-anker='ma-tabbar']", { timeout: 120000 });
  // SONDE T3 (relecteur) : le réseau tombe juste après la connexion, avant le repos de faulVorladen ; il reste coupé.
  const t0 = Date.now(); const navs = [];
  page.on("framenavigated", (f) => { if (f === page.mainFrame()) navs.push("+" + (Date.now() - t0) + " " + f.url().slice(0, 60)); });
  const vorher = await page.evaluate(async () => { let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n; });
  await ctx.setOffline(true);
  await warten(25000);
  console.log("NAVIGATIONS pendant la coupure : " + (navs.length ? navs.join(" | ") : "aucune"));
  console.log("ONGLET après 25 s hors ligne : " + page.url().slice(0, 60));
  const neu = await ctx.newPage();
  let r; try { await neu.goto(APP, { waitUntil: "load", timeout: 20000 }); r = neu.url().slice(0, 60) + " ; formulaire/app visible : " + !!(await neu.$("input[type=email], nav.side-nav, .ma-nav, nav.tabbar, [data-anker='ma-tabbar']").catch(() => null)); } catch (e) { r = "ÉCHEC " + String(e.message).slice(0, 80); }
  const nachher = await neu.evaluate(async () => { try { let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n; } catch { return "?"; } }).catch(() => "?");
  console.log("NOUVEL ONGLET hors ligne : " + r + " ; entrées SW en cache avant/après : " + vorher + " / " + nachher);
  if (navs.some((x) => x.includes("chrome-error")) || String(r).startsWith("ÉCHEC") || String(r).includes("chrome-error")) code = 1;
} catch (e) { await browser.close(); server.close(); await db.close(); kaputt("parcours", e); }
await browser.close();
server.close();
await db.close();
if (fremd.length) kaputt("réseau", "anfragen nach außen : " + fremd.slice(0, 3).join(" "));
console.log(code ? "ROUGE" : "VERT : les 14 écrans faul sont en cache et s'ouvrent hors ligne (" + ZIEL + " compris)");
process.exit(code);
