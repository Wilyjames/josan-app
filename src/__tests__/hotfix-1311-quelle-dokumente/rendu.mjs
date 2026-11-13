// ============================================================
//  HOTFIX 13.11.2026 · « Quelle fehlt — Dokumente » (app MA, Plan) — RENDU NAVIGATEUR.
//  Gabarit : src/__tests__/allumage-37-rendu/rendu-37.mjs @7b4996dd3d (build de prod local, adresses
//  FACTICES, monde PGlite scripts/r33/boot-bank/welt.mjs, double PostgREST). Tout ce qui n'est ni l'app
//  locale ni le double est abandonné et compté (« fremd »). DONNÉES INVENTÉES.
//
//    node src/__tests__/hotfix-1311-quelle-dokumente/rendu.mjs --dist <dir> [--neu-bauen] [--bilder <dir>]
//         --drole mitarbeiter|master [--breite 390] [--dunkel]
//
//  LA PANNE INJECTÉE (corrigée nav37b d6au, kq8n) : toute requête qui peut faire tomber sGet("state:dokumente") répond 500
//  (GET /rest/v1/app_state … key=eq.state:dokumente, ou POST /rpc/app_state_eigen_lesen avec p_key
//  state:dokumente ; seule ou en lot), toute la session ; chez le MA, la porte des têtes tombe d'abord une fois. Rend une ligne « ERGEBNIS {json} » :
//  gefallen (requêtes tombées), dokAnfragen, band (texte des .off-leiste), thema, fremd, konsole.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const BREITE = Number(arg("breite", "390"));
const DUNKEL = process.argv.includes("--dunkel");
const DROLE = arg("drole", "mitarbeiter");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "quelle-dok-dist")));
const BILDER = arg("bilder", "");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------- build, serveur, monde (rendu-37.mjs l.134-152, tels quels) ----------------
// ---------------- build, serveur, monde ----------------
if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", DIST, "--emptyOutDir"], { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      // jamais les vraies clés PROD de la machine dans ce build.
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
// la ligne cachée à la session Mitarbeiter, comme en prod (e16_01 EIN) ; absente de ce monde : rien.
await db.query("update public.app_state_c15_schalter set scharf = true where tuer = 'e16_01'").catch(() => {});

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const DOK = /state(:|%3A)dokumente(?![\w:])/i;
// nav37b d6au : une sonde de version (select=version,updated_at) tombe sans bande (sKopf rend null) — on ne vise que la VALEUR.
const kannFallen = (methode, url, body) =>
// nav37b kq8n : postgrest-js REJOUE seul un GET en 503/520 (RETRYABLE_STATUS_CODES) — la 2e tentative passait, rien ne tombait.
// La panne est donc un 500 (non rejoué), sur TOUTE lecture de la valeur de la clé, seule (eq) ou en lot (in.(…)), toute la session :
// une lecture en lot qui tombe se relit clé par clé (storage.js#sGetViele) ; seule state:dokumente retombe.
  (methode === "GET" && /\/rest\/v1\/app_state\?/.test(url) && /key=(eq\.state(:|%3A)dokumente(&|$)|in\.[^&]*state(:|%3A)dokumente)/i.test(url) && /[?&]select=[^&]*value/i.test(url))
  || (methode === "POST" && /\/rest\/v1\/rpc\/app_state_eigen_lesen(\?|$)/.test(url) && DOK.test(String(body || "")));
// nav37b d6au : le MA ne lit JAMAIS la ligne tant que ses portes répondent (maKatalog.js) ; la ligne n'est lue qu'en REPLI,
// quand la porte des têtes échoue (dokumentAblage.liste → sGet). On fait donc tomber UNE fois la porte des têtes (500),
// comme une porte surchargée en prod, puis la première lecture de la valeur. Côté Dispo : rien de plus.
const TUER = /\/rest\/v1\/rpc\/dokumente_(wahlkoepfe_lesen|ma_koepfe_lesen|wahlkoepfe_seit|ma_koepfe_seit)(\?|$)/;

