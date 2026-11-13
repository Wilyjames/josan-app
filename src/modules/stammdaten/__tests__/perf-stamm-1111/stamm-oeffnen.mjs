// ============================================================
//  M3.perf-stamm (11.11.2026) — CE QUE STAMMDATEN LIT À L'OUVERTURE (Büro = verwaltung, GF = chefin).
//  Build de prod local + monde de banc PGlite (scripts/r33/boot-bank/welt.mjs) + double PostgREST.
//  Réseau : tout ce qui n'est ni l'app locale ni le double est abandonné et compté. DONNÉES INVENTÉES.
//
//    node src/modules/stammdaten/__tests__/perf-stamm-1111/stamm-oeffnen.mjs --dist <dir> [--ein] [--neu-bauen]
//
//  --ein : read_from["stamm:faul"] = "an" dans le monde de banc (sinon AUS, l'état de prod).
//  Rend une ligne « ERGEBNIS {json} » : par profil, les requêtes du clic jusqu'au calme (clé lue, nombre),
//  les nœuds (total, et ceux des matrices de droits), puis ce qui part au tiroir 🔗 et en bas de page.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const EIN = process.argv.includes("--ein");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "perf-stamm-dist")));
const ROLLEN = String(arg("rollen", "verwaltung,chefin")).split(",");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  execSync(`node node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      // M3 (12.11, règle …8eg9) : jamais les vraies clés PROD de la machine dans ce build.
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
if (EIN) await db.query(`update public.app_config set value = value || '{"stamm:faul":"an"}'::jsonb where key = 'read_from'`);
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

/** Une requête → sa clé lisible : `GET state:a,state:b`, `rpc/x[state:c]`, `fn/admin-accounts[list]`. */
function schluessel(m, url, body) {
  const u = new URL(url);
  const p = u.pathname.replace(/^\/(rest|auth|functions)\/v1\//, (_, a) => (a === "functions" ? "fn/" : ""));
  let b = null; try { b = JSON.parse(body || "null"); } catch { /* */ }
  const z = Array.isArray(b) ? b[0] : b;
  const inn = (/key=(?:eq|in)\.\(?([^&)]+)/.exec(decodeURIComponent(u.search)) || [])[1];
  if (inn) return `${m} ${p}(${inn})`;
  if (z && Array.isArray(z.p_keys)) return `${p}[${z.p_keys.join("+")}]`;
  if (z && (z.key || z.p_key)) return `${p}[${z.key || z.p_key}]`;
  if (z && z.action) return `${p}[${z.action}]`;
  return `${m} ${p}`;
}
/** Combien de fois une clé d'app_state est lue dans une liste de requêtes (GET groupé, eigen_viele, kv_tabellen…). */
export function leseZahl(liste, key) { return liste.filter((k) => k.includes(key)).length; }

async function profil(drole) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const reqs = []; const fremd = []; let imFlug = 0; let letzte = performance.now();
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) { letzte = performance.now(); return route.continue(); }
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    imFlug++;
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    reqs.push(schluessel(r.method(), url, r.postData()));
    await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
    imFlug--; letzte = performance.now();
  });
  const ruhe = async (stille = 1500, max = 30000) => { const ende = performance.now() + max; await warten(200);
    while (performance.now() < ende) { if (!imFlug && performance.now() - letzte > stille) return; await warten(50); } };
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && !!document.querySelector("nav.side-nav"), null, { timeout: 120000 });
  await ruhe(3000, 60000);
  await warten(Number(arg("vor-klick-ms", 8000)));   // la queue du démarrage (préchargement au repos) passe avant le clic
  await ruhe(1500);
  const r0 = reqs.length;
  await page.evaluate(() => document.querySelector('[data-view="stamm"]').click());
  await page.waitForSelector('[data-anker="stammdaten.mitarbeiter"]', { timeout: 60000 });
  await ruhe();
  const oeffnen = reqs.slice(r0);
  const dom = await page.evaluate(() => {
    const n = (sel) => [...document.querySelectorAll(sel)].reduce((a, el) => a + el.getElementsByTagName("*").length + 1, 0);
    return { knoten: document.getElementsByTagName("*").length,
      matrizen: n('[data-anker="stammdaten.schreibrechte"],[data-anker="stammdaten.alle_rechte"],[data-anker="stammdaten.module_je_profil"]'),
      verlauf: !!document.querySelector(".verlauf-view, [data-anker^='verlauf']"), platzhalter: document.querySelectorAll('[data-platzhalter="1"]').length };
  });
  // Le tiroir 🔗 du premier Mitarbeiter : c'est LUI qui lit les Lohnabzüge (state:fuelreq).
  const r1 = reqs.length;
  const tiroir = await page.evaluate(() => { const b = document.querySelector('[data-anker="stammdaten.verbunden-oeffnen"]'); if (b) b.click(); return !!b; });
  await ruhe();
  const imTiroir = { geoeffnet: tiroir && await page.evaluate(() => !!document.querySelector('[data-anker="stammdaten.verbunden-tiroir"]')), req: reqs.slice(r1) };
  // Bas de page : ce qui se pose quand la page l'approche (Verlauf Büro, Abweichungen GF).
  const r2 = reqs.length;
  for (let i = 0; i < 40; i++) { await page.evaluate(() => { const s = document.scrollingElement; s.scrollBy(0, 700); for (const el of document.querySelectorAll("main, .main, .content")) el.scrollBy && el.scrollBy(0, 700); }); await warten(120); }
  await ruhe();
  const unten = { req: reqs.slice(r2), platzhalter: await page.evaluate(() => document.querySelectorAll('[data-platzhalter="1"]').length) };
  await ctx.close();
  return { drole, oeffnen, ...dom, tiroir: imTiroir, unten, fremd };
}

const aus = {};
for (const r of ROLLEN) aus[r] = await profil(r);
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify({ ein: EIN, profile: aus }));
process.exit(0);
