// ============================================================
//  PROFILS 1111 · TEAMLEITER · axe L (lenteur mesurée) — l'aide commune des
//  sondes tl-l-*.mjs. Poste M2.p-tl-l.
//
//  LOCAL SEULEMENT. L'app CONSTRUITE (vite build de prod) est servie sur
//  127.0.0.1 ; le monde de banc du dépôt (scripts/r33/boot-bank/welt.mjs :
//  PGlite, toutes les migrations, un compte par rôle) répond par le double
//  PgRest (scripts/r33/boot-bank/pgrest.mjs). Données inventées.
//
//  Différence voulue avec bank.mjs et les parcours (page.route) : ici le
//  double PgRest est un VRAI serveur HTTP local, pas une route Playwright.
//  Raison : une route Playwright coupe le cache HTTP du navigateur ; or le
//  « démarrage à chaud » se mesure avec le cache des /assets (immutable en
//  prod, public/_headers l.99-100) et le cache de code V8. L'adresse Supabase
//  du build est donc http://api.bank.localhost:<port fixe>.
//
//  Réseau : Chromium ne résout QUE les deux hôtes locaux
//  (--host-resolver-rules … MAP * ~NOTFOUND, --no-proxy-server). Toute
//  requête vers un autre hôte échoue et est COMPTÉE (il en faut 0).
//
//  Modèle de réseau (celui de bank.mjs, relevé Staging W2-P17) : par requête
//  RTT + octets / débit. Défauts : --rtt 250 (ms) --bw 2e6 (octets/s). Les
//  /assets sont servis en gzip, avec le même modèle. 6 connexions par hôte :
//  c'est Chromium lui-même (HTTP/1.1).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";

const ROOT = process.cwd();
const require = createRequire(path.join(ROOT, "package.json"));
export const APP_HOST = "bank.staging.localhost";
export const API_HOST = "api.bank.localhost";
export const API_PORT = Number(process.env.TL_L_API_PORT || 54391);
export const API = `http://${API_HOST}:${API_PORT}`;
export const PASSWORT = "bank";
export const JETZT = "2026-11-11T10:00:00+01:00";   // horloge de la page, fixe : mêmes semaines à chaque train

