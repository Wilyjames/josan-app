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
const AUDIT = process.argv.includes("--audit") ? fs.readFileSync(new URL("./audit.js", import.meta.url), "utf8") : null;
const TABSEL = arg("tabsel", null);
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

/** Dans la page : la racine de la page et ses blocs, dans l'ordre visuel. */
const MESSEN = () => {
  const sicht = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none";
  const kurz = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 50);
  const root = document.querySelector("main .content") || document.body;
  const pfad = (e) => { const t = []; for (let x = e; x && x !== root && t.length < 4; x = x.parentElement) t.unshift((x.getAttribute("data-anker") ? "[" + x.getAttribute("data-anker") + "]" : "") + x.tagName.toLowerCase() + (x.className && typeof x.className === "string" ? "." + x.className.trim().split(/\s+/).slice(0, 2).join(".") : "")); return t.join(" > "); };
  const karten = [], titel = [], leisten = [], scroller = [];
  for (const e of root.querySelectorAll("*")) {
    if (!sicht(e)) continue; const cs = getComputedStyle(e); const b = e.getBoundingClientRect();
    if (b.height >= 40 && b.width >= 200 && parseFloat(cs.borderTopLeftRadius) > 0 && (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0) && cs.backgroundColor !== "rgba(0, 0, 0, 0)")
      karten.push({ p: pfad(e), r: cs.borderTopLeftRadius, pad: cs.padding, bd: cs.borderTopWidth + " " + cs.borderTopStyle + "/" + cs.borderLeftWidth, sh: cs.boxShadow === "none" ? 0 : 1, bg: cs.backgroundColor, w: Math.round(b.width), t: kurz(e.textContent).slice(0, 30) });
    if (/^H[1-6]$/.test(e.tagName) || (e.children.length === 0 && cs.fontWeight >= 700 && parseFloat(cs.fontSize) >= 13 && e.textContent.trim().length > 3))
      titel.push({ p: pfad(e), fs: cs.fontSize, fw: cs.fontWeight, tt: cs.textTransform, ls: cs.letterSpacing, t: kurz(e.textContent).slice(0, 40) });
    if (e.getAttribute("role") === "tablist" || /tab|seg/i.test(String(e.className)) && e.children.length >= 2 && b.height < 70)
      leisten.push({ p: pfad(e), n: e.children.length, r: cs.borderRadius, bg: cs.backgroundColor, t: kurz(e.textContent).slice(0, 60) });
    if (e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(cs.overflowY)) scroller.push({ p: pfad(e), h: e.clientHeight, sh: e.scrollHeight });
  }
  const breit = document.documentElement.scrollWidth > innerWidth;
  return { pfad: location.pathname, karten, titel: titel.slice(0, 60), leisten, scroller, breit, wurzel: { anker: "", cls: "content" }, bloecke: [], ueber: [] };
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
  await page.getByText(drole === "mitarbeiter" ? "Mitarbeiter" : "Disposition", { exact: true }).first().click().catch(() => {});   // l'app MA se connecte par l'onglet « Mitarbeiter »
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
    const m = await page.evaluate(MESSEN);
    m.fehler = fehler.splice(0);
    if (arg("probe")) m.probe = await page.evaluate((sels) => sels.split("|").map((sel) => [...document.querySelectorAll(sel)].slice(0, 4).map((e) => { const c = getComputedStyle(e); const b = e.getBoundingClientRect();
      return { sel, cls: String(e.className).slice(0, 60), x: Math.round(b.left), w: Math.round(b.width), pad: c.padding, mar: c.margin, fs: c.fontSize, fw: c.fontWeight, tt: c.textTransform, ls: c.letterSpacing, r: c.borderRadius, t: e.textContent.trim().slice(0, 30) }; })), arg("probe"));   // --probe "sel1|sel2" : style calculé des 4 premiers
    // --gross : chaque texte rendu en MAJUSCULES — par le CSS (text-transform: uppercase, art « css ») ou écrit ainsi (art « text »)
    if (process.argv.includes("--gross")) m.gross = await page.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => {
      const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
      if (!e.getClientRects().length || t.length < 2) return false;
      e.dataset.c2Art = getComputedStyle(e).textTransform === "uppercase" && /[a-zäöüß]/.test(t) ? "css" : (/[A-ZÄÖÜ]{3}/.test(t) && !/[a-zäöüß]/.test(t) ? "text" : "");
      return !!e.dataset.c2Art; }).slice(0, 80).map((e) => ({ art: e.dataset.c2Art, tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 50),
      anker: (e.closest("[data-anker]") || {}).getAttribute?.("data-anker") || "", t: [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim().slice(0, 40) })));
    if (AUDIT) m.audit = await page.evaluate(AUDIT); if (arg("js")) m.js = await page.evaluate(fs.readFileSync(arg("js"), "utf8"));
    out[seite] = m;
    if (TABSEL) {   // --tabsel ".zrg-tab" : chaque onglet intérieur, audit et capture
      const n = await page.evaluate((s) => document.querySelectorAll(s).length, TABSEL);
      for (let i = 0; i < n; i++) {
        const name = await page.evaluate(([s, i]) => { const b = document.querySelectorAll(s)[i]; if (!b) return null; b.click(); return b.textContent.trim(); }, [TABSEL, i]);
        if (name === null) continue;
        await warten(2500); await ruhe(1500);
        const mr = await page.evaluate(MESSEN); mr.fehler = fehler.splice(0); if (AUDIT) mr.audit = await page.evaluate(AUDIT); if (arg("js")) mr.js = await page.evaluate(fs.readFileSync(arg("js"), "utf8")); if (arg("probe")) mr.probe = await page.evaluate((sels) => sels.split("|").map((sel) => [...document.querySelectorAll(sel)].slice(0, 4).map((e) => { const c = getComputedStyle(e); const b = e.getBoundingClientRect();       return { sel, cls: String(e.className).slice(0, 60), x: Math.round(b.left), w: Math.round(b.width), pad: c.padding, mar: c.margin, fs: c.fontSize, fw: c.fontWeight, tt: c.textTransform, ls: c.letterSpacing, r: c.borderRadius, t: e.textContent.trim().slice(0, 30) }; })), arg("probe")); out[`${seite}~${name}`] = mr;
        if (AUS) {
          fs.mkdirSync(AUS, { recursive: true });
          const voll = await page.evaluate(() => { const s = [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0]; return s ? s.scrollHeight + 200 : document.documentElement.scrollHeight; });
          await page.setViewportSize({ width: breite, height: Math.min(12000, Math.max(voll, 600)) }); await warten(400);
          await page.screenshot({ path: path.join(AUS, `${seite.replace("/", "_")}-t${i}-${breite}.png`), fullPage: true, scale: "css" });
          await page.setViewportSize({ width: breite, height: tel ? 844 : 900 }); await warten(200);
        }
        console.error(`[${drole} ${breite} /${seite} ~${name}] ${mr.fehler.length} err.`);
      }
    }
    if (AUS) {
      fs.mkdirSync(AUS, { recursive: true });
      const voll = await page.evaluate(() => { const s = [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0]; return s ? s.scrollHeight + (innerHeight - s.clientHeight) : document.documentElement.scrollHeight; });
      await page.setViewportSize({ width: breite, height: Math.min(12000, Math.max(voll, 600)) }); await warten(400);
      await page.screenshot({ path: path.join(AUS, `${seite.replace("/", "_")}-${drole}-${breite}-${tz.replace("/", "_")}.png`), fullPage: true, scale: "css" });
      await page.setViewportSize({ width: breite, height: tel ? 844 : 900 }); await warten(200);
    }
    if (process.argv.includes("--reiter")) {
      const namen = await page.evaluate(() => [...document.querySelectorAll(".zentrale nav button, .zentrale nav a")].map((b) => b.textContent.replace(/\s+/g, " ").trim()));
      for (let i = 0; i < namen.length; i++) {
        const ok = await page.evaluate((i) => { const b = [...document.querySelectorAll(".zentrale nav button, .zentrale nav a")][i]; if (!b) return false; b.click(); return true; }, i);
        if (!ok) continue;
        await warten(1500); await ruhe(1200);
        const mr = await page.evaluate(MESSEN); mr.fehler = fehler.splice(0); mr.reiter = namen[i];
        out[`${seite}#${i}`] = mr;
        if (AUS) {
          const voll = await page.evaluate(() => { const s = [...document.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0]; return s ? s.scrollHeight + (innerHeight - s.clientHeight) : document.documentElement.scrollHeight; });
          await page.setViewportSize({ width: breite, height: Math.min(12000, Math.max(voll, 600)) }); await warten(400);
          await page.screenshot({ path: path.join(AUS, `${seite}-r${i}-${drole}-${breite}-${tz.replace("/", "_")}.png`), fullPage: true, scale: "css" });
          await page.setViewportSize({ width: breite, height: tel ? 844 : 900 }); await warten(200);
        }
        console.error(`[${drole} ${breite} /${seite} #${i} ${namen[i]}] ${mr.karten.length} cartes, ${mr.scroller.length} scr., breit ${mr.breit}, ${mr.fehler.length} err.`);
      }
    }
    console.error(`[${drole} ${breite} ${tz} /${seite}] ${m.pfad} racine ${m.wurzel.anker || m.wurzel.cls} (${m.wurzel.display}) ${m.karten.length} cartes, ${m.scroller.length} scr., ${m.fehler.length} err.`);
  }
  await ctx.close();
  return out;
}

const aus = {};
for (const r of ROLLEN) for (const b of BREITEN) for (const tz of ZONEN) aus[`${r}|${b}|${tz}`] = await fall(r, b, tz);
await browser.close(); server.close();
const ziel = arg("json", null);
if (ziel) fs.writeFileSync(ziel, JSON.stringify(aus, null, 1));
console.log("ERGEBNIS " + JSON.stringify(Object.fromEntries(Object.entries(aus).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([s, m]) => [s, { racine: m.wurzel, n: m.karten.length, scroller: m.scroller.length, fehler: m.fehler.length, breit: m.breit }]))]))));
process.exit(0);
