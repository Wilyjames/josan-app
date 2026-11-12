// ============================================================
//  PROFILS-1111 · Einsatzleitung / Dispo · axe L (lenteur) — outils communs des sondes.
//
//  Reprend la méthode de scripts/r33/boot-bank/bank.mjs : build de PROD local servi sur
//  http://bank.staging.localhost:<port>, monde de banc PGlite (welt.mjs : toutes les
//  migrations, un compte par rôle), double PostgREST (pgrest.mjs).
//  UNE différence voulue avec bank.mjs : le double n'est PAS derrière page.route (l'interception
//  de Playwright coupe le cache HTTP : plus de « à chaud », et le préchargement paresseux
//  retélécharge tout). Il est derrière un vrai serveur HTTP local (127.0.0.1:<api-port>), et le
//  build pointe dessus. Le reste du monde est coupé au DNS (--host-resolver-rules) et compté
//  (« étrangères » : il en faut 0). Temps réel : muet (routeWebSocket, ne touche pas au cache).
//  Compte : p-rolle-einsatzleiter@bank.test (rôle serveur « einsatzleiter »).
//  Lancer avec TZ=UTC depuis la racine du dépôt. Rien ne sort de 127.0.0.1.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

export const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
export const flag = (n) => process.argv.includes("--" + n);
export const API_PORT = Number(arg("api-port", 54917));
export const API = `http://127.0.0.1:${API_PORT}`;
export const DROLE = "einsatzleiter";
export const TAILLES = { "1440x900": { w: 1440, h: 900, cpu: 1 }, "820x1180": { w: 820, h: 1180, cpu: 1 }, "390x844": { w: 390, h: 844, cpu: 4 } };

export const mediane = (l) => { const s = [...l].filter((x) => x != null).sort((a, b) => a - b); if (!s.length) return null; const m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };
export const pire = (l) => { const s = l.filter((x) => x != null); return s.length ? Math.max(...s) : null; };
export const mp = (l) => ({ med: mediane(l), pire: pire(l), n: l.filter((x) => x != null).length });

