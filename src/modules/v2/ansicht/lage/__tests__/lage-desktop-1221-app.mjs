// ============================================================
//  C2-LAGE-DESKTOP (21.12.2026, compte 2) — la VRAIE page d'accueil Leitung / GF, relevée dans Chromium.
//  Build de prod local + monde de banc PGlite (scripts/r33/boot-bank/welt.mjs, données INVENTÉES) + double PostgREST.
//  read_from = celui du monde + toutes les clés « an » de la prod (docs/plan-1217/CLES-AN-PROD.txt du bus, copié dans
//  --cles) + les fiches docs/schalter « Empfehlung: an » des 17.–21.12. La clé de ce lot (css:v2_lage_desktop_1221) :
//  --an → « an », sinon absente (AUS, l'état de prod).
//  Rend : captures pleine page par profil et largeur (--aus <dossier>), et une ligne « ERGEBNIS {json} » de mesures
//  (blocs de la page : position, largeur, titres et leur taille, textes répétés).
//  node src/modules/v2/ansicht/lage/__tests__/lage-desktop-1221-app.mjs --dist <dist> --cles <liste> [--an] [--aus <dir>]
//    [--breiten 1280,1440,1920,390] [--rollen chefin,einsatzleiter] [--praefix vorher]
//  Aucun réseau hors 127.0.0.1 ; aucun vrai nom, aucun montant.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const AN = process.argv.includes("--an");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", "dist"));
const AUS = arg("aus", null) ? path.resolve(arg("aus")) : null;
const PRAEFIX = arg("praefix", AN ? "nachher" : "vorher");
const BREITEN = String(arg("breiten", "1280,1440,1920,390")).split(",").map(Number);
const ROLLEN = String(arg("rollen", "chefin,einsatzleiter")).split(",");
const EIGEN = "css:v2_lage_desktop_1221";
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf", ".mjs": "text/javascript" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });

// read_from : le monde + les clés AN de la prod + les fiches « Empfehlung: an » récentes ; la clé du lot selon --an.
const cles = fs.readFileSync(path.resolve(arg("cles")), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#"));
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
const neu = { ...rf };
for (const k of cles) if (k !== EIGEN && k !== "css:v2_lage_desktop_ordre_1221") neu[k] = "an";
if (AN) neu[EIGEN] = "an"; else delete neu[EIGEN];
const ORDRE = "css:v2_lage_desktop_ordre_1221";   // 2e clé : l'ordre de la page ; --an l'allume aussi, sauf --ohne-ordre
if (AN && !process.argv.includes("--ohne-ordre")) neu[ORDRE] = "an"; else delete neu[ORDRE];
await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]);
console.error(`[read_from] ${Object.keys(neu).length} clés (${cles.length} AN) ; ${EIGEN} = ${neu[EIGEN] || "absente"}`);

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

