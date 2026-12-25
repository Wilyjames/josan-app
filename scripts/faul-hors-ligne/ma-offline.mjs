// ============================================================
//  FAUL-HORS-LIGNE 06.11 (LAUF 4, compte B) — BANC : LES ÉCRANS FAUL DU MA, HORS LIGNE.
//
//  Dérivé de scripts/lenteur/faul-offline.mjs (coord/lenteur-suite) et de
//  sondes/sonde-coupure.mjs (coord/preuves-lenteur, B-1bis). Build de prod
//  RÉEL, service worker AUTORISÉ, monde de banc local (PgRest).
//
//  --modus offline (défaut)
//    1. ouverture en ligne, le SW prend la main, rechargement, connexion MA ;
//       AUCUN des 14 écrans n'est ouvert ;
//    2. repos jusqu'à `--warten` ms : chaque écran (chunk qui CONTIENT son
//       module + fermeture de ses imports statiques + CSS) doit être au cache ;
//    3. réseau COUPÉ, NOUVEL onglet : la coquille vient du cache, puis import()
//       du chunk de chaque écran — il doit se résoudre sans réseau ;
//    4. (restes 2 B, 10.11.2026) dans ce même onglet hors ligne, un tap sur
//       l'onglet « Team » : l'écran TeamMaB1 doit S'AFFICHER (jamais ouvert en
//       ligne), sans « Dieser Bereich konnte nicht geladen werden ».
//  --modus coupure (B-1bis)
//    connexion MA, réseau coupé AUSSITÔT, 25 s : aucune navigation, aucun
//    `vite:preloadError`, le cache SW ne perd aucune entrée, un nouvel onglet
//    hors ligne ouvre l'app.
//  Dans les deux modes : `vite:preloadError` compté sur la page → doit rester 0.
//
//  La carte des chunks est calculée ICI, par le banc (pas par le correctif) :
//  le banc juge le build, il ne le croit pas.
//  Code : 0 vert ; 1 rouge ; 2 banc cassé.
//  node scripts/faul-hors-ligne/ma-offline.mjs [--modus offline|coupure] [--neu-bauen] [--dist DIR] [--warten 20000]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const MODUS = arg("modus", "offline");
const WARTEN = Number(arg("warten", 20000));
// Les 13 écrans faul d'App.jsx rendus dans MA / MaAntraege / MaChat (LENTEUR.md, point 8), plus l'onglet Team du MA (restes 2 B).
const MA_FAUL = {
  MaNkErklaerungen: "src/modules/audit/components/MaNkErklaerungen.jsx",
  MaStellungnahme: "src/modules/notation/components/MaStellungnahme.jsx",
  KraftstoffBereich: "src/modules/kraftstoff/components/KraftstoffBereich.jsx",
  SakraLnBereich: "src/modules/ln/components/SakraLnBereich.jsx",
  MaDokument: "src/components/MaDokument.jsx",
  SakraMappe: "src/components/SakraMappe.jsx",
  MaChatSchichten: "src/modules/chat/components/MaChatSchichten.jsx",
  MaAbweichungMelden: "src/modules/audit/components/MaAbweichungMelden.jsx",
  AssistentFrage: "src/modules/assistent/components/AssistentFrage.jsx",
  MeineUnterschriften: "src/modules/ma/MeineUnterschriften.jsx",
  MaSonstigeAntraege: "src/modules/antraege/components/MaSonstigeAntraege.jsx",
  MaAnschlaege: "src/modules/anschlaege/components/MaAnschlaege.jsx",
  MaterialMaBereich: "src/modules/material/components/MaterialMaBereich.jsx",
  TeamMaB1: "src/modules/maTeamB1/TeamMaB1.jsx",
};
const NAMEN = Object.keys(MA_FAUL);
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-ma-offline-dist")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };

