// N2 ÉCRANS (13.12.2026) · LA SCÈNE : l'app BÂTIE (vite build, adresse de staging FACTICE https://bank.supabase.co),
// servie sur 127.0.0.1, chaque appel Supabase répondu par PgRest sur PGlite (toutes les migrations, RLS par compte,
// le monde inventé de scripts/r33/boot-bank : aucun nom réel). Tout autre hôte est coupé. Rien n'atteint staging ni prod.
// Reprise de src/__tests__/parcours-075-1111/buehne.mjs, élargie : thème sombre forcé, panne serveur à la demande
// (`log.panne = (url) => bool` → 500), mesure d'un écran (`messen`).
import os from "node:os"; import { execSync } from "node:child_process";
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";
const DIST = process.env.N2_DIST || path.join(os.tmpdir(), "josan-n2-ecrans-dist");
const FAKE = "https://bank.supabase.co";

/** Le dernier mtime de src/ (le build se refait dès qu'un fichier de l'app est plus récent). */
function juengster(dir) { let m = 0; for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
  if (e.name === "__tests__" || e.name === "node_modules") continue; const p = path.join(dir, e.name);
  m = Math.max(m, e.isDirectory() ? juengster(p) : fs.statSync(p).mtimeMs); } return m; }
export function bauen() {
  const idx = path.join(DIST, "index.html");
  if (fs.existsSync(idx) && fs.statSync(idx).mtimeMs > juengster("src")) return;
  execSync(`${JSON.stringify(process.execPath)} node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|NODE_ENV|TEST$|MODE$)/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
}
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf", ".woff2": "font/woff2" };

export async function start({ seed } = {}) {
  bauen();
  const server = http.createServer((req, res) => { const p = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const PORT = server.address().port; const APP = `http://bank.staging.localhost:${PORT}/`;
  const { db } = await weltBauen({ log: () => {} });
  if (seed) await seed(db);
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  async function konto(drole, { breite = 1440, hoehe = 900, dunkel = false, vorher = null } = {}) {   // Q11 : `vorher(page, ctx)` avant le chargement (réseau bridé) ; `zeiten` = start, formulaire, envoi, menu
    const k = KONTEN.find((x) => x.drole === drole); const rest = new PgRest(db, nutzer);
    const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage(); const log = { reqs: [], konsole: [], fremd: [], offline: false, panne: null };
    await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; } const arr = Array.isArray(m);
      const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else a({}); }); });
    await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
      if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
      if (!url.startsWith(FAKE)) { log.fremd.push(url.slice(0, 100)); return route.abort(); }
      if (log.offline) return route.abort("internetdisconnected");
      const u = new URL(url);
      // L'Edge Function admin-accounts n'existe pas sur PGlite : sa lecture « list » (master, chefin) est rejouée depuis
      // public.profiles (mêmes colonnes) ; toute écriture répond 501 et se voit dans log.reqs.
      if (/\/functions\/v1\/admin-accounts$/.test(u.pathname) && r.method() === "POST") {
        let b = {}; try { b = JSON.parse(r.postData() || "{}"); } catch { /* corps illisible */ }
        const ok = b.action === "list";
        const rows = ok ? (await db.query("select * from public.profiles order by created_at")).rows.map((x) => ({ ...x, confirmed: true })) : null;
        log.reqs.push({ m: "POST", p: u.pathname + " " + b.action, st: ok ? 200 : 501 });
        return route.fulfill({ status: ok ? 200 : 501, headers: { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*" },
          body: JSON.stringify(ok ? { profiles: rows } : { error: "nicht nachgebildet" }) }); }
      if (log.panne && !/\/auth\/v1\//.test(u.pathname) && log.panne(u.pathname + u.search, r.method())) {
        log.reqs.push({ m: r.method(), p: u.pathname + decodeURIComponent(u.search).slice(0, 120), st: 500, panne: true });
        return route.fulfill({ status: 500, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify({ message: "upstream timeout", code: "57014" }) }); }
      let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      log.reqs.push({ m: r.method(), p: u.pathname + decodeURIComponent(u.search).slice(0, 120), st: a.status, resp: String(a.body || "").slice(0, 200) });
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
    page.on("console", (c) => { if (c.type() === "error") log.konsole.push(c.text().slice(0, 300)); });
    page.on("pageerror", (e) => log.konsole.push("PAGEERROR: " + String(e).slice(0, 300)));
    if (vorher) await vorher(page, ctx); const zeiten = { start: Date.now() };
    await page.goto(APP, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 60000 }); zeiten.formular = Date.now();
    if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
    await page.fill("input[type=email]", k.email); await page.fill("input[type=password]", PASSWORT);
    zeiten.submit = Date.now(); await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector(drole === "mitarbeiter" ? ".ma-nav, nav, [data-anker^='ma-']" : "nav.side-nav", { timeout: 90000 }); zeiten.menu = Date.now();
    await page.waitForTimeout(2500);
    // Le sombre par le geste de l'utilisateur (bouton « Hell / Dunkel » de la coque, ou du profil MA) : forcer
    // data-theme de l'extérieur ne suffit pas (mesuré : l'app repeint d'après app:ui).
    if (dunkel) {
      const ok = await page.evaluate(() => { if (document.documentElement.dataset.theme === "dark") return true;
        const b = [...document.querySelectorAll('button[aria-label="Hell / Dunkel"], button[title="Hell / Dunkel"]')][0]; if (b) b.click(); return !!b; });
      if (!ok) {   // App MA : le bouton vit dans le profil (« Auf dunkel umschalten »)
        await maOeffnen(page, "menu:ma-avatar");
        await page.evaluate(() => { const b = [...document.querySelectorAll("button, [role=radio], [role=tab], label, span")].find((x) => /^(Dunkel|🌙 Auf dunkel umschalten)$/.test((x.innerText || "").trim())); if (b) b.click(); });
        await page.waitForTimeout(800);
        await page.evaluate(() => { const h = document.querySelector('[data-anker="ma-tab-heute"], [data-anker="ma-tab-plan"]'); if (h) h.click(); });
      }
      await page.waitForTimeout(600);
      log.dunkel = await page.evaluate(() => document.documentElement.dataset.theme === "dark");
      if (!log.dunkel) log.konsole.push("BANC: le thème sombre n'a pas pu être posé");
    }
    return { page, ctx, log, k, zeiten };
  }
  return { db, konto, browser, APP, close: async () => { await browser.close(); server.close(); } };
}

