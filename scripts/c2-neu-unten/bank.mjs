// ============================================================
//  C2-NEU-UNTEN (21.12.2026, compte 2) — banc Chromium sur l'app montée : l'ordre des blocs de chaque page.
//  Build local + coque réelle + monde de banc PGlite (scripts/r33/boot-bank/welt.mjs, données INVENTÉES) + double PostgREST.
//  read_from = le monde + toutes les clés AN de la prod (--cles) ; --an k1,k2 : ces clés « an » en plus ; --ohne k1,k2 : absentes.
//  Pour chaque page (--seiten : lage,plan,…, ouvertes par leur adresse /<écran>), profil (--rollen), largeur (--breiten) et
//  fuseau (--tz UTC,Europe/Berlin) : la liste des blocs de la page (racine = premier conteneur à ≥ 3 enfants visibles sous
//  <main>), dans l'ordre VISUEL (y), avec ancre, classe, titre, `order`, display du parent ; chevauchements entre frères ;
//  défilements imbriqués. Rend « ERGEBNIS {json} ». --aus <dir> : une capture par cas.
//  node scripts/c2-neu-unten/bank.mjs --dist <dist> --cles <liste> [--an …] [--seiten …] [--rollen …] [--breiten …] [--tz …]
//  Aucun réseau hors 127.0.0.1 ; aucun vrai nom, aucun montant.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const liste = (n, d) => String(arg(n, d) || "").split(",").map((x) => x.trim()).filter(Boolean);
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", "dist"));
const AUS = arg("aus", null) ? path.resolve(arg("aus")) : null;
const SEITEN = liste("seiten", "lage");
const ROLLEN = liste("rollen", "chefin");
const BREITEN = liste("breiten", "390,1280").map(Number);
const ZONEN = liste("tz", "UTC,Europe/Berlin");
const ANS = liste("an", ""), OHNE = liste("ohne", "");
/** La racine connue d'une page (sinon : premier conteneur à ≥ 3 enfants sous main .content). */
const WURZELN = { lage: '[data-anker="lage.schirm"]' };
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

const cles = !arg("cles") ? [] : fs.readFileSync(path.resolve(arg("cles")), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#"));
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
const LEER = process.argv.includes("--leer");   // l'écran d'origine : read_from vide, toutes les clés absentes
const neu = LEER ? {} : { ...rf };
for (const k of LEER ? [] : cles) neu[k] = "an";
for (const k of ANS) neu[k] = "an";
for (const k of OHNE) delete neu[k];
await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]);
console.error(`[read_from] ${Object.keys(neu).length} clés ; an : ${ANS.join(" ") || "—"} ; absentes : ${OHNE.join(" ") || "—"}`);

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

/** Dans la page : la racine de la page et ses blocs, dans l'ordre visuel. */
const MESSEN = (WURZEL_SEL) => {
  const sicht = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none";
  const kurz = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 60);
  const r = (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top + (SCR ? SCR.scrollTop : scrollY)), w: Math.round(b.width), h: Math.round(b.height) }; };
  const SCR = [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
  const main = document.querySelector("main") || document.body;
  const kinder = (e) => [...e.children].filter((k) => k.tagName !== "STYLE" && k.tagName !== "SCRIPT" && sicht(k) && k.getBoundingClientRect().height >= 2);
  const fest = WURZEL_SEL ? document.querySelector(WURZEL_SEL) : null;
  let wurzel = fest || document.querySelector("main .content") || main;
  for (let i = 0; i < 12 && !fest; i++) { const k = kinder(wurzel); if (k.length >= 3) break; if (!k.length) break; wurzel = k.sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0]; }
  const blk = kinder(wurzel).map((k, dom) => ({ dom, anker: k.getAttribute("data-anker") || "", innen: [...k.querySelectorAll("[data-anker]")].slice(0, 3).map((x) => x.getAttribute("data-anker")).join(" "),
    cls: String(k.className || "").slice(0, 50), tag: k.tagName.toLowerCase(), titel: kurz((k.querySelector("h1,h2,h3,h4,summary,b,strong") || k).textContent).slice(0, 50),
    order: getComputedStyle(k).order, display: getComputedStyle(k).display, ...r(k),
    kinder: kinder(k).slice(0, 25).map((x) => { const b = r(x); return { anker: x.getAttribute("data-anker") || "", cls: String(x.className || "").slice(0, 30), y: b.y, h: b.h, order: getComputedStyle(x).order, titel: kurz((x.querySelector("h1,h2,h3,h4,summary,b,strong") || x).textContent).slice(0, 36) }; }).sort((a, b) => a.y - b.y) }));
  blk.sort((a, b) => a.y - b.y || a.x - b.x);
  const ueber = [];
  for (let i = 0; i < blk.length; i++) for (let j = i + 1; j < blk.length; j++) {
    const a = blk[i], b = blk[j];
    const dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y), dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    if (dy > 2 && dx > 2) ueber.push(`${a.anker || a.cls} × ${b.anker || b.cls} (${dy})`);
  }
  const scrollerListe = [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > innerHeight * 0.5).map((e) => (e.getAttribute("data-anker") || e.tagName.toLowerCase() + "." + String(e.className || "").split(" ")[0]) + ":" + e.clientHeight + "/" + e.scrollHeight);
  const scroller = scrollerListe.length;
  return { pfad: location.pathname, wurzel: { anker: wurzel.getAttribute("data-anker") || "", cls: String(wurzel.className || "").slice(0, 60), display: getComputedStyle(wurzel).display, fd: getComputedStyle(wurzel).flexDirection },
    bloecke: blk, ueber, scroller, scrollerListe, breiteSeite: document.documentElement.scrollWidth, sichtBreite: innerWidth,
    ankerAlle: [...main.querySelectorAll("[data-anker]")].filter(sicht).length,
    leitstand: (() => { const p = document.querySelector('[data-anker="zwilling.leitstand.premium"]'); return p ? { display: getComputedStyle(p).display, kinder: kinder(p).map((k) => ({ anker: k.getAttribute("data-anker") || "", cls: String(k.className || "").slice(0, 30), order: getComputedStyle(k).order, ...r(k), titel: kurz(k.textContent).slice(0, 40) })).sort((a, b) => a.y - b.y) } : null; })() };
};

