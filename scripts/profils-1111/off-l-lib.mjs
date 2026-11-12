// ============================================================
//  PROFILS-1111 · off-l (hors ligne + PWA, axe LENTEUR) — outillage commun des sondes.
//  Repris de scripts/lenteur/faul-offline.mjs : build de prod réel, serveur local 127.0.0.1,
//  monde de banc PGlite (scripts/r33/boot-bank), Supabase doublé par un VRAI serveur local (127.0.0.1:SUPA_PORT, HTTP + WebSocket).
//  PAS de page.route : l'interception de Playwright coupe le cache HTTP du navigateur (Network.setCacheDisabled), et tout ce
//  qu'on mesure du service worker et des seconds démarrages serait faux. Rien ne sort de la machine : le résolveur de Chromium
//  rend NOTFOUND pour tout nom hors 127.0.0.1 (--host-resolver-rules), et chaque tentative vers l'extérieur est comptée.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { chromium } from "playwright";
import { WebSocketServer } from "ws";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

export const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
export const flag = (n) => process.argv.includes("--" + n);
export const warten = (ms) => new Promise((r) => setTimeout(r, ms));
export const SUPA_PORT = Number(process.env.OFFL_SUPA_PORT || 54999);
export const FAKE = `http://127.0.0.1:${SUPA_PORT}`;
export const HOST = "bank.staging.localhost";
export const NAV = "nav.side-nav, .ma-nav, nav.tabbar, nav.mx-tabbar, .mx-tabbar";
export { KONTEN, PASSWORT };
export const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2)) : null; };
export const stat = (a) => ({ median: median(a), min: Math.min(...a), max: Math.max(...a), n: a.length, werte: a });

export async function bauen(DIST, { neu = false, log = console.error } = {}) {
  if (!neu && fs.existsSync(path.join(DIST, "index.html")) && fs.existsSync(path.join(DIST, "sw.js"))) return;
  log("vite build → " + DIST);
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" });
  const { build } = await import("vite");
  const ROOT = process.cwd();
  const base = (await import(path.join(ROOT, "vite.config.js"))).default;
  const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
  // les deux pas d'après-build de `npm run build` qui touchent le SW : l'empreinte (scripts/sw-version.mjs)
  const html = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
  const m = html.match(/assets\/index-([A-Za-z0-9_-]+)\.js/);
  const sw = path.join(DIST, "sw.js");
  if (m) fs.writeFileSync(sw, fs.readFileSync(sw, "utf8").replaceAll("__BUILD__", m[1]));
}

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp4": "video/mp4", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
/** Serveur statique, EN-TÊTES DE LA PROD (public/_headers : /assets/* et /fonts/* « immutable » ; le reste : max-age=0 + ETag, comme
 *  les assets Cloudflare) — sans cela le cache HTTP du navigateur ne joue pas et chaque fichier compterait deux fois.
 *  `zustand.aus = true` coupe tout (hors ligne côté serveur, pour le SW aussi) ; `zustand.haengt = true` : rien ne répond (lie-fi) ;
 *  `zustand.dist` peut changer (mise à jour de version). Journal : chemin, octets bruts, octets brotli (q5), 304. */