const konto = KONTEN.find((k) => k.drole === DROLE);
const out = { drole: DROLE, breite: BREITE, dunkel: DUNKEL, gefallen: [], dokAnfragen: [], fremd: [], konsole: [] };
try {
  if (!konto) throw new Error("konto absent : " + DROLE);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: BREITE, height: 1000 }, serviceWorkers: "block", colorScheme: DUNKEL ? "dark" : "light" });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") out.konsole.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => out.konsole.push("pageerror: " + String(e).slice(0, 200)));
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  let schonGefallen = false; let angemeldet = false; let tuerGefallen = DROLE !== "mitarbeiter"; out.tuerFall = []; out.rpc = [];
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { out.fremd.push(url.slice(0, 120)); return route.abort(); }
    const body = r.postData();
    if (angemeldet && (DOK.test(decodeURIComponent(url)) || DOK.test(String(body || "")))) out.dokAnfragen.push(r.method() + " " + url.replace(FAKE, "").slice(0, 140));
    if (angemeldet && /\/rest\/v1\/rpc\//.test(url) && out.rpc.length < 200) out.rpc.push(url.replace(FAKE + "/rest/v1/rpc/", "").split("?")[0]);
    if (angemeldet && !tuerGefallen && r.method() === "POST" && TUER.test(url)) {
      tuerGefallen = true; out.tuerFall.push(url.replace(FAKE, "").slice(0, 140));
      return route.fulfill({ status: 500, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify({ message: "Service Unavailable (banc, porte)" }) });
    }
    if (angemeldet && kannFallen(r.method(), url, body)) {
      schonGefallen = true; out.gefallen.push(r.method() + " " + url.replace(FAKE, "").slice(0, 140));
      return route.fulfill({ status: 500, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify({ message: "Service Unavailable (banc)" }) });
    }
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (DROLE !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  angemeldet = true;
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const fertig = DROLE === "mitarbeiter" ? '[data-anker="ma-tabbar"]' : "nav.side-nav";
  await page.waitForFunction((f) => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && !!document.querySelector(f), fertig, { timeout: 120000 });
  await warten(5000);
  const klick = (sel) => page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
  if (DROLE === "mitarbeiter") {
    // Heute puis Plan (l'écran de la capture du propriétaire) : chaque écran relit ce qu'il montre.
    out.heute = await klick('[data-anker="ma-tab-heute"]'); await warten(3000);
    out.plan = await klick('[data-anker="ma-tab-plan"]'); await warten(4000);
    out.wurzel = await page.waitForSelector('.macontent[data-ma-tab="plan"]', { timeout: 20000 }).then(() => true).catch(() => false);
  } else {
    out.wurzel = await page.waitForSelector("main.main .content", { timeout: 20000 }).then(() => true).catch(() => false);
  }
  void schonGefallen;
  // La chute doit avoir eu lieu ; sinon on la provoque une fois de plus par un aller-retour d'écran (sans rien deviner).
  for (let i = 0; i < 3 && !out.gefallen.length; i++) {
    if (DROLE === "mitarbeiter") { await klick('[data-anker="ma-tab-heute"]'); await warten(2500); await klick('[data-anker="ma-tab-plan"]'); }
    else await page.reload({ waitUntil: "domcontentloaded" });
    await warten(5000);
  }
  await warten(3000);
  if (DUNKEL) { await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark")); await warten(600); }
  out.thema = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  out.band = await page.evaluate(() => [...document.querySelectorAll(".off-leiste")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
  out.breiteMass = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, sicht: window.innerWidth }));
  if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, `quelle-dok-${DROLE}-${BREITE}-${DUNKEL ? "dunkel" : "hell"}.png`), fullPage: true }).catch(() => {}); }
  await ctx.close();
} catch (e) { out.fehler = String(e).slice(0, 300); }
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify(out));
process.exit(0);
