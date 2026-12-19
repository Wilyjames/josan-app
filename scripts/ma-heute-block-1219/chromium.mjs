#!/usr/bin/env node
// ============================================================
//  MSK.A · ma:heute_block_1219 — LE BLOC « Heute / Nächste Schicht » DE LA COQUE MA, DANS CHROMIUM (ordre COORD 19.12).
//  L'app RÉELLE (build de l'arbre courant) sur la boot-bank R33 (PGlite, migrations, RLS, faux hôte, aucun réseau), compte
//  Mitarbeiter, coque `ma_schlank` AN. Le chunk de l'app complète est RETENU (jamais servi) : la coque reste à l'écran,
//  comme sur un téléphone lent — c'est là que le bloc sert.
//  Cas (mémoire de l'appareil + carte posées avant le chargement) :
//    aus      — clé absente : AUCUN bloc, et le texte de la coque = celui du même cas sans carte (rien n'est lu) ;
//    an       — clé AN, carte de CE compte pour aujourd'hui : lieu/heure du jour et la suivante ;
//    fremd    — clé AN, carte d'un AUTRE compte (téléphone partagé) : « nicht gelesen », aucun lieu ;
//    ohne     — clé AN, aucune carte (ma:heute_karte AUS) : « nicht gelesen ».
//  Pour chaque largeur (390, 1280) × thème (clair, sombre) : débordement (bloc et page), texte < 12 px, contraste < 4,5,
//  erreur de page ; « 0 », « undefined », un uuid ou un nom dans le bloc.
//    node scripts/ma-heute-block-1219/chromium.mjs [--breiten 390,1280] [--themen hell,dunkel] [--json f] [--neu-bauen]
//  Données ERFUNDEN. Sortie 0 si VERT, 1 sinon.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const BREITEN = String(arg("breiten", "390,1280")).split(",").map(Number);
const THEMEN = String(arg("themen", "hell,dunkel")).split(",");
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-heute-dist")));
const FAKE = "https://bank.supabase.co";
const log = (s) => console.error(s);
const HEUTE = new Date().toISOString().slice(0, 10);
const UHR = new Date(`${HEUTE}T07:30:00Z`);
const plusTage = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  log("vite build → " + DIST);
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
// Le chunk de l'app complète (legacy/App.jsx → assets/App-<hash>.js) : celui que la coque charge par import().
const APP_CHUNKS = fs.readdirSync(path.join(DIST, "assets")).filter((f) => /^App-[\w-]+\.js$/.test(f));
if (!APP_CHUNKS.length) { log("chunk de l'app introuvable"); process.exit(2); }
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;

const { db } = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const k0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...k0, ma_schlank: "an" })]);
const MA = KONTEN.find((k) => k.drole === "mitarbeiter");
const karte = (konto) => JSON.stringify({ v: 1, konto, tag: HEUTE, heute: { ort: "Kaiserslautern Hbf", zeit: "07:00-17:00" }, naechste: { tag: plusTage(3), ort: "Mannheim Rbf", zeit: "06:00-16:00" } });
const FAELLE = {
  aus: { gemerkt: null, karte: karte(MA.id) },
  an: { gemerkt: { "ma:heute_block_1219": "an" }, karte: karte(MA.id) },
  fremd: { gemerkt: { "ma:heute_block_1219": "an" }, karte: karte("00000000-0000-4000-8000-0000000000ff") },
  ohne: { gemerkt: { "ma:heute_block_1219": "an" }, karte: null },
};