const KARTE = path.join(DIST, ".ma-offline-karte.json");
try {
  if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html")) || !fs.existsSync(KARTE)) {
    console.error("vite build → " + DIST);
    Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" });
    // 25.12.2026 : vite.config.js ne pose build-schalter.json qu'au « vite build » de la ligne de commande ; ici il manquait, et le banc jugeait un découpage que la production n'a pas.
    for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync("build-schalter.json", "utf8")))) if (k.startsWith("VITE_") && process.env[k] === undefined) process.env[k] = String(v);
    const { build } = await import("vite");
    const ROOT = process.cwd();
    const base = (await import(path.join(ROOT, "vite.config.js"))).default;
    const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
    const karte = {};
    const sammler = { name: "ma-offline-karte", generateBundle(_, bundle) {
      const chunks = Object.values(bundle).filter((c) => c.type === "chunk");
      const nachDatei = new Map(chunks.map((c) => [c.fileName, c]));
      for (const [name, quelle] of Object.entries(MA_FAUL)) {
        const c = chunks.find((k) => (k.moduleIds || Object.keys(k.modules || {})).some((id) => id.split("\\").join("/").endsWith("/" + quelle)));
        if (!c) continue;
        const js = new Set(); const css = new Set(); const weg = [c.fileName];
        while (weg.length) { const f = weg.pop(); if (js.has(f)) continue; js.add(f); const k = nachDatei.get(f); if (!k) continue;
          for (const s of (k.viteMetadata && k.viteMetadata.importedCss) || []) css.add(s); for (const i of k.imports || []) weg.push(i); }
        karte[name] = { chunk: path.basename(c.fileName), dateien: [...js, ...css].map((f) => path.basename(f)) };
      }
    } };
    await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", plugins: [...(cfg.plugins || []), sammler], build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
    // npm run build étampe sw.js après vite build : le banc fait de même (sinon le SW n'a pas d'empreinte).
    const sw = fs.readFileSync(path.join(DIST, "sw.js"), "utf8");
    const marke = (/assets\/index-([A-Za-z0-9_-]+)\.js/.exec(fs.readFileSync(path.join(DIST, "index.html"), "utf8")) || [])[1] || "bank";
    fs.writeFileSync(path.join(DIST, "sw.js"), sw.replaceAll("__BUILD__", marke));
    fs.writeFileSync(KARTE, JSON.stringify(karte));
  }
} catch (e) { kaputt("build", e); }

const ASSETS = fs.readdirSync(path.join(DIST, "assets"));
const karte = JSON.parse(fs.readFileSync(KARTE, "utf8"));
const fehlt = NAMEN.filter((n) => !karte[n] || !ASSETS.includes(karte[n].chunk));
if (fehlt.length) kaputt("dist", "chunk introuvable : " + fehlt.join(", "));
const ALLE = [...new Set(NAMEN.flatMap((n) => karte[n].dateien))];
const BR = (f) => { try { return fs.statSync(path.join(DIST, "assets", f)).size; } catch { return 0; } };
const MAX_ASSETS = Number((/const MAX_ASSETS = (\d+)/.exec(fs.readFileSync(path.join(DIST, "sw.js"), "utf8")) || [])[1]);
console.log(`ASSETS build : ${ASSETS.length} fichiers (borne SW ${MAX_ASSETS}) ; écrans MA : ${NAMEN.length}, fichiers de leur fermeture : ${ALLE.length} (${Math.round(ALLE.reduce((s, f) => s + BR(f), 0) / 1024)} Ko bruts)`);

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://${HOST}:${PORT}/`;

let db;
try { ({ db } = await weltBauen({ log: (s) => console.error("[welt] " + s) })); } catch (e) { kaputt("welt", e); }
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === "mitarbeiter");
if (!konto) kaputt("rolle", "mitarbeiter");

let browser;
try { browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "allow", locale: "de-DE", timezoneId: "Europe/Berlin" });
await ctx.addInitScript(() => { window.__preloadFehler = 0; window.addEventListener("vite:preloadError", () => { window.__preloadFehler++; }); });
const rest = new PgRest(db, nutzer);
const fremd = [];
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
  if (url.startsWith(`http://${HOST}:${PORT}`)) return route.continue();
  if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
  let a;
  try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
  catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
});

const cacheUrls = (page) => page.evaluate(async () => { const keys = []; for (const n of await caches.keys()) if (n.startsWith("josan-cockpit-")) { const c = await caches.open(n); for (const r of await c.keys()) keys.push(r.url); } return keys; });
const istDa = (keys, f) => keys.some((u) => u.endsWith("/assets/" + f));