/** Build de prod local (vite build, comme bank.mjs ; seule l'adresse Supabase factice change : le double local). */
export function distAssurer() {
  const dist = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-dispo-l-dist")));
  const marque = path.join(dist, ".dispo-l-api");
  if (flag("neu-bauen") || !fs.existsSync(path.join(dist, "index.html")) || !fs.existsSync(marque) || fs.readFileSync(marque, "utf8") !== API) {
    console.error("vite build → " + dist);
    execSync(`npx vite build --outDir ${JSON.stringify(dist)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: API, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
    fs.writeFileSync(marque, API);
  }
  return dist;
}

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,PATCH,PUT,DELETE,OPTIONS", "access-control-expose-headers": "*", "access-control-max-age": "86400" };

/** Le banc : serveur statique (cache comme en prod : /assets/ immuables), monde PGlite, double PostgREST en HTTP.
 *  `puits` = la session de mesure en cours (une à la fois) : les deux serveurs y écrivent ce qu'ils servent. */
export async function banc() {
  const dist = distAssurer();
  const b = { dist, puits: null, modele: { rtt: Number(arg("rtt", 0)), bw: Number(arg("bw", 0)) } };
  const tailles = new Map();
  const taille = (f) => { if (!tailles.has(f)) { const x = fs.readFileSync(f); tailles.set(f, { brut: x.length, gzip: zlib.gzipSync(x, { level: 9 }).length }); } return tailles.get(f); };
  b.srv = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(dist, p);
    if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, "index.html");
    const t = taille(f);
    if (b.puits) b.puits.statisch.push({ p, geste: b.puits.etat.geste, brut: t.brut, gzip: t.gzip });
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": /\/assets\//.test(f) ? "public, max-age=31536000, immutable" : "no-cache" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => b.srv.listen(0, "127.0.0.1", r));
  b.app = `http://bank.staging.localhost:${b.srv.address().port}/`;
  const GONFLE = flag("gonfle");
  const { db, tags } = await weltBauen({ log: (s) => console.error("[welt] " + s), ma: Number(arg("ma", GONFLE ? 86 : 0)) });
  if (GONFLE) await gonfler(db, tags);
  b.db = db; b.rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  b.api = http.createServer((req, res) => {
    if (req.method === "OPTIONS") { if (b.puits) b.puits.preflights++; res.writeHead(204, CORS); return res.end(); }
    const morceaux = [];
    req.on("data", (c) => morceaux.push(c));
    req.on("end", async () => {
      const o = b.puits; const corps = Buffer.concat(morceaux).toString("utf8") || null;
      const geste = o ? o.etat.geste : "?"; const s = o ? performance.now() - o.etat.t0 : 0;
      if (o) o.etat.ouvertes++;
      let antwort; const tDb = b.rest.dbMs;
      try { antwort = await b.rest.behandeln({ method: req.method, url: API + req.url, headers: req.headers, body: corps }); }
      catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      const dbMs = b.rest.dbMs - tDb;
      const bytes = Buffer.byteLength(antwort.body || ""); const up = Buffer.byteLength(corps || "");
      if (b.modele.rtt || b.modele.bw) await new Promise((r) => setTimeout(r, b.modele.rtt + (b.modele.bw ? ((bytes + up) / b.modele.bw) * 1000 : 0)));
      const u = new URL(API + req.url);
      let z = null; try { const j = JSON.parse(corps || "null"); z = Array.isArray(j) ? j[0] : j; } catch { /* pas de JSON */ }
      const cle = decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || "");
      const corpsCle = z ? String(z.key || z.p_key || z.p_tag || (Array.isArray(z.p_keys) ? z.p_keys.join("+") : "")) : "";
      const chemin = u.pathname.replace(/^\/(rest|auth|functions)\/v1\//, "");
      // signature = ce qui rend deux requêtes « la même » : méthode + chemin + requête + corps
      if (o) { o.reqs.push({ geste, m: req.method, chemin, cle: (cle || corpsCle).slice(0, 120), sel: u.searchParams.get("select") || "", lim: u.searchParams.get("limit"),
        s: Math.round(s), e: Math.round(performance.now() - o.etat.t0), b: bytes, up, db: Math.round(dbMs * 10) / 10, st: antwort.status,
        sig: req.method + " " + chemin + decodeURIComponent(u.search) + (corps ? " " + corps.slice(0, 400) : "") }); o.etat.ouvertes--; }
      res.writeHead(antwort.status, { "content-type": "application/json", ...CORS, ...(antwort.headers || {}) });
      res.end(antwort.body || "");
    });
  });
  await new Promise((r, j) => { b.api.once("error", j); b.api.listen(API_PORT, "127.0.0.1", r); });
  b.fermer = async () => { b.srv.close(); b.api.close(); b.srv.closeAllConnections && b.srv.closeAllConnections(); b.api.closeAllConnections && b.api.closeAllConnections(); await db.close(); };
  return b;
}

/** --gonfle : « jeu gonflé » (avenant 2 du chef) — 86 Mitarbeiter (option --ma de welt.mjs) et 2 ans de semaines de plan
 *  (104 au lieu de 25), écrites comme welt.mjs le fait (KV plan:week:<tag> + tables par la vraie RPC plan_woche_schreiben),
 *  dans la SONDE, sans toucher welt.mjs. Chaque semaine porte 3× les Kästen du modèle. TAILLE RÉELLE INCONNUE (la prod ne se lit pas). */
async function gonfler(db, tagsDuMonde) {
  const t0 = performance.now();
  const { demoData } = await import("../../src/lib/demoData.js");
  const { packWeek } = await import("../../src/lib/woche.js");
  const pad = (n) => String(n).padStart(2, "0");
  const tag = (lu) => { const so = new Date(lu.getTime() + 6 * 864e5); return `${pad(lu.getUTCDate())}.${pad(lu.getUTCMonth() + 1)}-${pad(so.getUTCDate())}.${pad(so.getUTCMonth() + 1)}.${String(so.getUTCFullYear()).slice(2)}`; };
  const vorlage = packWeek(demoData().weeks[0]);
  const blocs = [...vorlage.blocks, ...JSON.parse(JSON.stringify(vorlage.blocks)), ...JSON.parse(JSON.stringify(vorlage.blocks))];
  const master = KONTEN.find((k) => k.drole === "master");
  const neu = []; let v = 50000;
  for (let i = 1; neu.length + tagsDuMonde.length < 104; i++) {
    const lu = new Date(Date.UTC(2026, 8, 7) - (8 + i) * 7 * 864e5); const t = tag(lu);
    if (tagsDuMonde.includes(t)) continue;
    const w = { ...JSON.parse(JSON.stringify(vorlage)), blocks: JSON.parse(JSON.stringify(blocs)), tag: t, monday: lu.toISOString() };
    await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3) on conflict (key) do update set value = excluded.value`, ["plan:week:" + t, JSON.stringify(w), v++]);
    neu.push([t, w]);
  }
  await db.query(`update public.app_state set value = $1 where key = 'plan:index'`, [JSON.stringify([...neu.map(([t]) => t).reverse(), ...tagsDuMonde])]);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
  await db.exec("set role authenticated"); let ok = 0;
  for (const [t, w] of neu) { try { const r = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [t, JSON.stringify(w)]); if (r.rows[0].r && r.rows[0].r.ok) ok++; } catch { /* compté */ } }
  await db.exec("reset role");
  console.error(`[gonfle] 86 MA ; +${neu.length} semaines (${ok} en tables) → ${neu.length + tagsDuMonde.length} semaines ; ${Math.round(performance.now() - t0)} ms — taille réelle inconnue`);
}

/** Script posé AVANT l'app : tâches longues, compteur de commits React (hook DevTools, actif aussi en prod),
 *  nombre de fibres qui ont rendu (drapeau PerformedWork = 1) quand __rd.fibres est allumé. */
const SONDE_PAGE = () => {
  window.__lt = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push({ d: Math.round(e.duration), s: Math.round(e.startTime) }); }).observe({ type: "longtask", buffered: true }); } catch { /* pas de longtask */ }
  // frappe → image suivante : horodatage du keydown (phase de capture), puis fin de la 1re image qui suit (rAF + tâche)
  window.__kd = null;
  window.addEventListener("keydown", () => { const k = window.__kd = { t: performance.now(), fin: null }; requestAnimationFrame(() => setTimeout(() => { k.fin = performance.now(); }, 0)); }, true);
  const rd = window.__rd = { commits: 0, fibres: false, rendus: 0, noms: {} };
  const compter = (f) => {
    // parcours itératif de l'arbre courant : une fibre dont flags & 1 (PerformedWork) a exécuté son rendu dans ce commit.
    let n = f; const racine = f;
    while (n) {
      if ((n.tag === 0 || n.tag === 1 || n.tag === 11 || n.tag === 14 || n.tag === 15) && (n.flags & 1)) {
        rd.rendus++;
        const t = n.type && (n.type.displayName || n.type.name || (n.type.render && n.type.render.name) || (n.type.type && n.type.type.name)) || "?";
        rd.noms[t] = (rd.noms[t] || 0) + 1;
      }
      if (n.child) { n = n.child; continue; }
      while (n && n !== racine && !n.sibling) n = n.return;
      if (!n || n === racine) break;
      n = n.sibling;
    }
  };
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, renderers: new Map(), inject() { return 1; }, checkDCE() {}, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {},
    onCommitFiberRoot(_id, root) { rd.commits++; if (rd.fibres) { try { compter(root.current); } catch { /* arbre en cours */ } } } };
};

/** Ouvre un navigateur neuf (cache HTTP vide) sur le banc. */
export async function ouvrir(b, { taille = "1440x900" } = {}) {
  const T = TAILLES[taille]; if (!T) throw new Error("taille inconnue " + taille);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1, MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: T.w, height: T.h }, serviceWorkers: "block", hasTouch: T.w < 900, isMobile: T.w < 500 });
  const page = await ctx.newPage();
  await page.addInitScript(SONDE_PAGE);
  const o = { page, ctx, T, reqs: [], statisch: [], fremd: [], konsole: [], preflights: 0, cdpReqs: new Map(), etat: { geste: "demarrage", t0: performance.now(), ouvertes: 0 }, rest: b.rest };
  b.puits = o;
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  const local = (u) => u.startsWith(b.app.slice(0, -1)) || u.startsWith(API) || /^(data|blob|about|chrome):/.test(u);
  page.on("request", (r) => { if (!local(r.url())) o.fremd.push(r.url().slice(0, 100)); });
  page.on("console", (c) => { if (c.type() === "error" && !/ERR_NAME_NOT_RESOLVED/.test(c.text())) o.konsole.push(c.text().slice(0, 200)); });
  page.on("pageerror", (e) => o.konsole.push("pageerror: " + String(e).slice(0, 200)));
  const cdp = o.cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  // horloge du navigateur (s) : sert aux « vagues » ; ne coupe pas le cache
  cdp.on("Network.requestWillBeSent", (e) => { if (e.request.url.startsWith(API) && e.request.method !== "OPTIONS") o.cdpReqs.set(e.requestId, { geste: o.etat.geste, t0: e.timestamp, t1: null }); });
  const fin = (e) => { const x = o.cdpReqs.get(e.requestId); if (x) x.t1 = e.timestamp; };
  cdp.on("Network.loadingFinished", fin); cdp.on("Network.loadingFailed", fin);
  if (T.cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: T.cpu });
  o.fermer = async () => { if (b.puits === o) b.puits = null; await ctx.close().catch(() => {}); await browser.close().catch(() => {}); };
  return o;
}

/** Attend le silence : `still` ms sans nouvelle requête ni requête ouverte (max `max` ms). Rend l'instant de la dernière fin. */
export async function silence(o, { still = 700, max = 15000 } = {}) {
  const bis = performance.now() + max; let n = -1; let seit = performance.now();
  while (performance.now() < bis) {
    if (o.reqs.length !== n) { n = o.reqs.length; seit = performance.now(); }
    else if (!o.etat.ouvertes && performance.now() - seit > still) return;
    await new Promise((r) => setTimeout(r, 50));
  }
}

/** Navigation → formulaire de connexion (ms), puis connexion → menu debout (ms). */
export async function demarrerEtConnecter(o, b) {
  const { page } = o;
  o.etat.geste = "demarrage"; o.etat.t0 = performance.now();
  await page.goto(b.app, { waitUntil: "commit" });
  await page.waitForSelector("input[type=email]", { timeout: 90000 });
  const demarrage_ms = Math.round(performance.now() - o.etat.t0);
  const nav = await page.evaluate(() => { const n = performance.getEntriesByType("navigation")[0]; const fcp = performance.getEntriesByName("first-contentful-paint")[0]; return { dcl: n ? Math.round(n.domContentLoadedEventEnd) : null, load: n ? Math.round(n.loadEventEnd) : null, fcp: fcp ? Math.round(fcp.startTime) : null }; });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(200);
  const konto = KONTEN.find((k) => k.drole === DROLE);
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => { window.__lt.length = 0; window.__rd.commits = 0; });
  o.etat.geste = "connexion"; o.etat.t0 = performance.now();
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector(".boot") && !!document.querySelector("nav.side-nav, nav.tabbar, nav"), null, { timeout: 120000, polling: 16 });
  const connexion_ms = Math.round(performance.now() - o.etat.t0);
  await silence(o, { still: 1500, max: 30000 });
  const dernier = Math.max(connexion_ms, ...o.reqs.filter((x) => x.geste === "connexion").map((x) => x.e));
  const lt = await page.evaluate(() => window.__lt.map((x) => x.d));
  const commits = await page.evaluate(() => window.__rd.commits);
  return { demarrage_ms, ...nav, connexion_ms, connexion_calme_ms: dernier, lt_connexion: lt, commits_connexion: commits };
}

/** Résumé des requêtes d'un geste : nombre, poids, doublons (même signature), plus longue cascade (requêtes parties APRÈS la fin d'une autre). */
/** Vagues : profondeur de la plus longue chaîne « B part après la fin de A » (horloge du navigateur, CDP). 1 = tout part ensemble. */
export function vagues(cdpReqs, geste) {
  const tri = [...cdpReqs.values()].filter((x) => x.geste === geste && x.t1 != null).sort((a, b) => a.t0 - b.t0); const prof = [];
  tri.forEach((x, i) => { let p = 1; for (let j = 0; j < i; j++) if (tri[j].t1 <= x.t0) p = Math.max(p, prof[j] + 1); prof.push(p); });
  return prof.length ? Math.max(...prof) : 0;
}

export function resumeRequetes(reqs, geste) {
  const l = reqs.filter((x) => x.geste === geste);
  const parSig = new Map();
  for (const x of l) parSig.set(x.sig, (parSig.get(x.sig) || 0) + 1);
  const doublons = [...parSig.entries()].filter(([, n]) => n > 1).map(([sig, n]) => ({ n, sig: sig.slice(0, 160) }));
  return { n: l.length, ko: Math.round(l.reduce((a, x) => a + x.b, 0) / 102.4) / 10, db_ms: Math.round(l.reduce((a, x) => a + x.db, 0)), erreurs: l.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.chemin}`),
    doublons_n: doublons.reduce((a, d) => a + d.n - 1, 0), doublons,
    liste: l.map((x) => `${x.m} ${x.chemin}${x.cle ? " [" + x.cle.slice(0, 60) + "]" : ""} ${x.b}o`) };
}

