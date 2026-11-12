// ============================================================
//  PROFILS 1111 · off-f (hors ligne + PWA, tous profils, axe FONCTION + CSS)
//  LE BANC COMMUN des sondes scripts/profils-1111/off-f-*.mjs.
//
//  Même montage que les parcours (a/parcours-070-1111, scripts/faul-hors-ligne) :
//  build de PROD local (hôte Supabase factice), monde de banc PGlite
//  (scripts/r33/boot-bank/welt.mjs), double PgRest, Chromium avec TOUT le
//  réseau coupé hors 127.0.0.1. Le build va dans $BANK_TMP (ou /tmp) : rien
//  n'est écrit dans le dépôt. Personne n'ouvre le staging ni la prod.
//
//  Lancer depuis la racine du dépôt.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import os from "node:os";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

export const ROOT = process.cwd();
export const DIST = path.resolve(process.env.OFF_F_DIST || path.join(process.env.BANK_TMP || os.tmpdir(), "josan-off-f-dist"));
export const FAKE = "https://bank.supabase.co";
export const HOST = "bank.staging.localhost";
export const TAILLES = { 390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, 820: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true }, 1440: { viewport: { width: 1440, height: 900 } } };
export const PROFILE = { mitarbeiter: "mitarbeiter", teamleiter: "teamleiter", dispo: "einsatzleiter", lohn: "lohn", gf: "chefin", verwaltung: "verwaltung" };
export const warten = (ms) => new Promise((r) => setTimeout(r, ms));
export const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };

export async function bauen(neu = process.argv.includes("--neu-bauen")) {
  if (!neu && fs.existsSync(path.join(DIST, "index.html"))) return DIST;
  console.error("vite build → " + DIST);
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
  const { build } = await import("vite");
  const base = (await import(path.join(ROOT, "vite.config.js"))).default;
  const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
  // npm run build étampe sw.js après vite build (scripts/sw-version.mjs) : le banc fait de même.
  const sw = fs.readFileSync(path.join(DIST, "sw.js"), "utf8");
  const marke = (/assets\/index-([A-Za-z0-9_-]+)\.js/.exec(fs.readFileSync(path.join(DIST, "index.html"), "utf8")) || [])[1] || "bank";
  fs.writeFileSync(path.join(DIST, "sw.js"), sw.replaceAll("__BUILD__", marke));
  return DIST;
}

/**
 * Le serveur de fichiers. `cloudflare: true` imite la règle par défaut de Workers Assets
 * (html_handling « auto-trailing-slash ») : /x.html → 307 /x, et /x sert x.html ;
 * tout chemin inconnu rend index.html (not_found_handling « single-page-application », wrangler.jsonc).
 * `swMarke` : sert sw.js avec une AUTRE empreinte (une « nouvelle version » sans rebâtir).
 */