const BR = new Map();
const brotli = (f, koerper) => { const st = fs.statSync(f); const k = f + ":" + st.size + ":" + st.mtimeMs; if (!BR.has(k)) BR.set(k, zlib.brotliCompressSync(koerper, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }).length); return BR.get(k); };
export async function dienen(DIST) {
  const zustand = { aus: false, haengt: false, dist: DIST, log: [], offen: new Set() };
  const server = http.createServer((req, res) => {
    if (zustand.aus) { req.socket.destroy(); return; }
    if (zustand.haengt) { zustand.offen.add(req.socket); return; }
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(zustand.dist, p); let repli = false;
    if (!f.startsWith(zustand.dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { f = path.join(zustand.dist, "index.html"); repli = p !== "/"; }
    const koerper = fs.readFileSync(f);
    const fest = /^\/(assets|fonts)\//.test(p) && !repli;
    const etag = '"' + crypto.createHash("sha1").update(koerper).digest("hex").slice(0, 16) + '"';
    const kopf = { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": fest ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate", etag };
    if (!fest && req.headers["if-none-match"] === etag) { zustand.log.push({ p, bytes: 0, br: 0, s304: true, repli }); res.writeHead(304, kopf); res.end(); return; }
    const komprimierbar = /\.(js|mjs|css|html|json|svg|webmanifest)$/.test(f);
    zustand.log.push({ p, bytes: koerper.length, br: komprimierbar ? brotli(f, koerper) : koerper.length, repli });
    res.writeHead(200, { ...kopf, "content-length": koerper.length });
    res.end(koerper);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const PORT = server.address().port;
  return { server, zustand, PORT, APP: `http://${HOST}:${PORT}/` };
}

/** Le monde + le double Supabase servi en HTTP (CORS ouvert) et en WebSocket (temps réel muet, comme les parcours).
 *  `netz.aus = true` : connexions détruites (hors ligne) ; `netz.haengt = true` : jamais de réponse (lie-fi). Journal dans `netz.supa`. */
export async function welt({ log = () => {} } = {}) {
  const { db } = await weltBauen({ log: (s) => log("[welt] " + s) });
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const rest = new PgRest(db, nutzer);
  const netz = { aus: false, haengt: false, fremd: [], supa: [], offen: new Set() };
  const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,PATCH,PUT,DELETE,OPTIONS", "access-control-expose-headers": "*", "access-control-max-age": "86400" };
  const server = http.createServer((req, res) => {
    if (netz.aus) { netz.supa.push({ t: Date.now(), kurz: req.method + " " + req.url.split("?")[0], aus: true }); req.socket.destroy(); return; }
    if (netz.haengt) { netz.supa.push({ t: Date.now(), kurz: req.method + " " + req.url.split("?")[0], haengt: true }); netz.offen.add(req.socket); return; }
    if (req.method === "OPTIONS") { res.writeHead(204, CORS); res.end(); return; }
    const teile = []; req.on("data", (c) => teile.push(c)); req.on("end", async () => {
      const body = teile.length ? Buffer.concat(teile).toString("utf8") : null; const url = FAKE + req.url; let a;
      try { a = await rest.behandeln({ method: req.method, url, headers: req.headers, body }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      netz.supa.push({ t: Date.now(), kurz: req.method + " " + req.url.split("?")[0], q: req.url.split("?")[1] || "", status: a.status, hin: body ? body.length : 0, her: a.body ? a.body.length : 0, body: body && body.length < 400 ? body : (body ? body.slice(0, 200) + "…" : "") });
      res.writeHead(a.status, { "content-type": "application/json", ...CORS, ...(a.headers || {}) }); res.end(a.body);
    });
  });
  const wss = new WebSocketServer({ server });
  wss.on("connection", (ws) => {
    if (netz.aus) { ws.terminate(); return; }
    ws.on("message", (roh) => {
      if (netz.aus || netz.haengt) return;
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  await new Promise((r, x) => { server.once("error", x); server.listen(SUPA_PORT, "127.0.0.1", r); });
  /** coupe (ou rétablit) le double : les WebSocket ouverts tombent aussi */
  const schalten = (aus) => { netz.aus = aus; if (aus) for (const c of wss.clients) c.terminate(); };
  const zu = async () => { for (const c of wss.clients) c.terminate(); for (const s of netz.offen) s.destroy(); server.closeAllConnections && server.closeAllConnections(); server.close(); await db.close(); };
  return { db, rest, netz, schalten, zu };
}
export async function starten() {
  const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
  // rien hors de la machine : tout nom autre que 127.0.0.1 est introuvable
  return chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1, MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE ${HOST}`] });
}
/** Contexte SANS interception. `netz` est celui du monde (partagé) ; les tentatives vers l'extérieur y sont comptées. */
export async function kontext(browser, { netz, PORT, breite = 390, hoehe = 844, mobil = true, storageState } = {}) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: mobil, hasTouch: mobil, serviceWorkers: "allow", locale: "de-DE", timezoneId: "Europe/Berlin", ...(storageState ? { storageState } : {}) });
  await ctx.routeWebSocket((u) => !/^wss?:\/\/(127\.0\.0\.1|localhost)([:\/]|$)/.test(String(u)), (ws) => { console.error("WS hors 127 refusé : " + new URL(String(ws.url())).host); ws.close(); }); // garde réseau (alerte A …mr93)
  ctx.on("request", (r) => { const u = r.url(); if (!u.startsWith(`http://${HOST}:${PORT}`) && !u.startsWith(FAKE) && !/^(data|blob|about|chrome-extension):/.test(u)) netz.fremd.push(u.slice(0, 120)); });
  return { ctx, netz };
}
/** hors ligne complet : site coupé, double coupé, navigator.onLine faux */
export async function offline(ctx, srv, w, aus) { srv.zustand.aus = aus; w.schalten(aus); await ctx.setOffline(aus); }
export async function anmelden(page, rolle) {
  const konto = KONTEN.find((k) => k.drole === rolle);
  if (!konto) throw new Error("rolle " + rolle);
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  // l'écran de connexion ouvre l'onglet « Mitarbeiter » : un compte Dispo/bureau y est refusé (« mit keiner Mitarbeiter-Akte verknüpft »)
  if (konto.drole !== "mitarbeiter") await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Disposition"); if (b) b.click(); });
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector(NAV, { timeout: 120000 });
  return konto;
}
export const cacheInhalt = (page) => page.evaluate(async () => {
  const aus = []; for (const n of await caches.keys()) { const c = await caches.open(n); for (const r of await c.keys()) { const res = await c.match(r); const b = res ? (await res.clone().arrayBuffer()).byteLength : 0; aus.push({ cache: n, url: new URL(r.url).pathname, bytes: b }); } }
  return aus;
});
export const maschine = async () => { const os = await import("node:os"); return { cpu: os.cpus()[0].model, kerne: os.cpus().length, ramGo: Math.round(os.totalmem() / 2 ** 30), node: process.version, plattform: os.platform() + " " + os.release() }; };

/** Aucun nom de personne au relevé (PROTOCOLE §7) : les noms et identifiants des personnes du monde de banc (demoData, inventées)
 *  et les adresses des comptes de banc sont remplacés avant toute écriture d'un relevé. */
export async function anonym(text) {
  const { demoData } = await import("../../src/lib/demoData.js");
  const ma = (demoData().stammdaten || {}).mitarbeiter || [];
  let s = String(text); let n = 0;
  for (const m of ma) {
    n++;
    const teile = [m.id, m.name, ...String(m.name || "").split(/\s+/)].filter((x) => x && x.length > 2).sort((a, b) => b.length - a.length);
    for (const t of teile) s = s.split(t).join(`ma-${n}`).split(encodeURIComponent(t)).join(`ma-${n}`).split(t.toLowerCase()).join(`ma-${n}`);
  }
  return s.replace(/[a-z0-9.-]+@bank\.test/g, "konto@banc");
}
