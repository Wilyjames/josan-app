// ============================================================
//  PROFILS 1111 · M2.p-ma-f · LE BANC COMMUN DES SONDES « ma-f-* »
//
//  App BÂTIE (vite build, variante VITE_MA_SCHLANK=an comme la prod, adresse factice
//  https://bank.supabase.co) derrière un serveur statique local ; Supabase = double
//  scripts/r33/boot-bank/pgrest.mjs sur PGlite (toutes les migrations, monde welt.mjs) ;
//  compte p-rolle-mitarbeiter@bank.test. Tout ce qui n'est pas 127.0.0.1 / le double est
//  coupé et compté (`etrangeres` doit rester 0). DONNÉES INVENTÉES. Rien n'atteint staging ni prod.
//
//  Usage (dans une sonde) :
//    import { bancOuvrir } from "./ma-f-banc.mjs";
//    const banc = await bancOuvrir();
//    const { page, ctx } = await banc.ma({ largeur: 360, hauteur: 740 });
//    … ; await banc.fermer();
//  Dist : --dist <dir> ou $MA_F_DIST, sinon ${BANK_TMP:-/tmp}/josan-ma-f-dist (bâti s'il manque).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";

process.env.TZ = "UTC";   // welt.mjs compte les lundis en 7×86 400 000 ms : le monde naît en UTC (parcours 001)
const { weltBauen, KONTEN, PASSWORT } = await import("../r33/boot-bank/welt.mjs");
const { PgRest } = await import("../r33/boot-bank/pgrest.mjs");

export const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
export const TAILLES = [[360, 740], [390, 844], [820, 1180], [1440, 900]];
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".pdf": "application/pdf", ".wasm": "application/wasm" };

