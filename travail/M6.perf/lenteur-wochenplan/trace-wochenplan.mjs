// MESURE SEULE (M6.PERF, lenteur 15.11) — non versionné. Monde de banc local, jamais staging/prod.
// Liste chaque appel à l'ouverture (clic connexion → calme) puis au clic Wochenplan (data-view=plan),
// avec instant de départ, durée, nom (RPC / table), clés demandées. --latenz N : N ms par aller-retour.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import process from "node:process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const viele = (n) => { const a = []; for (let i = 0; i < process.argv.length; i++) { if (process.argv[i] !== n) continue; for (let j = i + 1; j < process.argv.length && !process.argv[j].startsWith("--"); j++) a.push(process.argv[j]); } return a; };
const CPU = Number(arg("cpu", 4)); const LAT = Number(arg("latenz", 300)); const ROLLE = arg("rolle", "master");
const VORHER = arg("vorher", "stamm"); const ZIEL = arg("ziel", "plan");
const DIST = path.resolve(arg("dist", "/tmp/claude-0/dist-prod505")); const OUT = arg("json", "/tmp/claude-0/trace.json");
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
  const { build } = await import("vite"); const base = (await import(path.join(process.cwd(), "vite.config.js"))).default;
  const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  await build({ ...cfg, configFile: false, root: process.cwd(), logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true, sourcemap: false, minify: false } });
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); res.end(fs.readFileSync(f)); });
await new Promise((r) => server.listen(0, "127.0.0.1", r)); const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: () => {} });
const SCH = viele("--schalter"); if (SCH.length) { const k = {}; for (const s of SCH) { const i = s.indexOf("="); if (i > 0) k[s.slice(0, i)] = s.slice(i + 1); }
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(k)]); }
if (process.argv.includes("--alle-lies")) {
  const doms = (await db.query("select domaene from public.kv_zeilen_domaenen")).rows.map((r) => r.domaene);
  const k = {}; for (const d of doms) { k["lies_zeile." + d] = "ein"; k["schreib_zeile." + d] = "ein"; }
  await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(k)]);
  let ok = 0; for (const d of doms) { try { await db.query("select public.kv_zeilen_form_rueckfuellen($1)", [d]); ok++; } catch (e) { console.error("rueckfuellen " + d + " : " + String(e.message).slice(0, 80)); } }
  console.error(`[monde] lies_zeile+schreib_zeile ein pour ${doms.length} domaines, formes remplies ${ok}`);
}
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))); const konto = KONTEN.find((k) => k.drole === ROLLE);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
await ctx.addInitScript(() => { window.__mutT = 0; const an = () => new MutationObserver(() => { window.__mutT = performance.now(); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); if (document.documentElement) an(); else document.addEventListener("readystatechange", an, { once: true }); });
await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; } const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
  const resp = event === "phx_join" ? { postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) } : {};
  ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } })); }); });
let phase = "avant"; let T0 = Date.now(); const appels = []; let offen = 0;
const beschreiben = (u, body) => { const p = u.pathname.replace("/rest/v1", ""); let was = p; let cles = "";
  try { const b = body ? JSON.parse(body) : null; if (b && typeof b === "object") { const k = b.p_keys || b.p_key || b.keys || b.p_kaesten || b.p_tabellen; if (k) cles = JSON.stringify(k).slice(0, 160); else cles = Object.keys(b).join(","); } } catch { /* corps non JSON */ }
  if (!p.startsWith("/rpc/")) { const q = decodeURIComponent(u.search); const km = /key=(?:eq\.|in\.)?([^&]+)/.exec(q); if (km) cles = km[1].slice(0, 160); else cles = q.slice(0, 120); }
  return { was, cles }; };
