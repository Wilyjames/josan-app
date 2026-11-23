// Charge 1061 (M8.g2) : node charge-1061.mjs <arbre T10 f556fc580b> <sortie.json> <carte.json>   (cwd = l'arbre)
// vite DEV (jamais de build servi), Supabase doublé par PGlite (scripts/r33/boot-bank : toutes les migrations, RLS par compte),
// temps réel : join/heartbeat acquittés (app_state_rt « SUBSCRIBED » comme en prod), aucun événement poussé.
// Tout hôte autre que l'app et le double est coupé et compté. Deux mondes : AUS (carte) et AN (carte + 2 clés).
// Par profil (master, teamleiter, mitarbeiter) : 5 phases de 60 s, onglet visible, puis 120 s onglet caché.
import fs from "node:fs"; import path from "node:path";
const [W, OUT, CARTE] = process.argv.slice(2);
const carte = JSON.parse(fs.readFileSync(CARTE, "utf8"));
const AN_KEYS = { "glocke:frisch_1123": "an", "glocke:erledigt_raeumt_1123": "an" };
const PHASE_MS = Number(process.env.PHASE_MS || 60000), VERSTECKT_MS = Number(process.env.VERSTECKT_MS || 120000);
const FAKE = "https://bank.supabase.co";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
  VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" });
