// ============================================================
//  C2-VITESSE (22.12.2026, compte 2) — banc Chromium : démarrage et écran Lage de l'app montée.
//  Build local (adresses factices) + monde de banc PGlite (scripts/r33/boot-bank/welt.mjs grossi par ./gross.mjs, données
//  INVENTÉES) + double PostgREST (scripts/r33/boot-bank/pgrest.mjs). read_from = le monde + les clés --cles (« an »)
//  + --an k1,k2 ; --ohne k1,k2 absentes.
//  Par cas (profil × largeur × fuseau) : JS/CSS chargés (octets bruts, du disque) avant la connexion et jusqu'à la Lage
//  calme ; appels au double (méthode, chemin, rpc, début/fin relatifs au clic « connexion », temps serveur) ; appels en
//  DOUBLE (même méthode + adresse + corps) ; cascade (profondeur : un appel qui part après la fin d'un autre, à < 30 ms).
//  Rend « ERGEBNIS {json} » ; --json <fichier> : tout le détail.
//  node scripts/c2-vitesse/app.mjs --dist <dist> --cles <liste> [--an …] [--rollen chefin] [--breiten 390,1280] [--tz UTC,Europe/Berlin] [--laeufe 1]
//  Aucun réseau hors 127.0.0.1 ; aucun vrai nom, aucun montant.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import zlib from "node:zlib";
const GZ = new Map();
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { weltGross } from "./gross.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const liste = (n, d) => String(arg(n, d) || "").split(",").map((x) => x.trim()).filter(Boolean);
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", "dist"));
const ROLLEN = liste("rollen", "chefin");
const BREITEN = liste("breiten", "390,1280").map(Number);
const ZONEN = liste("tz", "UTC,Europe/Berlin");
const LAEUFE = Number(arg("laeufe", 1));
const ANS = liste("an", ""), OHNE = liste("ohne", "");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf", ".mjs": "text/javascript" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  // gzip comme la prod (--roh : sans compression) ; tampons gardés en mémoire
  if (!process.argv.includes("--roh") && /gzip/.test(req.headers["accept-encoding"] || "") && /\.(js|css|html|json|svg|mjs|wasm)$/.test(f)) {
    let z = GZ.get(f); if (!z) { z = zlib.gzipSync(fs.readFileSync(f), { level: 6 }); GZ.set(f, z); }
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip" }); res.end(z); return;
  }
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
console.error("[gross] " + JSON.stringify((await weltGross(db, 1)).n));
const cles = !arg("cles") ? [] : fs.readFileSync(path.resolve(arg("cles")), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#"));
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
for (const k of [...cles, ...ANS]) rf[k] = "an";
for (const k of OHNE) delete rf[k];
await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(rf)]);
console.error(`[read_from] ${Object.keys(rf).length} clés ; an : ${ANS.join(" ") || "—"} ; absentes : ${OHNE.join(" ") || "—"}`);
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const groesse = (url) => { try { const f = path.join(DIST, decodeURIComponent(new URL(url).pathname)); return fs.statSync(f).size; } catch { return 0; } };
const kurzUrl = (u) => { const x = new URL(u); const rpc = x.pathname.match(/\/rpc\/([^/?]+)/); return rpc ? "rpc:" + rpc[1] : x.pathname.replace(/^\/rest\/v1\//, "rest:").replace(/^\/auth\/v1\//, "auth:").replace(/^\/storage\/v1\//, "storage:") + (x.searchParams.get("key") ? "?key=" + x.searchParams.get("key") : x.searchParams.get("key") === null && x.search ? "?" + [...x.searchParams.keys()].slice(0, 3).join("&") : ""); };

async function fall(drole, breite, tz) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const tel = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: tel ? 844 : 900 }, serviceWorkers: "block", reducedMotion: "reduce", deviceScaleFactor: 1, isMobile: tel, hasTouch: tel, timezoneId: tz, locale: "de-DE" });
  const page = await ctx.newPage();
  const fehler = [], wer = {};
  if (arg("initiator")) {   // qui demande chaque .js (pile d'appel, CDP)
    const cdp = await ctx.newCDPSession(page); await cdp.send("Network.enable");
    cdp.on("Network.requestWillBeSent", (e) => { if (!/\.js$/.test(e.request.url)) return; const st = e.initiator && e.initiator.stack;
      const fr = []; for (let s0 = st; s0 && fr.length < 6; s0 = s0.parent) for (const f of s0.callFrames || []) if (fr.length < 6) fr.push(`${f.functionName || "?"}@${f.url.split("/").pop()}:${f.lineNumber}:${f.columnNumber}`);
      wer[new URL(e.request.url).pathname] = (e.initiator.type || "") + " " + (e.initiator.url ? e.initiator.url.split("/").pop() : "") + " " + fr.join(" < "); });
  }
  if (arg("drossel")) {   // --drossel cpu,kbit,rtt : téléphone simulé (CDP), ex. 4,9000,60
    const [cpu, kbit, rtt] = String(arg("drossel")).split(",").map(Number);
    const c2 = await ctx.newCDPSession(page); await c2.send("Emulation.setCPUThrottlingRate", { rate: cpu || 1 });
    await c2.send("Network.enable"); await c2.send("Network.emulateNetworkConditions", { offline: false, latency: rtt || 0, downloadThroughput: (kbit || 0) * 128, uploadThroughput: (kbit || 0) * 128 });
  }
  page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 160)));
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  let T0 = performance.now(), imFlug = 0, letzte = performance.now(), phase = "vor";
  const assets = [], rufe = [];
  await ctx.route("**/*", async (route) => {
    const rq = route.request(); const url = rq.url();
    if (url.startsWith(APP.slice(0, -1))) {
      if (/\.(js|css|wasm)$/.test(new URL(url).pathname)) assets.push({ phase, url: new URL(url).pathname, bytes: groesse(url), t: Math.round(performance.now() - T0) });
      letzte = performance.now(); return route.continue();
    }
    if (!url.startsWith(FAKE)) return route.abort();
    imFlug++;
    const r = { phase, m: rq.method(), u: kurzUrl(url), voll: url, body: rq.postData() || "", start: Math.round(performance.now() - T0) };
    rufe.push(r);
    const s0 = performance.now(); let a;
    try { a = await rest.behandeln({ method: rq.method(), url, headers: rq.headers(), body: rq.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    r.server = Math.round(performance.now() - s0);   // PGlite sert un appel à la fois : attente comprise
    r.status = a.status; r.bytes = (a.body || "").length;
    await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    r.ende = Math.round(performance.now() - T0);
    imFlug--; letzte = performance.now();
  });
  const ruhe = async (stille = 1500, max = 30000) => { const ende = performance.now() + max; await warten(200);
    while (performance.now() < ende) { if (!imFlug && performance.now() - letzte > stille) return; await warten(50); } };
  T0 = performance.now();
  await page.goto(APP + "lage", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  const tLogin = Math.round(performance.now() - T0);
  await ruhe(800, 10000);
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  phase = "nach"; const T1 = performance.now();
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  try { await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 120000 }); }
  catch (e) { if (arg("bild")) await page.screenshot({ path: arg("bild") }); console.error("[offen] " + rufe.filter((r) => r.ende === undefined).map((r) => r.u).join(" ")); throw e; }
  const tDrin = Math.round(performance.now() - T1);
  try { await page.waitForSelector('[data-anker="lage.schirm"]', { state: "attached", timeout: 60000 }); }
  catch (e) { if (arg("bild")) await page.screenshot({ path: arg("bild") }); console.error("[pfad] " + await page.evaluate(() => location.pathname + " " + document.body.innerText.slice(0, 300).replace(/\s+/g, " "))); throw e; }
  const tLage = Math.round(performance.now() - T1);
  await ruhe(3000, 90000);
  const tRuhe = Math.round(letzte - T1);
  await ctx.close();
  // relatif au clic
  const off = Math.round(T1 - T0);
  for (const r of rufe) { r.start -= off; r.ende -= off; }
  for (const a of assets) a.t -= off;
  const nach = rufe.filter((r) => r.phase === "nach");
  const schluessel = (r) => r.m + " " + r.voll + " " + r.body;
  const zaehl = new Map(); for (const r of nach) zaehl.set(schluessel(r), (zaehl.get(schluessel(r)) || 0) + 1);
  const doppelt = [...zaehl.entries()].filter(([, n]) => n > 1).map(([k, n]) => ({ n, was: k.slice(0, 200).replace(FAKE, "") }));
  // cascade : profondeur = 1 + max(profondeur d'un appel fini < 30 ms avant mon départ)
  const sortiert = [...nach].sort((a, b) => a.start - b.start);
  for (const r of sortiert) { const vor = sortiert.filter((x) => x !== r && x.ende <= r.start && r.start - x.ende < 30); r.tiefe = 1 + Math.max(0, ...vor.map((x) => x.tiefe || 1)); }
  const proName = {}; for (const r of nach) { const k = r.u; proName[k] = proName[k] || { n: 0, server: 0 }; proName[k].n++; proName[k].server += r.server || 0; }
  const js = (ph) => assets.filter((a) => a.phase === ph && a.url.endsWith(".js"));
  return {
    tLogin, tDrin, tLage, tRuhe, fehler, wer,
    vorJs: { n: js("vor").length, bytes: js("vor").reduce((s, a) => s + a.bytes, 0), liste: js("vor").map((a) => `${a.url} ${a.bytes}`) },
    nachJsBisLage: { n: js("nach").filter((a) => a.t <= tLage).length, bytes: js("nach").filter((a) => a.t <= tLage).reduce((s, a) => s + a.bytes, 0) },
    nachJs: { n: js("nach").length, bytes: js("nach").reduce((s, a) => s + a.bytes, 0), liste: js("nach").map((a) => `${a.t} ${a.url} ${a.bytes}`) },
    vorRufe: rufe.filter((r) => r.phase === "vor").length,
    rufe: nach.length, rufeBisLage: nach.filter((r) => r.start <= tLage).length, serverSumme: nach.reduce((s, r) => s + (r.server || 0), 0),
    tiefe: Math.max(0, ...nach.map((r) => r.tiefe || 0)), doppelt, doppeltZahl: doppelt.reduce((s, d) => s + d.n - 1, 0),
    proName: Object.entries(proName).sort((a, b) => b[1].server - a[1].server).map(([k, v]) => `${k} ×${v.n} ${v.server}ms`),
    detail: nach.map((r) => `${r.start}-${r.ende} t${r.tiefe} ${r.m} ${r.u} s${r.server} ${r.status} ${r.bytes}B`),
  };
}

const aus = {};
for (const r of ROLLEN) for (const b of BREITEN) for (const tz of ZONEN) for (let l = 0; l < LAEUFE; l++) {
  const k = `${r}|${b}|${tz}|${l}`; aus[k] = await fall(r, b, tz);
  const x = aus[k];
  console.error(`[${k}] login ${x.tLogin} ms ; drin ${x.tDrin} ms ; Lage ${x.tLage} ms ; calme ${x.tRuhe} ms ; JS avant ${x.vorJs.n}/${(x.vorJs.bytes / 1e6).toFixed(2)} Mo, après ${x.nachJs.n}/${(x.nachJs.bytes / 1e6).toFixed(2)} Mo ; appels ${x.rufe} (avant Lage ${x.rufeBisLage}), doubles ${x.doppeltZahl}, cascade ${x.tiefe}, serveur Σ ${x.serverSumme} ms ; err ${x.fehler.length}`);
}
await browser.close(); server.close();
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1));
console.log("ERGEBNIS " + JSON.stringify(Object.fromEntries(Object.entries(aus).map(([k, x]) => [k, { tLage: x.tLage, tRuhe: x.tRuhe, vorJs: x.vorJs.bytes, nachJs: x.nachJs.bytes, rufe: x.rufe, doppelt: x.doppeltZahl, tiefe: x.tiefe, fehler: x.fehler.length }]))));
process.exit(0);