/** Les mesures de la page d'accueil (dans la page). Pixels CSS : mesure seulement. */
const MESSEN = () => {
  const main = document.querySelector("main") || document.body;
  const sicht = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const kurz = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 70);
  const r = (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top + scrollY), w: Math.round(b.width), h: Math.round(b.height) }; };
  // blocs : les ancres V2 et les cartes de premier niveau
  const bloecke = [...main.querySelectorAll("[data-anker], .v2e-karte, section, .card")].filter((e) => sicht(e) && !e.parentElement.closest("[data-anker], .v2e-karte, section, .card"))
    .map((e) => ({ anker: e.getAttribute("data-anker") || e.className.toString().slice(0, 40), ...r(e), titel: kurz((e.querySelector("h1,h2,h3,h4,.v2e-titel") || {}).textContent) }));
  const pfad = (e) => { const t = []; for (let p = e.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) t.push(p.tagName.toLowerCase() + (p.className ? "." + String(p.className).trim().split(/\s+/).join(".") : "") + (p.getAttribute("data-anker") ? `[${p.getAttribute("data-anker")}]` : "")); return t.join(" < "); };
  const titel = [...main.querySelectorAll("h1,h2,h3,h4")].filter(sicht).map((e) => ({ tag: e.tagName, fs: getComputedStyle(e).fontSize, fw: getComputedStyle(e).fontWeight, x: r(e).x, text: kurz(e.textContent), cls: String(e.className || ""), pfad: pfad(e) }));
  // textes répétés (phrases ≥ 12 signes, visibles, hors repli fermé)
  const zaehl = new Map();
  for (const e of main.querySelectorAll("p,li,span,small,div,b,strong,summary")) {
    if (!sicht(e) || e.closest("details:not([open])>:not(summary)") || e.children.length) continue;
    const t = kurz(e.textContent); if (t.length < 12) continue;
    zaehl.set(t, (zaehl.get(t) || 0) + 1);
  }
  const doppelt = [...zaehl].filter(([, n]) => n > 1).map(([t, n]) => `${n}× ${t}`);
  // lignes de texte trop longues (> 90 caractères sur une ligne) et textes écrasés (≥ 3 mots, un mot par ligne)
  const lang = [], zerdrueckt = [];
  for (const e of main.querySelectorAll("p,li,small,span,div")) {
    if (!sicht(e) || e.children.length || e.closest("details:not([open])>:not(summary)")) continue;
    const t = e.textContent.trim(); if (!t) continue;
    const b = e.getBoundingClientRect(); const fs = parseFloat(getComputedStyle(e).fontSize) || 16;
    const zeilen = Math.max(1, Math.round(b.height / (fs * 1.35)));
    if (zeilen === 1 && t.length > 110 && b.width > 60 * fs) lang.push(kurz(t));
    const worte = t.split(/\s+/).length; if (worte >= 3 && zeilen >= worte && b.width < 8 * fs) zerdrueckt.push(kurz(t));
  }
  const scroller = [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
  // la structure de la page Lage : enfants de lage.tor sur 3 niveaux (classe, ancre, position, titre)
  const tor = document.querySelector('[data-anker="lage.tor"]');
  const struktur = [];
  const geh = (e, t) => { if (t > 3) return; for (const k of e.children) { if (!sicht(k)) continue; const b = r(k); if (b.h < 4) continue;
    struktur.push({ t, tag: k.tagName.toLowerCase(), cls: String(k.className || "").slice(0, 50), anker: k.getAttribute("data-anker") || "", ...b, titel: kurz((k.querySelector("h1,h2,h3,h4") || {}).textContent).slice(0, 40), stil: getComputedStyle(k).display + "/" + getComputedStyle(k).maxWidth });
    if (k.children.length < 40) geh(k, t + 1); } };
  if (tor) geh(tor, 0);
  const prem = document.querySelector('[data-anker="zwilling.leitstand.premium"]');
  const leitstand = prem ? [...prem.children].filter(sicht).map((k) => ({ tag: k.tagName.toLowerCase(), cls: String(k.className || "").slice(0, 40), anker: k.getAttribute("data-anker") || "", ...r(k), titel: kurz((k.querySelector("h1,h2,h3,h4") || {}).textContent).slice(0, 40), text: kurz(k.textContent).slice(0, 40) })) : [];
  // d'où vient la largeur maximale de la page (règles qui posent max-width sur lage.schirm)
  const schirm = document.querySelector('[data-anker="lage.schirm"]'); const maxRegeln = [];
  if (schirm) for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch { continue; } const lauf = (l) => { for (const r of l) { if (r.cssRules && !r.selectorText) { if (!r.media || matchMedia(r.media.mediaText).matches) lauf(r.cssRules); continue; } if (r.selectorText && /max-width/.test(r.style ? r.style.cssText : "") && schirm.matches(r.selectorText)) maxRegeln.push(r.selectorText.slice(0, 80) + " → " + r.style.maxWidth); } }; lauf(rs); }
  const breiteSeite = document.documentElement.scrollWidth, sichtBreite = innerWidth;
  return { leitstand, maxRegeln, schirmMax: schirm ? getComputedStyle(schirm).maxWidth : null, struktur, breiteSeite, sichtBreite, mainX: r(main).x, mainW: r(main).w, hoehe: scroller ? scroller.scrollHeight : document.documentElement.scrollHeight, bloecke, titel, doppelt: doppelt.slice(0, 40), lang: lang.slice(0, 30), zerdrueckt: zerdrueckt.slice(0, 30) };
};