let code = 0;
try {
  const page = await ctx.newPage();
  await page.goto(APP, { waitUntil: "load" });
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 });
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar, [data-anker=\"ma-tabbar\"]", { timeout: 120000 });

  if (MODUS === "coupure") {
    const t0 = Date.now(); const navs = [];
    page.on("framenavigated", (f) => { if (f === page.mainFrame()) navs.push("+" + (Date.now() - t0) + " " + f.url().slice(0, 60)); });
    const vorher = await cacheUrls(page);
    await ctx.setOffline(true);
    await warten(25000);
    const pf = await page.evaluate(() => window.__preloadFehler).catch(() => "?");
    console.log("NAVIGATIONS pendant la coupure : " + (navs.length ? navs.join(" | ") : "aucune") + " ; vite:preloadError : " + pf);
    const neu = await ctx.newPage();
    let r; try { await neu.goto(APP, { waitUntil: "load", timeout: 20000 }); r = "ok " + neu.url().slice(0, 60) + " ; app visible : " + !!(await neu.waitForSelector("input[type=email], nav.side-nav, .ma-nav, nav.tabbar, [data-anker=\"ma-tabbar\"]", { timeout: 20000 }).catch(() => null)); } catch (e) { r = "ÉCHEC " + String(e.message).slice(0, 80); }
    const nachher = await cacheUrls(neu).catch(() => []);
    const verloren = vorher.filter((u) => !nachher.includes(u));
    console.log(`NOUVEL ONGLET hors ligne : ${r} ; entrées SW avant/après : ${vorher.length} / ${nachher.length} ; perdues : ${verloren.length}`);
    if (navs.length || pf !== 0 || !r.startsWith("ok") || r.endsWith("false") || verloren.length) code = 1;
  } else {
    const bis = Date.now() + WARTEN;
    let keys = await cacheUrls(page);
    while (Date.now() < bis && !ALLE.every((f) => istDa(keys, f))) { await warten(500); keys = await cacheUrls(page); }
    const ohne = NAMEN.filter((n) => !karte[n].dateien.every((f) => istDa(keys, f)));
    console.log(`CACHE SW après repos : ${NAMEN.length - ohne.length}/${NAMEN.length} écrans MA complets (fermeture + CSS) ; /assets en cache : ${keys.filter((u) => u.includes("/assets/")).length} (borne ${MAX_ASSETS})`);
    if (ohne.length) { console.log("ROUGE : incomplets au cache : " + ohne.join(", ")); code = 1; }
    const pf0 = await page.evaluate(() => window.__preloadFehler);
    if (pf0 !== 0) { console.log("ROUGE : vite:preloadError en ligne : " + pf0); code = 1; }

    await ctx.setOffline(true);
    const neu = await ctx.newPage();
    let erg;
    try {
      await neu.goto(APP, { waitUntil: "load", timeout: 30000 });
      erg = await neu.evaluate(async (l) => { const o = {}; for (const [n, f] of l) { try { const m = await import("/assets/" + f); o[n] = m && m.default ? "ok" : "sans défaut"; } catch (e) { o[n] = "ÉCHEC " + String((e && e.message) || e).slice(0, 80); } } return o; }, NAMEN.map((n) => [n, karte[n].chunk]));
    } catch (e) { erg = { page: "ÉCHEC page hors ligne : " + String(e.message).slice(0, 120) }; }
    // un chunk partagé peut ne pas exporter `default` : seul l'échec d'import compte
    const schlecht = Object.entries(erg).filter(([, v]) => String(v).startsWith("ÉCHEC"));
    console.log(`HORS LIGNE (nouvel onglet) : ${NAMEN.length - schlecht.length}/${NAMEN.length} écrans MA s'importent`);
    if (schlecht.length) { console.log("ROUGE hors ligne : " + schlecht.map(([k, v]) => `${k} ${v}`).join(" | ")); code = 1; }
    const url = neu.url();
    if (!url.startsWith(APP)) { console.log("ROUGE : onglet hors ligne sur " + url.slice(0, 60)); code = 1; }
    // 4. restes 2 B : l'onglet Team, jamais ouvert en ligne, s'ouvre hors ligne.
    let team; const TEAM_DA = '[data-anker^="ma-team-b1"], [class*="mx-team"], [class*="mx-tl"]';   // un élément que seul l'écran Team rend
    let t4 = null;   // BILD : RESTES2_BILD=<chemin .png> garde une capture de cet onglet (jamais commitée)
    try {
      t4 = await ctx.newPage();   // un onglet NEUF : le pas 3 a importé le chunk à la main dans l'autre, sa carte de modules ne prouverait rien
      await t4.goto(APP, { waitUntil: "load", timeout: 30000 });
      await t4.waitForSelector('[data-anker="ma-tab-chat"]', { timeout: 30000 });
      await t4.locator('[data-anker="ma-tab-chat"]').first().click();
      await t4.waitForSelector(TEAM_DA, { timeout: 30000 }).catch(() => null);
      await warten(1500);
      team = await t4.evaluate((sel) => ({ da: !!document.querySelector(sel) && !document.querySelector(".skel-lade"),
        fehler: /konnte nicht geladen werden/.test(document.body.innerText), text: document.body.innerText.replace(/\s+/g, " ").slice(0, 160), pf: window.__preloadFehler }), TEAM_DA);
    } catch (e) { team = { da: false, fehler: true, text: "ÉCHEC " + String((e && e.message) || e).slice(0, 120), pf: "?" }; }
    console.log(`HORS LIGNE · onglet Team (jamais ouvert en ligne) : écran ${team.da ? "affiché" : "ABSENT"} ; « konnte nicht geladen werden » : ${team.fehler ? "OUI" : "non"} ; vite:preloadError : ${team.pf} — lu « ${team.text} »`);
    if (process.env.RESTES2_BILD && t4) await t4.screenshot({ path: process.env.RESTES2_BILD }).catch(() => {});
    if (!team.da || team.fehler || team.pf !== 0) { console.log("ROUGE : l'onglet Team ne s'ouvre pas hors ligne"); code = 1; }
  }
} catch (e) { await browser.close(); server.close(); await db.close(); kaputt("parcours", e); }
await browser.close();
server.close();
await db.close();
if (fremd.length) kaputt("réseau", "anfragen nach außen : " + fremd.slice(0, 3).join(" "));
console.log(code ? "ROUGE" : `VERT (${MODUS})`);
process.exit(code);