export function resumeStatique(statisch, geste) {
  const l = statisch.filter((x) => x.geste === geste && /\.(js|css)$/.test(x.p));
  const reseau = l;   // le serveur ne voit que ce qui vient du réseau : un fichier pris au cache HTTP n'y passe pas
  return { fichiers: l.length, brut_ko: Math.round(reseau.reduce((a, x) => a + x.brut, 0) / 1024), gzip_ko: Math.round(reseau.reduce((a, x) => a + x.gzip, 0) / 1024),
    liste: reseau.sort((a, b) => b.brut - a.brut).map((x) => `${x.p.replace("/assets/", "")} ${Math.round(x.brut / 1024)}/${Math.round(x.gzip / 1024)} Ko`) };
}

export function ecrireJson(nom, objet) {
  const dir = path.join(process.cwd(), "docs", "PROFILS-1111", "mesures");
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, nom);
  fs.writeFileSync(f, JSON.stringify(objet, null, 1) + "\n");
  console.error("écrit " + path.relative(process.cwd(), f) + " (" + Math.round(fs.statSync(f).size / 1024) + " Ko)");
}

/** Le dernier commit qui touche l'APP (pas mes sondes ni mes relevés) : c'est lui qui est mesuré. */
export function tete() { try { return execSync("git log -1 --format=%h --abbrev=10 -- src supabase public index.html package.json vite.config.js", { encoding: "utf8" }).trim(); } catch { return "?"; } }