await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
  if (url.startsWith(APP.slice(0, -1))) return route.continue(); if (!url.startsWith(FAKE)) return route.abort();
  offen++; const t = Date.now(); const ph = phase; const u = new URL(url); const d = beschreiben(u, r.postData());
  let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: String(e) }; }
  if (LAT) await warten(LAT);
  try { await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); } finally { offen--; }
  let gr = null; if (d.was === "/rpc/kv_zeilen_lesen") { try { gr = JSON.parse(a.body).map((z) => z.key + "=" + (z.quelle === "zeilen" ? "zeilen" : (z.grund || "blob"))); } catch { gr = ["?"]; } }
  appels.push({ gr, phase: ph, debut: t - T0, ms: Date.now() - t, m: r.method(), ...d, s: a.status, ko: Math.round((a.body || "").length / 102.4) / 10 }); });
const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
async function ruhe(still = 1500, max = 90000) { const t0 = Date.now(); let seit = Date.now(); let l = await page.evaluate(() => window.__mutT);
  for (;;) { await warten(100); const m = await page.evaluate(() => window.__mutT); if (m !== l || offen > 0) { l = m; seit = Date.now(); } if (Date.now() - seit >= still || Date.now() - t0 > max) return Date.now() - t0 - still; } }
await page.goto(APP, { waitUntil: "load" }); await page.waitForSelector("input[type=email]", { timeout: 120000 });
await page.evaluate(() => { const b = document.querySelector('[data-welt="disposition"]'); if (b) b.click(); });
await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
const res = {};
phase = "ouverture"; T0 = Date.now(); await page.evaluate(() => document.querySelector("form button[type=submit]").click());
await page.waitForSelector("[data-view]", { timeout: 120000 }); res.menuMs = Date.now() - T0; res.ouvertureMs = await ruhe();
res.vues = await page.evaluate(() => [...document.querySelectorAll("[data-view]")].map((b) => b.getAttribute("data-view")));
phase = "vorher"; T0 = Date.now(); res.vorherKlick = await page.evaluate((x) => { const l = [...document.querySelectorAll(`[data-anker="menue-eintrag-${x}"], [data-view="${x}"]`)]; const b = l.find((e) => e.offsetParent) || l[0]; if (!b) return "aucun"; b.click(); return b.outerHTML.slice(0, 120); }, VORHER); res.vorherMs = await ruhe();
await cdp.send("Network.enable"); const stacks = [];
cdp.on("Network.requestWillBeSent", (e) => { if (!e.request.url.startsWith(FAKE)) return; const fr = (e.initiator && e.initiator.stack) ? [] : null;
  if (fr) { let st = e.initiator.stack; while (st && fr.length < 14) { for (const c of st.callFrames) { if (fr.length < 14) fr.push((c.functionName || "?") + "@" + c.url.split("/").pop() + ":" + (c.lineNumber + 1)); } st = st.parent; } }
  stacks.push({ phase, t: Date.now() - T0, url: e.request.url.replace(FAKE, "").slice(0, 110), stack: fr }); });
const lt = async () => page.evaluate(() => window.__lt.splice(0));
await page.evaluate(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ["longtask"] }); } catch { /* */ } });
// (a) clic Wochenplan → semaine visible
phase = "zentrale"; T0 = Date.now();
// la « Disposition » ouvre la Zentrale sur son dernier onglet (Baustellen-Postfach au banc) : on y va d'abord, au calme, puis on mesure le clic sur l'onglet Wochenplan
await page.evaluate((x) => { const l = [...document.querySelectorAll(`[data-anker="menue-eintrag-${x}"]`)]; (l.find((e) => e.offsetParent) || l[0])?.click(); }, ZIEL); res.zentraleMs = await ruhe(); await lt(); phase = "a_clic"; T0 = Date.now();
res.a_klick = await page.evaluate(() => { const kand = [...document.querySelectorAll("button, a, [role=tab]")].filter((e) => e.offsetParent && !(e.getAttribute("data-anker") || "").startsWith("menue") && !e.closest("[data-anker^=menue]") && [...e.querySelectorAll("b, span"), e].some((x) => (x.childElementCount === 0 || x === e) && /^\s*Wochenplan\s*$/.test(x.textContent))); const b = kand[0]; if (!b) return "aucun onglet Wochenplan"; b.click(); return b.outerHTML.slice(0, 200); });
try { await page.waitForSelector('[data-anker="plan"]', { timeout: 45000, state: "attached" }); } catch { res.a_anker = await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-anker]")].map((x) => x.getAttribute("data-anker")))].slice(0, 80)); res.a_text = await page.evaluate(() => (document.querySelector(".content") || document.body).innerText.slice(0, 600)); await page.screenshot({ path: OUT + ".png" }); fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); console.log("PLAN ABSENT", JSON.stringify(res.a_anker), res.a_text); process.exit(3); }
res.a_visibleMs = Date.now() - T0;
res.a_calmeMs = await ruhe(); const lta = await lt(); res.a_lt = { n: lta.length, ms: lta.reduce((x, e) => x + e[1], 0), max: Math.max(0, ...lta.map((e) => e[1])) };
res.a_noeuds = await page.evaluate(() => document.querySelector('[data-anker="plan"]')?.querySelectorAll("*").length || 0);
// (b) frappe dans une case
const feld = await page.evaluate(() => { const l = [...document.querySelectorAll('[data-anker="plan"] input:not([type=checkbox]):not([type=radio]):not([type=date]):not([readonly]):not([disabled]), [data-anker="plan"] textarea:not([readonly])')].filter((x) => x.offsetParent);
  if (!l.length) return null; const el = l[0]; el.setAttribute("data-perf-feld", "1"); return { n: l.length, tag: el.tagName, name: el.name || el.placeholder || el.getAttribute("aria-label") || el.className.slice(0, 40), v: el.value.slice(0, 30) }; });
