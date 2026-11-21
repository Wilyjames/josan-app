// R9 local — verwaltung:lesefehler_nicht_planbar. Monde de banc PGlite + vrai build + Chromium ; rien hors 127.0.0.1.
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
const ROOT = process.cwd(); const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const [,, DIST, OUT, MODE = "erkunden", WERT = "", DROLE = "master"] = process.argv;
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf" };
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
import { createRequire } from "node:module"; const { chromium } = createRequire(path.join(ROOT, "package.json"))("playwright");
const { weltBauen, KONTEN, PASSWORT } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); res.end(fs.readFileSync(f)); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({});
if (WERT) await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify({ "verwaltung:lesefehler_nicht_planbar": WERT })]);
if (process.env.R9_RF) await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [process.env.R9_RF]);
console.log("read_from:", JSON.stringify((await db.query("select value from public.app_config where key='read_from'")).rows[0].value));
const konto = KONTEN.find((k) => k.drole === DROLE); if (!konto) throw new Error("drole ? " + KONTEN.map((k) => k.drole).join(","));
const browser = await chromium.launch({ executablePath: fs.existsSync("/opt/pw-browsers/chromium") && fs.statSync("/opt/pw-browsers/chromium").isFile() ? "/opt/pw-browsers/chromium" : undefined, args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
const lauf = async ({ breite, hoehe, dunkel, faellt, name, haken = null }) => {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: breite < 500, hasTouch: breite < 500, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1, colorScheme: dunkel ? "dark" : "light" });
  const zaehl = { alle: 0, vw: 0, vwGefallen: 0, fremd: 0 };
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
    ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } })); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { zaehl.fremd++; return route.abort(); }
    zaehl.alle++;
    let umschreiben = null;
    if (haken) { const h = await haken({ url, methode: r.method(), koerper: r.postData() || "", db }); if (h && h.umschreiben) umschreiben = h.umschreiben; else if (h) return route.fulfill({ status: h.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: h.body }); }
    const koerper = r.postData() || ""; const trifft = (decodeURIComponent(url) + koerper).includes("state:verwaltung");
    if (trifft) { zaehl.vw++; if (faellt && r.method() !== "OPTIONS") { zaehl.vwGefallen++; return route.fulfill({ status: 503, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify({ message: "bank: Lesung gefallen" }) }); } }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    if (umschreiben) { try { a.body = umschreiben(a.body); } catch (e) { console.log("umschreiben:", String(e).slice(0, 120)); } }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const page = await ctx.newPage(); const fehler = []; page.on("pageerror", (e) => fehler.push(String(e).slice(0, 200)));
  if (dunkel) await page.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  const ziel = await page.waitForSelector("input[type=email], nav, aside, .maapp", { timeout: 120000 });
  if (await ziel.evaluate((e) => e.tagName === "INPUT")) { const reiter = page.getByRole("button", { name: konto.role === "mitarbeiter" ? "Mitarbeiter" : "Disposition", exact: true }); if (await reiter.count()) await reiter.first().click();
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT); await page.evaluate(() => document.querySelector("form button[type=submit]").click()); }
  await page.waitForSelector(".side button, .ma-tabbar, .maapp", { timeout: 120000, state: "attached" }); await warten(2500);
  return { page, ctx, zaehl, fehler, name };
};
globalThis.R9 = { lauf, warten, OUT, db, MODE, konto, KONTEN };
const szenario = await import(path.join(path.dirname(new URL(import.meta.url).pathname), MODE + ".mjs"));
try { await szenario.default(globalThis.R9); } finally { await browser.close(); server.close(); await db.close(); }