async function profil(drole) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const out = {};
  for (const breite of BREITEN) {
    const tel = breite < 600;
    const ctx = await browser.newContext({ viewport: { width: breite, height: tel ? 844 : 900 }, serviceWorkers: "block", reducedMotion: "reduce", deviceScaleFactor: 1, isMobile: tel, hasTouch: tel, timezoneId: "Europe/Berlin", locale: "de-DE" });
    const page = await ctx.newPage();
    const fehler = []; const fremd = [];
    page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 160)));
    await ctx.routeWebSocket(/.*/, (ws) => {
      ws.onMessage((roh) => {
        let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
        if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
        else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
      });
    });
    let imFlug = 0, letzte = performance.now();
    await ctx.route("**/*", async (route) => {
      const rq = route.request(); const url = rq.url();
      if (url.startsWith(APP.slice(0, -1))) { letzte = performance.now(); return route.continue(); }
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
      imFlug++;
      let a;
      try { a = await rest.behandeln({ method: rq.method(), url, headers: rq.headers(), body: rq.postData() }); }
      catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
      imFlug--; letzte = performance.now();
    });
    const ruhe = async (stille = 1500, max = 30000) => { const ende = performance.now() + max; await warten(200);
      while (performance.now() < ende) { if (!imFlug && performance.now() - letzte > stille) return; await warten(50); } };
    await page.goto(APP + "lage", { waitUntil: "domcontentloaded" });   // l'adresse de l'écran Lage (lib/navigation/adresse.js)
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 120000 });
    await ruhe(3000, 60000);
    // l'onglet « Lage » du Cockpit (la page d'accueil Leitung : en-tête Josan, Heute auf den Baustellen, Lage V2…)
    if (!(await page.evaluate(() => location.pathname === "/lage"))) await page.evaluate(() => { history.pushState({ josanOrt: "/lage" }, "", "/lage"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/lage" } })); });
    await warten(Number(arg("warten-ms", 6000)));
    await ruhe(1500);
    // les blocs paresseux : on descend la page une fois, puis on remonte
    const SCR = () => [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0] || document.scrollingElement;
    const h = await page.evaluate(`(${SCR})().scrollHeight`);
    for (let y = 0; y < h + 1400; y += 700) { await page.evaluate(`(${SCR})().scrollTop = ${y}`); await warten(150); }
    await ruhe(1500); await page.evaluate(`(${SCR})().scrollTop = 0`); await warten(400);
    const m = await page.evaluate(MESSEN);
    m.fehler = fehler; m.fremd = fremd.length;
    out[breite] = m;
    if (AUS) {
      fs.mkdirSync(AUS, { recursive: true });
      await page.screenshot({ path: path.join(AUS, `${PRAEFIX}-${drole}-${breite}-oben.png`), fullPage: false });
      // toute la page : la fenêtre prend la hauteur du conteneur qui défile (la coque de l'app défile à l'intérieur)
      const voll = await page.evaluate(() => { const s = [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0]; return s ? s.scrollHeight + (innerHeight - s.clientHeight) : document.documentElement.scrollHeight; });
      await page.setViewportSize({ width: breite, height: Math.min(16000, Math.max(voll, 600)) }); await warten(500);
      m.hoeheVoll = voll;
      await page.screenshot({ path: path.join(AUS, `${PRAEFIX}-${drole}-${breite}.png`), fullPage: true });
    }
    await ctx.close();
    console.error(`[${drole} ${breite}] Höhe ${m.hoehe}, ${m.bloecke.length} Blöcke, ${m.doppelt.length} doppelt, ${fehler.length} Fehler`);
  }
  return out;
}

const aus = {};
for (const r of ROLLEN) aus[r] = await profil(r);
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify({ an: AN, profile: aus }));
process.exit(0);
