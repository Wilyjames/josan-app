// ============================================================
//  PLANSPIEL · KONZEPT-ENTSCHEIDUNG (C2-PSE, 21.12.2026) — BANC SUR L'APP MONTÉE.
//  Même harnais que scripts/planspiel-1219/echt-fakezahlen.mjs : build de l'app sur un faux hôte de staging, monde R33 PGlite
//  (scripts/r33/boot-bank, données INVENTÉES), coque réelle (connexion, menu, Mein Zwilling › Planspiel). Carte read_from = le monde
//  + les clés AN de la prod (fichier « une clé par ligne », docs/plan-1217/CLES-AN-PROD.txt du bus) + la clé du paquet quand AN.
//  Toute requête hors 127.0.0.1 / faux hôte est coupée. Aucune vraie base, aucun réseau.
//  Usage : node scripts/planspiel-konzept-1221/echt.mjs --cles <CLES-AN-PROD.txt> --schalter <clé> --pruefung <module.mjs>
//          [--dist <dir>] [--basis-dist <dir prod>] [--neu-bauen] [--tz Europe/Berlin] [--json sortie.json] [--dazu clé1,clé2]
//   --pruefung : module qui exporte `async function pruefen(page, { an, drole, breite })` → { ok, zeilen[] } (le contenu du paquet).
//   --basis-dist : un build de la PROD ; clé AUS, le texte de chaque fiche et de chaque question doit être le même qu'en prod.
//   --seed : (C2 22.12) un fichier SQL joué une fois sur le monde après sa construction (données INVENTÉES du paquet).
//   `pruefen` reçoit aussi `planspielVerlassen()` / `planspielZurueck()` : une vérification hors du Planspiel (un autre écran de
//   l'app) ne compte pas comme une écriture DU Planspiel ; `zurueck` rouvre l'onglet Planspiel avant le relevé des fiches.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const flag = (n) => process.argv.includes("--" + n);
const log = (s) => console.error(s);
const WURZEL = process.cwd();
const SCHALTER = arg("schalter", ""); if (!SCHALTER) { log("--schalter manque"); process.exit(2); }
const CLES = arg("cles", ""); if (!CLES) { log("--cles <CLES-AN-PROD.txt> manque"); process.exit(2); }
const TZ = arg("tz", "Europe/Berlin");
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-konzept-dist")));
const BASIS_DIST = arg("basis-dist", "") ? path.resolve(arg("basis-dist", "")) : null;
const FAKE = "https://bank.supabase.co";
const { pruefen } = await import(path.resolve(arg("pruefung", "")));

if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  log("vite build → " + DIST);
  const cfg = path.join(path.dirname(DIST), "vite.konzept.config.mjs");
  fs.writeFileSync(cfg, `import basis from ${JSON.stringify(path.join(WURZEL, "vite.config.js"))};\nexport default async (env) => { const c = typeof basis === "function" ? await basis(env) : basis; return { ...c, cacheDir: ${JSON.stringify(path.join(path.dirname(DIST), ".vite-konzept"))} }; };\n`);
  execSync(`npx vite build --config ${JSON.stringify(cfg)} --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
for (const d of [DIST, BASIS_DIST].filter(Boolean)) {
  const echt = fs.readdirSync(path.join(d, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(d, "assets", f), "utf8")));
  if (echt) { log(`le build ${d} porte un hôte Supabase réel ; arrêt.`); process.exit(2); }
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
const serve = async (dir) => {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(dir, p);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dir, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { server, url: `http://bank.staging.localhost:${server.address().port}` };
};

const { db } = await weltBauen({ log: (s) => log("[welt] " + s), lesetuer: LESETUER_STAGING });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
if (arg("seed", "")) { await db.exec(fs.readFileSync(path.resolve(arg("seed", "")), "utf8")); log("seed : " + arg("seed", "")); }
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const PROD = fs.readFileSync(CLES, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const DAZU = String(arg("dazu", "")).split(",").map((k) => k.trim()).filter(Boolean);   // clés allumées avec le paquet (AUS comme AN : la base du paquet)
const BASIS = { ...welt0, ...Object.fromEntries(PROD.map((k) => [k, "an"])), ...Object.fromEntries(DAZU.map((k) => [k, "an"])) };
delete BASIS[SCHALTER];
log(`carte : ${Object.keys(BASIS).length} clés (prod AN : ${PROD.length})`);
const karte = async (an) => { await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...BASIS, ...(an ? { [SCHALTER]: "an" } : {}) })]); };