export const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
export const flag = (n) => process.argv.includes("--" + n);
export const mediane = (l) => { const s = [...l].filter((x) => x != null && Number.isFinite(x)).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
export const pire = (l) => { const s = l.filter((x) => x != null && Number.isFinite(x)); return s.length ? Math.max(...s) : null; };

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const GZIP = new Set([".js", ".mjs", ".css", ".html", ".json", ".svg", ".webmanifest", ".wasm"]);

/** Le build de prod, adresse Supabase = le double local. Réutilisé s'il existe. */
export function bauen(dist = path.resolve(arg("dist", process.env.TL_L_DIST || path.join(os.tmpdir(), "josan-tl-l-dist")))) {
  const marke = path.join(dist, ".tl-l-build.json");
  const kopf = execSync("git rev-parse HEAD", { cwd: ROOT, encoding: "utf8" }).trim();
  // Le build se refait quand les SOURCES de l'app changent (pas à chaque commit de rapport).
  const quelle = execSync("git rev-parse HEAD:src HEAD:public HEAD:index.html HEAD:vite.config.js HEAD:package-lock.json", { cwd: ROOT, encoding: "utf8" }).trim().split("\n").join("+");
  const da = fs.existsSync(marke) ? JSON.parse(fs.readFileSync(marke, "utf8")) : null;
  const extra = process.env.TL_L_BUILD_ARGS || "";   // ex. « --minify false » pour un profil CPU lisible (sonde tl-l-profil.mjs)
  if (!flag("neu-bauen") && da && da.quelle === quelle && da.api === API && (da.extra || "") === extra && fs.existsSync(path.join(dist, "index.html"))) return { dist, kopf };
  console.error(`[tl-l] vite build → ${dist} (@${kopf.slice(0, 10)})`);
  execSync(`npx vite build --outDir ${JSON.stringify(dist)} --emptyOutDir --logLevel error ${extra}`, { cwd: ROOT, stdio: ["ignore", "ignore", "ignore"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: API, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  fs.writeFileSync(marke, JSON.stringify({ kopf, quelle, api: API, extra }));
  return { dist, kopf };
}

/** Tous les fichiers de /assets : brut et gzip. */
export function chunkTafel(dist) {
  const dir = path.join(dist, "assets");
  const t = new Map();
  for (const f of fs.readdirSync(dir)) { const b = fs.readFileSync(path.join(dir, f)); t.set(f, { brut: b.length, gzip: GZIP.has(path.extname(f)) ? zlib.gzipSync(b, { level: 9 }).length : b.length }); }
  return t;
}
/** « App-mgFCq-sg.js » → « App.js » : le nom sans l'empreinte, comparable d'un train à l'autre. */
export const ohneHash = (f) => f.replace(/-[A-Za-z0-9_-]{8}(\.[a-z0-9.]+)$/, "$1");

const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/** Monde + deux serveurs locaux + Chromium. */
// Repris tel quel de scripts/profils-1111/ma-l-banc.mjs (M2.p-ma-l, branche m2/p-ma-l-1111) : même jeu gonflé pour tous les profils.
/**
 * LE JEU GONFLÉ (avenant 2 de la consigne, 11.11) : 86 Mitarbeiter, 2 ans de données. INVENTÉ — la taille réelle de la
 * prod est INCONNUE (elle ne se lit pas). Fait ici, pas dans welt.mjs :
 *   · 86 MA : `weltBauen({ ma: 86 })` (option existante du monde) ;
 *   · semaines : une par lundi depuis 2 ans jusqu'à la dernière du monde (copie de la semaine modèle), en KV et en
 *     tables par la vraie RPC `plan_woche_schreiben` (compte master), `plan:index` complété ;
 *   · chaque état `state:*` qui est une LISTE d'objets à `id` est répété `facteur` fois (ids suffixés) : demandes,
 *     messages, confirmations… grossissent comme après deux ans d'usage.
 */
export async function gonfler(db, KONTEN_, { ans = 2, facteur = 20, log = () => {} } = {}) {
  const pad = (n) => String(n).padStart(2, "0");
  const wTag = (m) => { const so = new Date(m.getTime() + 6 * 86400000); return `${pad(m.getUTCDate())}.${pad(m.getUTCMonth() + 1)}-${pad(so.getUTCDate())}.${pad(so.getUTCMonth() + 1)}.${String(so.getUTCFullYear()).slice(2)}`; };
  const idx = JSON.parse((await db.query("select value from public.app_state where key = 'plan:index'")).rows[0].value);
  const vorlage = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + idx[idx.length - 1]])).rows[0].value);
  const erste = new Date(JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + idx[0]])).rows[0].value).monday);
  const master = KONTEN_.find((k) => k.drole === "master");
  const neu = [];
  for (let i = ans * 52; i >= 1; i--) {
    const m = new Date(erste.getTime() - i * 7 * 86400000); const tag = wTag(m); if (idx.includes(tag)) continue; neu.push(tag);
    const w = { ...vorlage, tag, monday: m.toISOString() };
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", ["plan:week:" + tag, JSON.stringify(w)]);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null)", [tag, JSON.stringify(w)]); } catch { /* la copie KV suffit à la lecture du MA */ }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  }
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'plan:index'", [JSON.stringify([...neu, ...idx])]);
  let listen = 0;
  await db.exec("set session_replication_role = replica");   // monde du banc seulement : pas de garde ni de miroir pendant le gonflage
  try {
    for (const z of (await db.query("select key, value from public.app_state where key like 'state:%' and key <> 'state:dokumente'")).rows) {
      let v; try { v = typeof z.value === "string" ? JSON.parse(z.value) : z.value; } catch { continue; }
      if (!Array.isArray(v) || !v.length || v.length > 2000 || !v.every((x) => x && typeof x === "object" && "id" in x)) continue;
      const gross = []; for (let f = 0; f < facteur; f++) for (const x of v) gross.push(f ? { ...x, id: `${x.id}-g${f}` } : x);
      await db.query("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(gross), z.key]); listen++;
    }
  } finally { await db.exec("set session_replication_role = origin"); }
  const n = (await db.query("select count(*)::int n, sum(octet_length(value))::bigint b from public.app_state")).rows[0];
  log(`gonflé : +${neu.length} semaines (${neu[0]} … ), ${listen} listes ×${facteur} — app_state ${n.n} clés, ${(Number(n.b) / 1e6).toFixed(1)} Mo (INVENTÉ, taille réelle inconnue)`);
  return { semaines: neu.length, listes: listen, cles: n.n, mo: +(Number(n.b) / 1e6).toFixed(1) };
}