async function fall(drole, breite, tz) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const tel = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: tel ? 844 : 900 }, serviceWorkers: "block", reducedMotion: "reduce", deviceScaleFactor: 1, isMobile: tel, hasTouch: tel, timezoneId: tz, locale: "de-DE" });
  const page = await ctx.newPage();
  const fehler = [];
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
    if (!url.startsWith(FAKE)) return route.abort();
    imFlug++;
    let a;
    try { a = await rest.behandeln({ method: rq.method(), url, headers: rq.headers(), body: rq.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    imFlug--; letzte = performance.now();
  });
  const ruhe = async (stille = 1500, max = 30000) => { const ende = performance.now() + max; await warten(200);
    while (performance.now() < ende) { if (!imFlug && performance.now() - letzte > stille) return; await warten(50); } };
  await page.goto(APP + SEITEN[0], { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 120000 });
  await ruhe(3000, 60000);
  const out = {};
  for (const seite of SEITEN) {
    await page.evaluate((s) => { history.pushState({ josanOrt: "/" + s }, "", "/" + s); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/" + s } })); }, seite);
    await warten(Number(arg("warten-ms", 4000))); await ruhe(1500);
    const SCR = () => [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0] || document.scrollingElement;
    const h = await page.evaluate(`(${SCR})().scrollHeight`);
    for (let y = 0; y < h + 1400; y += 900) { await page.evaluate(`(${SCR})().scrollTop = ${y}`); await warten(120); }
    await ruhe(1200); await page.evaluate(`(${SCR})().scrollTop = 0`); await warten(300);
    const m = await page.evaluate(MESSEN, WURZELN[seite] || null);
    m.fehler = fehler.splice(0);
    out[seite] = m;
    if (AUS) {
      fs.mkdirSync(AUS, { recursive: true });
      const voll = await page.evaluate(() => { const s = [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0]; return s ? s.scrollHeight + (innerHeight - s.clientHeight) : document.documentElement.scrollHeight; });
      await page.setViewportSize({ width: breite, height: Math.min(12000, Math.max(voll, 600)) }); await warten(400);
      await page.screenshot({ path: path.join(AUS, `${seite}-${drole}-${breite}-${tz.replace("/", "_")}.png`), fullPage: true, scale: "css" });
      await page.setViewportSize({ width: breite, height: tel ? 844 : 900 }); await warten(200);
    }
    console.error(`[${drole} ${breite} ${tz} /${seite}] ${m.pfad} racine ${m.wurzel.anker || m.wurzel.cls} (${m.wurzel.display}) ${m.bloecke.length} blocs, ${m.ueber.length} chev., ${m.fehler.length} err.`);
  }
  await ctx.close();
  return out;
}

const aus = {};
for (const r of ROLLEN) for (const b of BREITEN) for (const tz of ZONEN) aus[`${r}|${b}|${tz}`] = await fall(r, b, tz);
await browser.close(); server.close();
const ziel = arg("json", null);
if (ziel) fs.writeFileSync(ziel, JSON.stringify(aus, null, 1));
console.log("ERGEBNIS " + JSON.stringify(Object.fromEntries(Object.entries(aus).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([s, m]) => [s, { racine: m.wurzel, n: m.bloecke.length, ueber: m.ueber.length, scroller: m.scroller, fehler: m.fehler.length, breit: m.breiteSeite > m.sichtBreite }]))]))));
process.exit(0);
