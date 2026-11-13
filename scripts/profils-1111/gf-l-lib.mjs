// ============================================================
//  PROFILS-1111 · M2.p-gf-l · le banc local commun aux sondes « .rouge » du profil GF / Admin.
//  Build de prod local + monde de banc (scripts/r33/boot-bank/welt.mjs, PGlite) + double PostgREST.
//  Réseau : tout ce qui n'est ni l'app locale ni le double est abandonné et compté. DONNÉES INVENTÉES.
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
export const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".wasm": "application/wasm" };

/** Monte le banc. `dist` : dossier du build (construit s'il manque). `ma` : nombre de Mitarbeiter inventés. */
export async function banc({ dist = arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-gf-l-dist")), ma = Number(arg("ma", 0)), vorDemStart = null } = {}) {
  const DIST = path.resolve(dist);
  if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    execSync(`${JSON.stringify(process.execPath)} node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
  }
  const GZ = new Map(); const statisch = [];
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    if (!GZ.has(f)) { const roh = fs.readFileSync(f); GZ.set(f, { roh: roh.length, gz: zlib.gzipSync(roh, { level: 6 }) }); }
    const { roh, gz } = GZ.get(f);
    statisch.push({ k: path.relative(DIST, f), b: gz.length, roh, t: performance.now() });
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip", "cache-control": "no-store" });
    res.end(gz);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const PORT = server.address().port;
  const APP = `http://${HOST}:${PORT}/`;
  const { db } = await weltBauen({ ma, log: (s) => console.error("[welt] " + s) });
  if (vorDemStart) await vorDemStart(db);
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const CHROME = ["/opt/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell", process.env.CHROME_PATH].find((p) => p && fs.existsSync(p));   // 13.11 (s-rouges37) : le headless-shell d'abord, jamais le chrome complet (32 sondes Google sous le piège)
  const browser = await chromium.launch({ executablePath: CHROME && fs.statSync(CHROME).isFile() ? CHROME : undefined, args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

  /** Ouvre une session connectée pour `drole` (master, chefin …). Rend la page et les compteurs. */
  async function sitzung(drole, { viewport = { width: 1440, height: 900 }, cpu = 1, mobil = false, vorSeite = null } = {}) {
    const konto = KONTEN.find((k) => k.drole === drole);
    if (!konto) throw new Error("rôle inconnu: " + drole);
    const rest = new PgRest(db, nutzer);
    const ctx = await browser.newContext({ viewport, isMobile: mobil, hasTouch: mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage();
    if (vorSeite) await vorSeite(page, ctx);
    await page.addInitScript(() => {
      const g = (window.__gfl = { commits: 0, lt: [], mut: 0 });
      window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, isDisabled: false, renderers: new Map(), inject() { return 1; }, checkDCE() {},
        onCommitFiberRoot() { g.commits++; }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, onScheduleFiberRoot() {}, setStrictMode() {} };
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) g.lt.push([e.startTime, e.duration]); }).observe({ type: "longtask", buffered: true }); } catch { /* */ }
      const start = () => { try { new MutationObserver(() => { g.mut = performance.now(); }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true }); } catch { /* */ } };
      if (document.documentElement) start(); else document.addEventListener("readystatechange", start, { once: true });
    });
    if (cpu > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu }); }
    const reqs = []; const fremd = []; const z = { imFlug: 0, letzte: performance.now() };
    await ctx.routeWebSocket(/.*/, (ws) => {
      ws.onMessage((roh) => {
        let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
        if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
        else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
      });
    });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(`http://${HOST}:${PORT}`)) { z.letzte = performance.now(); return route.continue(); }
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 160)); return route.abort(); }
      z.imFlug++;
      let antwort;
      try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      const u = new URL(url);
      reqs.push({ m: r.method(), pfad: u.pathname.replace(/^\/(rest|auth|functions)\/v1\//, ""), suche: decodeURIComponent(u.search), body: r.postData() || "", st: antwort.status, roh: Buffer.byteLength(antwort.body || ""), t: performance.now() });
      await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
      z.imFlug--; z.letzte = performance.now();
    });
    const ruhe = async (maxMs = 20000, stille = 500) => {
      const ende = performance.now() + maxMs;
      while (performance.now() < ende) {
        const s = await page.evaluate(() => ({ jetzt: performance.now(), mut: window.__gfl.mut })).catch(() => null);
        if (s && z.imFlug === 0 && performance.now() - z.letzte > stille && s.jetzt - s.mut > stille) return true;
        await warten(50);
      }
      return false;
    };
    await page.goto(APP, { waitUntil: "commit" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && !!document.querySelector("nav.side-nav, nav.tabbar"), null, { timeout: 120000, polling: 25 });
    await ruhe(40000);
    /** Clique l'entrée de menu `v` (bouton [data-view]) ; rend false si elle n'existe pas. */
    const oeffnen = (v) => page.evaluate((v) => { const b = document.querySelector(`nav.side-nav [data-view="${v}"]`); if (b) b.click(); return !!b; }, v);
    return { page, ctx, konto, reqs, fremd, ruhe, oeffnen, statisch };
  }
  const zu = async () => { await browser.close(); server.close(); };
  return { APP, db, sitzung, zu, statisch };
}