export async function bancOuvrir({ uhr = arg("uhr", "2026-11-11T09:00:00+01:00"), geburtstag = false, log = () => {} } = {}) {
  const DIST = path.resolve(arg("dist", process.env.MA_F_DIST || path.join(process.env.BANK_TMP || "/tmp", "josan-ma-f-dist")));
  if (!fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "an" } });
  }
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const PORT = server.address().port;
  const APP = `http://${HOST}:${PORT}`;
  const { db } = await weltBauen({ log, geburtstag });
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p) && fs.statSync(p).isFile());
  const browser = await chromium.launch(CHROME ? { executablePath: CHROME } : {});
  const stat = { etrangeres: 0, etrangeresUrls: [], requetes: [], erreursPage: [], console: [] };

  /** Un contexte neuf, connecté sous le compte `drole` (par défaut : mitarbeiter). */
  async function ouvrir({ largeur = 360, hauteur = 740, drole = "mitarbeiter", chemin = "/", mobile = null, attendre = true, sombre = false } = {}) {
    const konto = KONTEN.find((k) => k.drole === drole);
    const rest = new PgRest(db, nutzer);
    const tel = mobile == null ? largeur < 700 : mobile;
    const ctx = await browser.newContext({ viewport: { width: largeur, height: hauteur }, isMobile: tel, hasTouch: tel, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: sombre ? "dark" : "light" });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => stat.erreursPage.push(String(e.message || e).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error") stat.console.push(m.text().slice(0, 300)); });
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
      if (url.startsWith(APP)) return route.continue();
      if (url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
      if (!url.startsWith(FAKE)) { stat.etrangeres++; if (stat.etrangeresUrls.length < 20) stat.etrangeresUrls.push(url.slice(0, 120)); return route.abort(); }
      let antwort;
      try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
      catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      stat.requetes.push({ m: r.method(), u: url.slice(FAKE.length).slice(0, 160), s: antwort.status, t: Date.now() });
      return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
    });
    await page.clock.install({ time: new Date(uhr) });
    await page.goto(APP + chemin, { waitUntil: "commit" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    if (attendre) {
      await page.waitForFunction(() => !document.querySelector(".boot") && !document.querySelector("input[type=password]") && document.body.innerText.length > 80, null, { timeout: 120000 });
      await page.waitForTimeout(1200);
    }
    return { page, ctx, konto, rest };
  }
  return {
    APP, db, stat, browser, KONTEN,
    ma: (o = {}) => ouvrir({ ...o, drole: "mitarbeiter" }),
    ouvrir,
    async fermer() { await browser.close(); server.close(); try { await db.close(); } catch { /* déjà fermé */ } },
  };
}

/** Mesure CSS d'un écran, à exécuter dans la page (page.evaluate(mesureCss)). Aucun texte de personne n'est relevé : seulement classes, tailles, comptes. */
export function mesureCss() {
  const vw = document.documentElement.clientWidth; const vh = window.innerHeight;
  const visible = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0.05; };
  const nom = (el) => (el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : "") + (el.getAttribute("data-anker") ? `[anker=${el.getAttribute("data-anker")}]` : "") + (el.getAttribute("role") ? `[role=${el.getAttribute("role")}]` : "")).slice(0, 110);   // jamais d'aria-label ni de texte : ils peuvent porter un nom
  const texte = (el) => (el.innerText || el.value || "").replace(/\s+/g, " ").trim().length;   // longueur seulement
  const doc = document.documentElement;
  const debordePage = Math.max(doc.scrollWidth, document.body.scrollWidth) - vw;
  // éléments qui dépassent le bord droit / gauche de l'écran (hors conteneurs défilants)
  const dansDefilant = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const cs = getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 1) return true; if (cs.overflowX === "hidden" && p !== document.body && p !== doc) return "cache"; } return false; };
  const hors = [];
  for (const el of document.querySelectorAll("body *")) {
    if (!visible(el)) continue; const r = el.getBoundingClientRect();
    if ((r.right > vw + 1 || r.left < -1) && r.width <= vw * 3) { const d = dansDefilant(el); if (d === true) continue; hors.push({ el: nom(el), gauche: Math.round(r.left), droite: Math.round(r.right), coupe: d === "cache" }); }
  }
  // champs < 16 px
  const champs = [];
  for (const el of document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), textarea, select")) {
    if (!visible(el)) continue; const fs = parseFloat(getComputedStyle(el).fontSize);
    champs.push({ el: nom(el), type: el.type || el.tagName.toLowerCase(), px: fs, ok: fs >= 16 });
  }
  // cibles tactiles < 44 px (ce qui COMMANDE : boutons, liens, onglets, rôles)
  const cibles = [];
  const vues = new Set();
  for (const el of document.querySelectorAll("button, a[href], [role=button], [role=tab], [role=menuitem], [role=switch], [role=checkbox], summary, input[type=checkbox], input[type=radio], select, label[for]")) {
    if (!visible(el) || el.disabled) continue; const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > doc.scrollHeight) continue;
    let w = Math.round(r.width * 10) / 10; let h = Math.round(r.height * 10) / 10;
    for (const ps of ["::before", "::after"]) {   // la maison agrandit la zone de frappe par un pseudo-élément absolu (--mx-ziel) : il compte
      const pc = getComputedStyle(el, ps); if (!pc || pc.content === "none" || pc.position !== "absolute") continue;
      const pw = parseFloat(pc.width); const ph = parseFloat(pc.height); if (pw > 0 && ph > 0) { w = Math.max(w, Math.round(pw * 10) / 10); h = Math.max(h, Math.round(ph * 10) / 10); }
    }
    if (el.tagName === "LABEL" || (el.tagName === "INPUT" && el.closest("label"))) { const lr = (el.closest("label") || el).getBoundingClientRect(); w = Math.max(w, lr.width); h = Math.max(h, lr.height); }
    if (w < 44 || h < 44) { const k = nom(el) + "|" + w + "x" + h; if (!vues.has(k)) { vues.add(k); cibles.push({ el: nom(el), t: texte(el), w, h }); } }
  }
  // contraste des textes
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const lis = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[, /]+/).map(Number); return { c: p.slice(0, 3), a: p.length > 3 && !Number.isNaN(p[3]) ? p[3] : 1 }; };
  const sur = (haut, bas) => haut.c.map((v, i) => Math.round(v * haut.a + bas[i] * (1 - haut.a)));
  const fond = (el) => { const pile = []; for (let p = el; p; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.backgroundImage && cs.backgroundImage !== "none") return null; const b = lis(cs.backgroundColor); if (b && b.a > 0) { pile.push(b); if (b.a >= 1) break; } } let base = [255, 255, 255]; for (let i = pile.length - 1; i >= 0; i--) base = sur(pile[i], base); return base; };
  const contrastes = []; const vusC = new Set();
  const marche = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = marche.nextNode(); n; n = marche.nextNode()) {
    const t = n.nodeValue.trim(); if (t.length < 2) continue; const el = n.parentElement; if (!el || !visible(el)) continue;
    const cs = getComputedStyle(el); const f = lis(cs.color); const b = fond(el); if (!f || !b) continue;
    const coul = sur(f, b); const l1 = lum(coul); const l2 = lum(b); const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(cs.fontSize); const gras = Number(cs.fontWeight) >= 700; const grand = px >= 24 || (px >= 18.66 && gras);
    const seuil = grand ? 3 : 4.5;
    if (ratio < seuil - 0.05) { const k = nom(el) + "|" + cs.color + "|" + b.join(","); if (!vusC.has(k)) { vusC.add(k); contrastes.push({ el: nom(el), ratio: Math.round(ratio * 100) / 100, seuil, px, couleur: cs.color, fond: `rgb(${b.join(",")})`, inactif: !!el.closest("[disabled],[aria-disabled=true]") }); } }
  }
  // textes coupés (ellipsis ou clip) et petits textes
  const coupes = []; let petits = 0;
  for (const el of document.querySelectorAll("body *")) {
    if (!visible(el) || !el.childNodes.length) continue; const aTexte = [...el.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim().length > 1); if (!aTexte) continue;
    const cs = getComputedStyle(el);
    if (parseFloat(cs.fontSize) < 12) petits++;
    if (el.scrollWidth > el.clientWidth + 1 && cs.overflowX !== "visible" && !/(auto|scroll)/.test(cs.overflowX)) coupes.push({ el: nom(el), sw: el.scrollWidth, cw: el.clientWidth, ellipse: cs.textOverflow === "ellipsis" });
  }
  // barres fixes en bas / en haut : marge de zone sûre déclarée ?
  const fixes = [];
  for (const el of document.querySelectorAll("body *")) { const cs = getComputedStyle(el); if ((cs.position === "fixed" || cs.position === "sticky") && visible(el)) { const r = el.getBoundingClientRect(); if (r.width > vw * 0.6 && (r.bottom >= vh - 2 || r.top <= 2) && r.height < vh * 0.5) fixes.push({ el: nom(el), pos: cs.position, haut: Math.round(r.top), bas: Math.round(r.bottom), pb: cs.paddingBottom, pt: cs.paddingTop }); } }
  return { vw, vh, debordePage, hors: hors.slice(0, 25), nHors: hors.length, champs, champsPetits: champs.filter((c) => !c.ok).length, cibles: cibles.slice(0, 60), nCibles: cibles.length, contrastes: contrastes.slice(0, 40), nContrastes: contrastes.length, coupes: coupes.slice(0, 25), nCoupes: coupes.length, petits, fixes: fixes.slice(0, 8) };
}