export async function bancStarten({ rtt = Number(arg("rtt", 250)), bw = Number(arg("bw", 2e6)), gonfle = flag("gonfle"), log = () => {} } = {}) {
  process.env.TZ = "UTC";   // welt.mjs pose ses semaines en heure locale (remarque des parcours 001/012)
  const { dist, kopf } = bauen();
  const { weltBauen, KONTEN } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
  const { PgRest } = await import(path.join(ROOT, "scripts/r33/boot-bank/pgrest.mjs"));
  const { chromium } = require("playwright");
  const { WebSocketServer } = require("ws");
  const { db } = await weltBauen({ log: (s) => log("[welt] " + s), ma: gonfle ? 86 : 0 });
  const monde = gonfle ? await gonfler(db, KONTEN, { log: (s) => log("[welt] " + s) }) : null;
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const rest = new PgRest(db, nutzer);
  const netz = { rtt, bw };

  // --- les fichiers de l'app, gzip en mémoire, en-têtes de cache comme public/_headers ---
  const cache = new Map();
  const lies = (f) => { if (!cache.has(f)) { const roh = fs.readFileSync(f); cache.set(f, { roh, gz: GZIP.has(path.extname(f)) ? zlib.gzipSync(roh) : null }); } return cache.get(f); };
  // précompression au départ : sinon le 1er passage « à froid » paie le gzip du serveur de banc (≈ 1,5 s mesurées le 11.11)
  for (const d of [dist, path.join(dist, "assets"), path.join(dist, "fonts")]) if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isFile()) lies(p); }
  const statik = [];   // { t, pfad, octets }
  let offen = 0;       // requêtes en vol (fichiers + API)
  const appServer = http.createServer(async (req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(dist, p);
    if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, "index.html");
    const { roh, gz } = lies(f);
    const mitGz = gz && /gzip/.test(String(req.headers["accept-encoding"] || ""));
    const koerper = mitGz ? gz : roh;
    const immutable = p.startsWith("/assets/") || p.startsWith("/fonts/");
    statik.push({ t: performance.now(), pfad: p, octets: koerper.length });
    offen++;
    await schlaf(netz.rtt + (koerper.length / netz.bw) * 1000);
    offen--;
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-length": koerper.length,
      ...(mitGz ? { "content-encoding": "gzip" } : {}), "cache-control": immutable ? "public, max-age=31536000, immutable" : "no-cache" });
    res.end(koerper);
  });
  await new Promise((r) => appServer.listen(0, "127.0.0.1", r));
  const APP = `http://${APP_HOST}:${appServer.address().port}/`;

  // --- le double PgRest en vrai serveur ---
  const appels = [];   // journal : { i, t0, t1, m, pfad, suche, koerper (empreinte), octets, up, db, st }
  const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,PATCH,PUT,DELETE,OPTIONS",
    "access-control-expose-headers": "content-range", "access-control-max-age": "3600", "timing-allow-origin": "*" };
  const apiServer = http.createServer((req, res) => {
    if (req.method === "OPTIONS") { res.writeHead(204, CORS); return res.end(); }   // prévol : hors modèle, non compté (mis en cache 1 h comme Supabase)
    const teile = [];
    req.on("data", (c) => teile.push(c));
    req.on("end", async () => {
      const body = Buffer.concat(teile).toString("utf8");
      const u = new URL(req.url, API);
      const e = { i: appels.length, t0: performance.now(), t1: null, m: req.method, pfad: u.pathname.replace(/^\/(rest|auth|storage|functions)\/v1\//, "$1:"), suche: u.search,
        koerper: body ? crypto.createHash("sha1").update(body).digest("hex").slice(0, 12) : "", up: Buffer.byteLength(body), octets: 0, db: 0, st: 0, schluessel: "" };
      try { const b = JSON.parse(body || "null"); const z = Array.isArray(b) ? b[0] : b; if (z) e.schluessel = String(z.key || z.p_key || (Array.isArray(z.p_keys) ? z.p_keys.slice(0, 4).join("+") + (z.p_keys.length > 4 ? `+…(${z.p_keys.length})` : "") : "") || z.p_praefix || "").slice(0, 120); } catch { /* pas du JSON */ }
      appels.push(e); offen++;
      const d0 = rest.dbMs;
      let a;
      try { a = await rest.behandeln({ method: req.method, url: API + req.url, headers: req.headers, body }); } catch (x) { a = { status: 500, body: JSON.stringify({ message: String(x) }) }; }
      e.db = Math.round(rest.dbMs - d0);
      const aus = Buffer.from(a.body || "");
      e.octets = aus.length; e.st = a.status;
      await schlaf(netz.rtt + ((aus.length + e.up) / netz.bw) * 1000);
      res.writeHead(a.status, { "content-type": "application/json", "content-length": aus.length, ...CORS, ...(a.headers || {}) });
      res.end(aus);
      e.t1 = performance.now(); offen--;
    });
  });
  // temps réel : le Phoenix join est confirmé, puis silence (comme bank.mjs)
  const wss = new WebSocketServer({ server: apiServer });
  wss.on("connection", (ws) => ws.on("message", (roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else antwort({});
  }));
  await new Promise((r) => apiServer.listen(API_PORT, "127.0.0.1", r));

  const exe = ["/opt/pw-browsers/chromium", process.env.CHROME_PATH].find((p) => p && fs.existsSync(p) && fs.statSync(p).isFile());
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${APP_HOST} 127.0.0.1, MAP ${API_HOST} 127.0.0.1, MAP * ~NOTFOUND`] });

  /**
   * Un contexte NEUF (cache vide = à froid) à la taille donnée. `cpu` = ralenti CDP (4 = téléphone).
   * Rend { page, cdp, fremd, fehler, … } ; rien n'est encore chargé.
   */
  async function kontext({ breite, hoehe, cpu = 1, telefon = false }) {
    const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, ...(telefon ? { isMobile: true, hasTouch: true } : {}),
      serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
      await ctx.routeWebSocket((u) => !/^wss?:\/\/(127\.0\.0\.1|localhost)([:\/]|$)/.test(String(u)), (ws) => { console.error("WS hors 127 refusé : " + new URL(String(ws.url())).host); ws.close(); }); // garde réseau (alerte A …mr93)
    const page = await ctx.newPage();
    const fremd = []; const fehler = [];
    page.on("request", (r) => { const h = (() => { try { return new URL(r.url()).hostname; } catch { return ""; } })(); if (h && h !== APP_HOST && h !== API_HOST && !/^(data|blob|about):/.test(r.url())) fremd.push(r.url().slice(0, 120)); });
    page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 200)));
    // Horloge de la page : Date décalée pour que chaque chargement commence à JETZT (le temps coule ; performance.now() reste
    // celui du navigateur — page.clock le remplacerait et fausserait les durées après un rechargement).
    await page.addInitScript((ziel) => {
      const R = Date; const versatz = ziel - R.now();
      function D(...a) { if (!new.target) return new R(R.now() + versatz).toString(); return a.length ? new R(...a) : new R(R.now() + versatz); }
      D.prototype = R.prototype; D.now = () => R.now() + versatz; D.parse = R.parse; D.UTC = R.UTC;
      window.Date = D;
    }, new Date(JETZT).getTime());
    // Dans la page : tâches longues, dernière mutation du DOM, commits React (crochet DevTools, présent aussi en prod).
    await page.addInitScript(() => {
      const M = (window.__tl = { lt: [], mut: 0, commits: 0, wurzeln: 0 });
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) M.lt.push({ s: Math.round(e.startTime), d: Math.round(e.duration) }); }).observe({ type: "longtask", buffered: true }); } catch { /* pas de longtask */ }
      const beob = () => new MutationObserver(() => { M.mut = performance.now();
        if (M.form == null && document.querySelector("input[type=email]")) M.form = M.mut;      // le formulaire de connexion est là
        if (M.nav == null && document.querySelector("nav.side-nav")) M.nav = M.mut;             // le menu est là
      }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true });
      if (document.documentElement) beob(); else document.addEventListener("readystatechange", beob, { once: true });
      if (!window.__REACT_DEVTOOLS_GLOBAL_HOOK__) window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, renderers: new Map(), inject() { M.wurzeln++; return M.wurzeln; },
        onCommitFiberRoot() { M.commits++; }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {} };
    });
    const cdp = await ctx.newCDPSession(page);
    if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    return { ctx, page, cdp, fremd, fehler, cpu };
  }

  /** Attend le calme : aucune requête ouverte, aucune mutation ni réponse depuis `still` ms. Rend l'instant (horloge de la page) de la dernière activité. */
  async function ruhe(page, { still = 600, max = 20000, ab = 0 } = {}) {
    const ende = performance.now() + max;
    let letzteAntwort = performance.now();
    let n = appels.length; let s = statik.length;
    for (;;) {
      await schlaf(50);
      if (offen > 0 || appels.length !== n || statik.length !== s) { letzteAntwort = performance.now(); n = appels.length; s = statik.length; }
      const z = await page.evaluate(() => ({ jetzt: performance.now(), mut: window.__tl ? window.__tl.mut : 0 })).catch(() => null);
      if (!z) continue;   // navigation en cours
      const stillSeit = Math.min(z.jetzt - Math.max(z.mut, ab), performance.now() - letzteAntwort);
      if (offen === 0 && stillSeit >= still) return { bis: Math.max(z.mut, ab), ruhig: true };
      if (performance.now() > ende) return { bis: Math.max(z.mut, ab), ruhig: false };
    }
  }

  /** Les ressources (Resource Timing) arrivées depuis `ab` (horloge de la page). */
  const ressourcen = (page, ab) => page.evaluate((ab) => performance.getEntriesByType("resource").filter((e) => e.startTime >= ab - 1).map((e) => ({
    name: e.name, s: Math.round(e.startTime), e: Math.round(e.responseEnd), transfert: e.transferSize, code: e.encodedBodySize, brut: e.decodedBodySize, art: e.initiatorType })), ab).catch(() => []);

  const zustand = (page) => page.evaluate(() => ({ jetzt: performance.now(), commits: window.__tl.commits, form: window.__tl.form ?? null, nav: window.__tl.nav ?? null, lt: window.__tl.lt.slice(), knoten: document.getElementsByTagName("*").length,
    breit: document.documentElement.scrollWidth, sicht: document.documentElement.clientWidth }));

  async function schliessen() { await browser.close().catch(() => {}); wss.close(); await new Promise((r) => appServer.close(r)); apiServer.closeAllConnections?.(); await new Promise((r) => apiServer.close(r)); await db.close().catch(() => {}); }

  return { APP, API, dist, kopf, db, monde, rest, KONTEN, netz, appels, statik, kontext, ruhe, ressourcen, zustand, schliessen, chunks: chunkTafel(dist) };
}

/** Résume un lot d'appels du journal : nombre, octets, doublons exacts, vagues en cascade. */
export function appelBilanz(liste) {
  const fertig = liste.filter((x) => x.t1 != null);
  const je = new Map();
  for (const x of fertig) { const k = `${x.m} ${x.pfad}${x.suche} ${x.koerper}`; if (!je.has(k)) je.set(k, []); je.get(k).push(x); }
  const doppelt = [...je.entries()].filter(([, l]) => l.length > 1).map(([, l]) => ({ appel: `${l[0].m} ${l[0].pfad}${l[0].suche.slice(0, 90)}${l[0].schluessel ? " [" + l[0].schluessel + "]" : ""}`, fois: l.length, octets: l.reduce((a, x) => a + x.octets, 0) }));
  // cascade : plus longue chaîne « B part après la fin de A »
  const s = [...fertig].sort((a, b) => a.t0 - b.t0);
  const tiefe = s.map(() => 1);
  for (let i = 0; i < s.length; i++) for (let j = 0; j < i; j++) if (s[j].t1 <= s[i].t0 && tiefe[j] + 1 > tiefe[i]) tiefe[i] = tiefe[j] + 1;
  return { n: fertig.length, octets: fertig.reduce((a, x) => a + x.octets, 0), monte: fertig.reduce((a, x) => a + x.up, 0), db_ms: fertig.reduce((a, x) => a + x.db, 0),
    doublons: doppelt.reduce((a, d) => a + d.fois - 1, 0), doublons_detail: doppelt, cascade: s.length ? Math.max(...tiefe) : 0,
    erreurs: fertig.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.pfad}`),
    plus_gros: [...fertig].sort((a, b) => b.octets - a.octets).slice(0, 3).map((x) => `${Math.round(x.octets / 1024)} Ko ${x.m} ${x.pfad}${x.schluessel ? " [" + x.schluessel + "]" : x.suche.slice(0, 60)}`),
    ecrit: fertig.filter((x) => x.m !== "GET" && x.m !== "HEAD" && !x.pfad.startsWith("rest:rpc/") && !x.pfad.startsWith("auth:")).map((x) => `${x.m} ${x.pfad}`) };
}