/** Le texte de chaque fiche et de chaque question (déterministe : sans les histoires animées). */
const texteLesen = (page) => page.evaluate(async () => {
  const ruhe = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  const seite = () => [...document.querySelectorAll(".pl-seite:not([hidden]), .pl-fragen:not([hidden])")].map((e) => e.innerText || e.textContent || "").join(" · ");
  const T = {}, ids = (window.PL && window.PL.ids ? window.PL.ids() : []) || [];
  for (const id of ids) { try { window.PL_SEITE.oeffne(id); } catch (e) { T[`fiche ${id}`] = `FEHLER ${e && e.message}`; continue; } await ruhe(); T[`fiche ${id}`] = seite(); }
  for (const f of ["laeuft", "platz", "ueberblick", "wenn", "baustellen"]) { try { window.PL_SEITE.frage(f); } catch (e) { T[`frage ${f}`] = `FEHLER ${e && e.message}`; continue; } await ruhe(); T[`frage ${f}`] = seite(); }
  return T;
});

async function sitzung(APP, drole, breite, an) {
  const konto = KONTEN.find((k) => k.drole === drole); if (!konto) throw new Error("aucun compte pour " + drole);
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const mobil = breite <= 414;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, serviceWorkers: "block", timezoneId: TZ, locale: "de-DE", hasTouch: mobil, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const konsole = [], schreib = [], anfragen = []; let offen = 0, letzte = performance.now();
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  let imPlanspiel = false;
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue(); if (!url.startsWith(FAKE)) return route.abort();
    if (imPlanspiel && r.method() !== "GET" && /\/rest\/v1\/(?!rpc\/)/.test(url)) schreib.push(`${r.method()} ${new URL(url).pathname}`);   // écriture directe en table pendant le Planspiel
    anfragen.push(`${r.method()} ${new URL(url).pathname}`);   // toutes les requêtes à la base, pour `pruefen`
    offen++; letzte = performance.now(); let a;
    try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    offen--; letzte = performance.now();
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e && e.message || e).slice(0, 200)));
  const ruhig = async (max = 12000) => { const bis = performance.now() + max; while (performance.now() < bis) { if (offen === 0 && performance.now() - letzte > 600) return; await page.waitForTimeout(150); } };
  try {
    await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 60000 });
    await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300);
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav.side-nav, nav.tabbar, nav", { timeout: 90000 }).catch(() => {}); await ruhig(15000);
    await page.evaluate(() => { window.history.pushState({}, "", "/mein_zwilling"); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
    await page.waitForTimeout(300); await ruhig();
    if (!(await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 }).then(() => true, () => false))) return { griff: "onglet Planspiel absent", konsole };
    imPlanspiel = true;
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    if (!(await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }).then(() => true, () => false))) return { griff: "ville non prête", konsole };
    await page.waitForTimeout(1200); await ruhig();
    const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click().catch(() => {}); await page.waitForTimeout(200); }
    const planspielVerlassen = () => { imPlanspiel = false; };
    const planspielZurueck = async () => {
      await page.evaluate(() => { window.history.pushState({}, "", "/mein_zwilling"); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
      await page.waitForTimeout(300); await ruhig();
      await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 30000 });
      imPlanspiel = true; await page.click('[data-geste="planspiel-reiter-planspiel"]');
      await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }); await page.waitForTimeout(1200); await ruhig();
      const st = await page.$(".pl-start:not([hidden]) .pl-zu"); if (st) { await st.click().catch(() => {}); await page.waitForTimeout(200); }
    };
    const p = await pruefen(page, { an, drole, breite, planspielVerlassen, planspielZurueck, ruhig, anfragen });
    const texte = await texteLesen(page);
    const regeln = await page.evaluate(() => { const s = document.querySelector(".ps1215"); return { select: s ? s.querySelectorAll("select").length : -1 }; });
    return { griff: "ok", ...p, texte, regeln, schreib, konsole };
  } finally { await browser.close(); }
}

