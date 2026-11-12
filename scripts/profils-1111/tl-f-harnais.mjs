// =============================================================================
// PROFILS 1111 · Teamleiter · axe F — LE HARNAIS (local seulement).
//
// Build de prod local (vite build, fausse adresse https://bank.supabase.co) servi
// sous http://bank.staging.localhost:<port> ; chaque appel Supabase est répondu
// par le double scripts/r33/boot-bank/pgrest.mjs sur le monde PGlite de
// scripts/r33/boot-bank/welt.mjs (toutes les migrations, RLS par compte).
// Tout le reste hors 127.0.0.1 est coupé ET compté (il en faut 0).
// Rien ici ne touche le staging ni la prod. Lancer avec TZ=UTC.
//
//   import { starten } from "./tl-f-harnais.mjs";
//   const h = await starten({ dist });               // un monde, un serveur
//   const s = await h.sitzung({ breite: 390, hoehe: 844 });   // connexion Teamleiter
//   … s.page, s.reqs, s.fremd, s.konsole, s.oeffnen("Material") …
//   await h.schluss();
// =============================================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const FAKE = "https://bank.supabase.co";
export const GROESSEN = [{ breite: 390, hoehe: 844 }, { breite: 820, hoehe: 1180 }, { breite: 1440, hoehe: 900 }];
export const NAV = "nav.side-nav button, nav.side-nav a, .ma-nav button, nav.tabbar button";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };

export async function starten({ dist, log = () => {} } = {}) {
  const DIST = path.resolve(dist || path.join(process.env.BANK_TMP || "/tmp", "josan-tl-f-dist"));
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
  }
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const PORT = server.address().port;
  const APP = `http://bank.staging.localhost:${PORT}/`;
  const { db, tags } = await weltBauen({ log });
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });

  async function sitzung({ breite = 1440, hoehe = 900, drole = "teamleiter", beruehrung = breite < 1000 } = {}) {
    const konto = KONTEN.find((k) => k.drole === drole);
    if (!konto) throw new Error("Rolle unbekannt: " + drole);
    const rest = new PgRest(db, nutzer);
    const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, serviceWorkers: "block", hasTouch: beruehrung, isMobile: beruehrung && breite < 500, locale: "de-DE", timezoneId: "UTC" });
    const page = await ctx.newPage();
    const reqs = []; const fremd = []; const konsole = [];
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
      if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
      if (url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
      let antwort;
      try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      const u = new URL(url);
      let bodyKey = "";
      try { const b = JSON.parse(r.postData() || "null"); const z = Array.isArray(b) ? b[0] : b; bodyKey = z ? String(z.key || z.p_key || (Array.isArray(z.p_keys) ? z.p_keys.slice(0, 3).join("+") : "")) : ""; } catch { /* kein JSON */ }
      const k = decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || u.pathname.replace(/^\/(rest|auth)\/v1\//, ""));
      reqs.push({ m: r.method(), k: (bodyKey && r.method() !== "GET" ? k + "[" + bodyKey + "]" : k).slice(0, 110), st: antwort.status, b: Buffer.byteLength(antwort.body || ""), fehler: antwort.status >= 400 ? String(antwort.body || "").slice(0, 200) : undefined });
      return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
    });
    page.on("console", (c) => { if (c.type() === "error") konsole.push(c.text().slice(0, 240)); });
    page.on("pageerror", (e) => konsole.push("PAGEERROR " + String(e.message || e).slice(0, 240)));
    await page.goto(APP, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 60000 });
    if (drole !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar", { timeout: 120000 });
    const ruhig = async (max = 6000, still = 900) => { const bis = Date.now() + max; let n = -1; let seit = Date.now();
      while (Date.now() < bis) { if (reqs.length !== n) { n = reqs.length; seit = Date.now(); } else if (Date.now() - seit > still) return; await new Promise((r) => setTimeout(r, 100)); } };
    await ruhig(15000, 1500);
    const navPunkte = () => page.evaluate((sel) => [...document.querySelectorAll(sel)]
      .map((el, i) => ({ i, t: (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0] })).filter((x) => x.t && !/abmelden|logout/i.test(x.t)), NAV).catch(() => []);
    /** Ouvre un point de menu par son texte exact (première ligne). */
    const oeffnen = async (t) => {
      const ok = await page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0] === t); if (el) el.click(); return !!el; }, { sel: NAV, t });
      await page.waitForTimeout(350); await ruhig();
      // les entrées en fondu faussent la mesure des contrastes : on attend la fin des animations
      await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {})))).catch(() => {});
      return ok;
    };
    return { page, ctx, reqs, fremd, konsole, rest, ruhig, navPunkte, oeffnen, app: APP, konto, zu: () => ctx.close() };
  }
  return { db, tags, app: APP, sitzung, browser, schluss: async () => { await browser.close(); server.close(); await db.close(); } };
}

