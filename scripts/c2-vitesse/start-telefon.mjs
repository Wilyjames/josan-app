// ============================================================
//  C2-VITESSE (23.12.2026) — le démarrage de l'app au TÉLÉPHONE, processeur freiné : ouverture → Lage complète → N secondes sans rien toucher.
//  Monde de banc PGlite (données INVENTÉES), clés de la prod, build factice (scripts/planspiel-fassung/host-bank.mjs --bauen <dist> [--lesbar]).
//  L'hôte d'API est servi par ce programme en https local : aucune requête n'est interceptée par Playwright, le cache du navigateur et le
//  cache de code V8 marchent donc comme en vrai (une route Playwright les coupe).
//    BANK_TMP=<d> node scripts/c2-vitesse/start-telefon.mjs --dist <dist> --karte <tsv> [--breite 360 --hoehe 780 --cpu 4 --netz 60 --mal 3
//      --ruhe 120 --ohne k1,k2 --an k1 --drole chefin --profil --rufe --json f --bild f.png]
//  Trois phases : (a) jusqu'à l'app visible (le voile de chargement est parti), (b) jusqu'aux chiffres de la Lage (les tuiles du Leitstand), (c) après, sans geste. Rien ne sort de 127.0.0.1.
// ============================================================
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http from "node:http"; import https from "node:https"; import { execFileSync } from "node:child_process"; import { createRequire } from "node:module";
import { chromium } from "playwright";
import { KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs"; import { PgRest } from "../r33/boot-bank/pgrest.mjs"; import { kartelesen, weltHolen } from "../planspiel-abnahme-1222/bank.mjs";
const { WebSocketServer } = createRequire(import.meta.url)("ws");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, hat = (n) => process.argv.includes("--" + n), liste = (n) => String(arg(n, "")).split(",").filter(Boolean);
const DIST = path.resolve(arg("dist")), CPU = +arg("cpu", 4), NETZ = +arg("netz", 60), RUHE = +arg("ruhe", 0), MAL = +arg("mal", 3), warte = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".wasm": "application/wasm", ".webp": "image/webp" };
const statisch = http.createServer((q, a) => {
  const pfad = decodeURIComponent(new URL(q.url, "http://x").pathname); let f = path.join(DIST, pfad); if (f !== DIST && fs.existsSync(path.join(f, "index.html"))) f = path.join(f, "index.html");
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  a.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-length": fs.statSync(f).size, "last-modified": fs.statSync(f).mtime.toUTCString(), "cache-control": pfad.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache" }); fs.createReadStream(f).pipe(a);
}); await new Promise((r) => statisch.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${statisch.address().port}`;
const db = await weltHolen(); { const w = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value, k = { ...w, ...kartelesen(arg("karte")), verlauf: "tables" }; for (const x of liste("an")) k[x] = "an"; for (const x of liste("ohne")) delete k[x]; await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); console.log(`${Object.keys(k).length} Schalter`); }
// --tank N : N demandes de carburant inventées (copies de celles du monde), réparties sur les jours passés
if (+arg("tank", 0)) { const z = (await db.query("select value from public.app_state where key = 'state:fuelreq'")).rows[0], roh = typeof z.value === "string", w = roh ? JSON.parse(z.value) : z.value, a = w.anfragen;
  w.anfragen = [...a, ...Array.from({ length: +arg("tank") }, (_, i) => { const v = a[i % a.length], id = `tank-${i}`, j = (d) => (d ? new Date(Date.parse(d) - (1 + Math.floor(i / 6)) * 864e5).toISOString() : d); return { ...v, id, clientRequestId: id, createdAt: j(v.createdAt) }; })];
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:fuelreq'", [roh ? JSON.stringify(w) : w]); console.log(`${w.anfragen.length} Tankanfragen`); }
const zert = fs.mkdtempSync(path.join(os.tmpdir(), "start-z-")); execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=bank.supabase.co", "-addext", "subjectAltName=DNS:bank.supabase.co", "-keyout", `${zert}/k`, "-out", `${zert}/c`], { stdio: "ignore" });
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))); let rufe = [], offen = 0, letzte = 0;
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*, authorization, apikey, content-type, prefer, x-client-info, range, accept-profile, content-profile, x-supabase-api-version, if-none-match, range-unit", "access-control-allow-methods": "*, GET, POST, PATCH, PUT, DELETE, HEAD", "access-control-expose-headers": "*, content-range, etag", "access-control-max-age": "7200" };
const api = https.createServer({ key: fs.readFileSync(`${zert}/k`), cert: fs.readFileSync(`${zert}/c`) }, async (q, a) => {
  if (q.method === "OPTIONS") { a.writeHead(200, CORS); return a.end(); }
  const teile = []; try { for await (const t of q) teile.push(t); } catch { return; /* la page a été quittée */ } const body = teile.length ? Buffer.concat(teile).toString("utf8") : null, t = Date.now(), url = "https://bank.supabase.co" + q.url, r = { t, m: q.method, p: new URL(url).pathname, q: new URL(url).search, b: (body || "").slice(0, 300), ms: 0, n: 0 }; rufe.push(r); offen++; letzte = Date.now();
  await warte(NETZ); let x; try { x = await rest.behandeln({ method: q.method, url, headers: q.headers, body }); } catch (e) { x = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
  offen--; letzte = Date.now(); r.ms = Date.now() - t - NETZ; r.s = x.status; r.n = String(x.body || "").length; a.writeHead(x.status, { "content-type": "application/json", ...(x.headers || {}), ...CORS }); a.end(x.body || "");
});
fs.rmSync(zert, { recursive: true }); await new Promise((r) => api.listen(0, "127.0.0.1", r));
new WebSocketServer({ server: api }).on("connection", (ws) => ws.on("message", (roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; } const arr = Array.isArray(m), [jr, ref, topic, event, pl] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
  if (event === "phx_join") antwort({ postgres_changes: ((pl && pl.config && pl.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else if (["heartbeat", "access_token", "phx_leave"].includes(event)) antwort({}); }));
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--no-proxy-server", `--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1, MAP bank.supabase.co 127.0.0.1:${api.address().port}, MAP * ~NOTFOUND , EXCLUDE 127.0.0.1`] });
const breite = +arg("breite", 360), mobil = breite <= 820;
const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: breite, height: +arg("hoehe", 780) }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: mobil, isMobile: mobil });
// --wer f : qui lance chaque demande (pile d'appels, build lisible : --minify false)
if (hat("wer")) await ctx.addInitScript(() => { Error.stackTraceLimit = 60; window.__wer = []; const f = window.fetch; window.fetch = function (u, o) { const url = String((u && u.url) || u); window.__wer.push({ t: Math.round(performance.now()), url: url.replace(/^https?:\/\/[^/]+/, "").slice(0, 300), b: String((o && o.body) || "").slice(0, 300), s: new Error().stack.split("\n").slice(2).map((x) => x.trim().replace(/^at /, "").replace(/\(?https?:\/\/[^)]*\/assets\/([^)]*)\)?/, "$1")).slice(0, 40) }); return f.apply(this, arguments); }; });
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
const konto = KONTEN.find((k) => k.drole === arg("drole", "chefin"));
await page.goto(APP + "/lage", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 90000 });
if (konto.drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await warte(200); }
await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT); await page.evaluate(() => document.querySelector("form button[type=submit]").click()); await page.waitForSelector("nav", { timeout: 60000 }).catch(async (e) => { await page.screenshot({ path: arg("bild", "start-rot.png") }); console.log(rufe.slice(-12).map((r) => `${r.m} ${r.p} ${r.s} ${r.ms}`).join("\n"), fehler, await page.evaluate(() => document.body.innerText.slice(0, 500))); throw e; }); await still(40000, 4000);
const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
// la machine du banc n'a pas toujours la même force : un même calcul, chronométré, pour comparer deux séries
const takt = () => page.evaluate(() => { const z = []; for (let k = 0; k < 3; k++) { const a = performance.now(); let x = 0; for (let i = 0; i < 6e6; i++) x = (x * 31 + i) % 1000003; z.push(performance.now() - a + x * 0); } return Math.round(Math.min(...z)); });
console.log(`Takt der Maschine: ${await takt()} ms`);
const auswerten = (profile, t0) => (von, bis) => {   // t0 : l'instant (µs) du début de la navigation ; von/bis en ms de page
  const N = new Map(profile.nodes.map((n) => [n.id, n])), E = new Map(profile.nodes.flatMap((n) => (n.children || []).map((c) => [c, n.id]))), selbst = {}, samt = {}, memo = new Map(); let t = profile.startTime, alles = 0;
  const name = (n) => `${n.callFrame.functionName || "(anonym)"} ${n.callFrame.url.split("/").pop().slice(0, 26)}:${n.callFrame.lineNumber}`, kette = (id) => { if (!memo.has(id)) { const s = new Set(); for (let x = id; x; x = E.get(x)) s.add(name(N.get(x))); memo.set(id, s); } return memo.get(id); };
  profile.samples.forEach((id, k) => { const d = (profile.timeDeltas[k] || 0) / 1000; t += profile.timeDeltas[k] || 0; const w = (t - t0) / 1000; if (w < von || w >= bis) return; const n = name(N.get(id)); if (/^\(idle\)/.test(n)) return; alles += d; selbst[n] = (selbst[n] || 0) + d; for (const x of kette(id)) samt[x] = (samt[x] || 0) + d; });
  const top = (o, z) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, z).map(([k, v]) => `${String(Math.round(v)).padStart(7)} ${k}`).join("\n"); return { alles: Math.round(alles), selbst: top(selbst, +arg("zeilen", 30)), samt: top(samt, +arg("zeilen", 30) * 3) };
};
const reihe = []; for (let i = 0; i < MAL; i++) {
  rufe = []; const letzter = i === MAL - 1, prof = hat("profil") && letzter; if (prof) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 1000 }); await cdp.send("Profiler.start"); }
  // --spur : ce que le profil du processeur appelle « (program) » — style, mise en page, peinture, lecture du code
  const spur = []; if (hat("spur") && letzter) { cdp.on("Tracing.dataCollected", (x) => spur.push(...x.value)); await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.invalidationTracking", "blink.user_timing", "v8", "disabled-by-default-v8.compile", "toplevel"], excludedCategories: ["*"] } }); }
  if (hat("film") && letzter) { fs.rmSync(arg("film"), { recursive: true, force: true }); fs.mkdirSync(arg("film"), { recursive: true }); cdp.on("Page.screencastFrame", (f) => { fs.writeFileSync(path.join(arg("film"), String(Math.round(f.metadata.timestamp * 1000)) + ".jpg"), Buffer.from(f.data, "base64")); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => 0); }); await cdp.send("Page.startScreencast", { format: "jpeg", quality: 60, everyNthFrame: 1 }); }
  const los = Date.now(); await page.goto(APP + "/lage", { waitUntil: "commit" }); const null0 = await page.evaluate(() => performance.timeOrigin); await page.waitForFunction(() => window.__m && window.__m.zahlen, null, { timeout: 90000, polling: 500 }).catch(() => 0);   // sans waitForSelector : il interroge à chaque image et coûte à la page await warte(3000); await still(60000, 2500); await warte(1500);
  if (hat("film") && letzter) { await cdp.send("Page.stopScreencast"); for (const f of fs.readdirSync(arg("film"))) fs.renameSync(path.join(arg("film"), f), path.join(arg("film"), String(Math.round(parseInt(f) - null0)).padStart(6, "0") + ".jpg")); }
  const ende1 = await page.evaluate(() => performance.now()); if (letzter && RUHE) await warte(RUHE * 1000);
  const m = await page.evaluate(() => ({ ...window.__m, txt: null, ende: performance.now(), fcp: (performance.getEntriesByName("first-contentful-paint")[0] || {}).startTime, marken: performance.getEntriesByType("measure").concat(performance.getEntriesByType("mark")).map((x) => [x.name, Math.round(x.startTime), Math.round(x.duration)]).slice(0, 80) }));
  // « Lage avec chiffres » : la dernière fois que le texte de l'écran a changé de plus de 2 % pendant la première phase calme
  const b = m.bilder.filter((x) => x[0] < ende1); const lang = b.length ? b.at(-1)[1] : 0; const voll = b.find((x, k) => b.slice(k).every((y) => Math.abs(y[1] - lang) <= Math.max(12, lang * .03))); m.voll = voll ? voll[0] : null; const T = (r) => Math.round(r.t - null0);
  const je = (von, bis) => rufe.filter((r) => T(r) >= von && T(r) < bis), lt = (von, bis) => m.lt.filter((x) => x[0] >= von && x[0] < bis), sum = (l) => l.reduce((a, x) => a + x[1], 0);
  const R = Math.round, z = { sicht: R(m.sicht), zahlen: R(m.zahlen || 1e6), voll: m.voll, rufeA: je(-1e9, m.sicht).length, rufeB: je(m.sicht, m.zahlen).length, ltA: sum(lt(0, m.sicht)), ltB: sum(lt(m.sicht, m.zahlen)) }; reihe.push(z);
  console.log(`Lauf ${i + 1}: erstes Bild ${R(m.fcp)} · App sichtbar ${z.sicht} · Lage mit Zahlen ${z.zahlen} · Text steht ${z.voll} ms · Anfragen ${z.rufeA}+${z.rufeB}, bis ruhig ${je(-1e9, ende1).length} · lange Aufgaben ${z.ltA}+${z.ltB} ms`);
  if (letzter && hat("wer")) fs.writeFileSync(arg("wer"), JSON.stringify(await page.evaluate(() => window.__wer)));
  if (letzter && hat("spur")) { const fertig = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await fertig; fs.writeFileSync(arg("spur"), JSON.stringify({ spur, app: m.sicht, voll: m.zahlen, bilder: b })); }
  if (letzter) {
    const c = lt(m.zahlen, m.ende); console.log(`danach (${Math.round((m.ende - m.zahlen) / 1000)} s): ${rufe.filter((r) => T(r) >= m.zahlen).length} Anfragen, ${c.length} lange Aufgaben, Summe ${sum(c)} ms, über 200 ms: ${c.filter((x) => x[1] > 200).map((x) => `${x[0]}+${x[1]}`).join(" ") || "keine"}`);
    console.log("lange Aufgaben bis zu den Zahlen: " + lt(0, m.zahlen).filter((x) => x[1] > 100).map((x) => `${x[0]}+${x[1]}`).join(" "));
    if (hat("marken")) console.log(m.marken.map((x) => x.join(" ")).join("\n"));
    if (hat("rufe")) for (const r of rufe) console.log(`${String(T(r)).padStart(7)} ${r.m} ${r.p.replace("/rest/v1", "")}${decodeURIComponent(r.q).slice(0, 150)} ${r.m === "GET" ? "" : r.b.slice(0, 110)} · ${r.ms} ms · ${Math.round(r.n / 1024)} KB · ${r.s}`);
    if (prof) { const { profile } = await cdp.send("Profiler.stop"); const p0 = profile.startTime + (null0 - los) * 1000, A = auswerten(profile, p0); for (const [n, von, bis] of [["a) bis die App sichtbar ist", -1e9, m.sicht], ["b) bis zu den Zahlen der Lage", m.sicht, m.zahlen], ["c) danach", m.zahlen, 1e12]]) { const x = A(von, bis); console.log(`\n=== ${n}: ${x.alles} ms\n--- selbst\n${x.selbst}\n--- samt\n${x.samt}`); } if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ profile, p0, m, rufe, null0 })); }
    if (arg("danach")) await (await import(path.resolve(arg("danach")))).default(page, cdp);   // une étude à la fin, page ouverte
    if (arg("bild")) await page.screenshot({ path: arg("bild") });
  }
}
const med = (k) => reihe.map((x) => x[k]).sort((a, b) => a - b)[Math.floor(reihe.length / 2)]; console.log(`\nMITTE von ${MAL}: App sichtbar ${med("sicht")} · Lage mit Zahlen ${med("zahlen")} · Text steht ${med("voll")} ms · Fehler: ${fehler.slice(0, 3).join(" | ") || "keine"}`);
await browser.close(); process.exit(0);