const ERG = [];
const LAEUFE_ALLE = [["chefin", 1280, false], ["chefin", 1280, true], ["chefin", 390, true], ["einsatzleiter", 390, true], ["verwaltung", 1280, true]];
const LAEUFE = arg("laeufe", "") ? arg("laeufe", "").split(",").map((x) => { const [d, b, z] = x.split(":"); return [d, Number(b), z !== "aus"]; })   // (C2 22.12) --laeufe teamleiter:1280:an,…
  : flag("nur-an") ? LAEUFE_ALLE.slice(1, 2) : flag("nur-aus") ? LAEUFE_ALLE.slice(0, 1) : flag("kurz") ? LAEUFE_ALLE.slice(0, 3) : LAEUFE_ALLE;
const ich = await serve(DIST);
for (const [drole, breite, an] of LAEUFE) {
  await karte(an);
  const r = await sitzung(ich.url, drole, breite, an).catch((e) => ({ griff: "erreur : " + String(e).slice(0, 200) }));
  ERG.push({ build: "branche", drole, breite, schalter: an ? "AN" : "AUS", ...r });
  log(`${drole} · ${breite} · ${an ? "AN " : "AUS"} : ${r.griff} · ok=${r.ok} · select=${r.regeln && r.regeln.select} · écritures=${(r.schreib || []).length} · console=${(r.konsole || []).length}`);
  for (const z of r.zeilen || []) log("   ↳ " + z);
}
ich.server.close();
let gleich = null;
const unterschied = (x, y) => (x && x.texte && y && y.texte ? [...new Set([...Object.keys(x.texte), ...Object.keys(y.texte)])].filter((k) => x.texte[k] !== y.texte[k]) : ["(lecture ratée)"]);
const DIFFS = {};
if (BASIS_DIST) {
  const pr = await serve(BASIS_DIST); await karte(false);
  const r = await sitzung(pr.url, "chefin", 1280, false).catch((e) => ({ griff: "erreur : " + String(e).slice(0, 200) }));
  // le bruit : une 2e lecture de la PROD (heure, état du monde) — un écart qui existe aussi prod ↔ prod n'est pas dû au paquet
  const r2 = flag("bruit") ? await sitzung(pr.url, "chefin", 1280, false).catch((e) => ({ griff: "erreur : " + String(e).slice(0, 200) })) : null;
  pr.server.close();
  ERG.push({ build: "prod", drole: "chefin", breite: 1280, schalter: "AUS", ...r });
  const a = ERG.find((e) => e.build === "branche" && e.schalter === "AUS");
  const diff = unterschied(a, r), bruit = r2 ? new Set(unterschied(r, r2)) : new Set();
  for (const k of diff) DIFFS[k] = { branche: ((a && a.texte && a.texte[k]) || "").slice(0, 1500), prod: ((r.texte && r.texte[k]) || "").slice(0, 1500), prod2: r2 && r2.texte ? (r2.texte[k] || "").slice(0, 1500) : null, bruit: bruit.has(k) };
  const echt = diff.filter((k) => !bruit.has(k));
  gleich = echt.length === 0;
  log(`AUS branche = AUS prod : ${gleich ? "OUI" : "NON"} (${Object.keys((a && a.texte) || {}).length} fiches et questions comparées ; ${diff.length} écarts dont ${diff.length - echt.length} aussi prod ↔ prod)${echt.length ? " · diffèrent : " + echt.slice(0, 8).join(", ") : ""}`);
}
const aus = arg("json", ""); if (aus) fs.writeFileSync(aus, JSON.stringify({ schalter: SCHALTER, tz: TZ, gleichAus: gleich, diffs: DIFFS, erg: ERG.map(({ texte, ...x }) => ({ ...x, texte: Object.keys(texte || {}).length })) }, null, 1));
const rot = ERG.filter((e) => e.build === "branche" && (e.griff !== "ok" || e.ok !== true || (e.schreib || []).length || (e.regeln && e.regeln.select > 0) || (e.konsole || []).length));
if (gleich === false) rot.push({ grund: "AUS ≠ prod" });
log(rot.length ? `ROUGE : ${rot.length}` : "VERT");
process.exit(rot.length ? 1 : 0);