const { weltBauen, KONTEN, PASSWORT } = await import(W + "/scripts/r33/boot-bank/welt.mjs");
const { PgRest } = await import(W + "/scripts/r33/boot-bank/pgrest.mjs");
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: path.join(W, "vite.config.js"), logLevel: "error", server: { host: "127.0.0.1", port: 0, hmr: false, allowedHosts: ["bank.staging.localhost"] } });
await server.listen(); const PORT = server.httpServer.address().port; const APP = `http://bank.staging.localhost:${PORT}/`;
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const welten = {};
for (const [m, extra] of [["AUS", {}], ["AN", AN_KEYS]]) {
  const { db } = await weltBauen({ log: () => {} });
  await db.query(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ ...carte, ...extra })]);
  welten[m] = db;
}
const schluessel = (url, method, body) => { const u = new URL(url); const p = u.pathname;
  if (p.startsWith("/rest/v1/rpc/")) return "rpc/" + p.slice(13);
  if (p.startsWith("/rest/v1/app_state")) { const k = decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || ""); return "app_state" + (k ? "[" + k.slice(0, 40) + "]" : ""); }
  if (p.startsWith("/rest/v1/")) return p.slice(9) + (method !== "GET" ? " " + method : "");
  return p.replace(/^\/(auth|functions|storage)\/v1\//, "$1/").slice(0, 50); };

async function profil(m, drole) {
  const konto = KONTEN.find((k) => k.drole === drole); const istMa = drole === "mitarbeiter";
  const rest = new PgRest(welten[m], nutzer);
  const ctx = await browser.newContext({ viewport: istMa ? { width: 390, height: 844 } : { width: 2560, height: 1080 }, serviceWorkers: "block" });
  const page = await ctx.newPage(); const reqs = []; const fremd = []; let phase = "boot"; const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 120)));
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let x; try { x = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(x); const [jr, ref, topic, event, payload] = arr ? x : [x.join_ref, x.ref, x.topic, x.event, x.payload];
    const ok = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") ok({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") ok({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(new URL(url).host); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    reqs.push({ t: Date.now(), phase, k: schluessel(url, r.method(), r.postData()), st: a.status });
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (!istMa) { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForTimeout(45000); phase = "ruhe";
  const nav = (v) => page.evaluate((v) => { history.pushState({ josanOrt: "/" + v }, "", "/" + v); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/" + v } })); }, v);
  const klick = (sel, t) => page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || x.getAttribute("aria-label") || "").includes(t)); if (el) { el.click(); return true; } return false; }, { sel, t }).catch(() => false);
  const sicht = (re) => page.evaluate((re) => new RegExp(re).test(document.body.innerText || ""), re).catch(() => false);
  const PHASEN = istMa ? [
    ["glocke", async () => klick("button, [role=button]", "Benachrichtigung") || klick(".nbell, button.nbell", "")],
    ["heute-fuerdich", async () => klick("nav button, .tabbar button, .ma-nav button", "Heute")],
    ["chat-todokarten", async () => { const a = await klick("nav button, .tabbar button, .ma-nav button", "Chat"); await page.waitForTimeout(800); const b = await klick(".maapp button, .maapp li, .maapp a", "Disposition"); return a && b; }],
    ["kraftstoff", async () => klick("nav button, .tabbar button, .ma-nav button", "Tank") || klick("nav button, .tabbar button", "Kraftstoff")],
    ["chat", async () => klick("nav button, .tabbar button, .ma-nav button", "Chat")],
  ] : [
    ["glocke", async () => page.evaluate(() => { const b = document.querySelector(".nbell, button.nbell, [class*=nbell] button, button[aria-label*=Benachricht]"); if (b) { b.click(); return true; } return false; })],
    ["team-anforderungen", async () => { await page.keyboard.press("Escape").catch(() => {}); await nav("team"); await page.waitForTimeout(3000); return klick("button, [role=tab], li, a", "Anforderungen"); }],
    ["team-gespraech", async () => { await nav("team"); await page.waitForTimeout(2500); return klick(".list button, .list li, [data-anker^='team.']", "Team"); }],
    ["kraftstoff", async () => { await nav("kraftstoff"); return true; }],
    ["chat", async () => { await nav("msgs"); return true; }],
  ];
  const o = { rolle: drole, phasen: {} };
  for (const [name, tun] of PHASEN) { phase = name; const geste = await tun().catch(() => false); await page.waitForTimeout(1500);
    const t0 = Date.now(); const ab = reqs.length; await page.waitForTimeout(PHASE_MS - 1500);
    const n = reqs.slice(ab).filter((x) => x.t >= t0); const z = {}; for (const x of n) z[x.k] = (z[x.k] || 0) + 1;
    o.phasen[name] = { geste, proMin: Math.round(n.length * 60000 / (Date.now() - t0) * 10) / 10, schluessel: z,
      anforderungenSichtbar: await sicht("Anforderungen|Für dich"), kanal: await page.evaluate(async () => { try { const k = await import("/src/lib/kanalstatus.js"); const z = k.kanalZustand("app_state_rt"); return z ? z.status : null; } catch { return "?"; } }) }; }
  phase = "versteckt";
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event("blur")); });
  const v0 = Date.now(); const vab = reqs.length; await page.waitForTimeout(VERSTECKT_MS);
  const vn = reqs.slice(vab).filter((x) => x.t >= v0 + 2000); const vz = {}; for (const x of vn) vz[x.k] = (vz[x.k] || 0) + 1;
  o.versteckt = { sek: Math.round(VERSTECKT_MS / 1000), anfragen: vn.length, schluessel: vz };
  o.visibleGesamtProMin = Math.round(Object.values(o.phasen).reduce((a, p) => a + p.proMin, 0) / Object.keys(o.phasen).length * 10) / 10;
  o.fehler = fehler.length; o.fehlerText = fehler.slice(0, 3); o.fremd = fremd.length; o.status4xx5xx = reqs.filter((x) => x.st >= 400).length;
  o.status4xx5xxNachSchluessel = {}; for (const x of reqs) if (x.st >= 400) { const k = x.st + " " + x.k; o.status4xx5xxNachSchluessel[k] = (o.status4xx5xxNachSchluessel[k] || 0) + 1; }
  await ctx.close(); return o;
}
const res = { carte: path.basename(CARTE), carteCles: Object.keys(carte).length, an: AN_KEYS, phaseMs: PHASE_MS, verstecktMs: VERSTECKT_MS, modes: {} };
const ROLLEN = (process.env.ROLLEN || "master,teamleiter,mitarbeiter").split(",");
const jobs = []; for (const m of ["AUS", "AN"]) for (const r of ROLLEN) jobs.push(profil(m, r).then((o) => { res.modes[m + "-" + r] = o; }, (e) => { res.modes[m + "-" + r] = { fehler: String(e).slice(0, 200) }; }));
await Promise.all(jobs);
fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); await browser.close(); await server.close(); console.log("ok"); process.exit(0);
