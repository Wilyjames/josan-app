// PROFILS 1111 · M2.p-dispo-f · harnais commun des sondes de fonction (Einsatzleitung).
//  BUILD DE PROD local servi sur 127.0.0.1, monde de banc PGlite (scripts/r33/boot-bank : toutes les migrations,
//  seed, un compte par rôle), Supabase doublé par PgRest, tout autre hôte coupé et compté, service worker bloqué.
//  Lancer avec TZ=UTC. DONNÉES ERFUNDEN. Rien ne sort de la machine.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, PASSWORT, KONTEN } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { demoData } from "../../src/lib/demoData.js";

export const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
export const kaputt = (w, e) => { console.error(`BANC CASSÉ (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf", ".woff2": "font/woff2" };

/** Noms inventés du monde de banc → « <Name> » (aucun nom dans un relevé, même inventé). */
export function ohneNamen(text) {
  let t = String(text || "");
  const d = demoData();
  const namen = new Set();
  for (const m of (d.stammdaten.mitarbeiter || [])) if (m && m.name) { namen.add(m.name); for (const teil of String(m.name).split(/\s+/)) if (teil.length > 2) namen.add(teil); }
  for (const n of [...namen].sort((a, b) => b.length - a.length)) t = t.split(n).join("<Name>");
  return t.replace(/P-Rolle-[A-Za-zäöü]+/g, "<Konto>").replace(/(<Name>\s*)+/g, "<Name> ");
}

export async function bank({ dist = arg("dist", ""), vorbereiten = null } = {}) {
  const DIST = path.resolve(dist);
  if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", "index.html introuvable — --dist <build>");
  if (process.env.TZ !== "UTC") kaputt("tz", "lancer avec TZ=UTC (welt.mjs compte les lundis en millisecondes)");
  const server = http.createServer((req, res) => {
    let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  let db; try { ({ db } = await weltBauen({})); } catch (e) { kaputt("welt", e); }
  if (vorbereiten) await vorbereiten(db);
  const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
  let browser; try { browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }

  async function sitzung(drole, viewport = { width: 1440, height: 900 }) {
    const konto = KONTEN.find((k) => k.drole === drole); if (!konto) kaputt("rolle", drole);
    const tel = viewport.width < 700;
    const ctx = await browser.newContext({ viewport, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin",
      ...(tel ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : viewport.width < 1100 ? { hasTouch: true } : {}) });
    const fremd = []; const fehler = []; const konsole = []; const anfragen = []; let offen = 0; let letzter = Date.now(); const netz = { aus: false };
    await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else antwort({});
    }));
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(APP.slice(0, -1))) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 80)); return route.abort(); }
      if (netz.aus) return route.abort();
      offen++; letzter = Date.now();
      let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      offen--; letzter = Date.now();
      const u = new URL(url);
      anfragen.push({ m: r.method(), p: u.pathname + (u.search ? u.search.slice(0, 80) : ""), s: a.status });
      if (a.status >= 400) fehler.push(`${a.status} ${r.method()} ${u.pathname}`);
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
    });
    const page = await ctx.newPage();
    page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
    page.on("pageerror", (e) => konsole.push("PAGEERROR " + String(e.message || e).slice(0, 200)));
    const ruhig = async (min = 900) => { const bis = Date.now() + 25000; await page.waitForTimeout(300);
      while (Date.now() < bis) { if (offen === 0 && Date.now() - letzter > min) return; await page.waitForTimeout(100); } };
    await page.goto(APP, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 60000 });
    if (konto.role === "disposition") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
    await page.waitForTimeout(300);
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("[data-view], .maapp", { timeout: 90000 });
    await ruhig(1500);
    const NAV = "nav.side-nav button, nav.side-nav a";
    /** Ouvre un point du menu par son libellé exact (1re ligne). */
    const menue = async (text) => {
      const ok = await page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0] === t); if (!el) return false; el.click(); return true; }, { sel: NAV, t: text });
      await page.waitForTimeout(400); await ruhig(); return ok;
    };
    const menuePunkte = () => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((el) => (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0]).filter((t) => t && !/abmelden|logout/i.test(t)), NAV);
    return { ctx, page, ruhig, fremd, fehler, konsole, anfragen, netz, menue, menuePunkte, konto, APP };
  }
  const kv = async (key) => { const r = await db.query("select value, version from public.app_state where key = $1", [key]); return r.rows[0] ? { ...r.rows[0], value: typeof r.rows[0].value === "string" ? JSON.parse(r.rows[0].value) : r.rows[0].value } : null; };
  const ende = async () => { await browser.close().catch(() => {}); server.close(); await db.close().catch(() => {}); };
  return { db, APP, sitzung, kv, ende, KONTEN };
}