async function sitzung(fall, breite, th) {
  const f = FAELLE[fall]; const rest = new PgRest(db, nutzer);
  // La clé se pose côté SERVEUR (read_from), comme la COORD l'allumera : l'app de démarrage lit la carte et `schalterMerken`
  // réécrit la mémoire de l'appareil, que la coque lit. Une mémoire posée à la main serait effacée par la carte (voulu).
  await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...k0, ma_schlank: "an", ...(f.gemerkt || {}) })]);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 }, serviceWorkers: "block", colorScheme: th === "dunkel" ? "dark" : "light", timezoneId: process.env.TZ === "UTC" ? "UTC" : "Europe/Berlin", locale: "de-DE", hasTouch: breite <= 414 });   // banc en UTC et en Berlin
  await ctx.addInitScript(({ g, k }) => { try { if (g) localStorage.setItem("v2:schalter_gemerkt", g); else localStorage.removeItem("v2:schalter_gemerkt"); if (k) localStorage.setItem("josan:ma:heute", k); else localStorage.removeItem("josan:ma:heute"); } catch { /* */ } },
    { g: null, k: f.karte });
  const page = await ctx.newPage(); await page.clock.setFixedTime(UHR);
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message || e).slice(0, 160)));
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage(() => {}); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) { if (APP_CHUNKS.some((c) => url.includes(c))) return new Promise(() => {}); return route.continue(); }   // l'app complète : retenue
    if (!url.startsWith(FAKE)) return route.abort();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.fill("input[type=email]", MA.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const da = await page.waitForSelector("[data-anker='ma-schlank']", { timeout: 60000 }).then(() => true, () => false);
  await page.waitForTimeout(800);
  const m = await page.evaluate(() => {
    const blk = document.querySelector("[data-testid='ma-schlank-heute']");
    const farbe = (c) => { const x = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c); return x ? [+x[1], +x[2], +x[3], x[4] == null ? 1 : +x[4]] : null; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const grund = (e) => { for (let x = e; x; x = x.parentElement) { const c = farbe(getComputedStyle(x).backgroundColor); if (c && c[3] > 0.5) return c; } return [255, 255, 255, 1]; };
    const B = [];
    if (blk) for (const e of [blk, ...blk.querySelectorAll("*")]) {
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const s = getComputedStyle(e); const fs = parseFloat(s.fontSize);
      if (fs < 12) B.push(`texte < 12 px (${fs}) « ${e.textContent.trim().slice(0, 30)} »`);
      const v = farbe(s.color), g = grund(e); if (v && g) { const a = lum(v), b = lum(g); const k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (k < 4.5) B.push(`contraste ${k.toFixed(2)} < 4,5 « ${e.textContent.trim().slice(0, 30)} »`); }
      if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) B.push(`débordement « ${e.textContent.trim().slice(0, 30)} »`);
    }
    if (blk) { const r = blk.getBoundingClientRect(); if (r.right > window.innerWidth + 1 || r.left < -1) B.push("bloc hors écran"); }
    if (document.documentElement.scrollWidth > window.innerWidth + 1) B.push(`la page défile en largeur (+${document.documentElement.scrollWidth - window.innerWidth})`);
    return { block: blk ? blk.innerText : null, schale: (document.querySelector("[data-anker='ma-schlank']") || {}).innerText || "", befunde: B };
  });
  if (process.env.HEUTE_BILD) await page.screenshot({ path: `${process.env.HEUTE_BILD}/${fall}-${breite}-${th}.png` });
  await browser.close();
  return { da, fehler, ...m };
}

const R = []; const lauf = { heute: HEUTE, ma: MA.id, chunks: APP_CHUNKS, zeilen: [] };
for (const breite of BREITEN) for (const th of THEMEN) {
  const p = `${breite}/${th}`; const s = {};
  for (const fall of Object.keys(FAELLE)) s[fall] = await sitzung(fall, breite, th);
  for (const [fall, x] of Object.entries(s)) {
    if (!x.da) { R.push({ p, fall, art: "coque absente" }); continue; }
    for (const b of x.befunde) R.push({ p, fall, art: "visuel", detail: b });
    for (const e of x.fehler) R.push({ p, fall, art: "erreur de page", detail: e });
    if (x.block && /\b0\b|undefined|null|[0-9a-f]{8}-[0-9a-f]{4}-|Bank Person|Erika|Enno|Linus/i.test(x.block)) R.push({ p, fall, art: "contenu interdit", detail: x.block.replace(/\s+/g, " ") });
  }
  if (s.aus.block !== null) R.push({ p, fall: "aus", art: "AUS : un bloc", detail: s.aus.block });
  if (s.an.block === null || !/Kaiserslautern Hbf/.test(s.an.block) || !/Nächste Schicht/.test(s.an.block) || !/Mannheim Rbf/.test(s.an.block)) R.push({ p, fall: "an", art: "AN : sa Schicht absente", detail: String(s.an.block) });
  for (const fall of ["fremd", "ohne"]) if (s[fall].block === null || !/nicht gelesen/.test(s[fall].block) || /Kaiserslautern|Mannheim/.test(s[fall].block)) R.push({ p, fall, art: "doit dire « nicht gelesen »", detail: String(s[fall].block) });
  lauf.zeilen.push({ p, faelle: Object.fromEntries(Object.entries(s).map(([k, x]) => [k, { block: x.block && x.block.replace(/\s+/g, " ") }])) });
  log(`${p} : ${R.filter((x) => x.p === p).length} relevé(s) · an « ${(s.an.block || "").replace(/\s+/g, " ")} »`);
}
lauf.befunde = R; server.close();
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(lauf, null, 1));
console.log(JSON.stringify({ relevés: R.length, heute: HEUTE }));
for (const x of R) console.log(`${x.p} ${x.fall} ${x.art} ${x.detail || ""}`.slice(0, 240));
process.exit(R.length ? 1 : 0);
