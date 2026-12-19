// F1 (audit faux verts, COORD 19.12) — Leitstand legacy sous la CARTE PROD (relevé 19.12 00:50) et le CHARGEMENT RÉEL de l'app
// (boot-bank : PGlite + toutes les migrations + RLS, app construite, Chromium). Question : « x von x Std. bestätigt · 100 % »
// apparaît-il quand les Zusagen (state:conf / state:conf2) ne sont pas encore chargées ? On retarde leur lecture de --verzug ms
// (0 = réseau normal) et on relève la Kette du Leitstand (Lage, chefin) : à l'ouverture, puis quand tout est chargé.
// Aucun fichier de paie n'est lu ; lib/woche.js n'est pas ouvert (seule l'app construite l'exécute).
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "dist"));
const VERZUG = Number(arg("verzug", "0"));
// --nur-erste : seule la PREMIÈRE lecture qui porte state:conf (la vague de démarrage `vorab.zust`, d'où App pose la porte) est retardée ;
// les lectures groupées suivantes (dont celles du Leitstand) passent au rythme normal.
const NUR_ERSTE = process.argv.includes("--nur-erste");
const FAKE = "https://bank.supabase.co";
const UHR = new Date(arg("uhr", new Date().toISOString().slice(0, 10) + "T09:00:00Z"));
const log = (s) => console.error(s);
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;

const { db } = await weltBauen({ log: (s) => log("[welt] " + s), lesetuer: LESETUER_STAGING });
const IST = JSON.parse(fs.readFileSync(new URL("../visuel-v2-1219/ist-prod-1219-0050.json", import.meta.url), "utf8")).cles;
const OHNE = /^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_zeile\.|eigen_lesen|eigen_eintrag)/;
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const karte = { ...welt0, ...Object.fromEntries(Object.entries(IST).filter(([x, v]) => (v === "an" || v === "ein") && !OHNE.test(x))) };
for (const k of String(arg("plus", "")).split(",").filter(Boolean)) karte[k] = "an";
await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);

const konto = KONTEN.find((k) => k.drole === "chefin");
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE" });
const page = await ctx.newPage(); await page.clock.setFixedTime(UHR);
const conf = []; let offen = 0;
await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
  const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
  else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
const t0 = Date.now();
await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
  if (url.startsWith(APP)) return route.continue(); if (!url.startsWith(FAKE)) return route.abort();
  const roh = `${decodeURIComponent(url)} ${r.postData() || ""}`;
  const istConf = /state:conf2?\b/.test(roh);
  offen++;
  let antwort;
  try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
  if (istConf) { conf.push(`${Date.now() - t0} ${r.method()} ${new URL(url).pathname} ${(roh.match(/state:[a-z0-9_:]+|app:[a-z0-9_:]+|plan:[a-z0-9_:]+/gi) || []).length} clés : ${[...new Set(roh.match(/state:conf2?\b/g))].join("+")} · ${roh.slice(0, 160).replace(/\s+/g, " ")}`); if (VERZUG && (!NUR_ERSTE || conf.length === 1)) await new Promise((x) => setTimeout(x, VERZUG)); }
  offen--;
  return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body }); });

await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 60000 });
await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300);
await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
await page.evaluate(() => document.querySelector("form button[type=submit]").click());
await page.waitForSelector("nav", { timeout: 90000 }).catch(() => {});
await page.evaluate(() => { window.history.pushState({}, "", "/lage"); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
const kette = async () => page.evaluate(() => {
  const t = (document.querySelector("main") || document.body).innerText || "";
  const zeilen = t.split("\n").map((x) => x.trim()).filter(Boolean);
  const um = (re) => { const i = zeilen.findIndex((z) => re.test(z)); return i < 0 ? null : zeilen.slice(i, i + 3).join(" ⏐ "); };
  return { bestaetigt: um(/^3\s*·?\s*Bestätigt|^Bestätigt$|Std\. bestätigt/), geplant: um(/^2\s*·?\s*Geplant|^Geplant$/), satz: (t.match(/[\d.,]+ von [\d.,]+ Std\. bestätigt[^\n]*/) || [null])[0], quote: (t.match(/Bestätigt[^\n]{0,80}%/) || [null])[0], leitstand: /Leitstand|Kette der Stunde/.test(t), boot: !!document.querySelector(".boot"), pfad: location.pathname, laenge: t.length, anfang: t.replace(/\s+/g, " ").slice(0, 160), ls: ((document.querySelector('[data-anker="zwilling.leitstand"]') || {}).innerText || "").replace(/\s+/g, " ").slice(0, 400), lsB: (((document.querySelector('[data-anker="zwilling.leitstand"]') || {}).innerText || "").replace(/\s+/g, " ").match(/.{0,60}(Bestätigt|bestätigt).{0,90}/g) || []).slice(0, 6),
    anker: [...document.querySelectorAll("[data-anker]")].map((x) => x.getAttribute("data-anker")).filter((a) => /kette|leitstand|lage/i.test(a)).slice(0, 12) };
});
const proben = [];
for (const ms of [1500, 3000, 6000]) { await page.waitForTimeout(ms - (proben.length ? [1500, 3000, 6000][proben.length - 1] : 0)); proben.push({ ms, t: Date.now() - t0, ...(await kette()) }); }
const bis = Date.now() + 30000 + VERZUG; while ((offen > 0 || conf.length < 1) && Date.now() < bis) await page.waitForTimeout(250);
await page.waitForTimeout(Math.max(2000, VERZUG + 2000));
proben.push({ ms: "nach Laden", t: Date.now() - t0, ...(await kette()) });
await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
console.log(JSON.stringify({ verzug: VERZUG, confAbrufe: conf, proben }, null, 1));
await browser.close(); server.close(); process.exit(0);
