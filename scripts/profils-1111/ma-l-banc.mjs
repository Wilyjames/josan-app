// ============================================================
//  PROFILS-1111 · M2.p-ma-l (11.11.2026) — LE BANC DE LENTEUR DU MITARBEITER.
//  Partie commune des sondes ma-l-*.mjs. Local seulement, DONNÉES INVENTÉES.
//
//  Modèle repris de scripts/r355/warm-zeit.mjs (K3-WARM) :
//    · le build de PROD local (vite build) est servi par un vrai serveur http
//      (gzip, /assets/* immutable, pages no-cache + ETag) ;
//    · le double Supabase (scripts/r33/boot-bank/pgrest.mjs sur PGlite, toutes
//      les migrations, RLS du compte) est AUSSI un vrai serveur http — pas de
//      page.route(), qui coupe le cache HTTP : le « chaud » est un vrai chaud ;
//    · ligne partagée : RTT par réponse + octets / bande passante, 6 connexions
//      par hôte ; rien ne sort de 127.0.0.1 (toute autre adresse est comptée).
//
//  Le build doit viser le double :
//    VITE_SUPABASE_URL_STAGING=http://sb.bank.localhost:54391 VITE_SUPABASE_KEY_STAGING=sb_publishable_bank
//    VITE_MA_SCHLANK=an|aus  npx vite build --outDir <dist>
//  (fait par `--neu-bauen`, ou quand <dist>/index.html manque).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