// -----------------------------------------------------------------------------
// LA MESURE CSS d'un écran — s'exécute DANS la page. Retourne des listes courtes.
// -----------------------------------------------------------------------------
export function cssMessen({ zielMin = 44, kontrastMin = 4.5, max = 12 } = {}) {
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;   /* 1×1 px = texte réservé au lecteur d'écran (szene.js SR) */ if (r.right <= 0 || r.left >= vw) return false;   /* tiroir du menu fermé = hors écran */ const c = getComputedStyle(el); if (c.visibility === "hidden" || c.display === "none" || Number(c.opacity) === 0) return false;
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) { const pc = getComputedStyle(p); if (pc.display === "none" || pc.visibility === "hidden") return false; } return true; };
  const wer = (el) => { const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).slice(0, 3).join(".") : ""; return el.tagName.toLowerCase() + (cls ? "." + cls : ""); };
  const txt = (el) => (el.innerText || el.value || el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.title || "").trim().replace(/\s+/g, " ").slice(0, 40);
  // Texte de données possiblement personnel : on ne garde que le sélecteur + un texte coupé SANS chiffres ni noms propres de liste.
  const kurz = (el) => ({ s: wer(el), t: txt(el) });
  const aus = { vw, vh, scrollW: document.documentElement.scrollWidth, ueberlauf: document.documentElement.scrollWidth > vw + 1 };
  // 1. éléments qui dépassent le bord droit sans conteneur défilant
  const scrolltEltern = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(c.overflowX)) return true; } return false; };
  const raus = [];
  for (const el of document.body.querySelectorAll("*")) { if (!sichtbar(el)) continue; const r = el.getBoundingClientRect(); if (r.right > vw + 2 && r.left < vw && !scrolltEltern(el)) raus.push({ ...kurz(el), rechts: Math.round(r.right) }); }
  aus.raus_n = raus.length; aus.raus = raus.slice(0, max);
  // 2. champs < 16 px
  const felder = [];
  for (const el of document.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=range]):not([type=file]):not([type=color]), select, textarea")) { if (!sichtbar(el)) continue; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 16) felder.push({ s: wer(el), typ: el.type || el.tagName.toLowerCase(), ph: (el.getAttribute("placeholder") || el.getAttribute("aria-label") || "").slice(0, 30), px: fs }); }
  aus.felder_gesamt = [...document.querySelectorAll("input,select,textarea")].filter(sichtbar).length;
  aus.felder_klein_n = felder.length; aus.felder_klein = felder.slice(0, max);
  // 3. cibles tactiles < 44
  const ziele = [];
  for (const el of document.querySelectorAll("button, a[href], [role=button], [role=tab], input[type=checkbox], input[type=radio], select, summary")) { if (!sichtbar(el)) continue; if (el.disabled) continue; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh * 6) continue;
    let w = r.width, h = r.height; if (/^(checkbox|radio)$/.test(el.type || "")) { const l = el.closest("label"); if (l) { const lr = l.getBoundingClientRect(); w = Math.max(w, lr.width); h = Math.max(h, lr.height); } }
    if (w < zielMin - 0.5 || h < zielMin - 0.5) ziele.push({ ...kurz(el), w: Math.round(w), h: Math.round(h) }); }
  aus.ziele_gesamt = [...document.querySelectorAll("button, a[href], [role=button], [role=tab]")].filter(sichtbar).length;
  aus.ziele_klein_n = ziele.length;
  // regrouper par sélecteur pour un relevé court
  const jeS = {}; for (const z of ziele) { const g = jeS[z.s] || (jeS[z.s] = { s: z.s, n: 0, w: z.w, h: z.h, bsp: z.t }); g.n++; g.w = Math.min(g.w, z.w); g.h = Math.min(g.h, z.h); }
  aus.ziele_klein = Object.values(jeS).sort((a, b) => b.n - a.n).slice(0, max);
  // 4. contrastes
  const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ueber = (o, u) => ({ r: o.r * o.a + u.r * (1 - o.a), g: o.g * o.a + u.g * (1 - o.a), b: o.b * o.a + u.b * (1 - o.a), a: 1 });
  const grund = (el) => { const lagen = []; for (let p = el; p; p = p.parentElement) { const c = getComputedStyle(p); if (c.backgroundImage && c.backgroundImage !== "none") return null; const b = rgb(c.backgroundColor); if (b && b.a > 0) { lagen.push(b); if (b.a >= 1) break; } }
    let basis = { r: 255, g: 255, b: 255, a: 1 }; const letzte = lagen[lagen.length - 1]; if (letzte && letzte.a >= 1) { basis = letzte; lagen.pop(); } for (let i = lagen.length - 1; i >= 0; i--) basis = ueber(lagen[i], basis); return basis; };
  const kontr = []; let geprueft = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const gesehen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) { if (!n.nodeValue || !n.nodeValue.trim()) continue; if (!/[\p{L}\p{N}]/u.test(n.nodeValue)) continue;   /* emoji et signes seuls : pas du texte à lire */ const el = n.parentElement; if (!el || gesehen.has(el) || !sichtbar(el)) continue; gesehen.add(el);
    const c = getComputedStyle(el); if (!/^rgba?\(/.test(c.color)) continue;   /* color(srgb …) : pas lu ici */ const fg0 = rgb(c.color); if (!fg0) continue; const bg = grund(el); if (!bg) continue; let op = 1; for (let p = el; p; p = p.parentElement) op *= Number(getComputedStyle(p).opacity);
    const fg = ueber({ ...fg0, a: fg0.a * op }, bg); const l1 = lum(fg), l2 = lum(bg); const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); geprueft++;
    const px = parseFloat(c.fontSize); const gross = px >= 24 || (px >= 18.66 && Number(c.fontWeight) >= 700); const soll = gross ? 3 : kontrastMin;
    if (k < soll - 0.05) kontr.push({ s: wer(el), t: n.nodeValue.trim().slice(0, 24), k: Math.round(k * 100) / 100, px, farbe: c.color, grund: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`, aus: el.closest("button:disabled,[disabled],[aria-disabled=true]") ? 1 : 0 }); }
  aus.kontrast_geprueft = geprueft; aus.kontrast_n = kontr.filter((x) => !x.aus).length;
  const jeK = {}; for (const z of kontr.filter((x) => !x.aus)) { const key = z.s + "|" + z.farbe + "|" + z.grund; const g = jeK[key] || (jeK[key] = { s: z.s, n: 0, k: z.k, px: z.px, farbe: z.farbe, grund: z.grund, bsp: z.t }); g.n++; g.k = Math.min(g.k, z.k); }
  aus.kontrast = Object.values(jeK).sort((a, b) => a.k - b.k).slice(0, max);
  // 5. tableaux plus larges que leur conteneur sans défilement
  const tab = [];
  for (const t of document.querySelectorAll("table")) { if (!sichtbar(t)) continue; const r = t.getBoundingClientRect(); if (r.right > vw + 2 && !scrolltEltern(t)) tab.push({ s: wer(t), breite: Math.round(r.width) }); }
  aus.tabellen_raus = tab.slice(0, max);
  // 6. textes coupés sans ellipse (overflow hidden, nowrap, text-overflow: clip)
  const cut = [];
  for (const el of document.body.querySelectorAll("*")) { if (el.children.length || !sichtbar(el)) continue; const c = getComputedStyle(el); if (c.overflowX !== "visible" && c.whiteSpace === "nowrap" && c.textOverflow !== "ellipsis" && el.scrollWidth > el.clientWidth + 2 && (el.innerText || "").trim()) cut.push({ ...kurz(el), fehlt: el.scrollWidth - el.clientWidth }); }
  aus.abgeschnitten_n = cut.length; aus.abgeschnitten = cut.slice(0, max);
  // 7. éléments fixés en bas : leur règle tient-elle compte de la safe-area ? (lu dans le style calculé : impossible ; on donne la liste)
  const fix = [];
  for (const el of document.body.querySelectorAll("*")) { const c = getComputedStyle(el); if ((c.position === "fixed" || c.position === "sticky") && sichtbar(el)) { const r = el.getBoundingClientRect(); if (r.bottom >= vh - 2 && r.height < vh * 0.5 && r.width > vw * 0.5) fix.push({ s: wer(el), pos: c.position, pb: c.paddingBottom, bottom: c.bottom }); } }
  aus.unten_fest = fix.slice(0, 6);
  return aus;
}
