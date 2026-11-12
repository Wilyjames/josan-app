// ============================================================
//  PROFILS 1111 · LOHN / BÜRO · axe L (lenteur) — LE BANC COMMUN DES SONDES.
//  OUTIL DE MESURE, PAS DE CODE D'APP. Rejouable tel quel à chaque train.
//
//  Le build de PROD local (vite build, adresse Supabase factice https://bank.supabase.co)
//  tourne dans Chromium sous http://bank.staging.localhost:<port>. Chaque appel Supabase
//  est servi par la doublure scripts/r33/boot-bank/pgrest.mjs sur PGlite (toutes les
//  migrations, RLS du compte). Tout le reste hors 127.0.0.1 est coupé et compté (il en faut 0).
//  Monde : scripts/r33/boot-bank/welt.mjs ({ ma: 66 }), DONNÉES INVENTÉES. Lancer avec TZ=UTC.
//
//  Ligne modélisée (mêmes valeurs que scripts/k3-perf-lohn/lohn-messung.mjs, relevé Staging) :
//  RTT 150 ms par réponse, 1,5 Mo/s partagés, 6 connexions par hôte. `--rtt 0` = sans ligne.
//
//  CONFIDENTIALITÉ : aucune réponse n'est gardée. Une requête = { clé sans identifiant,
//  méthode, durée, octets }. Les identifiants (uuid, nombres, e-mails) sont remplacés par « * ».
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { moisPlein } from "./lohn-l-monde.mjs";

export const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
export const flag = (n) => process.argv.includes("--" + n);
export const warten = (ms) => new Promise((r) => setTimeout(r, ms));
export const mediane = (l) => { const s = l.filter((x) => x != null && Number.isFinite(x)).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
export const pire = (l) => { const s = l.filter((x) => x != null && Number.isFinite(x)); return s.length ? Math.max(...s) : null; };

const RTT = Number(arg("rtt", 150));
const BW = Number(arg("bw", 1.5e6));
const VERB = Number(arg("verbindungen", 6));
const GZ_MAX = 5;
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
export const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-profils-1111-dist")));
/** Les 3 tailles de la consigne ; CPU ×4 pour le téléphone. */
export const GERAETE = {
  1440: { viewport: { width: 1440, height: 900 }, cpu: 1 },
  820: { viewport: { width: 820, height: 1180 }, cpu: 1, mobil: true },
  390: { viewport: { width: 390, height: 844 }, cpu: Number(arg("cpu", 4)), mobil: true },
};

/** COMPLÉMENT DE LA DOUBLURE (ici, pas dans pgrest.mjs) : `select=alias:col->>champ` (flèche JSON de PostgREST).
 *  La doublure répond 400 « Bezeichner » ; l'app réessaie alors 3 fois (≈ 3,1 s) et l'écran Personal · Dokumente
 *  (lecture `papierkorb`) paraissait mettre 4 s — un artefact. Cas couvert : GET avec select / order / limit seulement. */
export class PgRestL extends PgRest {
  async behandeln(a) {
    const u = new URL(a.url); const sel = u.searchParams.get("select") || "";
    const nur = [...u.searchParams.keys()].every((k) => ["select", "order", "limit"].includes(k));
    if (a.method !== "GET" || !sel.includes("->") || !u.pathname.startsWith("/rest/v1/") || u.pathname.startsWith("/rest/v1/rpc/") || !nur) return super.behandeln(a);
    const id = (x) => { if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(x)) throw new Error("Bezeichner: " + x); return '"' + x + '"'; };
    try {
      const spalten = sel.split(",").map((t) => { const m = /^(?:([A-Za-z_]\w*):)?([A-Za-z_]\w*)(?:->>([A-Za-z_]\w*))?$/.exec(t.trim()); if (!m) throw new Error("select: " + t);
        return m[3] ? `(${id(m[2])}->>'${m[3]}') as ${id(m[1] || m[3])}` : id(m[2]) + (m[1] ? " as " + id(m[1]) : ""); });
      const ord = (u.searchParams.get("order") || "").split(",").filter(Boolean).map((o) => { const [c, r] = o.split("."); return id(c) + (r === "desc" ? " desc" : ""); });
      const satz = `select ${spalten.join(", ")} from public.${id(u.pathname.slice(9))}${ord.length ? " order by " + ord.join(", ") : ""}${u.searchParams.get("limit") ? " limit " + Number(u.searchParams.get("limit")) : ""}`;
      const r = await this.alsKonto(this.subAus(a.headers.authorization || ""), (tx) => tx.query(satz, []));
      return { status: 200, body: JSON.stringify(r.rows) };
    } catch (e) { const msg = String((e && e.message) || e); return { status: /permission denied|row-level security/i.test(msg) ? 403 : 400, body: JSON.stringify({ code: "P0001", message: msg }) }; }
  }
}

