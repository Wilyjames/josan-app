// ============================================================
//  PARCOURS 010 · SONDE NAVIGATEUR — LA PWA OUVERTE HORS LIGNE (Mitarbeiter).
//  Reproduit de bout en bout ce que pwa-offline-start-abmeldung.rouge.test.js
//  fige en banc : build de prod, service worker AUTORISÉ, monde PGlite local
//  (scripts/r33/boot-bank), Playwright 390×844, réseau bloqué hors 127.0.0.1.
//   1. connexion en ligne du compte mitarbeiter, 15 s de repos ;
//   2. réseau coupé (navigateur ET API simulée), NOUVEL onglet sur « / » ;
//   3. 25 s : on note quand le jeton disparaît, `josan:sitzung-tot`, l'écran.
//  Mesuré le 11.11 : sans option → déconnecté (« Deine Sitzung ist abgelaufen ») ;
//  --erstbesuch → « Neue Version verfügbar … Die App wurde soeben aktualisiert » (faux : hors ligne).
//  Code : 0 = le MA voit son app (barre d'onglets) et garde son jeton ;
//         1 = rouge (déconnecté) ; 2 = banc cassé.
//  node src/__tests__/parcours-010-1111/pwa-offline-neuer-tab.schirm.mjs --dist <dossier d'un build étampé>
//  (le build : `node scripts/faul-hors-ligne/ma-offline.mjs` en laisse un dans $BANK_TMP/josan-ma-offline-dist)
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = process.cwd();
const { chromium } = createRequire(path.join(ROOT, "package.json"))("playwright");
const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-ma-offline-dist")));
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", "pas de build dans " + DIST);
const FAKE = "https://bank.supabase.co", HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); res.end(fs.readFileSync(f)); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
let db; try { ({ db } = await weltBauen({})); } catch (e) { kaputt("welt", e); }
const konto = KONTEN.find((k) => k.drole === "mitarbeiter");
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "allow", locale: "de-DE", timezoneId: "Europe/Berlin" });
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))); let offline = false;
await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage(() => {}); });
await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
  if (url.startsWith(APP.slice(0, -1))) return route.continue();
  if (!url.startsWith(FAKE) || offline) return route.abort("internetdisconnected");
  let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
let code = 0;
try {
  const page = await ctx.newPage();
  await page.goto(APP, { waitUntil: "load" });
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 });
  if (!process.argv.includes("--erstbesuch")) await page.reload({ waitUntil: "load" });   // 2e ouverture : la page est servie par le SW dès le début (comme ma-offline.mjs)
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 });
  await page.waitForTimeout(15000);
  offline = true; await ctx.setOffline(true);
  const n = await ctx.newPage(); const L = []; const t0 = Date.now();
  n.on("console", (m) => { if (/^(TOKEN|EVENT)/.test(m.text())) L.push(`+${Date.now() - t0} ${m.text()}`); });
  await n.addInitScript(() => {
    let had = Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k));
    setInterval(() => { const h = Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k)); if (h !== had) { console.log("TOKEN " + (h ? "da" : "WEG")); had = h; } }, 50);
    window.addEventListener("josan:sitzung-tot", () => console.log("EVENT josan:sitzung-tot"));
  });
  await n.goto(APP, { waitUntil: "load", timeout: 20000 });
  await n.waitForTimeout(25000);
  const app = !!(await n.$('[data-anker="ma-tabbar"]'));
  const jeton = await n.evaluate(() => Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k)));
  const text = (await n.evaluate(() => document.body.innerText)).replace(/\n+/g, " | ").slice(0, 200);
  console.log(L.join("\n") || "(aucun événement)");
  console.log(`HORS LIGNE, nouvel onglet, +25 s : app visible=${app} ; jeton gardé=${jeton} ; écran : ${text}`);
  if (!app || !jeton) code = 1;
} catch (e) { await browser.close(); server.close(); await db.close(); kaputt("parcours", e); }
await browser.close(); server.close(); await db.close();
process.exit(code);
