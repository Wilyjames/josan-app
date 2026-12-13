#!/usr/bin/env node
// ============================================================
//  REVUE D'INTÉGRATION (Z1 voie HOTFIX, 13.12.2026) — LES ÉCRANS DU JOUR, TOUTES CLÉS ALLUMÉES ENSEMBLE.
//  Même mécanique que le Rundgang Q8 (src/__tests__/q8-ma-app-1213/browser/ma-rundgang.mjs) : l'app CONSTRUITE,
//  Supabase = la doublure PgRest sur PGlite avec TOUTES les migrations et la welt de la boot-bank (DONNÉES INVENTÉES),
//  clés posées dans read_from de la base DU BANC seulement. Ici : n'importe quel profil, n'importe quelle largeur.
//    node …/rundgang.mjs --dist <dir> --aus <dir> --json <f> --konto chefin --breite 1440 [--hoehe 1080]
//      [--schalter a=an,b=an] [--weg '[["klick","Regler"],…]'] [--name regler] [--erkunden]
//  Mesure à chaque capture (clair puis sombre) : débordement, texte technique brut, <select>, date native, erreurs console.
//  Code 0 vert, 1 rouge, 2 banc cassé. Nur localhost.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
process.env.TZ = "UTC";   // la welt compte ses lundis en UTC (cf. scripts/r363/ma-start-plan-bank.mjs)
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-integ-dist")));
const AUS = path.resolve(arg("aus", path.join(process.env.BANK_TMP || "/tmp", "josan-integ-bilder")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
export const REITER = ["heute", "plan", "stunden", "chat", "tank", "material"];
//  Deux écrans hors de la barre : le profil (avatar › Profil) et la feuille des demandes (Team › Antrag stellen).
export const SCHIRME = [["profil", [["tab", "heute"], ["klick", "ES"], ["klick", "Profil"]]], ["antraege", [["tab", "chat"], ["klick", "Antrag stellen"]]]];
//  Ce qu'un Mitarbeiter ne doit jamais lire.
export const TECHNISCH = /\bundefined\b|\bNaN\b|\[object |PGRST\d|SQLSTATE|\b42501\b|\bP0001\b|TypeError|ReferenceError|Failed to fetch|NetworkError|JWT|row-level security|violates|stack trace/i;

try {
  if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
  }
} catch (e) { console.error("BANC CASSÉ (build) : " + e.message); process.exit(2); }

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".ico": "image/x-icon" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;

let db;
try { ({ db } = await weltBauen({ log: (s) => console.error("[welt] " + s) })); }
catch (e) { console.error("BANC CASSÉ (welt) : " + e.message); process.exit(2); }
//  --schalter a=an,b=an : des clés posées dans read_from de la base DU BANC (jamais ailleurs), ex. ma:zwilling_einfach_1213=an.
const SCHALTER = arg("schalter", null);
if (SCHALTER) {
  const k = Object.fromEntries(SCHALTER.split(",").map((x) => x.split("=")).filter((x) => x[0] && x[1]));
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(k)]);
}
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === arg("konto", "chefin"));
if (!konto) { console.error("BANC CASSÉ : compte inconnu, connus : " + KONTEN.map((k) => k.drole).join(",")); process.exit(2); }
const BREITE = Number(arg("breite", "1440")), HOEHE = Number(arg("hoehe", "1080"));
const rest = new PgRest(db, nutzer);
const netz = { an: true };

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(AUS, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: BREITE, height: HOEHE }, ...(BREITE <= 500 ? { isMobile: true, hasTouch: true } : {}), serviceWorkers: "block",
  locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
