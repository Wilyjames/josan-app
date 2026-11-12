// ============================================================
//  PROFILS 1111 · M2.p-gf-f · LE HARNAIS (Geschäftsführung / Admin, axe F).
//
//  Même procédé que src/__tests__/parcours-070-1111/p070-parcours.schirm.mjs :
//  build de PROD local (Supabase factice), monde de banc PGlite
//  (scripts/r33/boot-bank/welt.mjs), double PgRest, Chromium avec TOUT le
//  réseau coupé hors 127.0.0.1. Comptes p-rolle-chefin@bank.test
//  (Geschäftsführung) et p-rolle-master@bank.test (Administrator).
//  Rien n'est écrit dans le dépôt : le build va dans $BANK_TMP (ou /tmp).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import os from "node:os";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const ROOT = process.cwd();
export const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "josan-gf-f-dist");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
export const warten = (ms) => new Promise((r) => setTimeout(r, ms));
export const TAILLES = {
  390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
  820: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
  1440: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};

export async function bauen(neu = false) {
  if (!neu && fs.existsSync(path.join(DIST, "index.html"))) return;
  console.error("vite build → " + DIST);
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" });
  const { build } = await import("vite");
  const base = (await import(path.join(ROOT, "vite.config.js"))).default;
  const cfg = typeof base === "function" ? base({ command: "build", mode: "production" }) : base;
  await build({ ...cfg, configFile: false, root: ROOT, logLevel: "error", build: { ...cfg.build, outDir: DIST, emptyOutDir: true } });
  const sw = fs.readFileSync(path.join(DIST, "sw.js"), "utf8");
  const marke = (/assets\/index-([A-Za-z0-9_-]+)\.js/.exec(fs.readFileSync(path.join(DIST, "index.html"), "utf8")) || [])[1] || "bank";
  fs.writeFileSync(path.join(DIST, "sw.js"), sw.replaceAll("__BUILD__", marke));
}

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };

/** Démarre serveur + monde + navigateur. `welt` : options de weltBauen. */
export async function starten({ welt = {} } = {}) {
  await bauen(process.argv.includes("--neu-bauen"));
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = `http://${HOST}:${server.address().port}/`;
  const { db } = await weltBauen({ log: () => {}, ...welt });
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const rest = new PgRest(db, nutzer);
  const fremd = [];       // tout ce qui a voulu sortir de 127.0.0.1 (abandonné)
  const antworten = [];   // { m, pfad, status } du double
  let stoerung = null;    // (req) => réponse forcée | null  (états d'erreur)

  async function behandeln(req) {
    if (stoerung) { const s = await stoerung(req); if (s) return s; }
    const u = new URL(req.url); const sel = u.searchParams.get("select");
    if (req.method !== "GET" || !sel || !sel.includes("->>")) return rest.behandeln(req);
    // le double ne connaît pas `alias:col->>feld` : lire `*` et projeter (limite du double, pas de l'app)
    const teile = sel.split(",").map((c) => c.trim()); u.searchParams.set("select", "*");
    const a = await rest.behandeln({ ...req, url: u.toString() });
    if (a.status >= 300) return a;
    let rows; try { rows = JSON.parse(a.body); } catch { return a; }
    const proj = (z) => { const o = {}; for (const c of teile) {
      const [lhs, rhs] = c.includes(":") ? [c.split(":")[0], c.split(":").slice(1).join(":")] : [null, c];
      const m = /^(\w+)->>(\w+)$/.exec(rhs);
      if (m) { let d = z[m[1]]; if (typeof d === "string") { try { d = JSON.parse(d); } catch { d = null; } } const v = d && d[m[2]]; o[lhs || m[2]] = v == null ? null : (typeof v === "object" ? JSON.stringify(v) : String(v)); }
      else o[lhs || rhs] = z[rhs];
    } return o; };
    return { ...a, body: JSON.stringify(Array.isArray(rows) ? rows.map(proj) : proj(rows)) };
  }

  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

  async function kontext(taille = 1440, extra = {}) {
    const c = await browser.newContext({ serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", ...TAILLES[taille], ...extra });
    await c.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
    await c.route("**/*", async (route) => { const r = route.request(); const url = r.url();
      if (url.startsWith(APP.slice(0, -1))) return route.continue();
      if (url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
      let a; try { a = await behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      antworten.push({ m: r.method(), pfad: new URL(url).pathname + new URL(url).search.slice(0, 140), status: a.status });
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
    return c;
  }

  /** Connexion par rôle (drole : "chefin" = Geschäftsführung, "master" = Administrator). */
  async function anmelden(page, drole) {
    const konto = KONTEN.find((k) => k.drole === drole);
    await page.goto(APP, { waitUntil: "load" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    await page.getByRole("button", { name: "Disposition", exact: true }).first().click();
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector("input[type=password]") && document.querySelector("[data-view]"), null, { timeout: 120000 });
    await warten(3000);
  }
  const menue = (page, v) => page.evaluate((v) => { const e = document.querySelector(`nav.side-nav [data-view="${v}"]`) || document.querySelector(`[data-view="${v}"]`); if (!e) return false; e.click(); return true; }, v);
  const text = (page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
  const schluss = async () => { await browser.close(); server.close(); };
  return { APP, db, browser, kontext, anmelden, menue, text, fremd, antworten, schluss, stoeren: (f) => { stoerung = f; } };
}

// ---------- la sonde CSS, jouée DANS la page ----------
/** Relève : débordement horizontal, champs < 16 px, éléments hors écran, cibles tactiles < 44, contrastes < 4,5 (3 pour gros texte). */
export function cssSonde() {
  const vw = document.documentElement.clientWidth;
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false; for (let p = e; p; p = p.parentElement) { const ps = getComputedStyle(p); if (ps.display === "none" || ps.visibility === "hidden" || Number(ps.opacity) === 0) return false; if (/rect\(0|inset\(50%\)/.test(ps.clip + ps.clipPath)) return false; const pr = p.getBoundingClientRect(); if (pr.width <= 1 || pr.height <= 1) return false; } return true; };   // un texte « sr-only » (clip, 1 px) n'est pas vu
  const wer = (e) => { const c = typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : ""; const a = e.getAttribute("data-anker") || e.getAttribute("data-view") || e.getAttribute("aria-label") || e.getAttribute("placeholder") || ""; return (e.tagName.toLowerCase() + c + (a ? `[${a.slice(0, 30)}]` : "")).slice(0, 90); };
  // un ancêtre qui défile horizontalement (overflow-x auto/scroll) excuse l'élément
  const imRoller = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 1) return /(auto|scroll)/.test(s.overflowX) ? "roller" : "coupe"; if (s.position === "fixed") break; } return null; };
  const doc = { scrollWidth: document.documentElement.scrollWidth, clientWidth: vw, body: document.body.scrollWidth };
  const haupt = document.querySelector("main") || document.body;
  const alle = [...haupt.querySelectorAll("*")].filter(sichtbar);
  const hors = []; const coupe = [];
  for (const e of alle) { const r = e.getBoundingClientRect(); if (r.right > vw + 2 && r.left < vw + 400) { const art = imRoller(e); if (!art) hors.push({ wer: wer(e), right: Math.round(r.right), w: Math.round(r.width) }); else if (art === "coupe" && /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(e.tagName)) coupe.push({ wer: wer(e), right: Math.round(r.right) }); } }
  const felder = [...document.querySelectorAll("input,select,textarea")].filter(sichtbar).filter((e) => !/^(checkbox|radio|range|file|hidden|color|button|submit)$/.test(e.type || ""));
  const klein = felder.map((e) => ({ wer: wer(e), px: parseFloat(getComputedStyle(e).fontSize) })).filter((x) => x.px < 16);
  const ziele = [...haupt.querySelectorAll("button,a[href],[role=button],select,input[type=checkbox],input[type=radio]")].filter(sichtbar);
  const eng = ziele.map((e) => { const r = e.getBoundingClientRect(); return { wer: wer(e), t: (e.innerText || e.value || "").trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((x) => x.w < 44 || x.h < 44);
  // tableaux larges : table plus large que l'écran SANS conteneur qui défile
  const tabellen = [...haupt.querySelectorAll("table")].filter(sichtbar).map((t) => { const r = t.getBoundingClientRect(); return { wer: wer(t), w: Math.round(r.width), roller: imRoller(t) || (t.parentElement && /(auto|scroll)/.test(getComputedStyle(t.parentElement).overflowX) ? "roller" : null) }; }).filter((x) => x.w > vw);
  // contrastes
  const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,/]+/).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ueber = (o, u) => ({ r: o.r * o.a + u.r * (1 - o.a), g: o.g * o.a + u.g * (1 - o.a), b: o.b * o.a + u.b * (1 - o.a), a: 1 });
  const grund = (e) => { const lagen = []; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage && s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c && c.a > 0) { lagen.push(c); if (c.a >= 1) break; } } let b = { r: 255, g: 255, b: 255, a: 1 }; for (const c of lagen.reverse()) b = ueber(c, b); return b; };
  const kontrast = []; const gesehen = new Set();
  for (const e of alle) { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue; const s = getComputedStyle(e); const f = rgb(s.color); const g = grund(e); if (!f || !g) continue; const fg = ueber(f, g); const k = (Math.max(lum(fg), lum(g)) + 0.05) / (Math.min(lum(fg), lum(g)) + 0.05); const px = parseFloat(s.fontSize); const gross = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700); if (k < (gross ? 3 : 4.5)) { const key = wer(e) + s.color + Math.round(k * 10); if (gesehen.has(key)) continue; gesehen.add(key); kontrast.push({ wer: wer(e), t: e.innerText.trim().slice(0, 24), k: Math.round(k * 100) / 100, farbe: s.color, grund: `rgb(${Math.round(g.r)},${Math.round(g.g)},${Math.round(g.b)})`, px, dis: e.closest("[disabled],[aria-disabled=true]") ? 1 : 0 }); } }
  return { doc, debord: doc.scrollWidth > doc.clientWidth + 1, hors: hors.slice(0, 12), nHors: hors.length, coupe: coupe.slice(0, 8), klein: klein.slice(0, 12), nKlein: klein.length, eng: eng.slice(0, 12), nEng: eng.length, nZiele: ziele.length, tabellen, kontrast: kontrast.filter((x) => !x.dis).slice(0, 12), nKontrast: kontrast.filter((x) => !x.dis).length };
}