res.b_feld = feld;
if (feld) {
  await page.evaluate(() => { window.__k = []; const el = document.querySelector("[data-perf-feld]"); el.addEventListener("keydown", () => { window.__k.push({ d: performance.now(), m: null }); }, true);
    new MutationObserver(() => { const k = window.__k[window.__k.length - 1]; if (k && k.m == null) k.m = performance.now(); }).observe(document.querySelector('[data-anker="plan"]'), { subtree: true, childList: true, characterData: true, attributes: true });
    const raf = () => { const k = window.__k[window.__k.length - 1]; if (k && k.f == null && k.d) k.f = performance.now(); requestAnimationFrame(raf); }; requestAnimationFrame(raf); });
  await page.click("[data-perf-feld]"); await page.keyboard.press("End"); await lt(); phase = "b_frappe"; T0 = Date.now();
  for (const ch of " perf") { await page.keyboard.type(ch); await warten(250); }
  await warten(600);
  res.b_frappes = await page.evaluate(() => window.__k.map((k) => ({ bisMut: k.m == null ? null : Math.round(k.m - k.d), bisFrame: k.f == null ? null : Math.round(k.f - k.d) })));
  const ltb = await lt(); res.b_lt = { n: ltb.length, ms: ltb.reduce((x, e) => x + e[1], 0), max: Math.max(0, ...ltb.map((e) => e[1])) };
  // (c) enregistrement : on quitte la case
  phase = "c_enregistrer"; T0 = Date.now(); await page.keyboard.press("Tab"); res.c_calmeMs = await ruhe(2500, 60000);
  const ltc = await lt(); res.c_lt = { n: ltc.length, ms: ltc.reduce((x, e) => x + e[1], 0), max: Math.max(0, ...ltc.map((e) => e[1])) };
}
// (d) au repos sur le plan, 40 s : la salve
await lt(); phase = "d_repos"; T0 = Date.now();
await page.evaluate(() => { window.__mutN = []; new MutationObserver((l) => { window.__mutN.push([Math.round(performance.now()), l.length]); }).observe(document.querySelector('[data-anker="plan"]'), { subtree: true, childList: true, characterData: true, attributes: true }); window.__d0 = performance.now(); });
await warten(40000);
res.d_mut = await page.evaluate(() => window.__mutN.map(([t, n]) => [Math.round(t - window.__d0), n]));
const ltd = await lt(); res.d_lt = ltd; res.stacks = stacks;
res.appels = appels; fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
for (const ph of ["a_clic", "b_frappe", "c_enregistrer", "d_repos"]) { const l = appels.filter((a) => a.phase === ph); console.log(`${ph}: ${l.length} appels, calme à ${""} ms`); }
await browser.close(); server.close(); await db.close();