/** Clé sans donnée personnelle : chemin, nom de clé KV, identifiants masqués. */
export function schluessel(url, methode, koerper) {
  const u = new URL(url);
  let k = decodeURIComponent((/[?&]key=(?:eq|in|like)\.([^&]+)/.exec(u.search) || [])[1] || u.pathname.replace(/^\/(rest|auth|functions|storage)\/v1\//, ""));
  const filter = [...u.searchParams.keys()].filter((p) => !["select", "order", "limit", "offset", "key", "columns", "on_conflict"].includes(p));
  if (filter.length && !/[?&]key=/.test(u.search)) k += "?" + filter.sort().join("&");
  let b = "";
  try { const j = JSON.parse(koerper || "null"); const z = Array.isArray(j) ? j[0] : j;
    if (z && typeof z === "object") b = String(z.key || z.p_key || (Array.isArray(z.p_keys) ? z.p_keys.slice(0, 2).join("+") + (z.p_keys.length > 2 ? "+…" + z.p_keys.length : "") : "")); } catch { /* pas de JSON */ }
  if (b && methode !== "GET") k += "[" + b + "]";
  return k.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, "*").replace(/[\w.+-]+@[\w.-]+/g, "*@*").replace(/\d{2,}/g, "*").slice(0, 120);
}
/** Empreinte d'une requête pour reconnaître un DOUBLON (même méthode, même URL, même corps). Jamais écrite sur disque. */
const empreinte = (m, url, koerper) => m + " " + url + " " + (koerper || "");

export async function bancOuvrir({ ma = Number(arg("ma", 66)), plein = Number(arg("mois-plein", 0)), log = (s) => console.error(s) } = {}) {
  if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    log("vite build → " + DIST);
    execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
  }
  // --- la ligne : débit partagé, RTT par réponse ---
  const aktiv = new Set(); let takt = null;
  const ticken = () => { let vorher = performance.now(); takt = setInterval(() => { const jetzt = performance.now(); const dt = (jetzt - vorher) / 1000; vorher = jetzt;
    if (!aktiv.size) { clearInterval(takt); takt = null; return; } const je = (BW * dt) / aktiv.size;
    for (const t of [...aktiv]) { t.rest -= je; if (t.rest <= 0) { aktiv.delete(t); t.fertig(); } } }, 5); };
  const uebertragen = async (bytes) => { if (!RTT) return; await warten(RTT); await new Promise((fertig) => { aktiv.add({ rest: bytes, fertig }); if (!takt) ticken(); }); };

  // --- serveur statique (SPA, gzip comme Cloudflare) ---
  const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm", ".woff2": "font/woff2" };
  const GZ = new Map();
  const banc = { statisch: [], t0: 0, kalt: true, gesehen: new Set() };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    if (!GZ.has(f)) { const roh = fs.readFileSync(f); GZ.set(f, { roh: roh.length, gz: zlib.gzipSync(roh, { level: 6 }) }); }
    const { roh, gz } = GZ.get(f);
    const s = performance.now() - banc.t0;
    await uebertragen(gz.length);
    // ARTEFACT DU BANC : `route` de Playwright coupe le cache HTTP — un fichier déjà servi dans la session (favicon, index.js
    // redemandé par le préchargement au repos) repart au serveur. On le marque `nochmal` : il n'est PAS compté comme chunk.
    const kk = path.relative(DIST, f).replace(/-[A-Za-z0-9_-]{8}(\.\w+)$/, "$1"); const nochmal = banc.gesehen.has(kk) && kk !== "index.html"; banc.gesehen.add(kk);
    banc.statisch.push({ nochmal, k: kk, s: Math.round(s), e: Math.round(performance.now() - banc.t0), b: gz.length, roh });
    // Les chunks hachés se gardent en cache (comme en prod : immutable) ; index.html jamais.
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip", "cache-control": /assets\//.test(f) ? "public, max-age=31536000, immutable" : "no-store" });
    res.end(gz);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const PORT = server.address().port;
  const APP = `http://${HOST}:${PORT}/`;
  const { db, tags } = await weltBauen({ ma, log: (s) => log("[welt] " + s) });
  const monde = plein > 0 ? await moisPlein(db, tags, { personen: plein, log: (s) => log("[monde] " + s) }) : null;
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p) && fs.statSync(p).isFile());
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

  /** Une session : contexte neuf (= à FROID : aucun cache), connexion comprise. */
  async function sitzung(drole, geraet, { anmelden = true } = {}) {
    const konto = KONTEN.find((k) => k.drole === drole);
    if (!konto) throw new Error("rôle inconnu : " + drole);
    const g = GERAETE[geraet];
    const rest = new PgRestL(db, nutzer);
    const ctx = await browser.newContext({ viewport: g.viewport, isMobile: !!g.mobil, hasTouch: !!g.mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "UTC", acceptDownloads: true });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.__lt = []; window.__commits = 0; window.__ev = [];
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true }); } catch { /* pas de longtask */ }
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ev.push(Math.round(e.duration)); }).observe({ type: "event", durationThreshold: 16, buffered: false }); } catch { /* pas d'Event Timing */ }
      // Compteur de commits React : le crochet DevTools existe aussi dans le build de prod (onCommitFiberRoot).
      if (!window.__REACT_DEVTOOLS_GLOBAL_HOOK__) window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, renderers: new Map(), inject(r) { this.renderers.set(this.renderers.size + 1, r); return this.renderers.size; },
        onCommitFiberRoot() { window.__commits++; }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {} };
    });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Performance.enable");
    if (g.cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: g.cpu });
    let frei = VERB; const warte = [];
    const slot = async () => { if (frei > 0) { frei--; return; } await new Promise((r) => warte.push(r)); };
    const los = () => { const n = warte.shift(); if (n) n(); else frei++; };
    const reqs = []; const fremd = []; let lauf = 0;
    await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(`http://${HOST}:${PORT}`)) return route.continue();
      if (url.startsWith("blob:") || url.startsWith("data:")) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(new URL(url).host); return route.abort(); }
      const s = performance.now() - banc.t0; lauf++;
      await slot();
      let antwort; const tDb = rest.dbMs;
      try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      const bytes = Buffer.byteLength(antwort.body || "");
      // nombre de lignes rendues (jamais leur contenu) : 0 ligne = aller-retour vide
      let zeilen = null; try { const j = JSON.parse(antwort.body || "null"); zeilen = Array.isArray(j) ? j.length : j == null ? 0 : 1; } catch { /* pas de JSON */ }
      const gz = bytes > 1024 ? Math.max(zlib.gzipSync(antwort.body).length, Math.round(bytes / GZ_MAX)) : bytes;
      await uebertragen(gz + Buffer.byteLength(r.postData() || ""));
      los(); lauf--;
      reqs.push({ k: schluessel(url, r.method(), r.postData()), f: empreinte(r.method(), url, r.postData()), m: r.method(), s: Math.round(s), e: Math.round(performance.now() - banc.t0), b: gz, roh: bytes, db: Math.round(rest.dbMs - tDb), st: antwort.status, z: zeilen, _r: { method: r.method(), url, headers: { authorization: r.headers().authorization, accept: r.headers().accept, prefer: r.headers().prefer }, body: r.postData() },   // _r : en mémoire seulement (rejeu EXPLAIN), jamais écrit
       
        sel: /[?&]select=\*(&|$)/.test(url) || (r.method() === "GET" && /\/rest\/v1\/[a-z_]+/.test(url) && !/[?&]select=/.test(url)), lim: /[?&]limit=/.test(url) || !!r.headers().range });
      return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
    });
    const konsole = [];
    page.on("console", (c) => { if (c.type() === "error") konsole.push(c.text().slice(0, 140).replace(/[\w.+-]+@[\w.-]+/g, "*@*")); });
    page.on("pageerror", (e) => konsole.push("pageerror " + String(e.message).slice(0, 140)));

    const zaehler = () => reqs.length + banc.statisch.length + lauf * 1e-3;
    /** Calme : `still` ms sans requête neuve ni requête en vol (au plus `bis` ms). */
    const ruhig = async (bis = 20000, still = 500) => { const ende = performance.now() + bis; let n = -1; let seit = performance.now();
      while (performance.now() < ende) { const m = zaehler(); if (m !== n || lauf > 0) { n = m; seit = performance.now(); } else if (performance.now() - seit > still) return true; await warten(25); } return false; };
    const metrik = async () => { const { metrics } = await cdp.send("Performance.getMetrics"); return Object.fromEntries(metrics.map((m) => [m.name, m.value])); };
    const LAEDT = `!/Lädt …|Lade …|wird geladen|Lädt\\.\\.\\./i.test(((document.querySelector("main, .main, .content") || document.body).innerText || "").replace(/⚠ STAGING · TEST/g, "")) && !document.querySelector('[aria-busy="true"]') && !document.querySelector(".boot")`;

    /** Mesure UNE action : `geste` (async, dans Node) puis `fertig` (expression JS dans la page). */
    async function aktion(name, geste, fertig = "true", { still = 500, max = 30000 } = {}) {
      const r0 = reqs.length; const s0 = banc.statisch.length;
      const vor = await page.evaluate(() => { window.__ev = []; return { lt: (window.__lt || []).length, c: window.__commits || 0 }; });
      const m0 = await metrik();
      const tStart = performance.now();
      let ok = true;
      try { ok = (await geste()) !== false; } catch (e) { ok = false; konsole.push("geste " + name + ": " + String(e.message).split("\n")[0].slice(0, 120)); }
      if (!ok) return { name, fehlt: true };
      const da = await page.waitForFunction(`(${fertig}) && ${LAEDT}`, undefined, { timeout: max, polling: 16 }).then(() => true).catch(() => false);
      const ms = Math.round(performance.now() - tStart);
      await ruhig(max, still);
      const msRuhig = Math.round(performance.now() - tStart - still);
      const m1 = await metrik();
      const nach = await page.evaluate((v) => ({ lt: (window.__lt || []).slice(v.lt).map(([, d]) => d), c: (window.__commits || 0) - v.c, ev: window.__ev || [], knoten: document.getElementsByTagName("*").length }), vor);
      const neu = reqs.slice(r0); const stAlle = banc.statisch.slice(s0); const st = stAlle.filter((x) => !x.nochmal);
      const jeF = new Map(); for (const x of neu) jeF.set(x.f, (jeF.get(x.f) || 0) + 1);
      const doppelt = neu.filter((x, i) => neu.findIndex((y) => y.f === x.f) !== i);
      const jeK = new Map(); for (const x of neu) jeK.set(x.m + " " + x.k, (jeK.get(x.m + " " + x.k) || 0) + 1);
      // cascade : une requête qui part après la FIN d'une autre de la même action (profondeur de la chaîne)
      let tiefe = 0; { const sorted = [...neu].sort((a, b) => a.s - b.s); let ende = -1; for (const x of sorted) { if (x.s >= ende && ende >= 0) { tiefe++; ende = x.e; } else if (ende < 0) { tiefe = 1; ende = x.e; } else ende = Math.min(ende, x.e); } }
      return { name, ms: da ? ms : null, ruhig: msRuhig, req: neu.length, req_kb: Math.round(neu.reduce((a, x) => a + x.b, 0) / 102.4) / 10, req_kb_roh: Math.round(neu.reduce((a, x) => a + x.roh, 0) / 102.4) / 10,
        doppelt: doppelt.length, doppelt_k: [...new Set(doppelt.map((x) => x.m + " " + x.k))].slice(0, 8), n1: [...jeK].filter(([, n]) => n >= 5).map(([k, n]) => `${n}× ${k}`).slice(0, 6), kaskade: tiefe,
        leer: neu.filter((x) => x.m === "GET" && x.z === 0).length, leer_k: [...new Set(neu.filter((x) => x.m === "GET" && x.z === 0).map((x) => x.k))].slice(0, 6),
        schreib: neu.filter((x) => x.m !== "GET" && !/\/?rpc\//.test(x.k)).length, db_ms: neu.reduce((a, x) => a + x.db, 0), fehler: neu.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.k}`).slice(0, 5),
        sel_stern: [...new Set(neu.filter((x) => x.sel).map((x) => x.k))].slice(0, 6), ohne_limit_gross: [...new Set(neu.filter((x) => x.m === "GET" && !x.lim && x.roh > 100e3).map((x) => `${x.k} ${Math.round(x.roh / 1024)} Ko`))].slice(0, 6),
        chunks: st.filter((x) => /\.(js|css|mjs)$/.test(x.k)).length, chunks_kb_gz: Math.round(st.reduce((a, x) => a + x.b, 0) / 102.4) / 10, chunks_kb_roh: Math.round(st.reduce((a, x) => a + x.roh, 0) / 102.4) / 10,
        redemandes_artefact: stAlle.length - st.length,
        chunk_namen: st.map((x) => `${x.k.replace(/^assets\//, "")} ${Math.round(x.roh / 1024)}/${Math.round(x.b / 1024)} Ko`).slice(0, 14),
        commits: nach.c, lt_n: nach.lt.length, lt_summe: nach.lt.reduce((a, d) => a + d, 0), lt_max: Math.max(0, ...nach.lt), ev_max: Math.max(0, ...nach.ev),
        script_ms: Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000), layout_ms: Math.round((m1.LayoutDuration - m0.LayoutDuration) * 1000), stil_ms: Math.round((m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000), knoten: nach.knoten,
        top: [...jeK].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, n]) => (n > 1 ? n + "× " : "") + k) };
    }

    const boot = {};
    banc.statisch.length = 0; banc.gesehen.clear(); banc.t0 = performance.now();
    await page.goto(APP, { waitUntil: "commit" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    boot.maske_ms = Math.round(performance.now() - banc.t0);
    await ruhig(15000, 400);
    boot.maske_chunks = banc.statisch.length; boot.maske_kb_gz = Math.round(banc.statisch.reduce((a, x) => a + x.b, 0) / 1024); boot.maske_kb_roh = Math.round(banc.statisch.reduce((a, x) => a + x.roh, 0) / 1024);
    boot.maske_lt = await page.evaluate(() => ({ n: window.__lt.length, summe: window.__lt.reduce((a, [, d]) => a + d, 0), max: Math.max(0, ...window.__lt.map(([, d]) => d)) }));
    boot.maske_namen = banc.statisch.map((x) => `${x.k.replace(/^assets\//, "")} ${Math.round(x.roh / 1024)}/${Math.round(x.b / 1024)} Ko`);
    if (anmelden) {
      if (drole !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
      await page.fill("input[type=email]", konto.email);
      await page.fill("input[type=password]", PASSWORT);
      boot.anmelden = await aktion("anmelden", () => page.evaluate(() => document.querySelector("form button[type=submit]").click()),
        `!document.querySelector("input[type=email]") && !!document.querySelector("nav.side-nav, .ma-nav, nav.tabbar, nav")`, { still: 1500, max: 90000 });
    }
    return { page, ctx, cdp, reqs, fremd, konsole, boot, aktion, ruhig, banc, LAEDT, schliessen: () => ctx.close() };
  }
  return { APP, db, browser, sitzung, banc, monde, schliessen: async () => { await browser.close(); server.close(); await db.close(); } };
}

/** Résumé d'une liste de passages : médiane et pire de chaque chiffre ; les listes de noms viennent du 1er passage. */
export function zusammen(laeufe) {
  const ok = laeufe.filter((x) => x && !x.fehlt);
  if (!ok.length) return { fehlt: true, n: laeufe.length };
  const aus = { n: ok.length };
  for (const k of Object.keys(ok[0])) {
    const v = ok.map((x) => x[k]);
    if (typeof v[0] === "number" || v[0] === null) { aus[k] = mediane(v); if (["ms", "ruhig", "lt_max", "lt_summe", "commits", "req", "ev_max"].includes(k)) aus[k + "_pire"] = pire(v); }
    else if (k !== "name") aus[k] = v[0];
  }
  return aus;
}
export function schreiben(datei, daten) { fs.mkdirSync(path.dirname(datei), { recursive: true }); fs.writeFileSync(datei, JSON.stringify(daten, null, 1) + "\n"); console.error("écrit : " + datei + " (" + Math.round(fs.statSync(datei).size / 1024) + " Ko)"); }
export function kopf() { let tete = ""; try { tete = execSync("git rev-parse --short=10 HEAD", { encoding: "utf8" }).trim(); } catch { /* hors git */ } return { tete, quand: new Date().toISOString(), ligne: { rtt_ms: RTT, debit_octets_s: BW, connexions: VERB }, tz: process.env.TZ || "(non posé)", passages: Number(arg("laeufe", 5)) }; }
