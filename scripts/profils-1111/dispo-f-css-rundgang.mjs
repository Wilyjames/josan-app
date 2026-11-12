// PROFILS 1111 · M2.p-dispo-f · SONDE CSS — Einsatzleitung, tous les écrans du menu, 3 tailles.
//
//  Ouvre le BUILD DE PROD local, monde de banc PGlite (scripts/r33/boot-bank : toutes les migrations,
//  Supabase doublé par PgRest, compte p-rolle-einsatzleiter@bank.test), réseau coupé hors 127.0.0.1,
//  service worker bloqué. Pour chaque taille (390×844, 820×1180, 1440×900) et chaque point du menu :
//    · débordement horizontal de la page (scrollWidth > clientWidth) et éléments qui sortent de la fenêtre
//      sans conteneur défilant ;
//    · champs (input/select/textarea) dont la police calculée est < 16 px (iOS zoome) ;
//    · cibles tactiles visibles < 44 px (largeur OU hauteur), et combien sont < 32 px ;
//    · textes dont le contraste calculé est < 4,5:1 (3:1 pour les grands textes) sur fond uni ;
//    · éléments fixes collés en bas sans `safe-area-inset-bottom` dans leurs règles ;
//    · tableaux plus larges que leur boîte sans défilement ; textes coupés (ellipsis) ;
//    · erreurs console, réponses HTTP ≥ 400, requêtes hors 127.0.0.1 (attendu : 0).
//  Sortie : un JSON court (aucune capture, aucun nom de personne : seuls sélecteurs, tailles, couleurs).
//
//  Usage : TZ=UTC node scripts/profils-1111/dispo-f-css-rundgang.mjs --dist <build> --json <fichier>
//          [--rolle einsatzleiter] [--groessen 390x844,820x1180,1440x900] [--ansichten <regex>] [--tief (ouvre aussi les sous-onglets)]
//  Build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank
//          VITE_MA_SCHLANK=aus npx vite build --outDir <build>
//  Code : 0 = relevé écrit ; 2 = sonde cassée. C'est une MESURE, pas un banc : les bancs .rouge la lisent.
//  DONNÉES ERFUNDEN (monde de banc).
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, PASSWORT, KONTEN } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", ""));
const kaputt = (w, e) => { console.error(`SONDE CASSÉE (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", "index.html introuvable — --dist <build>");
if (process.env.TZ !== "UTC") kaputt("tz", "lancer avec TZ=UTC (welt.mjs compte les lundis en millisecondes)");
const ROLLE = arg("rolle", "einsatzleiter");
const GROESSEN = String(arg("groessen", "390x844,820x1180,1440x900")).split(",").map((g) => { const [w, h] = g.split("x").map(Number); return { width: w, height: h }; });
const TIEF = process.argv.includes("--tief");
const FILTER = arg("ansichten") ? new RegExp(arg("ansichten"), "i") : null;
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;

let db; try { ({ db } = await weltBauen({})); } catch (e) { kaputt("welt", e); }
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
const konto = KONTEN.find((k) => k.drole === ROLLE); if (!konto) kaputt("rolle", ROLLE);
let browser; try { browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }

async function sitzung(viewport) {
  const tel = viewport.width < 700;
  const ctx = await browser.newContext({ viewport, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin",
    ...(tel ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : viewport.width < 1100 ? { hasTouch: true } : {}) });
  const fremd = []; const fehler = []; const konsole = []; let offen = 0; let letzter = Date.now();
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
    offen++; letzter = Date.now();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    offen--; letzter = Date.now();
    if (a.status >= 400) fehler.push(`${a.status} ${r.method()} ${new URL(url).pathname}`);
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push("PAGEERROR " + String(e.message || e).slice(0, 200)));
  const ruhig = async (min = 900) => { const bis = Date.now() + 25000; await page.waitForTimeout(300);
    while (Date.now() < bis) { if (offen === 0 && Date.now() - letzter > min) return; await page.waitForTimeout(100); } };
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(300);
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("[data-view]", { timeout: 90000 });
  await ruhig(1500);
  return { ctx, page, ruhig, fremd, fehler, konsole };
}

// ---- la mesure, dans la page ----
function messen() {
  const W = window.innerWidth, H = window.innerHeight;
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); if (r.width < 3 || r.height < 3) return false;   // 1 px = texte réservé aux lecteurs d'écran, pas « visible »
    const s = getComputedStyle(el); if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false;
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) { const ps = getComputedStyle(p); if (ps.display === "none" || ps.visibility === "hidden") return false; }
    return true; };
  const pfad = (el) => { const t = []; for (let p = el, i = 0; p && p.nodeType === 1 && i < 4; p = p.parentElement, i++) {
    let s = p.tagName.toLowerCase(); if (p.id) s += "#" + p.id; const c = typeof p.className === "string" ? p.className.trim().split(/\s+/).filter(Boolean).slice(0, 3) : [];
    if (c.length) s += "." + c.join("."); const a = p.getAttribute("data-anker") || p.getAttribute("data-view"); if (a) s += `[${a}]`; t.unshift(s); } return t.join(" > "); };
  const rollt = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p);
    if (/(auto|scroll|hidden|clip)/.test(s.overflowX) && p.scrollWidth >= p.clientWidth) return true; } return false; };
  const haupt = document.querySelector("[data-view]");
  const wurzel = document.body;
  const aus = { view: haupt ? haupt.getAttribute("data-view") : null, pfad: location.pathname, W, H };
  // 1 · débordement
  const de = document.documentElement;
  aus.seiteUeber = Math.max(0, Math.max(de.scrollWidth, document.body.scrollWidth) - de.clientWidth);
  const raus = [];
  for (const el of wurzel.querySelectorAll("*")) { if (!sichtbar(el)) continue; const r = el.getBoundingClientRect();
    if (r.right > W + 1 && r.left < W && !rollt(el)) raus.push({ w: pfad(el), rechts: Math.round(r.right - W), breit: Math.round(r.width) }); }
  aus.rausN = raus.length; aus.raus = raus.sort((a, b) => b.rechts - a.rechts).slice(0, 4);
  // 2 · champs < 16 px
  const felder = [...wurzel.querySelectorAll("input,select,textarea")].filter((el) => !/^(checkbox|radio|range|file|hidden|color|button|submit)$/.test(el.type || "") && sichtbar(el));
  const klein = felder.map((el) => ({ el, px: parseFloat(getComputedStyle(el).fontSize) })).filter((x) => x.px < 16);
  aus.felderN = felder.length; aus.felderKleinN = klein.length;
  const kl = {}; for (const x of klein) { const k = pfad(x.el).split(" > ").slice(-2).join(" > ") + " @" + x.px; kl[k] = (kl[k] || 0) + 1; }
  aus.felderKlein = Object.entries(kl).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => `${n}× ${k}`);
  // 3 · cibles < 44 px
  const ziele = [...wurzel.querySelectorAll("button,a[href],[role=button],[role=tab],summary,input[type=checkbox],input[type=radio],select")].filter(sichtbar);
  const zk = ziele.map((el0) => { const el = /^(checkbox|radio)$/.test(el0.type || "") && el0.closest("label") ? el0.closest("label") : el0;   /* une case dans son label : la cible est le label */ const r = el.getBoundingClientRect(); return { el, w: Math.round(r.width), h: Math.round(r.height) }; }).filter((x) => x.w < 44 || x.h < 44);
  aus.zieleN = ziele.length; aus.ziele44N = zk.length; aus.ziele32N = zk.filter((x) => x.w < 32 || x.h < 32).length; aus.ziele24N = zk.filter((x) => x.w < 24 || x.h < 24).length;
  const zg = {}; for (const x of zk.filter((y) => y.w < 32 || y.h < 32)) { const k = pfad(x.el).split(" > ").slice(-2).join(" > ") + ` ${x.w}×${x.h}`; zg[k] = (zg[k] || 0) + 1; }
  aus.zieleKlein = Object.entries(zg).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${n}× ${k}`);
  // 4 · contraste
  const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ueber = (o, u) => ({ r: o.r * o.a + u.r * (1 - o.a), g: o.g * o.a + u.g * (1 - o.a), b: o.b * o.a + u.b * (1 - o.a), a: 1 });
  const grund = (el) => { const lagen = []; for (let p = el; p && p.nodeType === 1; p = p.parentElement) { const s = getComputedStyle(p);
    if (s.backgroundImage && s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c && c.a > 0) { lagen.push(c); if (c.a >= 1) break; } }
    let b = { r: 255, g: 255, b: 255, a: 1 }; for (const c of lagen.reverse()) b = ueber(c, b); return b; };
  const kon = {}; let konN = 0, textN = 0;
  const tw = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) { const t = n.nodeValue.trim(); if (t.length < 2) continue; const el = n.parentElement; if (!el || !sichtbar(el)) continue;
    if (/^(SCRIPT|STYLE|OPTION)$/.test(el.tagName)) continue; if (!/[\p{L}\p{N}]/u.test(t)) continue;
    const s = getComputedStyle(el); const f = rgb(s.color); const b = grund(el); if (!f || !b) continue; textN++;
    const fv = ueber(f, b); const l1 = lum(fv), l2 = lum(b); const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(s.fontSize); const gross = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
    if (k < (gross ? 3 : 4.5)) { konN++; const hex = (c) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
      const key = `${hex(fv)} auf ${hex(b)} ${k.toFixed(2)}:1 ${px}px · ${pfad(el).split(" > ").slice(-2).join(" > ")}`; kon[key] = (kon[key] || 0) + 1; } }
  aus.textN = textN; aus.kontrastN = konN; aus.kontrast = Object.entries(kon).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${n}× ${k}`);
  // 5 · fixes en bas sans safe-area
  const regeln = []; for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch { continue; }
    const lauf = (liste) => { for (const r of liste) { if (r.cssRules && r.type !== 1) lauf(r.cssRules); else if (r.selectorText && /safe-area-inset|--sicher-unten/.test(r.cssText)) regeln.push(r.selectorText); } }; lauf(rs); }
  const hatSafe = (el) => { for (const x of [el, ...el.querySelectorAll("*")].slice(0, 40)) { if (/safe-area-inset|--sicher-unten/.test(x.getAttribute("style") || "")) return true;
    for (const sel of regeln) { try { if (x.matches(sel)) return true; } catch { /* sélecteur non lisible */ } } } return false; };
  const fix = []; for (const el of wurzel.querySelectorAll("*")) { const s = getComputedStyle(el); if (s.position !== "fixed" || !sichtbar(el)) continue; const r = el.getBoundingClientRect();
    if (r.bottom >= H - 1 && r.height < H * 0.6 && r.height > 20 && !hatSafe(el)) fix.push(pfad(el).split(" > ").slice(-1)[0] + ` ${Math.round(r.width)}×${Math.round(r.height)}`); }
  aus.fixOhneSafe = [...new Set(fix)].slice(0, 5);
  // 6 · tableaux et textes coupés
  const tab = []; for (const t of wurzel.querySelectorAll("table")) { if (!sichtbar(t)) continue; const r = t.getBoundingClientRect(); const p = t.parentElement; if (!p) continue;
    if (r.width > p.clientWidth + 1 && !rollt(t)) tab.push(pfad(t).split(" > ").slice(-2).join(" > ") + ` ${Math.round(r.width)}>${p.clientWidth}`); }
  aus.tabellenN = wurzel.querySelectorAll("table").length; aus.tabellenUeber = tab.slice(0, 4);
  let gekappt = 0; for (const el of wurzel.querySelectorAll("*")) { if (el.children.length) continue; const s = getComputedStyle(el); if (s.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1 && sichtbar(el)) gekappt++; }
  aus.gekappt = gekappt;
  // 7 · texte qui sort d'un ancêtre qui COUPE (overflow-x hidden/clip, pas de défilement) : contenu perdu
  const schnitt = {}; let schnittN = 0;
  const tw2 = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
  for (let n = tw2.nextNode(); n; n = tw2.nextNode()) { if (n.nodeValue.trim().length < 2) continue; const el = n.parentElement; if (!el || !sichtbar(el)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (r.width < 1) continue;
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p);
      if (/(auto|scroll)/.test(s.overflowX)) break;
      if (/(hidden|clip)/.test(s.overflowX)) { const pr = p.getBoundingClientRect(); if (pr.width < 8) break;
        if (r.right > pr.right + 3 && r.left < pr.right && s.textOverflow !== "ellipsis" && getComputedStyle(el).textOverflow !== "ellipsis") { schnittN++; const k = pfad(el).split(" > ").slice(-2).join(" > ") + ` +${Math.round(r.right - pr.right)}px`; schnitt[k] = (schnitt[k] || 0) + 1; }
        break; } } }
  aus.schnittN = schnittN; aus.schnitt = Object.entries(schnitt).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => `${n}× ${k}`);
  return aus;
}

const NAV = "nav.side-nav button, nav.side-nav a, nav.tabbar button";
const navPunkte = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((el, i) => ({ i, t: (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0] }))
  .filter((x) => x.t && !/abmelden|logout/i.test(x.t)), NAV).catch(() => []);

const relevee = { sonde: "dispo-f-css-rundgang", rolle: ROLLE, konto: konto.email, wann: new Date().toISOString(), tete: arg("tete", ""), groessen: [] };
for (const vp of GROESSEN) {
  const s = await sitzung(vp);
  const eintrag = { groesse: `${vp.width}x${vp.height}`, ansichten: [] };
  let punkte = await navPunkte(s.page);
  eintrag.menuepunkte = punkte.length; eintrag.menueWeg = [];
  const gesehen = new Set();
  const glieder = [];   // les cartes des hubs (« Ressort » : Wochenplan, Team, …) — second niveau du menu
  const besuche = async (p, anker) => {
    if (FILTER && !FILTER.test(anker ? anker : p.t)) return;
    const k0 = s.konsole.length, f0 = s.fehler.length;
    await s.page.evaluate(({ sel, t, i }) => { const alle = [...document.querySelectorAll(sel)];
      const el = alle.find((x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0] === t) || alle[i]; if (el) el.click(); }, { sel: NAV, t: p.t, i: p.i }).catch(() => {});
    await s.page.waitForTimeout(400); await s.ruhig();
    if (anker) { const ok = await s.page.evaluate((a) => { const el = document.querySelector(`[data-anker="${a}"]`); if (!el) return false; el.click(); return true; }, anker).catch(() => false);
      if (!ok) return; await s.page.waitForTimeout(400); await s.ruhig(); }
    let m; try { m = await s.page.evaluate(messen); } catch (e) { m = { abbruch: String(e.message || e).slice(0, 120) }; }
    const name = anker ? `${p.t} › ${anker.split(".").pop()}` : p.t;
    eintrag.menueWeg.push(`${name} → ${m.pfad}`);
    if (!anker) for (const a of await s.page.evaluate(() => [...document.querySelectorAll(".zentrale-glied, .zentrale-team-reiter")].map((x) => x.getAttribute("data-anker")).filter(Boolean)).catch(() => [])) if (!glieder.some((g) => g.a === a)) glieder.push({ p, a });
    const key = `${m.pfad}`; if (gesehen.has(key)) return; gesehen.add(key);
    const reiter = [];
    if (TIEF && !m.abbruch) {
      const SUB = ".content .seg button, .content .seg2 button, .content [role=tab], .content .tabs button, .content .subtabs button, .content .reiter button";
      const namen = await s.page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((b) => b.offsetParent && !b.disabled).map((b) => (b.innerText || "").trim().split("\n")[0]).filter(Boolean).slice(0, 14), SUB).catch(() => []);
      for (const nm of [...new Set(namen)]) {
        const ok = await s.page.evaluate(({ sel, nm }) => { const b = [...document.querySelectorAll(sel)].find((x) => x.offsetParent && (x.innerText || "").trim().split("\n")[0] === nm); if (!b) return false; b.click(); return true; }, { sel: SUB, nm }).catch(() => false);
        if (!ok) continue; await s.page.waitForTimeout(350); await s.ruhig(500);
        let u; try { u = await s.page.evaluate(messen); } catch { continue; }
        if (u.pfad.split("/")[1] !== m.pfad.split("/")[1]) { await s.page.goBack().catch(() => {}); await s.ruhig(500); continue; }
        reiter.push({ reiter: nm.slice(0, 40), seiteUeber: u.seiteUeber, rausN: u.rausN, raus: u.raus.slice(0, 2), felderKleinN: u.felderKleinN, felderN: u.felderN, felderKlein: u.felderKlein.slice(0, 3), ziele32N: u.ziele32N, zieleKlein: u.zieleKlein.slice(0, 3), kontrastN: u.kontrastN, kontrast: u.kontrast.slice(0, 3), schnittN: u.schnittN, schnitt: u.schnitt.slice(0, 3), tabellenUeber: u.tabellenUeber });
        await s.page.keyboard.press("Escape").catch(() => {});
      }
    }
    eintrag.ansichten.push({ menue: name, ...m, reiter, konsole: s.konsole.slice(k0, k0 + 3), http: [...new Set(s.fehler.slice(f0))].slice(0, 4) });
    console.error(`${eintrag.groesse} · ${name} → ${m.pfad} · über ${m.seiteUeber} · raus ${m.rausN} · Felder<16 ${m.felderKleinN}/${m.felderN} · Ziele<44 ${m.ziele44N}/${m.zieleN} · Kontrast ${m.kontrastN}/${m.textN}`);
    await s.page.keyboard.press("Escape").catch(() => {});
  };
  for (const p of punkte) await besuche(p, null);
  for (const g of glieder) await besuche(g.p, g.a);
  eintrag.fremd = s.fremd.length; eintrag.konsoleN = s.konsole.length; eintrag.httpFehlerN = s.fehler.length;
  relevee.groessen.push(eintrag);
  await s.ctx.close();
}
const ziel = arg("json"); if (ziel) { fs.mkdirSync(path.dirname(path.resolve(ziel)), { recursive: true }); fs.writeFileSync(ziel, JSON.stringify(relevee, null, 1)); }
await browser.close(); server.close(); await db.close().catch(() => {});
process.exit(0);
