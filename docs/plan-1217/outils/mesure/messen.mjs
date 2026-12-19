// MESURE perf:zwilling_vorrang_1219 (V2-MZ, scratchpad, jamais commité) — build factice à froid, Chromium, SANS backend :
// un faux Supabase local (HTTPS auto-signé, HTTP/1.1, données inventées, toutes les lectures répondent vide), Fast 3G + CPU ×4.
// Scène de P : connexion chefin, le menu apparaît, clic IMMÉDIAT sur « Mein digitaler Zwilling » → temps jusqu'à la réponse
// de tagesbericht_mein_zwilling_lesen ET l'écran peint ([data-anker^="mein-zwilling"]). Médiane de N, contexte neuf à chaque tour.
// usage : node messen.mjs <dist> <aus|an> <breite> [n=5]
import https from "node:https"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const { chromium } = createRequire(process.cwd() + "/package.json")("playwright");
const [DIST0, MODUS, BREITE0, N0] = process.argv.slice(2); const DIST = path.resolve(DIST0); const BREITE = Number(BREITE0 || 1280); const N = Number(N0 || 5);
const HIER = path.dirname(new URL(import.meta.url).pathname);
const IST = JSON.parse(fs.readFileSync(path.join(process.cwd(), "scripts/visuel-v2-1219/ist-prod-1219-0050.json"), "utf8")).cles;
const OHNE = /^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_zeile\.|eigen_lesen|eigen_eintrag)/;
const KARTE = Object.fromEntries(Object.entries(IST).filter(([k, v]) => !OHNE.test(k) && typeof v === "string" && !v.includes("<")));
Object.assign(KARTE, { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an" });
if (MODUS === "an") KARTE["perf:zwilling_vorrang_1219"] = "an"; else delete KARTE["perf:zwilling_vorrang_1219"];
const UID = "0c0c0c0c-1111-4222-8333-444444444444", EMAIL = "chefin@faux.test";
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const JWT = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: UID, role: "authenticated", aud: "authenticated", email: EMAIL, exp: 4102444800 })}.c2ln`;
const USER = { id: UID, aud: "authenticated", role: "authenticated", email: EMAIL, app_metadata: { provider: "email" }, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
const PROFIL = { id: UID, role: "disposition", drole: "chefin", droles: ["chefin"], mitarbeiter_id: null, email: EMAIL, aktiv: true, name: "Chefin Faux" };
let anfragen = 0;
const api = https.createServer({ key: fs.readFileSync(path.join(HIER, "key.pem")), cert: fs.readFileSync(path.join(HIER, "cert.pem")) }, (q, r) => {
  anfragen++;
  const u = new URL(q.url, "https://faux.supabase.co"); const p = u.pathname; const einzeln = String(q.headers.accept || "").includes("vnd.pgrst.object");
  const send = (s, body) => { r.writeHead(s, { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "access-control-expose-headers": "*", "content-range": "0-0/0" }); r.end(body === undefined ? "" : JSON.stringify(body)); };
  if (q.method === "OPTIONS") return send(204);
  let roh = ""; q.on("data", (c) => (roh += c)); q.on("end", () => {
    if (p.startsWith("/auth/v1/token")) return send(200, { access_token: JWT, token_type: "bearer", expires_in: 3600, expires_at: 4102444800, refresh_token: "faux", user: USER });
    if (p.startsWith("/auth/v1/user")) return send(200, USER);
    if (p.startsWith("/auth/v1/")) return send(200, {});
    if (p === "/rest/v1/profiles") return send(200, einzeln ? PROFIL : [PROFIL]);
    if (p === "/rest/v1/app_config") { const rows = [{ key: "read_from", value: KARTE }]; return send(200, einzeln ? rows[0] : rows); }
    if (p === "/rest/v1/rpc/tagesbericht_mein_zwilling_lesen") return setTimeout(() => send(200, { schritte: [], auftraege: [], erstellt: "2026-12-19T09:00:00Z" }), 50);
    if (p.startsWith("/rest/v1/rpc/")) return send(200, null);
    if (q.method === "GET" || q.method === "HEAD") return send(200, einzeln ? null : []);
    return send(201, []);
  });
});
await new Promise((ok) => api.listen(0, "127.0.0.1", ok)); const APIPORT = api.address().port;
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".png": "image/png" };
let refus = 0;
const app = http.createServer((q, r) => { let f = path.join(DIST, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  r.setHeader("content-type", MIME[path.extname(f)] || "application/octet-stream"); try { r.end(fs.readFileSync(f)); } catch { refus++; r.statusCode = 404; r.end(); } });
await new Promise((ok) => app.listen(0, "127.0.0.1", ok)); const APP = `http://bank.staging.localhost:${app.address().port}`;
const browser = await chromium.launch({ args: [`--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1, MAP faux.supabase.co:443 127.0.0.1:${APIPORT}`, `--ignore-certificate-errors-spki-list=${fs.readFileSync(path.join(HIER, "spki.txt"), "utf8").trim()}`], proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: "faux.supabase.co,.localhost,localhost,127.0.0.1" } : undefined });
const mess = []; const DEBUG = !!process.env.DEBUG;
for (let i = 0; i < N; i++) {
  const ctx = await browser.newContext({ viewport: { width: BREITE, height: 900 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage(); const c = await ctx.newCDPSession(page);
  if (!process.env.OHNE_DROSSEL && !process.env.OHNE_NETZ) await c.send("Network.enable"), await c.send("Network.emulateNetworkConditions", { offline: false, latency: 562.5, downloadThroughput: (1.6 * 1024 * 1024) / 8 * 0.9, uploadThroughput: (750 * 1024) / 8 * 0.9 });
  if (!process.env.OHNE_DROSSEL) await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  if (DEBUG) { page.on("requestfailed", (q) => console.error("ÉCHEC", q.url().slice(0, 100), q.failure() && q.failure().errorText)); page.on("console", (m) => { if (m.type() === "error") console.error("CONSOLE", m.text().slice(0, 160)); }); }
  let mzAntwort = null; page.on("requestfinished", (q) => { if (/\/rpc\/(tagesbericht_mein_zwilling_lesen|zwilling_mein_zwilling_profil_lesen)(\?|$)/.test(q.url()) && mzAntwort == null) mzAntwort = Date.now(); });
  await page.goto(APP + "/", { waitUntil: "domcontentloaded", timeout: 180000 });
  await page.waitForSelector("input[type=email]", { timeout: 180000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", EMAIL); await page.fill("input[type=password]", "faux-faux");
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const nav = page.getByRole("button", { name: /Mein digitaler Zwilling/ }).first();
  const t0 = Date.now();
  let menuMs = null, mzMs = null, fehler = null; let js = [];
  try {
    await nav.waitFor({ timeout: Number(process.env.WARTE || 180000) }); menuMs = Date.now() - t0;
    const t1 = Date.now(); mzAntwort = null; js = []; page.on("response", async (q) => { const u = q.url(); if (/\.js(\?|$)/.test(u)) { const h = await q.headerValue("content-length").catch(() => null); js.push([Date.now() - t1, u.split("/").pop(), Number(h) || 0]); } }); const nach = []; if (DEBUG) page.on("request", (q) => { const u = new URL(q.url()); if (u.hostname === "faux.supabase.co") nach.push(Math.round(Date.now() - t1) + " " + q.method() + " " + u.pathname); });
    await nav.evaluate((el) => el.click());
    await page.waitForFunction(() => !!document.querySelector('[data-anker^="mein-zwilling"]'), null, { timeout: 180000 });
    while (mzAntwort == null && Date.now() - t1 < Number(process.env.MZWARTE || 180000)) await page.waitForTimeout(50);
    if (DEBUG) { console.error("NACH KLICK", nach.length, "\n" + nach.slice(0, 60).join("\n")); console.error("ANKER", await page.evaluate(() => [...document.querySelectorAll("[data-anker^=\"mein-zwilling\"]")].map((e) => e.getAttribute("data-anker")).slice(0, 8).join(" "))); console.error("TEXTE", (await page.evaluate(() => (document.querySelector("main") || document.body).innerText)).slice(0, 400)); }
    mzMs = Math.max(mzAntwort, Date.now()) - t1;
  } catch (e) { if (DEBUG) console.error("TEXTE", (await page.evaluate(() => document.body.innerText).catch(() => "")).slice(0, 500)); fehler = String(e.message || e).split("\n")[0].slice(0, 160); }
  mess.push({ menuMs, mzMs, fehler, jsNachKlick: js });
  console.error(`[${MODUS} ${BREITE}] tour ${i + 1} : menu ${menuMs} ms · MZ ${mzMs} ms${fehler ? " · " + fehler : ""}`);
  await ctx.close();
}
await browser.close(); api.close(); app.close();
const med = (a) => { const x = a.filter((v) => v != null).sort((p, q) => p - q); return x.length ? x[Math.floor(x.length / 2)] : null; };
console.log(JSON.stringify({ modus: MODUS, breite: BREITE, n: N, menuMedian: med(mess.map((m) => m.menuMs)), mzMedian: med(mess.map((m) => m.mzMs)), tours: mess, anfragen, refus }));
