// ============================================================
//  Z4 (23.12.2026) — LE TÉLÉPHONE DU MITARBEITER en 4G : première ouverture (rien en cache) puis réouverture (fichiers en cache). 360 × 780, processeur freiné,
//  9 Mbit/s, 170 ms d'aller-retour, fichiers servis en gzip. Monde de banc PGlite (données INVENTÉES), clés de la prod ; tiré de scripts/c2-vitesse/start-telefon.mjs.
//  « Heute da » = le contenu (.macontent) est écrit, plus aucun écran d'attente. Rien ne sort de 127.0.0.1.
//    BANK_TMP=<d> node scripts/app-start-1223/ma-erst.mjs --dist <dist> --karte <tsv> [--mal 3 --warm 3 --cpu 4 --bild f.png --json f --spur]
// ============================================================
import { gzipSync } from "node:zlib"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http from "node:http"; import https from "node:https"; import { execFileSync } from "node:child_process"; import { createRequire } from "node:module";
import { chromium } from "playwright";
import { KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs"; import { PgRest } from "../r33/boot-bank/pgrest.mjs"; import { kartelesen, weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const { WebSocketServer } = createRequire(import.meta.url)("ws");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, hat = (n) => process.argv.includes("--" + n), liste = (n) => String(arg(n, "")).split(",").filter(Boolean);
const DIST = path.resolve(arg("dist")), CPU = +arg("cpu", 4), NETZ = +arg("netz", 60), MAL = +arg("mal", 3), warte = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".wasm": "application/wasm", ".webp": "image/webp" };
const statisch = http.createServer((q, a) => {
  const pfad = decodeURIComponent(new URL(q.url, "http://x").pathname); let f = path.join(DIST, pfad); if (f !== DIST && fs.existsSync(path.join(f, "index.html"))) f = path.join(f, "index.html");
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  globalThis.Z ||= new Map(); if (!Z.has(f)) Z.set(f, (/\.(woff2|png|jpg|webp)$/.test(f) ? null : gzipSync(fs.readFileSync(f)))); const g = Z.get(f), k = g || fs.readFileSync(f); globalThis.SUM = (globalThis.SUM || 0) + k.length; globalThis.LISTE ||= []; LISTE.push([Date.now(), pfad, k.length]);
  a.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-length": k.length, ...(g ? { "content-encoding": "gzip" } : {}), "cache-control": /\/assets\//.test(pfad) ? "public, max-age=31536000, immutable" : "no-store" }); a.end(k);
}); await new Promise((r) => statisch.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${statisch.address().port}`;
const db = await weltHolen(); { const w = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value, k = { ...w, ...kartelesen(arg("karte")), verlauf: "tables" }; for (const x of liste("an")) k[x] = "an"; for (const x of liste("ohne")) delete k[x]; await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); console.log(`${Object.keys(k).length} Schalter`); }
const zert = fs.mkdtempSync(path.join(os.tmpdir(), "start-z-")); execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=bank.supabase.co", "-addext", "subjectAltName=DNS:bank.supabase.co", "-keyout", `${zert}/k`, "-out", `${zert}/c`], { stdio: "ignore" });
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))); let rufe = [], offen = 0, letzte = 0;
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*, authorization, apikey, content-type, prefer, x-client-info, range, accept-profile, content-profile, x-supabase-api-version, if-none-match, range-unit", "access-control-allow-methods": "*, GET, POST, PATCH, PUT, DELETE, HEAD", "access-control-expose-headers": "*, content-range, etag", "access-control-max-age": "7200" };
const api = https.createServer({ key: fs.readFileSync(`${zert}/k`), cert: fs.readFileSync(`${zert}/c`) }, async (q, a) => {
  if (q.method === "OPTIONS") { a.writeHead(200, CORS); return a.end(); }
  const teile = []; try { for await (const t of q) teile.push(t); } catch { return; /* la page a été quittée */ } const body = teile.length ? Buffer.concat(teile).toString("utf8") : null, t = Date.now(), url = "https://bank.supabase.co" + q.url, r = { t, m: q.method, p: new URL(url).pathname, q: new URL(url).search, b: (body || "").slice(0, 300), ms: 0, n: 0 }; rufe.push(r); offen++; letzte = Date.now();
  await warte(NETZ); let x; try { x = await rest.behandeln({ method: q.method, url, headers: q.headers, body }); } catch (e) { x = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
  offen--; letzte = Date.now(); r.ms = Date.now() - t - NETZ; r.s = x.status; r.n = String(x.body || "").length; const gz = r.n > 1000 && /gzip/.test(q.headers["accept-encoding"] || ""), k = gz ? gzipSync(x.body) : x.body || ""; a.writeHead(x.status, { "content-type": "application/json", ...(x.headers || {}), ...(gz ? { "content-encoding": "gzip" } : {}), ...CORS }); a.end(k);   // comme le vrai serveur
});
fs.rmSync(zert, { recursive: true }); await new Promise((r) => api.listen(0, "127.0.0.1", r));
new WebSocketServer({ server: api }).on("connection", (ws) => ws.on("message", (roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; } const arr = Array.isArray(m), [jr, ref, topic, event, pl] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  if (event === "phx_join") antwort({ postgres_changes: ((pl && pl.config && pl.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else if (["heartbeat", "access_token", "phx_leave"].includes(event)) antwort({}); }));
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--no-proxy-server", `--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1, MAP bank.supabase.co 127.0.0.1:${api.address().port}, MAP * ~NOTFOUND , EXCLUDE 127.0.0.1`] });
const breite = +arg("breite", 360), mobil = breite <= 820;
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: breite, height: +arg("hoehe", 780) }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: mobil, isMobile: mobil });
await ctx.addInitScript(() => {
  window.__m = { lt: [], bilder: [], app: null, lage: null }; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true }); } catch { /* alt */ }
  const schau = () => { const m = window.__m, t = performance.now(); if (m.app != null) return; if (m.login == null && document.querySelector("input[type=email]")) m.login = t; if (m.app == null && document.querySelector("nav")) { m.app = t; requestAnimationFrame(() => setTimeout(() => { m.appBild = performance.now(); }, 0)); }
  };
  // le texte de la Lage : textContent (sans mise en page) toutes les 100 ms, 2 s après les chiffres — innerText à chaque changement coûtait 5 s au banc lui-même
  let n = 0; setInterval(() => { const m = window.__m; if (m.zahlen != null && ++n % 20) return; const z = document.querySelector('[data-anker="lage.schirm"]'); if (!z) return; const x = z.textContent, t = performance.now(); if (x !== m.txt) { m.txt = x; m.bilder.push([Math.round(t), x.length]); } if (m.zahlen == null && z.querySelector(".zls-kacheln")) m.zahlen = t; }, 100);
  setInterval(() => { const m = window.__m; if (m.sicht == null && m.app != null && !document.querySelector(".boot,#boot0")) requestAnimationFrame(() => { m.sicht = m.sicht || performance.now(); }); }, 50);
  const beo = new MutationObserver(() => { if (window.__m.app != null) return beo.disconnect(); if (!window.__m.gl) { window.__m.gl = 1; requestAnimationFrame(() => { window.__m.gl = 0; schau(); }); } }); beo.observe(document, { childList: true, subtree: true });
});
const page = await ctx.newPage(), fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 160))); page.on("console", (c) => { if (hat("konsole")) console.log("  >", c.text().slice(0, 200)); });
const still = async (max, ruhe = 1500) => { const bis = Date.now() + max; while (Date.now() < bis) { if (!offen && Date.now() - letzte > ruhe) return; await warte(100); } };
const konto = KONTEN.find((k) => k.drole === arg("drole", "mitarbeiter"));
await page.goto(APP + "/lage", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 90000 });
if (konto.drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await warte(200); }
await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT); await page.evaluate(() => document.querySelector("form button[type=submit]").click()); await page.waitForSelector("nav", { timeout: 60000 }).catch(async (e) => { await page.screenshot({ path: arg("bild", "start-rot.png") }); console.log(rufe.slice(-12).map((r) => `${r.m} ${r.p} ${r.s} ${r.ms}`).join("\n"), fehler, await page.evaluate(() => document.body.innerText.slice(0, 500))); throw e; }); await still(40000, 4000);
const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU }); await cdp.send("Network.enable"); await cdp.send("Network.setCacheDisabled", { cacheDisabled: true }); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 170, downloadThroughput: 9e6 / 8, uploadThroughput: 4e6 / 8 });
// la machine du banc n'a pas toujours la même force : un même calcul, chronométré, pour comparer deux séries
const takt = () => page.evaluate(() => { const z = []; for (let k = 0; k < 3; k++) { const a = performance.now(); let x = 0; for (let i = 0; i < 6e6; i++) x = (x * 31 + i) % 1000003; z.push(performance.now() - a + x * 0); } return Math.round(Math.min(...z)); });
console.log(`Takt der Maschine: ${await takt()} ms`);
const einmal = async (wie, n) => { globalThis.LISTE = []; rufe = []; await page.goto(APP + "/", { waitUntil: "commit" }); const n0 = await page.evaluate(() => performance.timeOrigin);
  const z = await page.evaluate(() => new Promise((r) => { const t = setInterval(() => { const m = document.querySelector(".macontent"); if (m && m.textContent.length > 150 && !document.querySelector(".boot,#boot0")) { clearInterval(t); requestAnimationFrame(() => setTimeout(() => r(performance.now()), 0)); } }, 50); setTimeout(() => r(-1), 60000); }));
  await warte(6000); const s = (l) => Math.round(l.reduce((a, x) => a + x[2], 0) / 1024), m = await page.evaluate(() => ({ app: Math.round(window.__m.app), lt: window.__m.lt }));
  const lang = m.lt.filter((x) => x[0] < z), r = { heute: Math.round(z), reiter: m.app, vorKo: s(LISTE.filter((x) => x[0] - n0 < z)), alleKo: s(LISTE), dateien: LISTE.length, laengster: Math.max(0, ...lang.map((x) => x[1])), gerechnet: lang.reduce((a, x) => a + x[1], 0) };
  if (hat("spur")) { const z1 = rufe.filter((x) => x.t >= n0).map((x) => [x.t - n0, `${String(x.t - n0).padStart(6)} +${String(x.ms + NETZ).padEnd(5)} ${x.m} ${x.p}${decodeURIComponent(x.q).slice(0, 110)} ${x.n} B`]), z2 = LISTE.map((x) => [x[0] - n0, `${String(x[0] - n0).padStart(6)}        Datei ${x[1]} ${Math.round(x[2] / 1024)} Ko`]), z3 = m.lt.map((x) => [x[0], `${String(x[0]).padStart(6)} █ ${x[1]} ms gerechnet`]);
    console.log([...z1, ...z2, ...z3, [z, `${String(Math.round(z)).padStart(6)} ★ Heute da`]].sort((x, y) => x[0] - y[0]).filter((x) => x[0] < z + 1500).map((x) => x[1]).join("\n")); }
  console.log(`${wie} ${n}: Reiter ${r.reiter} ms · Heute da ${r.heute} ms · davor ${r.vorKo} Ko gz, insgesamt ${r.alleKo} Ko, ${r.dateien} Dateien · Rechenblöcke ${r.gerechnet} ms, längster ${r.laengster} ms`); return r; };
const mitte = (l, k) => l.map((x) => x[k]).sort((a, b) => a - b)[Math.floor(l.length / 2)], kalt = [], warm = [];
for (let i = 0; i < MAL; i++) kalt.push(await einmal("kalt", i + 1));
await cdp.send("Network.setCacheDisabled", { cacheDisabled: false }); const W = +arg("warm", 3); if (W) { await page.goto(APP + "/", { waitUntil: "commit" }); await warte(15000); } for (let i = 0; i < W; i++) warm.push(await einmal("warm", i + 1));
console.log(`MITTE erste Öffnung ${mitte(kalt, "heute")} ms (Reiter ${mitte(kalt, "reiter")} ms, ${mitte(kalt, "vorKo")} Ko)${W ? ` · Wiederöffnen ${mitte(warm, "heute")} ms` : ""} · Fehler ${fehler.length}${fehler.length ? " " + fehler.slice(0, 3).join(" | ") : ""}`);
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ kalt, warm, fehler })); if (arg("bild")) await page.screenshot({ path: arg("bild") }); await browser.close(); process.exit(0);
