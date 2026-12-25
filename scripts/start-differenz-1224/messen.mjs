// ============================================================
//  START-DIFFERENZ (24.12.2026) — le premier démarrage APRÈS une mise en ligne, en 4G lente, service worker compris.
//  Monde de banc PGlite (données INVENTÉES) ; dist/ servi comme Cloudflare (un fichier sort directement, en brotli 4 ; un fichier absent réveille le vrai Worker, workers/assets-tor.js, compté) ; le débit et l'attente sont tenus par
//  ce serveur (une bande passante commune à tous les fichiers), parce que Chromium ne freine pas les demandes du service worker.
//    BANK_TMP=<d> node scripts/start-differenz-1224/messen.mjs --alt <dist version A> --neu <dist version B> --karte <tsv>
//      [--tippen 0 --liste --breite 360 --drole chefin --mbit 1.5 --rtt 150 --cpu 4 --ruhe 25 --ohne-netz --leer]
//  Déroulé : A en ligne, connexion, réserve hors ligne remplie → B mise en ligne → l'app se rouvre, freinée. --leer : B, appareil vide.
//  --ohne-netz : à la fin, réseau coupé, l'app doit se rouvrir dans la version B. Rien ne sort de 127.0.0.1.
// ============================================================
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http from "node:http"; import https from "node:https"; import { execFileSync } from "node:child_process"; import { createRequire } from "node:module"; import { Readable } from "node:stream"; import zlib from "node:zlib";
import { chromium } from "playwright";
import tor from "../../workers/assets-tor.js";
import { KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs"; import { PgRest } from "../r33/boot-bank/pgrest.mjs"; import { kartelesen, weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const { WebSocketServer } = createRequire(import.meta.url)("ws");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, hat = (n) => process.argv.includes("--" + n), warte = (ms) => new Promise((r) => setTimeout(r, ms));
const ALT = path.resolve(arg("alt")), NEU = path.resolve(arg("neu")), BYTES_S = +arg("mbit", 1.5) * 125000, RTT = +arg("rtt", 150), CPU = +arg("cpu", 4), DROLE = arg("drole", "chefin"), breite = +arg("breite", 360);
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
let live = hat("leer") ? NEU : ALT, frein = false, netz = true, frei = 0, liste = [], letzte = Date.now(), offen = 0;
const ASSETS = { async fetch(r) { const f = path.join(live, decodeURIComponent(new URL(r.url).pathname)); return f.startsWith(live) && fs.existsSync(f) && fs.statSync(f).isFile() ? new Response(fs.readFileSync(f), { headers: { "content-type": MIME[path.extname(f)] || "application/octet-stream" } }) : new Response(fs.readFileSync(path.join(live, "index.html")), { headers: { "content-type": "text/html" } }); } };
const ENV = { ASSETS, ASSETS_OHNE_LUECKE: "an", ASSETS_BROTLI_1221: "an" }, KLEIN = new Map(); let workerRufe = 0;
const DELTA_WEG = { aus: 404, 404: 404, 429: 429 }[arg("delta", "an")];   // --delta 429 : /delta/ refusé, l'app doit s'ouvrir quand même
/** Un fichier de /assets/ ou /delta/, comme en ligne. */
async function datei(p) {
  if (DELTA_WEG && p.startsWith("/delta/")) return new Response("nein", { status: DELTA_WEG });
  const f = path.join(live, p); if (!fs.existsSync(f)) { workerRufe++; return tor.fetch(new Request("http://x" + p, { headers: { "accept-encoding": "br" } }), ENV); }
  if (!/\.(js|mjs|css|json|svg)$/.test(f)) return ASSETS.fetch({ url: "http://x" + p });
  if (!KLEIN.has(f)) KLEIN.set(f, zlib.brotliCompressSync(fs.readFileSync(f), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } }));
  return new Response(KLEIN.get(f), { headers: { "content-type": MIME[path.extname(f)], "content-encoding": "br", "cache-control": p.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-store" } });
}
const offeneNetz = new Set();
const server = http.createServer(async (q, a) => {
  if (!netz) return q.socket.destroy();
  offen++; letzte = Date.now(); const u = new URL(q.url, "http://x");
  const r = /^\/(assets|delta)\//.test(u.pathname) ? await datei(u.pathname) : await ASSETS.fetch({ url: "http://x" + (u.pathname === "/" ? "/index.html" : u.pathname) });
  const b = Buffer.from(await r.arrayBuffer()), h = Object.fromEntries(r.headers), zu = () => { offen--; letzte = Date.now(); };
  const e = { t: Date.now(), p: u.pathname, n: frein ? 300 : b.length + 300, d: r.ok && /^\/delta\/.*\.gz$/.test(u.pathname) }; liste.push(e);   // n : les octets vraiment partis (une vidéo retirée en route s'arrête) if (!h["cache-control"]) h["cache-control"] = "public, max-age=0, must-revalidate";
  if (!frein) { a.writeHead(r.status, { ...h, "content-length": b.length }); a.end(b); return zu(); }
  await warte(RTT); a.writeHead(r.status, { ...h, "content-length": b.length });
  for (let i = 0; i < Math.max(b.length, 1); i += 4096) { const teil = b.subarray(i, i + 4096); frei = Math.max(frei, Date.now()) + (teil.length / BYTES_S) * 1000; const w = frei - Date.now(); if (w > 4) await warte(w); if (a.destroyed) break; a.write(teil); e.n += teil.length; }
  a.end(); zu();
}); server.on("connection", (s) => { offeneNetz.add(s); s.on("close", () => offeneNetz.delete(s)); }); await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;
const db = await weltHolen(); { const w = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value; await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...w, ...kartelesen(arg("karte")), verlauf: "tables" })]); }
const zert = fs.mkdtempSync(path.join(os.tmpdir(), "start-z-")); execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=bank.supabase.co", "-addext", "subjectAltName=DNS:bank.supabase.co", "-keyout", `${zert}/k`, "-out", `${zert}/c`], { stdio: "ignore" });
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*, authorization, apikey, content-type, prefer, x-client-info, range, accept-profile, content-profile, x-supabase-api-version, if-none-match, range-unit", "access-control-allow-methods": "*", "access-control-expose-headers": "*" };
let rufe = [];   // les demandes à la base, pour --rufe : ce qui est relu
const api = https.createServer({ key: fs.readFileSync(`${zert}/k`), cert: fs.readFileSync(`${zert}/c`) }, async (q, a) => {
  if (!netz) return q.socket.destroy(); if (q.method === "OPTIONS") { a.writeHead(200, CORS); return a.end(); }
  const teile = []; try { for await (const t of q) teile.push(t); } catch { return; } const body = teile.length ? Buffer.concat(teile).toString("utf8") : null; offen++; letzte = Date.now();
  if (frein) await warte(RTT); let x; try { x = await rest.behandeln({ method: q.method, url: "https://bank.supabase.co" + q.url, headers: q.headers, body }); } catch (e) { x = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
  rufe.push({ t: Date.now(), was: `${q.method} ${decodeURIComponent(q.url)}${body && q.method !== "GET" ? " " + body.slice(0, 400) : ""}`, n: String(x.body || "").length, s: x.status });
  offen--; letzte = Date.now(); a.writeHead(x.status, { "content-type": "application/json", ...(x.headers || {}), ...CORS }); a.end(x.body || "");
});
fs.rmSync(zert, { recursive: true }); await new Promise((r) => api.listen(0, "127.0.0.1", r));
new WebSocketServer({ server: api }).on("connection", (ws) => ws.on("message", (roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; } const arr = Array.isArray(m), [jr, ref, topic, event, pl] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  if (event === "phx_join") antwort({ postgres_changes: ((pl && pl.config && pl.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else if (["heartbeat", "access_token", "phx_leave"].includes(event)) antwort({}); }));
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--no-proxy-server", "--ignore-certificate-errors", `--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1, MAP bank.supabase.co 127.0.0.1:${api.address().port}, MAP * ~NOTFOUND , EXCLUDE 127.0.0.1`] });
const mobil = breite <= 820, ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: breite, height: mobil ? 780 : 900 }, timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: mobil, isMobile: mobil });
const fehler = [], worte = []; ctx.on("console", (c) => { const t = c.text(); if (/\[sw\]|\[pwa\]/.test(t)) worte.push(t.slice(0, 160)); }); ctx.on("weberror", (e) => fehler.push(String(e.error().message).slice(0, 160)));
const still = async (max, ruhe) => { const bis = Date.now() + max; while (Date.now() < bis) { if (!offen && Date.now() - letzte > ruhe) return; await warte(100); } };
const konto = KONTEN.find((k) => k.drole === DROLE), anmelden = async (page) => { await page.waitForSelector("input[type=email]", { timeout: 180000 });
  if (DROLE !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await warte(200); }
  await warte(+arg("tippen", 0) * 1000);   // le temps de taper son mot de passe
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT); await page.evaluate(() => document.querySelector("form button[type=submit]").click()); };
const marke = (d) => /assets\/(index-[\w-]+\.js)/.exec(fs.readFileSync(path.join(d, "index.html"), "utf8"))[1];
const lage = (page) => page.evaluate(() => ({ bau: [...document.querySelectorAll("script[src]")].map((s) => (/index-[\w-]+\.js/.exec(s.src) || [])[0]).find(Boolean), da: !!document.querySelector("nav") && !document.querySelector(".boot,#boot0"), text: document.body.innerText.length, sw: !!navigator.serviceWorker.controller })).catch(() => ({}));
const cacheListe = (page) => page.evaluate(async () => (await (await caches.open("josan-cockpit-v2")).keys()).map((r) => new URL(r.url).pathname));
let page = await ctx.newPage(); const aus = { alt: path.basename(path.dirname(ALT)), neu: path.basename(path.dirname(NEU)), drole: DROLE, breite, leer: hat("leer") };
if (!hat("leer")) {
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await anmelden(page); await page.waitForSelector("nav", { timeout: 60000 }); await still(60000, 11000);   // la réserve part 8 s après le démarrage
  aus.vorher = { dateien: (await cacheListe(page)).length, ...(await lage(page)) }; await page.close(); live = NEU;
}
frein = !hat("rufe"); rufe = []; liste = []; worte.length = 0; page = await ctx.newPage(); if (CPU > 1) await (await ctx.newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: CPU });
const t0 = Date.now(), soll = marke(NEU); let ersteApp = null, neueApp = null; await page.goto(APP + "/", { waitUntil: "commit" }); if (hat("leer")) { await anmelden(page); aus.angemeldetS = (Date.now() - t0) / 1000; }
while (Date.now() - t0 < 240000) { const l = await lage(page); if (l.da && l.text > 200) { ersteApp ??= Date.now() - t0; if (l.bau === soll) { neueApp = Date.now() - t0; break; } } await warte(150); }
const summe = (bis) => { const l = liste.filter((x) => x.t <= bis); return { mb: +(l.reduce((s, x) => s + x.n, 0) / 1e6).toFixed(2), dateien: l.length, differenzen: l.filter((x) => x.d).length }; };
aus.ersteAppS = ersteApp && ersteApp / 1000; aus.neueAppS = neueApp && neueApp / 1000; aus.bisApp = summe(t0 + (neueApp || 0)); await still(240000, +arg("ruhe", 12) * 1000); aus.gesamt = summe(Infinity); aus.ruheS = Math.round((letzte - t0) / 100) / 10;
aus.workerRufe = workerRufe; aus.motor = liste.filter((x) => /motor-/.test(x.p)).map((x) => `${x.p.slice(8)} ${Math.round(x.n / 1000)}`); aus.groesste = liste.sort((a, b) => b.n - a.n).slice(0, 8).map((x) => `${x.p.slice(8)} ${Math.round(x.n / 1000)}${x.d ? " (différence)" : ""}`);
if (hat("bild")) await page.screenshot({ path: arg("bild") });
if (hat("ohne-netz")) { await page.close(); netz = false; for (const s of offeneNetz) s.destroy(); page = await ctx.newPage(); await page.goto(APP + "/", { waitUntil: "commit" }).catch((e) => { aus.ohneNetzFehler = String(e).slice(0, 120); }); for (let i = 0; i < 100; i++) { const l = await lage(page); if (l.da && l.text > 200) { aus.ohneNetz = l.bau === soll ? "Version B öffnet" : "öffnet " + l.bau; break; } await warte(200); } aus.ohneNetz ??= "ÖFFNET NICHT"; }
if (hat("rufe")) { const m = new Map(); for (const x of rufe) { const e = m.get(x.was) || { mal: 0, n: 0, wann: [] }; e.mal++; e.n += x.n; e.wann.push(+((x.t - t0) / 1000).toFixed(1)); m.set(x.was, e); }
  aus.rufe = { zahl: rufe.length, kb: Math.round(rufe.reduce((s, x) => s + x.n, 0) / 1000), verschieden: m.size, alle: [...m].sort((a, b) => b[1].n - a[1].n).map(([w, e]) => `${e.mal}× ${Math.round(e.n / 1000)} KB [${e.wann.slice(0, 6)}] ${w.slice(0, 330)}`) }; }
if (hat("liste")) aus.liste = liste.sort((a, b) => a.t - b.t).map((x) => `${((x.t - t0) / 1000).toFixed(1)} ${x.p} ${Math.round(x.n / 1000)}`); aus.worte = worte; aus.fehler = fehler; console.log(JSON.stringify(aus, null, 1)); await browser.close(); process.exit(0);
