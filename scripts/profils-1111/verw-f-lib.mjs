// M2.p-verw-f (1111) — outils communs des sondes : session locale par rôle, réseau coupé hors 127.0.0.1,
// mesure CSS d'un écran. Le monde tourne dans verw-f-welt.mjs (port 4611).
import { chromium } from "playwright";

export const PORT = Number(process.env.VERW_F_PORT || 4611);
export const APP = `http://bank.staging.localhost:${PORT}/`;
export const FAKE = "https://bank.supabase.co";
export const GROESSEN = { 390: { width: 390, height: 844 }, 820: { width: 820, height: 1180 }, 1440: { width: 1440, height: 900 } };
export const ROLLEN = ["verwaltung", "material", "fuhrpark"];
export const NAV = "nav.side-nav button, nav.side-nav a, .ma-nav button, nav.tabbar button";

export async function sitzung(drole, breite, { touch = breite < 1000 } = {}) {
  const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: GROESSEN[breite], serviceWorkers: "block", hasTouch: touch, isMobile: breite < 500, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  const reqs = []; const fremd = []; const konsole = []; const fehler = [];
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
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    const u = new URL(url);
    try {
      const h = { ...r.headers() }; delete h["content-length"]; delete h.host;
      const a = await fetch(`http://127.0.0.1:${PORT}/__sb${u.pathname}${u.search}`, { method: r.method(), headers: h, body: ["GET", "HEAD"].includes(r.method()) ? undefined : r.postData() || "" });
      const body = await a.text();
      const hd = { "access-control-allow-origin": "*" }; a.headers.forEach((v, k) => { if (!/^(content-length|connection|transfer-encoding|date|keep-alive)$/i.test(k)) hd[k] = v; });
      reqs.push({ m: r.method(), p: u.pathname.replace(/^\/(rest|auth)\/v1\//, "") + u.search.slice(0, 80), st: a.status, post: (r.postData() || "").slice(0, 300), body: a.status >= 400 ? body.slice(0, 300) : "" });
      return route.fulfill({ status: a.status, headers: hd, body });
    } catch (e) { fehler.push(String(e).slice(0, 200)); return route.abort(); }
  });
  page.on("console", (c) => { if (c.type() === "error") konsole.push(c.text().slice(0, 300)); });
  page.on("pageerror", (e) => fehler.push("pageerror: " + String(e).slice(0, 300)));
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(300);
  await page.fill("input[type=email]", `p-rolle-${drole}@bank.test`);
  await page.fill("input[type=password]", "bank");
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector(NAV.split(",")[0].trim() + ", .ma-nav, nav.tabbar, nav", { timeout: 90000 });
  await ruhe(page, reqs);
  return { browser, ctx, page, reqs, fremd, konsole, fehler, zu: () => browser.close() };
}

export async function ruhe(page, reqs, max = 6000, still = 900) {
  const bis = Date.now() + max; let n = -1; let seit = Date.now();
  while (Date.now() < bis) { if (reqs.length !== n) { n = reqs.length; seit = Date.now(); } else if (Date.now() - seit > still) return; await page.waitForTimeout(100); }
}

export const sql = async (q) => (await fetch(`http://127.0.0.1:${PORT}/__sql`, { method: "POST", body: q })).json();

/** Mesure CSS de l'écran courant. Rien n'est modifié. */
export function cssMessen(page) {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth, H = window.innerHeight;
    const sichtbar = (el) => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(el); return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.05; };
    const wo = (el) => { let s = el.tagName.toLowerCase(); if (el.id) s += "#" + el.id; const c = String(el.className && el.className.baseVal != null ? el.className.baseVal : el.className || "").trim().split(/\s+/).filter(Boolean).slice(0, 3).join("."); if (c) s += "." + c; return s; };
    const pfad = (el) => { const a = []; for (let e = el, i = 0; e && e !== document.body && i < 4; e = e.parentElement, i++) a.unshift(wo(e)); return a.join(" > "); };
    const txt = (el) => (el.innerText || el.value || el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.title || "").trim().replace(/\s+/g, " ").slice(0, 40);
    // un ancêtre qui défile horizontalement « excuse » un dépassement (tableau large dans son cadre)
    const imScroller = (el) => { for (let e = el.parentElement; e && e !== document.documentElement; e = e.parentElement) { const s = getComputedStyle(e); if (/(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1) return e; if (s.position === "fixed") break; } return null; };
    const abgeschnitten = (el) => { for (let e = el.parentElement; e && e !== document.documentElement; e = e.parentElement) { const s = getComputedStyle(e); if (/(hidden|clip)/.test(s.overflowX)) { const r = e.getBoundingClientRect(); if (r.right <= W + 1 && r.left >= -1) return true; } } return false; };
    const aus = { W, docScrollW: document.documentElement.scrollWidth, bodyScrollW: document.body.scrollWidth, ueberlauf: document.documentElement.scrollWidth > W + 1 };
    // 1. éléments hors écran à droite/gauche (sans cadre défilant)
    const hors = [];
    for (const el of document.querySelectorAll("body *")) {
      if (!sichtbar(el)) continue; const r = el.getBoundingClientRect();
      if (r.right > W + 2 || r.left < -2) { if (imScroller(el) || abgeschnitten(el)) continue; if (getComputedStyle(el).position === "fixed" && (r.left >= W || r.right <= 0)) continue;
        if (hors.some((h) => h.el.contains(el))) continue; hors.push({ el, wo: pfad(el), txt: txt(el), l: Math.round(r.left), r: Math.round(r.right) }); }
    }
    aus.hors = hors.slice(0, 12).map(({ el, ...x }) => x); aus.horsN = hors.length;
    // 2. champs < 16 px (zoom iOS)
    const klein = [];
    for (const el of document.querySelectorAll("input, select, textarea")) {
      if (!sichtbar(el)) continue; const t = (el.getAttribute("type") || "").toLowerCase(); if (["checkbox", "radio", "range", "file", "hidden", "color", "button", "submit"].includes(t)) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 16) klein.push({ wo: pfad(el), txt: txt(el), fs });
    }
    aus.kleinN = klein.length; aus.klein = klein.slice(0, 10);
    // 3. cibles tactiles < 44 / < 32 px
    const ziele = []; let z44 = 0;
    for (const el of document.querySelectorAll("button, a[href], [role=button], input[type=checkbox], input[type=radio], select, summary")) {
      if (!sichtbar(el)) continue; const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H * 3) continue;
      // la zone tactile peut être portée par un label parent
      let w = r.width, h = r.height; const lab = el.closest("label"); if (lab) { const lr = lab.getBoundingClientRect(); w = Math.max(w, lr.width); h = Math.max(h, lr.height); }
      if (w < 44 || h < 44) z44++;
      if (w < 32 || h < 32) ziele.push({ wo: pfad(el), txt: txt(el), w: Math.round(w), h: Math.round(h) });
    }
    aus.ziele44N = z44; aus.ziele32N = ziele.length; aus.ziele32 = ziele.slice(0, 10);
    // 4. contrastes (texte réel, fond effectif opaque)
    const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,/]+/).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 && !isNaN(p[3]) ? p[3] : 1 }; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const ueber = (o, u) => ({ r: o.r * o.a + u.r * (1 - o.a), g: o.g * o.a + u.g * (1 - o.a), b: o.b * o.a + u.b * (1 - o.a), a: 1 });
    const fond = (el) => { const pile = []; let bild = false; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage && s.backgroundImage !== "none") bild = true; const c = rgb(s.backgroundColor); if (c && c.a > 0) { pile.push(c); if (c.a >= 1) break; } } let b = { r: 255, g: 255, b: 255, a: 1 }; for (let i = pile.length - 1; i >= 0; i--) b = ueber(pile[i], b); return { b, bild }; };
    const kontr = []; const gesehen = new Set();
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const t = n.nodeValue.trim(); if (t.length < 2 || !/[A-Za-zÄÖÜäöü0-9]/.test(t)) continue; const el = n.parentElement; if (!el || gesehen.has(el) || !sichtbar(el)) continue; gesehen.add(el);
      const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H * 3) continue;
      const s = getComputedStyle(el); const c = rgb(s.color); if (!c) continue; const { b, bild } = fond(el); if (bild) continue;
      let op = 1; for (let e = el; e; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
      const v = ueber({ ...c, a: c.a * op }, b); const L1 = lum(v), L2 = lum(b); const k = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const fs = parseFloat(s.fontSize); const gross = fs >= 24 || (fs >= 18.66 && Number(s.fontWeight) >= 700); const soll = gross ? 3 : 4.5;
      if (k < soll) kontr.push({ wo: pfad(el), txt: t.slice(0, 30), k: Math.round(k * 100) / 100, fs, farbe: s.color, fond: `rgb(${Math.round(b.r)},${Math.round(b.g)},${Math.round(b.b)})`, aus: el.closest("[disabled],[aria-disabled=true]") ? 1 : 0 });
    }
    kontr.sort((a, b) => a.k - b.k); aus.kontrN = kontr.filter((x) => !x.aus).length; aus.kontr = kontr.filter((x) => !x.aus).slice(0, 12);
    // 5. tableaux plus larges que leur cadre, sans cadre défilant
    aus.tabellen = [...document.querySelectorAll("table")].filter(sichtbar).map((t) => { const r = t.getBoundingClientRect(); const sc = imScroller(t.rows[0] || t) || (/(auto|scroll)/.test(getComputedStyle(t.parentElement).overflowX) ? t.parentElement : null); return { wo: pfad(t), w: Math.round(r.width), r: Math.round(r.right), scroller: !!sc, cols: t.rows[0] ? t.rows[0].cells.length : 0 }; }).filter((t) => t.r > W + 2 || t.w > W).slice(0, 6);
    // 6. textes coupés (ellipsis sans title) — indicatif
    let cut = 0; const cuts = [];
    for (const el of document.querySelectorAll("button, th, td, h1, h2, h3, label, .chip, .badge, span, div")) { if (el.children.length || !sichtbar(el)) continue; if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== "visible" && (el.innerText || "").trim().length > 1) { cut++; if (cuts.length < 8) cuts.push({ wo: pfad(el), txt: txt(el), sw: el.scrollWidth, cw: el.clientWidth }); } }
    aus.coupesN = cut; aus.coupes = cuts;
    aus.titel = (document.querySelector("h1, h2, .page-title") || {}).innerText || ""; aus.pfad = location.pathname;
    aus.textLen = (document.querySelector("main") || document.body).innerText.length;
    return aus;
  });
}

export const navPunkte = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)]
  .map((el, i) => ({ i, t: (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0], cls: String(el.className || "") })).filter((x) => x.t && !/abmelden|logout/i.test(x.t)), NAV).catch(() => []);
