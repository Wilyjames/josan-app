#!/usr/bin/env node
// ============================================================
//  HOTFIX 14.12 · LENTEUR — mesure du chargement de la Lage (profil master), build de prod local.
//  Monde : scripts/r33/boot-bank/welt.mjs (PGlite, toutes les migrations du dossier courant) + double PostgREST (pgrest.mjs).
//  Réseau : HTTP/2 (pas de plafond de connexions), chaque appel = temps PGlite réel + --rtt ms. Tout le reste est coupé.
//  Mesure (t0 = clic « Anmelden ») : menu, Lage, « Mein Regelkreis », nombre d'appels, appels en double, concurrence
//  maximale, profondeur de chaîne (vagues séquentielles), cartes squelettes visibles au fil du temps. DONNÉES INVENTÉES.
//    cd <arbre> && node scripts/lenteur/1214/lage-messung.mjs --dist <dir> [--rtt 120] [--schluessel <json>] [--json <sortie>]
//  Le build : env VITE_SUPABASE_URL_STAGING=https://bank.supabase.co (adresse bidon), jamais une adresse réelle.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import zlib from "node:zlib";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const ROOT = process.cwd();
const { weltBauen, KONTEN, PASSWORT } = await import(pathToFileURL(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs")).href);
const { PgRest } = await import(pathToFileURL(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs")).href);
const DIST = path.resolve(arg("dist", "dist"));
const RTT = Number(arg("rtt", 120));
const BW = Number(arg("bw", 2.5e6));
const STATIK_NETZ = arg("statik", "netz") === "netz";   // --statik lokal : fichiers statiques sans délai
const GZ = new Map();   // octets/s par appel (≈ 20 Mbit/s, sans gzip : borne haute)
const DROLE = arg("rolle", "master");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const PROD = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:leitung_bildschirm_1201": "an",
  "zwilling:steuerung_1201": "an", "netz:echt_anwenden_1202": "an", "netz:schutz_liste_1202": "an", "zwilling:leitstand_1201": "an",
  "netz:cockpit_1202": "an", "zwilling:regler_1213": "an", "zwilling:mein_zwilling_1205": "an", "ui:mein_zwilling_premium_1205": "an",
  "ui:ressort_zwilling_1205": "an", "ui:zwilling_menue_oben_1206": "an", "zwilling:q2_konzept_1213": "an", "zwilling:ein_zustand_1213": "an",
  "zwilling:premium_ueberall_1213": "an", "zwilling:profil_regelkreis_1213": "an",
  "zwilling:autopilot_1214": "an", ...Object.fromEntries(["plan", "terrain", "geld", "res", "verw", "komm"].map((d) => [`autopilot:${d}_1214`, "an"])) };
const SCHLUESSEL = arg("schluessel") ? JSON.parse(fs.readFileSync(arg("schluessel"), "utf8")) : PROD;
if (fs.readdirSync(path.join(DIST, "assets")).some((f) => f.endsWith(".js") && /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")))) {
  console.error("le build porte un hôte Supabase réel — arrêt."); process.exit(2); }

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: () => {} });
await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify(SCHLUESSEL)]);
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === DROLE);
const rest = new PgRest(db, nutzer);
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
async function lauf(vorlauf) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  let t0 = 0;
  const jetzt = () => (t0 ? Math.round(performance.now() - t0) : -1);
  const reqs = []; const fremd = []; const statik = [];
  // La base PGlite sérialise : on la sert dans l'ordre d'arrivée, sans compter l'attente de la file comme du réseau.
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) {   // statique : servi ici, délai = RTT + taille gzip / débit (le cache du navigateur est coupé par la route : chaque fichier compte une fois)
      const sp = decodeURIComponent(new URL(url).pathname); let f = path.join(DIST, sp);
      if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
      const roh = fs.readFileSync(f); const gz = GZ.get(f) ?? zlib.gzipSync(roh, { level: 6 }).length; GZ.set(f, gz);
      const st = { s: jetzt(), e: -1, p: sp, gz };
      if (t0) statik.push(st);
      if (STATIK_NETZ) await new Promise((res) => setTimeout(res, RTT + (gz / BW) * 1000));
      st.e = jetzt();
      return route.fulfill({ status: 200, headers: { "content-type": MIME[path.extname(f)] || "application/octet-stream" }, body: roh }).catch(() => {}); }
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    const e = { s: jetzt(), e: -1, m: r.method(), k: "", st: 0, b: 0, db: 0 };
    const u = new URL(url);
    const key = (/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1];
    e.k = u.pathname.replace(/^\/(rest|auth|functions)\/v1\//, "") + (key ? "?key=" + decodeURIComponent(key).slice(0, 60) : "");
    reqs.push(e);
    const d0 = performance.now();
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (x) { antwort = { status: 500, body: JSON.stringify({ message: String(x) }) }; }
    e.db = Math.round(performance.now() - d0);
    e.b = Buffer.byteLength(antwort.body || "");
    await new Promise((res) => setTimeout(res, RTT + (e.b / BW) * 1000));
    e.e = jetzt(); e.st = antwort.status;
    await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body }).catch(() => {});
  });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  const NEU_LADEN = !vorlauf && arg("modus", "neuladen") === "neuladen";   // neuladen : session déjà ouverte, on recharge la page (« le chargement de la page »)
  if (NEU_LADEN) {
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav.side-nav", { timeout: 120000 });
    for (let still = 0, n = -1, bis = performance.now() + 15000; still < 2000 && performance.now() < bis; still += 100) { if (reqs.length !== n || reqs.some((x) => x.e < 0)) { n = reqs.length; still = 0; } await new Promise((r) => setTimeout(r, 100)); }
    reqs.length = 0; statik.length = 0; fremd.length = 0;
    t0 = performance.now();
    await page.reload({ waitUntil: "commit" });
  } else {
    t0 = performance.now();
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  }
  const ev = {}; const skelette = [];
  const ende = performance.now() + Number(arg("max", 40000));
  let stillSeit = 0;
  while (performance.now() < ende) {
    const s = await page.evaluate(() => {
      const t = (document.body && document.body.innerText) || "";
      const sk = [...document.querySelectorAll("[class*=skelett],[class*=skeleton],[class*=Skelett],[aria-busy=true]")].filter((x) => x.getBoundingClientRect().height > 0).map((x) => { const h = x.closest("[data-anker]"); return (h ? h.getAttribute("data-anker") : "?") + "." + String(x.className || "").split(" ")[0]; }).join(",");
      return { nav: !!document.querySelector("nav.side-nav"), lage: !!document.querySelector('[data-anker="lage.schirm"]'), rk: /mein regelkreis/i.test(t) || !!document.querySelector("#zp-rk-titel, .zpr-ueber"), sk, boot: !!document.querySelector(".boot") };
    }).catch(() => null);
    const dt = jetzt();
    if (s) {
      if (s.nav && ev.menue == null) ev.menue = dt;
      if (s.lage && ev.lage == null) ev.lage = dt;
      if (s.rk && ev.regelkreis == null) ev.regelkreis = dt;
      if (!skelette.length || skelette[skelette.length - 1][1] !== s.sk) skelette.push([dt, s.sk]);
    }
    const offen = reqs.some((x) => x.e < 0);
    const letzte = Math.max(0, ...reqs.map((x) => x.e));
    if (ev.lage != null && !offen && dt - Math.max(letzte, ev.regelkreis ?? ev.lage) > 3000) { if (!stillSeit) stillSeit = dt; ev.ruhe = letzte; break; }
    await new Promise((r) => setTimeout(r, 25));
  }
  // Profondeur : un appel commence une vague de plus que le plus profond des appels FINIS avant qu'il parte.
  const sortiert = [...reqs].sort((a, b) => a.s - b.s);
  for (const x of sortiert) { let d = 0; for (const y of sortiert) if (y !== x && y.e >= 0 && y.e <= x.s && (y.tiefe || 0) > d) d = y.tiefe; x.tiefe = d + 1; }
  const bis = (t) => reqs.filter((x) => x.s >= 0 && x.s <= (t ?? 1e9));
  const conc = (l) => { let mx = 0; for (const x of l) { const n = l.filter((y) => y.s <= x.s && (y.e < 0 || y.e > x.s)).length; if (n > mx) mx = n; } return mx; };
  const dup = (l) => { const z = {}; for (const x of l) { const k = x.m + " " + x.k; z[k] = (z[k] || 0) + 1; } return Object.entries(z).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ×${n}`); };
  const vorRk = bis(ev.regelkreis);
  const stVor = statik.filter((x) => x.s <= (ev.lage ?? 1e9)), stRuhe = statik.filter((x) => x.s <= (ev.ruhe ?? 1e9));
  const aus = { statik_bis_lage: { n: stVor.length, kb_gz: Math.round(stVor.reduce((a, x) => a + x.gz, 0) / 1024) }, statik_bis_ruhe: { n: stRuhe.length, kb_gz: Math.round(stRuhe.reduce((a, x) => a + x.gz, 0) / 1024) },
    statik_gross: [...stRuhe].sort((a, b) => b.gz - a.gz).slice(0, 12).map((x) => `${x.s}-${x.e} ${x.p} ${Math.round(x.gz / 1024)}KB`), rtt: RTT, bw: BW, kb_bis_ruhe: Math.round(bis(ev.ruhe).reduce((a, x) => a + x.b, 0) / 1024), rolle: DROLE, ev, skelette,
    req_bis_regelkreis: vorRk.length, req_bis_ruhe: bis(ev.ruhe).length, tiefe_bis_regelkreis: Math.max(0, ...vorRk.map((x) => x.tiefe)),
    max_parallel: conc(vorRk), app_state_einzeln: vorRk.filter((x) => /^app_state\?key=/.test(x.k)).length,
    doppelt_bis_regelkreis: dup(vorRk).slice(0, 25), db_ms_summe: vorRk.reduce((a, x) => a + x.db, 0),
    langsamste: [...vorRk].sort((a, b) => b.db - a.db).slice(0, 10).map((x) => `${x.db}ms ${x.m} ${x.k}`),
    fehler: reqs.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.k}`).slice(0, 15), fremd: fremd.length,
    kette: sortiert.filter((x) => x.s <= (ev.ruhe ?? 1e9)).map((x) => `${String(x.s).padStart(6)}-${String(x.e).padStart(6)} w${x.tiefe} ${x.m === "GET" ? "" : x.m + " "}${x.k} ${Math.round(x.b / 1024)}KB`) };
  aus.text = await page.evaluate(() => (document.querySelector("main") || document.body).innerText.slice(0, 600)).catch(() => "");
  if (arg("bild")) await page.screenshot({ path: arg("bild"), fullPage: false }).catch(() => {});
  if (vorlauf) { await ctx.close(); return null; }
  if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1));
  const { kette, ...kurz } = aus;
  console.log(JSON.stringify(kurz, null, 1));
  await ctx.close();
  return aus;
}
// Vorlauf (non mesuré) : le monde frais porte les écritures de premier démarrage (documents, eventlog) que la prod a faites depuis longtemps.
if (arg("vorlauf", "ja") !== "nein") await lauf(true);
await lauf(false);
await browser.close(); server.close(); await db.close();