export const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
export const flag = (n) => process.argv.includes("--" + n);
export const warten = (ms) => new Promise((r) => setTimeout(r, ms));
export const median = (l) => { const s = l.filter((x) => x != null && Number.isFinite(x)).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
export const pire = (l) => { const s = l.filter((x) => x != null && Number.isFinite(x)); return s.length ? Math.max(...s) : null; };

export const HOST = "bank.staging.localhost";
export const SB_HOST = "sb.bank.localhost";
export const SB_PORT = Number(arg("sb-port", 54391));
export const FAKE = `http://${SB_HOST}:${SB_PORT}`;
export const KONTO_MA = KONTEN.find((k) => k.drole === "mitarbeiter");
export { PASSWORT };
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm", ".woff2": "font/woff2", ".mp4": "video/mp4", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };

/** Le build de prod local, s'il manque. variante = an | aus (VITE_MA_SCHLANK). */
export function bauen(dist, variante) {
  if (!flag("neu-bauen") && fs.existsSync(path.join(dist, "index.html"))) return;
  console.error(`vite build (VITE_MA_SCHLANK=${variante}) → ${dist}`);
  execSync(`npx vite build --outDir ${JSON.stringify(dist)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: variante } });
}

/** Tailles brut / gzip / brotli d'un fichier du build (mis en cache). */
const TAILLES = new Map();
export function tailles(f) {
  if (!TAILLES.has(f)) { const roh = fs.readFileSync(f);
    TAILLES.set(f, { roh: roh.length, gz: zlib.gzipSync(roh, { level: 6 }), br: zlib.brotliCompressSync(roh, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }).length,
      etag: '"' + crypto.createHash("sha1").update(roh).digest("hex").slice(0, 16) + '"' }); }
  return TAILLES.get(f);
}

/** Un relevé ne porte aucun nom, même inventé : les clés par personne (chat:konv:…, foto:…) et les uuid sont masqués. */
export const ohneNamen = (t) => String(t || "").replace(/((?:chat:konv|foto|akte|ma):)[^,()\s\]&]+/g, "$1…").replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, "<uuid>");

class Netz {
  constructor(n) { this.frei = n; this.warte = []; }
  async slot() { if (this.frei > 0) { this.frei--; return; } await new Promise((r) => this.warte.push(r)); }
  los() { const n = this.warte.shift(); if (n) n(); else this.frei++; }
}

/**
 * Monte le banc : monde PGlite, serveur statique, double Supabase, Chromium.
 * RTT ms par réponse, BW octets/s partagés, 6 connexions vers Supabase.
 */
/**
 * LE JEU GONFLÉ (avenant 2 de la consigne, 11.11) : 86 Mitarbeiter, 2 ans de données. INVENTÉ — la taille réelle de la
 * prod est INCONNUE (elle ne se lit pas). Fait ici, pas dans welt.mjs :
 *   · 86 MA : `weltBauen({ ma: 86 })` (option existante du monde) ;
 *   · semaines : une par lundi depuis 2 ans jusqu'à la dernière du monde (copie de la semaine modèle), en KV et en
 *     tables par la vraie RPC `plan_woche_schreiben` (compte master), `plan:index` complété ;
 *   · chaque état `state:*` qui est une LISTE d'objets à `id` est répété `facteur` fois (ids suffixés) : demandes,
 *     messages, confirmations… grossissent comme après deux ans d'usage.
 */
export async function gonfler(db, { ans = 2, facteur = 20, log = () => {} } = {}) {
  const pad = (n) => String(n).padStart(2, "0");
  const wTag = (m) => { const so = new Date(m.getTime() + 6 * 86400000); return `${pad(m.getUTCDate())}.${pad(m.getUTCMonth() + 1)}-${pad(so.getUTCDate())}.${pad(so.getUTCMonth() + 1)}.${String(so.getUTCFullYear()).slice(2)}`; };
  const idx = JSON.parse((await db.query("select value from public.app_state where key = 'plan:index'")).rows[0].value);
  const vorlage = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + idx[idx.length - 1]])).rows[0].value);
  const erste = new Date(JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + idx[0]])).rows[0].value).monday);
  const master = KONTEN.find((k) => k.drole === "master");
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

export async function bancStarten({ dist, rtt = 150, bw = 1.5e6, verbindungen = 6, gonfle = false, log = (s) => console.error(s) } = {}) {
  const DIST = path.resolve(dist);
  // --- la ligne : bande passante partagée équitablement, RTT par réponse ---
  const aktiv = new Set(); let takt = null;
  const ticken = () => { let vorher = performance.now();
    takt = setInterval(() => { const jetzt = performance.now(); const dt = (jetzt - vorher) / 1000; vorher = jetzt;
      if (!aktiv.size) { clearInterval(takt); takt = null; return; }
      const je = (bw * dt) / aktiv.size;
      for (const t of [...aktiv]) { t.rest -= je; if (t.rest <= 0) { aktiv.delete(t); t.fertig(); } } }, 5); };
  const uebertragen = async (bytes) => { await warten(rtt); await new Promise((fertig) => { aktiv.add({ rest: bytes, fertig }); if (!takt) ticken(); }); };

  const b = { statisch: [], reqs: [], offen: 0, t0: performance.now(), rest: null, ws: 0, aufnahme: null, ecran: "" };   // aufnahme = [] : garde chaque requête brute (pour la rejouer côté serveur)
  const seit = () => Math.round(performance.now() - b.t0);

  // --- serveur statique (SPA) ---
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    const { roh, gz, br, etag } = tailles(f);
    const gehasht = p.startsWith("/assets/");
    const nicht = !gehasht && req.headers["if-none-match"] === etag;
    const medium = /\.(mp4|webm|jpe?g|png|woff2?|gif|webp|pdf|wasm)$/i.test(f);   // déjà compressé : servi tel quel (un gzip casse la lecture par plages de la vidéo)
    const draht = medium ? roh : gz.length;
    const s = seit(); b.offen++;
    await uebertragen(nicht ? 200 : draht + 300);
    b.offen--;
    b.statisch.push({ k: path.relative(DIST, f), s, e: seit(), st: nicht ? 304 : 200, gz: nicht ? 0 : draht, br: nicht ? 0 : (medium ? roh : br), roh: nicht ? 0 : roh });
    const kopf = { "content-type": MIME[path.extname(f)] || "application/octet-stream", etag, "cache-control": gehasht ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate" };
    if (nicht) { res.writeHead(304, kopf); return res.end(); }
    if (medium) { res.writeHead(200, { ...kopf, "content-length": roh }); return res.end(fs.readFileSync(f)); }
    res.writeHead(200, { ...kopf, "content-encoding": "gzip" });
    res.end(gz);
  });
  await new Promise((r) => server.listen(Number(arg("port", 0)), "127.0.0.1", r));
  const PORT = server.address().port;
  const APP = `http://${HOST}:${PORT}`;

  // --- le monde du banc ---
  const { db } = await weltBauen({ log: (s) => log("[welt] " + s), ma: gonfle ? 86 : 0 });
  const monde = gonfle ? await gonfler(db, { log: (s) => log("[welt] " + s) }) : null;
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  b.rest = new PgRest(db, nutzer);

  // --- double Supabase ---
  const netz = new Netz(verbindungen);
  const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PATCH,PUT,DELETE,OPTIONS,HEAD", "access-control-expose-headers": "*" };
  const sb = http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") { res.writeHead(204, { ...CORS, "access-control-max-age": "86400" }); return res.end(); }
    const teile = []; for await (const c of req) teile.push(c);
    const body = teile.length ? Buffer.concat(teile).toString("utf8") : null;
    const url = FAKE + req.url;
    const s = seit(); b.offen++;
    if (b.aufnahme) b.aufnahme.push({ method: req.method, url, headers: { authorization: req.headers.authorization, prefer: req.headers.prefer, accept: req.headers.accept, "content-type": req.headers["content-type"] }, body, ecran: b.ecran || "" });
    await netz.slot();
    const q = seit(); const d0 = b.rest.dbMs;
    let antwort;
    try { antwort = await b.rest.behandeln({ method: req.method, url, headers: req.headers, body }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    const dbMs = b.rest.dbMs - d0;
    const bytes = Buffer.byteLength(antwort.body || "");
    const gz = bytes > 1024 ? zlib.gzipSync(antwort.body).length : bytes;
    await uebertragen(gz + Buffer.byteLength(body || ""));
    netz.los(); b.offen--;
    const u = new URL(url);
    let pk = "";
    try { const j = JSON.parse(body || "null"); const z = Array.isArray(j) ? j[0] : j;
      if (z && typeof z === "object") pk = Array.isArray(z.p_keys) ? `[${z.p_keys.length} clés: ${z.p_keys.slice(0, 4).join(",")}${z.p_keys.length > 4 ? ",…" : ""}]` : (z.key || z.p_key || z.p_tag) ? `[${z.key || z.p_key || z.p_tag}]` : ""; } catch { /* pas du JSON */ }
    const pfad = u.pathname.replace(/^\/(rest|auth|functions|storage)\/v1\//, (m0, a) => (a === "rest" ? "" : a + ":"));
    b.reqs.push({ m: req.method, pfad, such: ohneNamen(decodeURIComponent(u.search)).slice(0, 300), pk: ohneNamen(pk).slice(0, 160),
      sig: crypto.createHash("sha1").update(req.method + " " + req.url + " " + (body || "")).digest("hex").slice(0, 12),
      s, q, e: seit(), db: Math.round(dbMs), roh: bytes, gz, up: Buffer.byteLength(body || ""), st: antwort.status });
    res.writeHead(antwort.status, { "content-type": "application/json", ...CORS, ...(antwort.headers || {}) });
    res.end(antwort.body);
  });
  // Temps réel : le double confirme l'adhésion Phoenix (comme bank.mjs), puis se tait. Sans `ws` : coupé (comme warm-zeit).
  try {
    const { WebSocketServer } = await import("ws");
    const wss = new WebSocketServer({ noServer: true });
    sb.on("upgrade", (rq, sock, head) => wss.handleUpgrade(rq, sock, head, (ws) => { b.ws++;
      ws.on("message", (roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
        if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
        else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); }));
  } catch { sb.on("upgrade", (_q, sock) => sock.destroy()); }
  await new Promise((r, f) => { sb.once("error", f); sb.listen(SB_PORT, "127.0.0.1", r); });

  // Réseau bloqué hors 127.0.0.1 : tout autre nom ne se résout pas.
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1, MAP ${SB_HOST} 127.0.0.1, MAP * ~NOTFOUND`] });

  return { ...{ APP, PORT, DIST, db, browser, monde }, b, seit,
    /** Remet les compteurs à zéro ; le temps repart de 0. */
    null() { b.statisch = []; b.reqs = []; b.t0 = performance.now(); },
    /** Attend le silence : `still` ms sans requête en cours ni nouvelle requête. */
    async ruhe(still = 1500, max = 45000) { const ende = performance.now() + max; let n = -1; let ab = performance.now();
      while (performance.now() < ende) { const m = b.reqs.length + b.statisch.length; if (m !== n || b.offen > 0) { n = m; ab = performance.now(); } else if (performance.now() - ab > still) return true; await warten(50); } return false; },
    async close() { await browser.close().catch(() => {}); server.close(); sb.close(); await db.close().catch(() => {}); },
  };
}

/** Script injecté avant l'app : tâches longues, compteur de commits React, dernière mutation du DOM. */
export function INSTRUMENT() {
  window.__lt = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true }); } catch { /* pas de longtask */ }
  // Compteur de commits : le crochet DevTools existe aussi dans le build de prod (react-dom l'appelle à chaque commit).
  window.__commits = [];
  if (!window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, renderers: new Map(), isDisabled: false,
      inject(r) { const id = this.renderers.size + 1; this.renderers.set(id, r); return id; },
      onCommitFiberRoot() { window.__commits.push(Math.round(performance.now())); },
      onPostCommitFiberRoot() {}, onCommitFiberUnmount() {}, onScheduleFiberRoot() {}, setStrictMode() {}, checkDCE() {} };
  }
  window.__mut = 0; window.__mutN = 0;
  const los = () => { new MutationObserver((l) => { window.__mut = performance.now(); window.__mutN += l.length; }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true }); };
  if (document.documentElement) los(); else document.addEventListener("readystatechange", los, { once: true });
}

/** Contexte téléphone 360×740 (Mitarbeiter), SW bloqué (cache HTTP seul), réseau étranger compté. */
export async function kontext(banc, { breite = 360, hoehe = 740, sparen = false } = {}) {
  const ctx = await banc.browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: "block", locale: "de-DE", timezoneId: "UTC" });
  await ctx.addInitScript(INSTRUMENT);
  // `sparen` : navigator.connection.saveData = true — l'interrupteur de l'app elle-même (lib/faulVorladen.js) qui retient le
  // préchargement au repos (8 s après la session). Sans lui, ce préchargement tombe au hasard dans la fenêtre d'un écran.
  if (sparen) await ctx.addInitScript(() => { try { Object.defineProperty(Navigator.prototype, "connection", { configurable: true, get() { return { saveData: true, effectiveType: "4g", addEventListener() {}, removeEventListener() {} }; } }); } catch { /* pas d'API */ } });
  const fremd = [];
  ctx.on("request", (r) => { const u = r.url(); if (!u.startsWith(banc.APP) && !u.startsWith(FAKE) && !/^(data|blob|about):/.test(u) && !u.startsWith(`ws://${SB_HOST}:${SB_PORT}`)) fremd.push(u.slice(0, 120)); });
  return { ctx, fremd };
}

/** Nouvelle page avec CDP : CPU ralenti. */
export async function seite(ctx, cpu = 4) {
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  await cdp.send("Performance.enable");
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e.message || e).slice(0, 200)));
  page.on("console", (c) => { if (c.type() === "error") fehler.push("console: " + c.text().slice(0, 200)); });
  return { page, cdp, fehler };
}

/** Dans la page : l'écran est-il encore en chargement ? */
export function ZUSTAND() {
  const txt = (document.body && document.body.innerText) || "";
  return { maske: !!document.querySelector("input[type=email]"), boot: !!document.querySelector(".boot"), schale: !!document.querySelector(".ma-schlank"),
    app: !!document.querySelector(".maapp"), nav: !!document.querySelector(".ma-nav, nav.tabbar, .maapp nav"),
    laedt: /Lädt …|Lade …|wird geladen|Wird geladen/i.test(txt.replace(/⚠ STAGING · TEST/g, "")), skel: document.querySelectorAll(".skeleton, .skel, [aria-busy=true]").length,
    mut: window.__mut || 0, jetzt: performance.now(), n: txt.length };
}

/**
 * Attend que l'écran soit UTILISABLE : `bereit()` vrai (marqueur de l'écran), plus de texte de chargement,
 * aucune requête en cours, et le DOM immobile depuis `still` ms. Rend l'instant de la DERNIÈRE mutation
 * (dernier contenu utile peint), en ms depuis `ab` (horloge de la page), et l'instant du 1er marqueur.
 */
export async function bisNutzbar(banc, page, { ab, bereit, still = 700, max = 60000 }) {
  const ende = performance.now() + max; let erst = null; let z = null; let ok = false;
  while (performance.now() < ende) {
    z = await page.evaluate(({ f, b: bs }) => { const z0 = (new Function("return (" + f + ")()"))(); z0.bereit = (new Function("return (" + bs + ")()"))(); return z0; }, { f: ZUSTAND.toString(), b: bereit.toString() }).catch(() => null);
    if (z) {
      if (z.bereit && erst == null) erst = Math.round(z.jetzt - ab);
      if (z.bereit && !z.maske && !z.boot && !z.schale && !z.laedt && banc.b.offen === 0 && z.jetzt - Math.max(z.mut, ab) > still) { ok = true; break; }
    }
    await warten(40);
  }
  return { ok, nutzbar: z ? Math.round(Math.max(z.mut, ab) - ab) : null, erst, laedt: z ? z.laedt : null };
}