/** Les entrées du menu latéral de la rôle (pas les têtes de groupe, pas les épingles, pas Tutorial/Abmelden). */
export const NAV = "nav.side-nav button, nav.side-nav a";
export const menu = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)]
  .filter((el) => !/side-grp-h|side-grp-pin|tut-tor/.test(el.className || ""))
  .map((el) => (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0]).filter((t) => /[A-Za-zÄÖÜäöü]{3}/.test(t) && !/abmelden|logout|nach nutzung/i.test(t)), NAV);

/** Arme la mesure dans la page (mutations du DOM, tâches longues, commits) puis lance `geste` (fonction évaluée dans la page).
 *  « Utilisable » = dernière mutation du DOM ou fin de la dernière tâche longue, suivie de `still` ms de calme
 *  (ni mutation, ni requête ouverte). Tout est lu sur l'horloge de la page (performance.now()). */
export async function mesurerGeste(o, nom, geste, argGeste, { still = 500, max = 12000, fibres = false, action = null } = {}) {
  const { page } = o;
  o.etat.geste = nom; o.etat.t0 = performance.now();
  const trouve = await page.evaluate(({ src, a, fibres }) => {
    window.__lt.length = 0; const rd = window.__rd; rd.commits = 0; rd.rendus = 0; rd.noms = {}; rd.fibres = fibres;
    if (window.__mo) window.__mo.disconnect();
    const m = window.__mut = { t0: 0, premier: null, dernier: null, n: 0 };
    window.__mo = new MutationObserver((l) => { const t = performance.now(); m.n += l.length; if (m.premier == null) m.premier = t; m.dernier = t; });
    window.__mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "hidden", "disabled", "aria-busy"] });
    m.t0 = performance.now();
    return src ? (0, eval)("(" + src + ")")(a) : true;
  }, { src: geste ? geste.toString() : null, a: argGeste, fibres });
  if (trouve === false) return { trouve: false };
  // `action` : un geste fait par Playwright (vraie frappe, vrai clic) juste après l'armement
  if (action && (await action()) === false) return { trouve: false };
  const bis = performance.now() + max; let coupe = true; let e;
  while (performance.now() < bis) {
    await new Promise((r) => setTimeout(r, 60));
    e = await page.evaluate(() => { const m = window.__mut; const lt = window.__lt; const finLt = lt.length ? Math.max(...lt.map((x) => x.s + x.d)) : 0;
      return { now: performance.now(), t0: m.t0, premier: m.premier, dernier: Math.max(m.dernier || m.t0, finLt), n: m.n }; }).catch(() => null);
    if (e && !o.etat.ouvertes && e.now - e.dernier > still) { coupe = false; break; }
  }
  const f = await page.evaluate(() => { window.__mo.disconnect(); const rd = window.__rd; rd.fibres = false;
    const k = window.__kd; const m = window.__mut;
    return { image_ms: k && k.fin != null && k.t >= m.t0 ? Math.round(k.fin - k.t) : null, lt: window.__lt.map((x) => x.d), commits: rd.commits, rendus: rd.rendus, noms: rd.noms, noeuds: document.getElementsByTagName("*").length, champs: document.querySelectorAll("input,select,textarea").length }; });
  return { trouve: true, coupe, image_ms: f.image_ms, premier_ms: e && e.premier != null ? Math.round(e.premier - e.t0) : null, utilisable_ms: e ? Math.round(e.dernier - e.t0) : null, mutations: e ? e.n : 0,
    lt_n: f.lt.length, lt_max: Math.max(0, ...f.lt), lt_somme: f.lt.reduce((a, x) => a + x, 0), commits: f.commits, rendus: f.rendus, noms: f.noms, noeuds: f.noeuds, champs: f.champs };
}

/** Clic sur une entrée du menu par son texte (comme bank.mjs : el.click(), le tiroir du téléphone n'a pas besoin d'être ouvert). */
export const clicMenu = ({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => !/side-grp-h|side-grp-pin/.test(x.className || "") && (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0] === t); if (!el) return false; el.click(); return true; };