/** Connexion par l'onglet « Disposition » ; rend l'instant de l'envoi (horloge de la page). Pour les sondes .rouge. */
export async function anmelden(page, konto = "p-rolle-teamleiter@bank.test") {
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(300);
  await page.fill("input[type=email]", konto);
  await page.fill("input[type=password]", PASSWORT);
  const t0 = await page.evaluate(() => { const t = performance.now(); document.querySelector("form button[type=submit]").click(); return t; });
  await page.waitForSelector("nav.side-nav", { timeout: 120000, state: "attached" });
  return t0;
}

/** Avant-passage non mesuré (écritures de premier démarrage du monde neuf) : Administrator puis le compte joué. */
export async function vorlauf(b, konten = ["p-rolle-master@bank.test", "p-rolle-teamleiter@bank.test"]) {
  for (const konto of konten) {
    const k = await b.kontext({ breite: 1440, hoehe: 900 });
    await k.page.goto(b.APP, { waitUntil: "domcontentloaded" });
    await anmelden(k.page, konto);
    await b.ruhe(k.page, { still: 1500, max: 40000 });
    await k.ctx.close();
  }
}

/** Clic sur un sélecteur puis calme ; rend les appels du geste (journal) ou null si l'élément manque. */
export async function geste(b, page, sel, { still = 600 } = {}) {
  const i0 = b.appels.length;
  const t0 = await page.evaluate((s) => { const el = document.querySelector(s); if (!el) return null; const t = performance.now(); el.click(); return t; }, sel);
  if (t0 == null) return null;
  const r = await b.ruhe(page, { ab: t0, still });
  return { ms: Math.round(r.bis - t0), calme: r.ruhig, appels: b.appels.slice(i0) };
}

/** Ouvre une vue du menu (repli par l'onglet du groupe quand l'entrée atterrit ailleurs). */
export async function vueOeffnen(b, page, view) {
  let g = await geste(b, page, `[data-anker="menue-eintrag-${view}"]`);
  const pfad = await page.evaluate(() => location.pathname);
  if (g && !(pfad === "/" + view || pfad.startsWith("/" + view + "/"))) g = (await geste(b, page, `nav.zentrale-glieder [data-anker$=".${view}"]`)) || g;
  return g;
}