export async function servir({ cloudflare = true } = {}) {
  const etat = { swMarke: null, neu: null, hits: [], zu: false };
  const eintritt = (/assets\/(index-[A-Za-z0-9_-]+\.js)/.exec(fs.readFileSync(path.join(DIST, "index.html"), "utf8")) || [])[1];
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    etat.hits.push(p);
    if (etat.zu) { req.socket.destroy(); return; }
    if (cloudflare && /\.html$/i.test(p) && p !== "/index.html" && fs.existsSync(path.join(DIST, p))) { res.writeHead(307, { location: p.replace(/\.html$/i, "") }); res.end(); return; }
    // « version B » sans rebâtir : même paquet d'entrée sous un AUTRE nom haché, nommé par index.html, et sw.js étampé de ce nom.
    if (etat.neu && p === `/assets/index-${etat.neu}.js`) p = "/assets/" + eintritt;
    let f = path.join(DIST, p);
    if (cloudflare && !path.extname(p) && fs.existsSync(f + ".html")) f += ".html";
    if (cloudflare && fs.existsSync(f) && fs.statSync(f).isDirectory() && fs.existsSync(path.join(f, "index.html"))) f = path.join(f, "index.html");
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    let koerper = fs.readFileSync(f);
    const marke = etat.neu || etat.swMarke;
    if (p === "/sw.js" && marke) koerper = Buffer.from(String(koerper).replace(/const BUILD = "[^"]*"/, `const BUILD = "${marke}"`));
    if (etat.neu && f === path.join(DIST, "index.html")) koerper = Buffer.from(String(koerper).replaceAll(eintritt, `index-${etat.neu}.js`));
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(koerper);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  return { server, etat, port, eintritt, APP: `http://${HOST}:${port}/` };
}

export async function welt() {
  const { db } = await weltBauen({ log: () => {} });
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  return { db, rest: new PgRest(db, nutzer) };
}

export async function navigateur() {
  return chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
}

/** Un contexte : SW autorisé, tout ce qui n'est ni l'app locale ni le double Supabase → abort. */
export async function kontext(browser, { APP, rest, taille = 1440, sw = true, ctx = {}, fremd = [], api = { aus: false } } = {}) {
  const c = await browser.newContext({ ...TAILLES[taille], serviceWorkers: sw ? "allow" : "block", locale: "de-DE", timezoneId: "Europe/Berlin", ...ctx });
  await c.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await c.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    if (api.aus) return route.abort("internetdisconnected");
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  return c;
}

export const APP_DA = "nav.side-nav, .ma-nav, nav.tabbar, [data-anker=\"ma-tabbar\"]";
export const konto = (drole) => KONTEN.find((k) => k.drole === drole) || kaputt("rolle", drole);

/** Connexion d'un profil du banc (drole de rechteSpeicher.js). */
export async function anmelden(page, APP, drole) {
  const k = konto(drole);
  await page.goto(APP, { waitUntil: "load" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (drole !== "mitarbeiter") { const b = page.getByRole("button", { name: "Disposition", exact: true }).first(); if (await b.count()) await b.click(); }
  await page.fill("input[type=email]", k.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction((s) => !document.querySelector("input[type=password]") && document.querySelector(s), APP_DA, { timeout: 120000 });
  await warten(2500);
}
export const swBereit = (page) => page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 });
export const text = (page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
export const cacheUrls = (page) => page.evaluate(async () => { const aus = []; for (const n of await caches.keys()) { const c = await caches.open(n); for (const r of await c.keys()) aus.push(n + " " + new URL(r.url).pathname); } return aus; });

/** Mesures CSS d'un élément : boîte, débordement, police, couleurs, contraste (WCAG) sur le fond effectif. */
export const messen = (page, selektor) => page.evaluate((sel) => {
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const rgba = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ""); if (!m) return null; const t = m[1].split(/[, /]+/).map(Number); return [t[0], t[1], t[2], t.length > 3 ? t[3] : 1]; };
  const fond = (el) => { let pile = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) { pile.push(c); if (c[3] >= 1) break; } } let aus = [255, 255, 255]; for (const c of pile.reverse()) aus = aus.map((v, i) => c[i] * c[3] + v * (1 - c[3])); return aus; };
  return [...document.querySelectorAll(sel)].slice(0, 12).map((el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); const f = fond(el); const v0 = rgba(cs.color) || [0, 0, 0, 1]; const v = v0.slice(0, 3).map((x, i) => x * v0[3] + f[i] * (1 - v0[3]));
    const l1 = lum(v), l2 = lum(f); const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    return { sel, text: (el.innerText || el.value || "").replace(/\s+/g, " ").slice(0, 90), x: Math.round(r.left), y: Math.round(r.top), b: Math.round(r.width), h: Math.round(r.height), rechts: Math.round(r.right), fensterB: innerWidth, fensterH: innerHeight, ueberlauf: el.scrollWidth - el.clientWidth, schrift: cs.fontSize, farbe: cs.color, grund: `rgb(${f.map(Math.round).join(",")})`, kontrast: Math.round(k * 100) / 100, position: cs.position, padB: cs.paddingBottom, padT: cs.paddingTop, z: cs.zIndex }; });
}, selektor);
export const seiteUeberlauf = (page) => page.evaluate(() => ({ scrollB: document.documentElement.scrollWidth, fensterB: innerWidth, ueber: document.documentElement.scrollWidth - innerWidth }));

export function richter() {
  const ergebnis = [];
  const urteil = (id, gruen, was) => { ergebnis.push({ id, gruen, was }); console.log(`${gruen ? "VERT " : "ROUGE"} ${id} — ${was}`); };
  const ende = () => { const rot = ergebnis.filter((e) => !e.gruen).length; console.log(`— ${ergebnis.length - rot} vert, ${rot} rouge`); return rot ? 1 : 0; };
  return { ergebnis, urteil, ende };
}

/** Hors ligne VRAI : `context.setOffline` coupe le réseau du navigateur (donc le SW), mais `route.fulfill`
 *  répondrait encore à la place du double Supabase (relevé au parcours 019) : on coupe aussi le double. */
export async function horsLigne(c, api, aus = true) { api.aus = aus; await c.setOffline(aus); }
