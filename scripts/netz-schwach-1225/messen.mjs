// ============================================================
//  A5 · 25.12.2026 — DIE APP AN EINER SCHWACHEN LEITUNG (Beschwerde des Chefs, 16:39). Erster Besuch, nichts im Speicher : Seite → Anmeldung → nutzbarer Schirm ;
//  geladene Bytes nach 60 s und in den 60 s danach ; drei Tipps auf Schirme, die ihren Code erst holen : wann bewegt sich etwas, wann ist der Schirm da ; dann einmal neu laden.
//  Erfundene Daten (PGlite), nichts verlässt 127.0.0.1. HTTP/2 und gzip wie im Betrieb, eine Leitung für alles (leitung.mjs).
//    BANK_TMP=<d> node scripts/netz-schwach-1225/messen.mjs --dist <dist> --karte <tsv> [--drole chefin|mitarbeiter --breite 1440 --kbit 400 --ms 400 --cpu 1 --sw --typ 3G --bild f.png --json f]
// ============================================================
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http2 from "node:http2"; import { gzipSync } from "node:zlib"; import { Worker } from "node:worker_threads"; import { execFileSync } from "node:child_process"; import { createRequire } from "node:module";
import { chromium } from "playwright";
import { KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs"; import { PgRest } from "../r33/boot-bank/pgrest.mjs"; import { kartelesen, weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const { WebSocketServer } = createRequire(import.meta.url)("ws");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, hat = (n) => process.argv.includes("--" + n), warte = (ms) => new Promise((r) => setTimeout(r, ms));
const DROLE = arg("drole", "chefin"), MA = DROLE === "mitarbeiter", BREITE = +arg("breite", MA ? 390 : 1440), GEDULD = +arg("geduld", 240) * 1000;
const db = await weltHolen(); { const w = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value; const an = Object.fromEntries(String(arg("an", "")).split(",").filter(Boolean).map((k) => [k, "an"])); await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...w, ...kartelesen(arg("karte")), ...an, verlauf: "tables" })]); }
const zert = fs.mkdtempSync(path.join(os.tmpdir(), "netz-z-")); execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=bank.supabase.co", "-addext", "subjectAltName=DNS:bank.supabase.co,DNS:bank.staging.localhost", "-keyout", `${zert}/k`, "-out", `${zert}/c`], { stdio: "ignore" });
const spki = execFileSync("sh", ["-c", `openssl x509 -in ${zert}/c -pubkey -noout | openssl pkey -pubin -outform der | openssl dgst -sha256 -binary | base64`]).toString().trim();   // so gilt das Zertifikat als echt : bei « ignorierten » Fehlern hebt Chromium nichts im Speicher auf
const key = fs.readFileSync(`${zert}/k`), cert = fs.readFileSync(`${zert}/c`); fs.rmSync(zert, { recursive: true });
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))), rufe = [];
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*, authorization, apikey, content-type, prefer, x-client-info, range, accept-profile, content-profile, x-supabase-api-version, if-none-match, range-unit", "access-control-allow-methods": "*, GET, POST, PATCH, PUT, DELETE, HEAD", "access-control-expose-headers": "*, content-range, etag", "access-control-max-age": "7200" };
const api = http2.createSecureServer({ key, cert, allowHTTP1: true }, async (q, a) => {
  if (q.method === "OPTIONS") { a.writeHead(200, CORS); return a.end(); }
  const teile = []; try { for await (const t of q) teile.push(t); } catch { return; } const body = teile.length ? Buffer.concat(teile).toString("utf8") : null, url = "https://bank.supabase.co" + q.url; let x;
  const headers = Object.fromEntries(Object.entries(q.headers).filter(([k]) => !k.startsWith(":")));
  try { x = await rest.behandeln({ method: q.method, url, headers, body }); } catch (e) { x = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
  const n = String(x.body || ""), k = n.length > 1000 ? gzipSync(n) : n; rufe.push([Date.now(), new URL(url).pathname, x.status, k.length]); if (a.destroyed) return;
  a.writeHead(x.status, { "content-type": "application/json", ...(x.headers || {}), ...(n.length > 1000 ? { "content-encoding": "gzip" } : {}), ...CORS }); a.end(k);
});
await new Promise((r) => api.listen(0, "127.0.0.1", r));
new WebSocketServer({ server: api }).on("connection", (ws) => ws.on("message", (roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; } const arr = Array.isArray(m), [jr, ref, topic, event, pl] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  if (event === "phx_join") antwort({ postgres_changes: ((pl && pl.config && pl.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else if (["heartbeat", "access_token", "phx_leave"].includes(event)) antwort({}); }));
const L = new Worker(new URL("./leitung.mjs", import.meta.url), { workerData: { dist: path.resolve(arg("dist")), key: String(key), cert: String(cert), api: api.address().port, kbit: +arg("kbit", 400), ms: +arg("ms", 400) } });
L.on("error", (e) => { console.error("Leitung", e); process.exit(2); }); const ports = await new Promise((r) => L.once("message", r)), stand = () => new Promise((r) => { L.once("message", r); L.postMessage("stand"); });
const APP = `https://bank.staging.localhost:${ports.app}`;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--no-proxy-server", `--ignore-certificate-errors-spki-list=${spki}`, ...(arg("typ") ? [`--force-effective-connection-type=${arg("typ")}`] : []), `--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1, MAP bank.supabase.co 127.0.0.1:${ports.api}, MAP * ~NOTFOUND , EXCLUDE 127.0.0.1`] });
const ctx = await browser.newContext({ viewport: { width: BREITE, height: 850 }, serviceWorkers: hat("sw") ? "allow" : "block", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: BREITE < 800, isMobile: BREITE < 800 });
const page = await ctx.newPage(), fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 140))); const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: +arg("cpu", 1) });
const netz = []; page.on("request", (q) => { if (!q.url().startsWith(APP)) netz.push([q, Date.now(), null, ""]); }); for (const e of ["requestfinished", "requestfailed"]) page.on(e, (q) => { const x = netz.find((y) => y[0] === q); if (x) { x[2] = Date.now(); x[3] = (q.failure() || {}).errorText || ""; } });
const konto = KONTEN.find((k) => k.drole === DROLE), t0 = Date.now(), s = (t) => (t == null ? "nie" : ((t - t0) / 1000).toFixed(1) + " s"), erg = { drole: DROLE, dist: path.basename(arg("dist")) }; L.postMessage("null");
const bis = async (fn, max = GEDULD, a) => { const e = Date.now() + max; while (Date.now() < e) { try { if (await page.evaluate(fn, a)) return Date.now(); } catch { /* die Seite wechselt gerade */ } await warte(100); } return null; };
const DA = MA ? () => { const m = document.querySelector(".macontent"); return !!m && m.textContent.length > 150 && !document.querySelector(".boot,#boot0"); } : () => !!document.querySelector('[data-anker="lage.schirm"] .zls-kacheln') && !document.querySelector(".boot,#boot0");
await page.goto(APP + (MA ? "/" : "/lage"), { waitUntil: "commit", timeout: GEDULD }); erg.anmeldung = await bis(() => !!document.querySelector("input[type=email]"));
if (!MA) await page.getByText("Disposition", { exact: true }).first().click({ timeout: 5000 }).catch(() => {});
await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT); erg.gesendet = Date.now(); await page.evaluate(() => document.querySelector("form button[type=submit]").click());
erg.nutzbar = await bis(DA); if (hat("netz") && !erg.nutzbar) { for (const [q, a, b, f] of netz.slice(0, 40)) console.log("   ", s(a), b ? `${b - a} ms` : "offen", f, q.method(), q.url().slice(0, 110)); process.exit(1); } if (arg("bild")) await page.screenshot({ path: arg("bild") });
// ---- die Tipps : ein Schirm, dessen Code noch fehlt
const ziele = arg("ziele", MA ? "Team,Tank,Material" : "Fahrgemeinschaft,Unterkunft,Projekte").split(","); erg.tipps = [];
for (const [i, wort] of ziele.entries()) {
  const soll = (erg.nutzbar || Date.now()) + [15000, 35000, 60000][i]; if (Date.now() < soll) await warte(soll - Date.now());
  const r = await page.evaluate((w) => { const k = [...document.querySelectorAll(".side button, .tabbar button, nav button")].find((b) => b.textContent.trim().replace(/\d+$/, "").trim().startsWith(w)); if (!k) return [...document.querySelectorAll(".side button, .tabbar button, nav button")].map((b) => b.textContent.trim()).slice(0, 60);
    const m = document.querySelector(".macontent, main") || document.body; window.__alt = m.innerText; window.__neu = null; const a = performance.now(); const b = new MutationObserver(() => { requestAnimationFrame(() => { window.__neu = window.__neu || performance.now() - a; }); b.disconnect(); }); b.observe(document.body, { childList: true, subtree: true, attributes: true }); k.click(); return null; }, wort);
  if (r) { console.log(`„${wort}“ fehlt : ${r.join(" | ").slice(0, 900)}`); continue; }
  const an = Date.now(), da = await bis(() => { const m = document.querySelector(".macontent, main") || document.body, t = m.innerText; if (t === window.__alt || t.length < 120 || document.querySelector('[data-testid="faul-laedt"], .faul-laedt, .lade-wache')) return false; const g = window.__reif; window.__reif = t.length; return g === t.length; }, 90000);
  erg.tipps.push({ wort, bewegt: await page.evaluate(() => window.__neu && Math.round(window.__neu)), da: da && da - an }); if (arg("bild")) await page.screenshot({ path: arg("bild").replace(".png", `-${i}.png`) });
}
// ---- danach neu laden, wie ein Mensch, der nicht mehr wartet
const zwischen = await stand(), an = Date.now(); await page.reload({ waitUntil: "commit", timeout: 90000 }).then(() => { erg.neuAntwort = Date.now() - an; }, () => { erg.neuAntwort = null; }); erg.neuDa = await bis(DA, 120000).then((t) => t && t - an);
const beiT = (t) => { const x = zwischen.kurve.filter((k) => k[0] <= t).at(-1); return x ? Math.round(x[1] / 1024) : 0; }, dauer = zwischen.dateien.filter((d) => erg.nutzbar && d.t > erg.nutzbar);
erg.ko60 = beiT(t0 + 60000); erg.koNutzbar = erg.nutzbar && beiT(erg.nutzbar); erg.koDanach60 = erg.nutzbar && beiT(erg.nutzbar + 60000) - erg.koNutzbar; erg.nachher = { n: dauer.length, ko: Math.round(dauer.reduce((a, d) => a + d.n, 0) / 1024) };
console.log(`${erg.dist} · ${DROLE} · ${arg("kbit", 400)} kbit/s, ${arg("ms", 400)} ms : Anmeldung ${s(erg.anmeldung)} · nutzbar ${s(erg.nutzbar)} (${erg.nutzbar ? ((erg.nutzbar - erg.gesendet) / 1000).toFixed(1) : "—"} s nach dem Anmelden, ${erg.koNutzbar} KB) · in 60 s ${erg.ko60} KB, in den 60 s nach « nutzbar » ${erg.koDanach60} KB · danach verlangt ${erg.nachher.n} Dateien, ${erg.nachher.ko} KB
  Tipps : ${erg.tipps.map((x) => `${x.wort} bewegt ${x.bewegt} ms, da ${x.da == null ? "nie (90 s)" : (x.da / 1000).toFixed(1) + " s"}`).join(" · ")}
  Neu laden : Antwort ${erg.neuAntwort == null ? "keine in 90 s" : erg.neuAntwort + " ms"}, nutzbar ${erg.neuDa == null ? "nie" : (erg.neuDa / 1000).toFixed(1) + " s"} · Fehler ${fehler.length}${fehler.length ? " " + fehler.slice(0, 2).join(" | ") : ""}`);
if (hat("netz")) for (const [q, a, b, f] of netz.slice(0, 60)) console.log("   ", s(a), b ? `${b - a} ms` : "offen", f, q.method(), q.url().slice(24, 110));
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ ...erg, t0, dateien: zwischen.dateien, kurve: zwischen.kurve, rufe }, null, 0)); await browser.close(); process.exit(0);