// ---------------------------------------------------------------------------------------------
//  LA MESURE D'UN ÉCRAN. Ce que voit l'utilisateur, lu dans la page et non deviné :
//  débordement horizontal, écran d'erreur (Grenze), poisons (undefined/NaN/null/[object Object]/
//  Invalid Date), texte technique brut, mots anglais d'interface, champs natifs interdits (un champ natif COUVERT
//  par le calque de la maison — DatumFeld, MonatFeld (.datum-feld), ZeitFeld (.zeit-feld) — est le composant de choix de l'app).
// ---------------------------------------------------------------------------------------------
/** App MA : un onglet (« ma-tab-plan ») ou une entrée du menu de tête (« menu:ma-avatar », « menu:ma-kopf-lage »). */
export async function maOeffnen(page, v) {
  if (v.startsWith("menu:")) {
    await page.evaluate(() => { const m = document.querySelector('[data-anker="ma-kopf-menu"]'); if (m) m.click(); });
    await page.waitForTimeout(900);
    v = v.slice(5);
  }
  const ok = await page.evaluate((v) => { const b = document.querySelector(`[data-anker="${v}"]`); if (b) b.click(); return !!b; }, v);
  await page.waitForTimeout(1500);
  return ok;
}
export const MA_MENU = ["menu:ma-avatar", "menu:ma-kopf-lage"];