await ctx.routeWebSocket(/.*/, (ws) => {
  ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
  });
});
const anfragen = [];
await ctx.route("**/*", async (route) => {
  const r = route.request(); const url = r.url();
  if (url.startsWith(APP)) return route.continue();
  if (!url.startsWith(FAKE)) return route.abort();
  if (!netz.an) return route.abort("internetdisconnected");
  let a; netz.offen = (netz.offen || 0) + 1;
  try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
  catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  netz.offen -= 1;
  if (r.method() !== "GET") anfragen.push({ m: r.method(), pfad: url.slice(FAKE.length).split("?")[0], status: a.status, body: String(r.postData() || "").slice(0, 300) });
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
});
const page = await ctx.newPage();
const fehler = [];
page.on("pageerror", (e) => fehler.push({ wo: "page", text: String(e.message).slice(0, 200) }));
page.on("console", (m) => { if (m.type() === "error") fehler.push({ wo: "console", text: m.text().slice(0, 200), schirm: AKTUELL.name }); });
//  Les réponses en erreur (la source des « Failed to load resource ») : chemin, statut, message du serveur.
const AKTUELL = { name: "anmelden" };
const antwortFehler = [];
page.on("response", async (res) => {
  if (res.status() < 400) return;
  let body = ""; try { body = (await res.text()).slice(0, 240); } catch { /* corps illisible */ }
  const anfrage = String(res.request().postData() || "").replace(/"value":\s*(\{|\[)[\s\S]*$/, '"value":…').slice(0, 200);
  antwortFehler.push({ schirm: AKTUELL.name, status: res.status(), methode: res.request().method(), pfad: res.url().replace(FAKE, "").split("?")[0], query: res.url().split("?")[1] || "", anfrage, body });
});

async function ruhe(ms = 900) {
  await page.waitForFunction(() => !document.querySelector(".boot") && !/Lädt …|Lade …|wird geladen/i.test((document.body || {}).innerText || ""), null, { timeout: 30000 }).catch(() => {});
  await warten(ms);
}
async function messen(name) {
  const m = await page.evaluate((re) => {
    const rx = new RegExp(re, "i");
    const txt = (document.body || {}).innerText || "";
    const zu = txt.split("\n").filter((z) => rx.test(z)).slice(0, 5);
    const breit = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > window.innerWidth + 1 && getComputedStyle(e).position !== "fixed"; })
      .slice(0, 5).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]} r=${Math.round(e.getBoundingClientRect().right)}`);
    // Chevauchements : ① deux kits différents (zp-, zpl-, zvh-, zkp-, zlv- …) dont les racines se recouvrent sans s'emboîter ;
    //   ② deux textes feuilles qui se recouvrent (≥ 30 % du plus petit) — un texte posé sur un autre.
    const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0.05; };
    const kitVon = (e) => { const m = String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className).match(/(?:^|\s)(z[a-z0-9]{1,4})-/); return m ? m[1] : null; };
    const wurzeln = [];
    for (const e of document.querySelectorAll("[class*='z']")) {
      const k = kitVon(e); if (!k || !vis(e)) continue;
      let p = e.parentElement, innen = false;
      while (p) { if (kitVon(p) === k) { innen = true; break; } p = p.parentElement; }
      if (!innen) wurzeln.push({ e, k, r: e.getBoundingClientRect() });
    }
    // le rectangle réellement visible : coupé par chaque ancêtre qui masque son débordement (accordéon fermé, carrousel)
    const geschnitten = (e, r0) => {
      let r = { left: r0.left, top: r0.top, right: r0.right, bottom: r0.bottom };
      for (let p = e; p && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.overflowX !== "visible" || cs.overflowY !== "visible" || cs.contain.includes("paint")) {
          const q = p.getBoundingClientRect();
          r = { left: Math.max(r.left, q.left), top: Math.max(r.top, q.top), right: Math.min(r.right, q.right), bottom: Math.min(r.bottom, q.bottom) };
        }
      }
      return { ...r, width: Math.max(0, r.right - r.left), height: Math.max(0, r.bottom - r.top) };
    };
    const schnitt = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const kits = [];
    for (let i = 0; i < wurzeln.length; i++) for (let j = i + 1; j < wurzeln.length; j++) {
      const a = wurzeln[i], b = wurzeln[j];
      if (a.k === b.k || a.e.contains(b.e) || b.e.contains(a.e)) continue;
      const f = schnitt(a.r, b.r);
      if (f > 16) kits.push(`${a.k}:${String(a.e.className).split(" ")[0]} × ${b.k}:${String(b.e.className).split(" ")[0]} (${Math.round(f)} px²)`);
    }
    const blatt = [...document.querySelectorAll("body *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && vis(e) && !e.closest("svg"))
      .filter((e) => (typeof e.checkVisibility !== "function" || e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })))
      .map((e) => {   // seulement les nœuds texte PROPRES de l'élément (le texte d'un enfant coupé en « … » est mesuré chez l'enfant)
        const zeilen = [];
        for (const n of e.childNodes) { if (n.nodeType !== 3 || !n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) { const g = geschnitten(e, q); if (g.width > 1 && g.height > 1) zeilen.push(g); } }
        const r = zeilen.length ? zeilen.reduce((a, q) => ({ left: Math.min(a.left, q.left), top: Math.min(a.top, q.top), right: Math.max(a.right, q.right), bottom: Math.max(a.bottom, q.bottom) }), { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }) : { left: 0, top: 0, right: 0, bottom: 0 };
        return { e, r: { ...r, width: Math.max(0, r.right - r.left), height: Math.max(0, r.bottom - r.top) }, zeilen };
      })
      .filter((x) => x.r.width > 1 && x.r.height > 1);
    // une barre fixe ou collante (navigation du bas, en-tête, champ de Josan) recouvre par construction ce qui défile dessous
    const klebt = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p).position; if (ps === "fixed" || ps === "sticky") return true; } return false; };
    const texte = [];
    for (let i = 0; i < blatt.length && texte.length < 8; i++) for (let j = i + 1; j < blatt.length; j++) {
      const a = blatt[i], b = blatt[j];
      if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
      if (a.fest === undefined) a.fest = klebt(a.e);
      if (b.fest === undefined) b.fest = klebt(b.e);
      if (a.fest !== b.fest) continue;
      if (!schnitt(a.r, b.r)) continue;
      // ligne par ligne : un texte sur plusieurs lignes n'occupe pas tout son rectangle englobant
      let treffer = false;
      for (const qa of a.zeilen) { for (const qb of b.zeilen) { const f = schnitt(qa, qb); if (f && f >= 0.3 * Math.min(qa.width * qa.height, qb.width * qb.height)) { treffer = true; break; } } if (treffer) break; }
      if (treffer) { texte.push(`« ${a.e.textContent.trim().slice(0, 30)} » × « ${b.e.textContent.trim().slice(0, 30)} »`); if (texte.length >= 8) break; }
    }
    return { scrollWidth: document.documentElement.scrollWidth, technisch: zu, breit, kits: kits.slice(0, 8), texte, select: document.querySelectorAll("select").length,
      dateInput: [...document.querySelectorAll('input[type="date"]')].filter((i) => !(i.nextElementSibling && i.nextElementSibling.classList.contains("datum-anzeige"))).length, laenge: txt.length };
  }, TECHNISCH.source);
  return { name, ...m, ueberlauf: m.scrollWidth > BREITE };
}
async function bild(name) { await page.screenshot({ path: path.join(AUS, name + ".png"), fullPage: true }); }
async function thema(dunkel) { await page.evaluate((d) => { document.documentElement.dataset.theme = d ? "dark" : "light"; }, dunkel); await warten(250); }
/** Clique le dernier élément visible (bouton, lien, ligne cliquable) dont le texte contient `t`. */
async function klickText(t, modus = "kurz") {
  return page.evaluate(([t, modus]) => {
    const txt = (e) => ((e.innerText || "").trim() || e.getAttribute("aria-label") || e.getAttribute("title") || "").replace(/\u00ad/g, "");
    const alle = [...document.querySelectorAll("button, a, [role=button], summary, label, li, .mx-task, [data-anker]")]
      .filter((e) => txt(e).includes(t) && e.getBoundingClientRect().height > 0 && !e.disabled);
    const genau = alle.filter((e) => txt(e).replace(/^\W+/, "") === t);
    if (modus === "dialog") {   // le bouton de la fenêtre ouverte (feuille, dialogue), pas celui de la carte derrière
      const imDialog = (genau.length ? genau : alle).filter((e) => e.closest('[role=dialog], [aria-modal=true], [class*="sheet"], [class*="modal"], [class*="dialog"]'));
      const el = imDialog.pop(); if (!el) return false; el.scrollIntoView({ block: "center" }); el.click(); return true;
    }
    if (modus === "erst2") {   // le « Speichern » qui suit le champ téléphone
      const feld = document.querySelector("input[placeholder='+49 …']");
      const nach = feld && alle.filter((e) => e.tagName === "BUTTON" && (feld.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING))[0];
      if (!nach) return false; nach.scrollIntoView({ block: "center" }); nach.click(); return true;
    }
    const el = modus === "letzt" ? (genau.length ? genau : alle).pop() : modus === "erst" ? (genau.length ? genau : alle)[0]
      : alle.sort((a, b) => txt(a).length - txt(b).length)[0];
    if (!el) return false; el.scrollIntoView({ block: "center" }); el.click(); return true;
  }, [t, modus]);
}
async function knoepfe() {
  return page.evaluate(() => [...document.querySelectorAll("button, a, [role=button], input, textarea")]
    .filter((e) => e.getBoundingClientRect().height > 0)
    .map((e) => (e.tagName === "INPUT" || e.tagName === "TEXTAREA" ? `[${e.tagName.toLowerCase()} ${e.type || ""} ${e.placeholder || ""}]` : (e.innerText || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40)))
    .filter(Boolean));
}
/** L'état de la base, lu comme le service (hors session) quand plus aucune requête n'est en vol. */
async function stille() { for (let i = 0; i < 200 && netz.offen; i++) await warten(25); }
async function schnappschuss() {
  await stille();
  const kv = Object.fromEntries((await db.query("select key, version, value from public.app_state")).rows.map((r) => [r.key, { v: Number(r.version), w: r.value }]));
  const tabs = (await db.query("select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' and table_name <> 'app_state'")).rows.map((r) => r.table_name);
  const tab = {};
  for (const t of tabs) { try { tab[t] = Number((await db.query(`select count(*)::int n from public."${t}"`)).rows[0].n); } catch { /* vue protégée */ } }
  return { kv, tab };
}
const neueEintraege = (vor, nach) => {
  let a, b; try { a = JSON.parse(vor || "null"); b = JSON.parse(nach || "null"); } catch { return []; }
  const liste = (x) => (Array.isArray(x) ? x : x && typeof x === "object" ? Object.values(x).flatMap((y) => (Array.isArray(y) ? y : [y])) : []);
  const alt = new Set(liste(a).map((e) => JSON.stringify(e)));
  return liste(b).filter((e) => !alt.has(JSON.stringify(e)));
};
function unterschied(vor, nach) {
  const kv = Object.keys(nach.kv).filter((k) => !vor.kv[k] || vor.kv[k].v !== nach.kv[k].v);
  const tab = Object.keys(nach.tab).filter((t) => nach.tab[t] !== vor.tab[t]).map((t) => `${t} ${vor.tab[t]}→${nach.tab[t]}`);
  const glocke = kv.filter((k) => /notif/i.test(k)).flatMap((k) => neueEintraege(vor.kv[k] && vor.kv[k].w, nach.kv[k].w).map((e) => ({ key: k,
    an: e.to || e.an || e.rolle || e.drole || e.empfaenger || e.topic || e.ziel || null, typ: e.typ || e.type || e.kind || null, titel: String(e.titel || e.title || e.text || "").slice(0, 80) })));
  return { kv, tab, glocke };
}
const zeilen = async () => page.evaluate(() => ((document.body || {}).innerText || "").split("\n").map((z) => z.trim()).filter(Boolean));
async function schritt(x) {
  const [art, a, b, c] = x;
  if (art === "tab") return reiter(a);
  if (art === "klick") { const ok = await klickText(a, b); await ruhe(600); return ok; }
  if (art === "anker") {   // un élément par son data-anker (le dernier visible, ou le n-ième)
    const ok = await page.evaluate(([a, n]) => { const l = [...document.querySelectorAll(`[data-anker="${a}"]`)].filter((e) => e.getBoundingClientRect().height > 0); const el = n == null ? l.pop() : l[n]; if (!el) return false; el.scrollIntoView({ block: "center" }); el.click(); return true; }, [a, b == null ? null : b]);
    await ruhe(600); return ok;
  }
  if (art === "glied") {   // un maillon de la Kette der Stunde (button[data-glied]), le premier visible
    const ok = await page.evaluate((a) => { const el = [...document.querySelectorAll(`button[data-glied="${a}"]`)].find((e) => e.getBoundingClientRect().height > 0); if (!el) return false; el.scrollIntoView({ block: "center" }); el.click(); return true; }, a);
    await ruhe(900); return ok;
  }
  if (art === "menue") {   // une entrée du menu latéral (le burger d'abord sur téléphone)
    let ok = await page.evaluate((a) => { const el = document.querySelector(`[data-anker="menue-eintrag-${a}"]`); if (!el || !el.getBoundingClientRect().height) return false; el.click(); return true; }, a);
    if (!ok) { await klickText("Menü", "erst"); await warten(400); ok = await page.evaluate((a) => { const el = document.querySelector(`[data-anker="menue-eintrag-${a}"]`); if (!el) return false; el.click(); return true; }, a); }
    await ruhe(1200); return ok;
  }
  if (art === "start") { await page.goto(APP, { waitUntil: "commit" }); await ruhe(2500); return true; }
  if (art === "zeige") {   // fait défiler jusqu'au premier texte `a` et capture la fenêtre seule (sans les artefacts des barres collantes)
    const ok = await page.evaluate((t) => { const el = [...document.querySelectorAll("body *")].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.includes(t))); if (!el) return false; el.scrollIntoView({ block: "center" }); return true; }, a);
    await warten(300); await page.screenshot({ path: path.join(AUS, `${b || "zeige"}-${konto.drole}-${BREITE}.png`) }); return ok;
  }
  if (art === "warte") { await warten(Number(a) || 500); return true; }
  if (art === "tippe") {   // une vraie frappe (Playwright fill), dans le dernier champ visible
    const loc = page.locator(`${a.split(",").map((x) => x.trim() + " >> visible=true").join(", ")}`)[c === "erst" ? "first" : "last"]();
    try { await loc.fill(b, { timeout: 5000 }); return true; } catch { return false; }
  }
  if (art === "datum") return page.evaluate(([i, t]) => {
    const el = [...document.querySelectorAll('input[type="date"]')].filter((e) => e.offsetParent || e.getBoundingClientRect().height > 0)[i];
    if (!el) return false;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, t);
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); return true;
  }, [a, b]);
  return false;
}
async function reiter(id) {
  const ok = await page.evaluate((id) => {
    const b = document.querySelector(`[data-anker="ma-tab-${id}"]`);
    if (!b) return false; b.click(); return true;
  }, id);
  await ruhe();
  return ok;
}

const bericht = { start: new Date().toISOString(), konto: konto.email, breite: BREITE, schirme: [], fehler, antwortFehler };
let code = 0;
async function anmelden() {
  await page.goto(APP, { waitUntil: "commit" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (konto.role === "disposition") { await klickText("Disposition", "erst"); await warten(300); }   // l'onglet du bureau sur l'écran d'accueil
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=password]") && (document.body.innerText || "").length > 200, null, { timeout: 120000 });
  await ruhe(2500);
}
//  --selbsttest : le témoin des mesures — une page qui DOIT déclencher chevauchement de kits, texte sur texte et débordement,
//  et une page propre qui ne doit rien déclencher. Sans lui, une mesure muette ne prouverait rien.
if (process.argv.includes("--selbsttest")) {
  await page.setContent(`<body style="margin:0"><div class="zp-karte" style="position:absolute;left:0;top:0;width:200px;height:80px"><span>Durchgeführt 7,5 h</span></div>
    <div class="zpl-zeile" style="position:absolute;left:40px;top:4px;width:200px;height:80px"><span>Nachgewiesen 3 h</span></div>
    <div style="width:${BREITE + 300}px">breit</div></body>`);
  const rot = await messen("selbsttest-rot");
  await page.setContent(`<body style="margin:0"><div class="zp-karte"><span>Eins</span></div><div class="zpl-zeile"><span>Zwei</span></div>
    <div class="zp-zu" style="height:0;overflow:hidden"><span>verdeckt</span></div><span>danach</span>
    <div style="display:flex;gap:4px"><button style="width:50px">Mo<span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Karlsruhe Gbf</span></button><button style="width:50px">Di<span style="display:block">frei</span></button></div></body>`);
  const gruen = await messen("selbsttest-gruen");
  const ok = rot.kits.length > 0 && rot.texte.length > 0 && rot.ueberlauf && !gruen.kits.length && !gruen.texte.length && !gruen.ueberlauf;
  console.log(JSON.stringify({ ok, rot: { kits: rot.kits, texte: rot.texte, ueberlauf: rot.ueberlauf }, gruen: { kits: gruen.kits, texte: gruen.texte, ueberlauf: gruen.ueberlauf } }));
  await browser.close(); server.close(); process.exit(ok ? 0 : 1);
}
try {
  await anmelden();
  if (process.argv.includes("--erkunden")) {
    bericht.anker = await page.evaluate(() => [...document.querySelectorAll("[data-anker]")].filter((e) => e.getBoundingClientRect().height > 0).map((e) => e.getAttribute("data-anker")).slice(0, 200));
    bericht.knoepfe = await knoepfe();
    await bild(`erkunden-${konto.drole}-${BREITE}`);
  }
  //  --weg '[…]' --name x : un écran ; --wege fichier.json : { name: weg, … } — chaque écran repart de l'accueil.
  const WEGE = arg("wege", null) ? JSON.parse(fs.readFileSync(arg("wege"), "utf8")) : arg("weg", null) ? { [arg("name", "schirm")]: JSON.parse(arg("weg")) } : {};
  bericht.wege = {};
  for (const [name, weg] of Object.entries(WEGE)) {
    AKTUELL.name = name;
    if (Object.keys(WEGE).length > 1) await schritt(["start"]);
    const ok = [];
    for (const x of weg) ok.push(await schritt(x));
    bericht.wege[name] = ok;
    if (process.argv.includes("--knoepfe")) bericht.knoepfe = await knoepfe();
    for (const dunkel of [false, true]) {
      await thema(dunkel);
      const m = await messen(`${name}-${konto.drole}-${BREITE}-${dunkel ? "dunkel" : "hell"}`);
      await bild(m.name);
      if (!dunkel) fs.writeFileSync(path.join(AUS, `${name}-${konto.drole}-${BREITE}.txt`), (await zeilen()).join("\n"));
      m.fehlerBisher = fehler.length;
      bericht.schirme.push(m);
      if (m.ueberlauf || m.technisch.length || m.select || m.dateInput || m.kits.length || m.texte.length) code = 1;
    }
    await thema(false);
  }
} catch (e) { bericht.abbruch = String(e && e.message || e).slice(0, 300); code = 2; try { await bild(`abbruch-${konto.drole}-${BREITE}`); bericht.abbruchText = ((await zeilen()) || []).slice(0, 40); } catch { /* page fermée */ } }
if (fehler.length) code = Math.max(code, 1);
const J = arg("json", null);
if (J) fs.writeFileSync(J, JSON.stringify(bericht, null, 1));
else console.log(JSON.stringify(bericht, null, 1));
await browser.close(); server.close();
process.exit(code);
