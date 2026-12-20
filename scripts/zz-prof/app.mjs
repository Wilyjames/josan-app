// MESURE n°124 — outil de mesure seulement (branche c3/outil-prof-app-1220) — l'app RÉELLE (build de l'arbre), boot-bank PGlite, monde inventé 150 MA / 40 Baustellen, chefin, 390.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "./bb/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
const S = process.env.ZZ_S || path.join(path.dirname(new URL(import.meta.url).pathname), "daten");   // entrées (cartes) et sorties (profils)
const DIST = process.env.ZZ_DIST; const FAKE = "https://bank.supabase.co";
if (!fs.existsSync(path.join(DIST, "index.html"))) execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
  env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
    VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://127.0.0.1:${server.address().port}`; const PROD9 = "http://127.0.0.1:9/";
let { db } = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING, ma: 150 });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const k0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const allk = JSON.parse(fs.readFileSync(`${S}/allkeys.json`, "utf8")), add = fs.readFileSync(`${S}/add-keys.txt`, "utf8").split("\n").filter(Boolean), r3 = JSON.parse(fs.readFileSync(`${S}/r3keys.json`, "utf8"));
const AUS = /messen_echt|lage_komplett|team_ecran|projekt|events_factures|fristen_fragil/i;
const BASIS = Object.fromEntries([...allk, ...add, ...r3].filter((k) => !AUS.test(k)).map((k) => [k, "an"]));
const CHEF = KONTEN.find((k) => k.drole === "chefin") || KONTEN.find((k) => k.drole === "master");
const PG = { ms: 0, n: 0 };
async function sitzung(name, karte) {
  ({ db } = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING, ma: 150 }));
  await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...k0, ...karte })]);
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: true });
  await ctx.addInitScript(() => { window.__L = []; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__L.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: "longtask", buffered: true }); } catch {} });
  if (process.env.ZZ_PROF || process.env.ZZ_PROF_ACCUEIL) await ctx.addInitScript(() => {
    window.__zzR = {}; window.__zzZ = false; window.__zzC = 0;
    const name = (t) => (t && (t.displayName || t.name)) || null;
    const lauf = (f) => { while (f) { const t = f.type; if (window.__zzZ && typeof t === "function" || (t && typeof t === "object" && (t.render || t.type))) { const tt = typeof t === "function" ? t : (t.render || t.type); const n = name(tt) || name(t);
      if (n && window.__zzZ) { const alt = f.alternate; if (!alt || alt.memoizedProps !== f.memoizedProps || alt.memoizedState !== f.memoizedState) window.__zzR[n] = (window.__zzR[n] || 0) + 1; } }
      if (f.child) { f = f.child; continue; } while (f && !f.sibling) { f = f.return; } if (f) f = f.sibling; } };
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, isDisabled: false, renderers: new Map(), inject() { return 1; }, checkDCE() {}, onScheduleFiberRoot() {}, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {},
      onCommitFiberRoot(_id, root) { if (!window.__zzZ) return; window.__zzC++; try { const c = root.current; lauf(c.child); } catch (e) { window.__zzErr = String(e); } } };
  });
  const page = await ctx.newPage(); const fehler = []; page.on("pageerror", (e) => fehler.push(String(e && e.message || e).slice(0, 120)));
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage(() => {}); });
  await ctx.route("**/*", async (route) => { const r = route.request(); let url = r.url(); if (url.startsWith(APP)) return route.continue(); if (url.startsWith(PROD9)) url = FAKE + "/" + url.slice(PROD9.length); if (!url.startsWith(FAKE)) return route.abort();
    const pg0 = performance.now(); let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    PG.ms += performance.now() - pg0; PG.n++; return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  const t0 = Date.now(); await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 60000 });
  const tLogin = Date.now() - t0; const L0 = await page.evaluate(() => window.__L.slice());
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^\s*Disposition\s*$/.test(x.textContent)); if (b) b.click(); }); await page.waitForTimeout(200); await page.fill("input[type=email]", CHEF.email); await page.fill("input[type=password]", PASSWORT);
  let cdpA = null; if (process.env.ZZ_PROF_ACCUEIL) { cdpA = await ctx.newCDPSession(page); await cdpA.send("Profiler.enable"); await cdpA.send("Profiler.startPreciseCoverage", { callCount: true, detailed: false }); await cdpA.send("Profiler.takePreciseCoverage");
    await cdpA.send("Profiler.setSamplingInterval", { interval: 200 }); await page.evaluate(() => { window.__zzR = {}; window.__zzC = 0; window.__zzZ = true; }); await cdpA.send("Profiler.start"); }
  const t1 = Date.now(); await page.evaluate(() => { window.__L = []; document.querySelector("form button[type=submit]").click(); });
  // attendre l'app (la navigation)
  await page.waitForFunction(() => !document.querySelector("input[type=password]") && document.querySelectorAll("button,a").length > 10, null, { timeout: 90000 }).catch(() => {}); const tSichtbar = Date.now() - t1;
  await page.waitForTimeout(4000); const tApp = tSichtbar; const L1 = await page.evaluate(() => window.__L.slice());
  if (cdpA) { const { profile } = await cdpA.send("Profiler.stop"); const cov = await cdpA.send("Profiler.takePreciseCoverage"); const r = await page.evaluate(() => { const x = { r: window.__zzR, c: window.__zzC }; window.__zzZ = false; return x; });
    fs.writeFileSync(`${S}/prof-accueil.cpuprofile`, JSON.stringify(profile)); fs.writeFileSync(`${S}/prof-accueil.cov.json`, JSON.stringify(cov.result.filter((x) => x.url.startsWith(APP)))); fs.writeFileSync(`${S}/prof-accueil.react.json`, JSON.stringify(r)); await cdpA.detach(); }
  // Wochenplan : le bouton du menu
  const res = await page.evaluate(async () => { window.__treffer = [...document.querySelectorAll("button,a,[role=button]")].filter((b) => /^(Wochenplan|Disposition)$/.test((b.getAttribute("aria-label") || b.textContent || "").trim())).map((b) => b.outerHTML.slice(0, 160));
    window.__L = []; await new Promise((r) => setTimeout(r, 0)); const kn = [...document.querySelectorAll("button,a,[role=button]")].filter((b) => /^(Wochenplan|Disposition)$/.test((b.getAttribute("aria-label") || b.textContent || "").trim()) && !b.closest("form") || (b.getAttribute("aria-label") || "") === "Wochenplan");
    if (!kn.length) return { gefunden: false, knoepfe: [...document.querySelectorAll("button,a,[role=button]")].map((b) => (b.getAttribute("aria-label") || b.textContent || "").trim().slice(0, 20)).filter(Boolean).slice(0, 40) };
    const a = performance.now(); kn[0].click();
    await new Promise((r) => { const t = setInterval(() => { if (/Baustelle 1\b/.test(document.body.innerText)) { clearInterval(t); r(); } }, 5); setTimeout(() => { clearInterval(t); r(); }, 20000); });
    const sicht = performance.now() - a; await new Promise((r) => setTimeout(r, 3000));
    return { treffer: window.__treffer, gefunden: true, sichtMs: Math.round(sicht), L: window.__L.slice(), knoten: document.querySelectorAll("*").length };
  });
  const ruhig = async (sel, sichtbar) => page.evaluate(async ([sel, sichtbar]) => {
    window.__L = []; const el = document.querySelector(sel); if (!el) return null; const a = performance.now(); el.click();
    let sicht = null; const ende = a + 60000;
    while (performance.now() < ende) { await new Promise((r) => setTimeout(r, 50)); const t = performance.now();
      if (sicht == null && (!sichtbar || new RegExp(sichtbar).test(document.body.innerText))) sicht = t - a;
      const L = window.__L; const letzte = L.length ? L[L.length - 1][0] + L[L.length - 1][1] : a;
      if (sicht != null && t - Math.max(letzte, a + sicht) > 1000) break; }
    const L = window.__L.slice(); return { sichtMs: Math.round(sicht ?? -1), ruhigMs: Math.round(performance.now() - a - 1000), n: L.length, sum: L.reduce((s, [, d]) => s + d, 0), max: L.reduce((m, [, d]) => Math.max(m, d), 0), knoten: document.querySelectorAll("*").length };
  }, [sel, sichtbar]);
  const asNachPlan = await page.evaluate(() => { const A = window.__AS; return A ? { aufrufe: A.aufrufe, neu: A.neu, hoerer: A.hoerer, wecken: A.wecken } : null; });
  const ruhigEl = async (fn) => { await page.evaluate((src) => { window.__ziel = new Function("return (" + src + ")()")(); }, fn.toString()); const da = await page.evaluate(() => !!window.__ziel); if (!da) return null;
    await page.evaluate(() => { window.__ziel.setAttribute("data-zz-ziel", "1"); }); const r = await ruhig('[data-zz-ziel="1"]', null); await page.evaluate(() => document.querySelectorAll("[data-zz-ziel]").forEach((e) => e.removeAttribute("data-zz-ziel"))); return r; };
  const analyse = await ruhigEl(() => document.querySelector('[data-anker="wochenplan.analyse.knopf"]'));
  const bloecke = [];
  for (let i = 0; i < 3; i++) { const n = i; bloecke.push(await ruhigEl(new Function(`return () => document.querySelectorAll('[data-anker="wochenplan.analyse.block.kopf"]')[${n}]`)())); }
  const blockNamen = await page.evaluate(() => [...document.querySelectorAll('[data-anker="wochenplan.analyse.block"]')].map((b) => b.getAttribute("data-block")));
  let cdp = null;
  if (process.env.ZZ_PROF) { cdp = await ctx.newCDPSession(page); await cdp.send("Profiler.enable"); await cdp.send("Profiler.startPreciseCoverage", { callCount: true, detailed: false }); await cdp.send("Profiler.takePreciseCoverage");
    await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); await page.evaluate(() => { window.__zzR = {}; window.__zzC = 0; window.__zzZ = true; }); await cdp.send("Profiler.start"); }
  const pgv = { ...PG }; const lage = await ruhig('[data-view="lage"]', null);
  if (cdp) { const { profile } = await cdp.send("Profiler.stop"); const cov = await cdp.send("Profiler.takePreciseCoverage"); const r = await page.evaluate(() => ({ r: window.__zzR, c: window.__zzC, e: window.__zzErr || null }));
    fs.writeFileSync(`${S}/prof-lage.cpuprofile`, JSON.stringify(profile)); fs.writeFileSync(`${S}/prof-lage.cov.json`, JSON.stringify(cov.result.filter((x) => x.url.startsWith(APP)))); fs.writeFileSync(`${S}/prof-lage.react.json`, JSON.stringify(r)); } if (lage) { lage.pgMs = Math.round(PG.ms - pgv.ms); lage.pgN = PG.n - pgv.n; }
  const dossierSel = await page.evaluate(() => { const e = [...document.querySelectorAll("[data-view]")].find((x) => /doss/i.test(x.getAttribute("data-view"))); return e ? `[data-view="${e.getAttribute("data-view")}"]` : null; });
  const dossier = dossierSel ? await ruhig(dossierSel, null) : null;
  const leitstand = await ruhig('[data-view="fuel"]', null);
  const plan2 = null;
  await page.screenshot({ path: `${S}/zz-${name.replace(/\W+/g, "_")}.png` });
  await browser.close();
  const sum = (L) => L.reduce((s, [, d]) => s + d, 0), max = (L) => L.reduce((m, [, d]) => Math.max(m, d), 0);
  return { name, tLogin, loginLang: { n: L0.length, sum: sum(L0), max: max(L0) }, tApp, appLang: { n: L1.length, sum: sum(L1), max: max(L1) },
    plan: res.gefunden ? { treffer: res.treffer, sichtMs: res.sichtMs, lang: { n: res.L.length, sum: sum(res.L), max: max(res.L) }, knoten: res.knoten } : res.knoepfe, asNachPlan, analyse, bloecke, blockNamen, lage, dossierSel, dossier, leitstand, fehler: fehler.slice(0, 3) };
}
const out = []; const ohne = (f) => Object.fromEntries(Object.entries(BASIS).filter(([k]) => !f(k)));
const auswahl = (process.env.ZZ_FAELLE || "prod,aus,r3,add,v2").split(",");
const ECHT = JSON.parse(fs.readFileSync(`${S}/karte-echt.json`, "utf8"));
const ECHT0 = { ...ECHT, "concept:v2_perf_1219": "aus" };
const ADD = new Set(add); const FB = { "fix:dates_berlin_cache_1220": "an", "fix:wochenplan_v2_unten_1220": "an" };
const K130 = Object.fromEntries(["concept:v2_messen_echt_1219", "concept:v2_lage_komplett_1219", "concept:v2_team_ecran_1219", "concept:v2_fg_echt_1219", "concept:v2_ein_ausfuehrer_1219", "concept:v2_ergebnis_1218"].map((k) => [k, "an"]));
const PR = () => ({ ...ECHT, ...FB, "concept:v2_perf_1219": "an", ...K130 });
const F = { P: PR, P1: PR, P2: PR, A: () => ECHT0, A1: () => ECHT0, A2: () => ECHT0, B: () => ({ ...ECHT0, ...FB }), B1: () => ({ ...ECHT0, ...FB }), B2: () => ({ ...ECHT0, ...FB }), C: () => ({ ...ECHT0, ...FB, "concept:v2_perf_1219": "an" }), C1: () => ({ ...ECHT0, ...FB, "concept:v2_perf_1219": "an" }), C2: () => ({ ...ECHT0, ...FB, "concept:v2_perf_1219": "an" }), echt_t7aus: () => Object.fromEntries(Object.entries(ECHT).map(([k, v]) => [k, ADD.has(k) ? "aus" : v])), echt: () => ECHT, echt1: () => ECHT, echt2: () => ECHT, fix: () => ({ ...ECHT, "fix:app_stand_relais_1220": "an" }), fix1: () => ({ ...ECHT, "fix:app_stand_relais_1220": "an" }), fix2: () => ({ ...ECHT, "fix:app_stand_relais_1220": "an" }), echt_ohne: () => ({ ...ECHT, "concept:v2_echte_daten_1217": "aus" }), o_wp: () => ohne((k) => k === "concept:v2_ecran_wochenplan_1217"), o_lib: () => ohne((k) => k === "concept:v2_libellen_1218"), o_echt: () => ohne((k) => k === "concept:v2_echte_daten_1217"), o_terr: () => ohne((k) => k === "concept:v2_ecran_terrain_1217"), prod1: () => BASIS, prod2: () => BASIS, prod: () => BASIS, aus: () => ({}), r3: () => ohne((k) => r3.includes(k)), add: () => ohne((k) => add.includes(k)), v2: () => ohne((k) => /v2_ecran_wochenplan|v2_libellen|v2_echte_daten|v2_ecran_terrain/.test(k)) };
for (const f of auswahl) { out.push(await sitzung(f, F[f]())); fs.writeFileSync(process.env.ZZ_OUT, JSON.stringify(out, null, 0).replace(/\},\{"name/g, '},\n{"name')); }
server.close(); process.exit(0);