export const GIFTE = /(^|[^\w-])(undefined|NaN|null|\[object Object\]|Invalid Date)(?![\w-])/;
export const TECHNIK = /(permission denied|Failed to fetch|TypeError|ReferenceError|PGRST\d|violates|does not exist|upstream timeout|JWT|status code|\b57014\b|\b42501\b|SyntaxError|Cannot read propert)/i;
export const ENGLISCH = /\b(Loading\.\.\.|Loading …|No data|Something went wrong|Error:|Submit|Cancel|Save changes|Not found|Try again|Unknown error|Retry)\b/;
export const FEHLERSCHIRM = /Dieser Bereich konnte nicht geladen werden|Ein unerwarteter Fehler ist aufgetreten/;
export async function messen(page) {
  return page.evaluate(() => {
    const main = document.querySelector("main") || document.body;
    const breite = window.innerWidth;
    const debord = document.documentElement.scrollWidth - breite;
    // l'élément le plus large qui sort de l'écran sans conteneur défilant
    const raus = [];
    for (const el of main.querySelectorAll("*")) {
      const r = el.getBoundingClientRect(); if (!r.width || r.right <= breite + 1) continue;
      let p = el.parentElement, gerollt = false;
      while (p && p !== document.body) { const s = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflowX) && p.getBoundingClientRect().right <= breite + 1) { gerollt = true; break; } p = p.parentElement; }
      if (!gerollt && getComputedStyle(el).position !== "fixed") raus.push((el.getAttribute("data-anker") || el.className || el.tagName).toString().slice(0, 60) + "@" + Math.round(r.right));
      if (raus.length > 4) break;
    }
    const nativ = [...document.querySelectorAll("select, input[type=date], input[type=datetime-local], input[type=time], input[type=month]")]
      .filter((e) => e.offsetParent !== null && !e.closest(".datum-feld, .zeit-feld")).map((e) => (e.tagName === "SELECT" ? "select" : e.type) + ":" + (e.closest("[data-anker]")?.getAttribute("data-anker") || "?"));
    // 2560 × 1080 (WORTLAUT 489) : la part de la largeur du contenu réellement occupée (union des boîtes visibles).
    const mr = main.getBoundingClientRect(); let links = Infinity, rechts = -Infinity;
    for (const el of main.querySelectorAll("section, .sec, .kf-card, .card, table, .kpis, .kf-lt, [data-anker]")) {
      const r = el.getBoundingClientRect(); if (r.width < 40 || r.height < 20 || r.top > window.innerHeight) continue;
      links = Math.min(links, r.left); rechts = Math.max(rechts, r.right); }
    const fuellung = mr.width && rechts > links ? Math.round(((rechts - links) / mr.width) * 100) : null;
    return { debord, raus, nativ, fuellung, mainBreite: Math.round(mr.width), text: main.innerText || "", titel: (document.querySelector("main h1, main h2") || {}).innerText || "" };
  });
}
export function urteil(m, konsole) {
  const f = [];
  const umfeld = (re) => { const x = re.exec(m.text); return x ? x[0] + " « " + m.text.slice(Math.max(0, x.index - 70), x.index + 50).replace(/\s+/g, " ") + " »" : null; };
  if (m.debord > 0) f.push("débord " + m.debord + "px");
  if (m.raus.length) f.push("sort: " + m.raus.join(", "));
  const g = umfeld(GIFTE); if (g) f.push("poison: " + g);
  const t = umfeld(TECHNIK); if (t) f.push("technique: " + t);
  const e = umfeld(ENGLISCH); if (e) f.push("anglais: " + e);
  if (FEHLERSCHIRM.test(m.text)) f.push("écran d'erreur");
  if (m.nativ.length) f.push("natif: " + [...new Set(m.nativ)].join(","));
  for (const k of konsole) f.push("console: " + k.slice(0, 160));
  return f;
}
export { KONTEN };
