// ============================================================
//  HOTFIX-ECRANS-MA (11.11.2026) · l'INSTRUMENT DES ÉCRANS DU MITARBEITER.
//  Élargi de HOTFIX-TEAM-CSS/outils/ecrans.mjs (M2) : même banc, autre rôle, toutes les tailles.
//
//  L'app BÂTIE (vite build, Supabase factice https://bank.supabase.co) sous http://bank.staging.localhost:<port> ;
//  chaque appel Supabase est rendu par le double scripts/r33/boot-bank/pgrest.mjs sur PGlite (monde de banc,
//  données inventées). Tout ce qui n'est pas 127.0.0.1 est ABANDONNÉ et compté. Compte p-rolle-mitarbeiter@bank.test.
//
//    node HOTFIX-ECRANS-MA/outils/ecrans-ma.mjs --dist <dir> --sortie <dir> [--marque avant|apres]
//        [--nur <regex sur le nom de config>] [--ecrans login,heute,plan,…] [--par 4] [--bilder 0|1]
//
//  Ne touche à AUCUN fichier de l'app : il lit, mesure, écrit des PNG + un JSON (+ un tableau .md).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "/tmp/josan-bank-dist"));
const SORTIE = path.resolve(arg("sortie", "/tmp/hotfix-ma-ecrans"));
const MARQUE = arg("marque", "");
const NUR = new RegExp(arg("nur", "."));
const PAR = Number(arg("par", "4"));
const BILDER = arg("bilder", "1") !== "0";
const SONDE = arg("sonde", "") ? fs.readFileSync(arg("sonde"), "utf8") : "";   // facultatif : un script de lecture joué sur chaque écran
const FAKE = "https://bank.supabase.co";
const ALLE_ECRANS = ["login", "heute", "plan", "stunden", "chat", "tank", "material", "antr", "menu", "profil", "dialoge", "rotation", "tastatur"];
const ECRANS = String(arg("ecrans", ALLE_ECRANS.join(","))).split(",");
fs.mkdirSync(SORTIE, { recursive: true });

// --- les user-agents (iPadOS Safari se dit « Macintosh » : on joue les deux) ---
const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  ipad: "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
  tabA: "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  desk: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};
const C = [];
const add = (name, w, h, art, ua, touch, mobile) => C.push({ name, w, h, art, ua: UA[ua], uaName: ua, touch, mobile });
add("tel-360x740", 360, 740, "tel", "android", true, true);
add("tel-390x844", 390, 844, "tel", "iphone", true, true);
add("tel-430x932", 430, 932, "tel", "iphone", true, true);
add("tel-quer-844x390", 844, 390, "tel", "iphone", true, true);
for (const [w, h] of [[744, 1133], [768, 1024], [810, 1080], [820, 1180], [834, 1194], [1024, 1366]]) {
  add(`ipad-${w}x${h}`, w, h, "tab", "ipad", true, true);
  add(`ipadmac-${w}x${h}`, w, h, "tab", "mac", true, false);
}
add("android-tab-800x1280", 800, 1280, "tab", "tabA", true, true);
for (const [w, h] of [[1024, 768], [1133, 744], [1180, 820], [1194, 834], [1366, 1024]]) {
  add(`ipad-quer-${w}x${h}`, w, h, "tab", "ipad", true, true);
  add(`ipadmac-quer-${w}x${h}`, w, h, "tab", "mac", true, false);
}
add("android-tab-quer-1280x800", 1280, 800, "tab", "tabA", true, true);
for (const [w, h] of [[1280, 720], [1440, 900], [1920, 1080]]) add(`buero-${w}x${h}`, w, h, "desk", "desk", false, false);
const CONFIGS = C.filter((c) => NUR.test(c.name));

// --- serveur statique de l'app bâtie ---
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm", ".woff2": "font/woff2", ".traineddata": "application/octet-stream" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://bank.staging.localhost:${PORT}`;

const { db } = await weltBauen({ groessen: {}, log: (s) => console.error("[welt] " + s) });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === "mitarbeiter");
const rest = new PgRest(db, nutzer);
const fremd = [];
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1`] });

async function kontext(c, storageState) {
  const ctx = await browser.newContext({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: 1, serviceWorkers: "block",
    userAgent: c.ua, hasTouch: c.touch, isMobile: c.mobile, ...(storageState ? { storageState } : {}) });
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((x, i) => ({ ...x, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  const page = await ctx.newPage();
  // iPadOS : pointer coarse / hover none, comme le vrai appareil (Chromium ne le déduit pas de hasTouch seul)
  if (c.touch) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: "coarse" }, { name: "hover", value: "none" }, { name: "any-pointer", value: "coarse" }, { name: "any-hover", value: "none" }] }).catch(() => {});
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }).catch(() => {});
  }
  return { ctx, page };
}

// --- la mesure (dans la page) : toutes les fautes de l'ordre, mesurées ---
const MESSEN = String(function messen(opt) {
  const W = window.innerWidth, H = window.innerHeight, touch = opt.touch;
  const R = (b) => ({ x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) });
  const sichtbar = (el) => { if (!el.isConnected) return false; const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) return false;
    if (el.closest("[inert],[aria-hidden=true]")) return false;
    const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const pfad = (el) => { const t = []; for (let n = el; n && n !== document.body && t.length < 4; n = n.parentElement) {
    let s = n.tagName.toLowerCase(); if (n.id) s += "#" + n.id; const k = (n.className && typeof n.className === "string") ? n.className.trim().split(/\s+/).slice(0, 2).join(".") : ""; if (k) s += "." + k;
    const a = n.getAttribute && n.getAttribute("data-anker"); if (a) s += `[${a}]`; t.unshift(s); } return t.join(">"); };
  const txt = (el) => (el.innerText || el.value || el.getAttribute("aria-label") || el.title || "").trim().replace(/\s+/g, " ").slice(0, 40);
  // ancêtre qui défile en x (le contenu peut y dépasser : ce n'est pas une faute)
  const xRolle = (el) => { for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) { const cs = getComputedStyle(p);
    if (/(auto|scroll)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 1) return p; } return null; };
  const fixAhn = (el) => { for (let n = el; n && n !== document.documentElement; n = n.parentElement) { const p = getComputedStyle(n).position; if (p === "fixed" || p === "sticky") return n; } return null; };
  const se = document.scrollingElement || document.documentElement;
  const out = { W, H, scrollW: se.scrollWidth, bodyW: document.body.scrollWidth, scrollH: se.scrollHeight,
    hscroll: se.scrollWidth > W + 1, media: { coarse: matchMedia("(pointer: coarse)").matches, hoverNone: matchMedia("(hover: none)").matches },
    nav: (() => { const s = document.querySelector(".mx-side"), t = document.querySelector(".mx-tabbar, nav.tabbar");
      const n = s || t; if (!n) return null; const r = n.getBoundingClientRect(); return { form: s ? "side" : "tabbar", ...R(r),
        sichtbarBreit: Math.round(Math.min(r.right, W) - Math.max(r.left, 0)), transform: getComputedStyle(n).transform }; })(),
    // largeur UTILE de la page (union des blocs de .mx-page) face à la largeur offerte (.macontent) — tranché par A au RENDU 2
    breite: (() => { const m = document.querySelector(".macontent"); if (!m) return null; const p = m.querySelector(".mx-page") || m.firstElementChild; if (!p) return null;
      let l = Infinity, r = -Infinity; for (const c of p.children) { const b = c.getBoundingClientRect(); if (b.width < 20 || b.height < 20) continue; l = Math.min(l, b.left); r = Math.max(r, b.right); }
      const mb = m.getBoundingClientRect(); return l === Infinity ? null : { verf: Math.round(mb.width), genutzt: Math.round(r - l), links: Math.round(l - mb.left), rechts: Math.round(mb.right - r) }; })(),
    content: (() => { const m = document.querySelector(".macontent"); return m ? R(m.getBoundingClientRect()) : null; })(),
    abgeschnitten: [], klein: [], verdeckt: [], gekappt: [], ueberlapp: [], dialoge: [] };
  const offen = [...document.querySelectorAll(".mx-sheet.on, [role=dialog], [aria-modal=true], dialog[open]")].filter(sichtbar).pop();
  const root = offen || document;
  out.wurzel = offen ? pfad(offen) : null;
  const inter = [...root.querySelectorAll("button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=switch], [tabindex]:not([tabindex='-1']), label[for]")].filter(sichtbar);
  const blätter = [...root.querySelectorAll(offen ? "*" : "body *")].filter((el) => !["SCRIPT", "STYLE", "SVG", "PATH", "svg", "path"].includes(el.tagName)
    && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1) && sichtbar(el));
  // 1) coupé au bord de l'écran (à cheval ; tout dehors = hors champ voulu, pas compté)
  for (const el of new Set([...inter, ...blätter])) { const r = el.getBoundingClientRect();
    if (r.right <= 0 || r.left >= W) continue;
    if ((r.right > W + 1 || r.left < -1) && !xRolle(el)) out.abgeschnitten.push({ el: pfad(el), t: txt(el), ...R(r) }); }
  // 2) cibles tactiles < 44 px (écran tactile), la cible = l'élément ou son label/bouton englobant
  if (touch) for (const el of inter) { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > se.scrollHeight) continue;
    const h = el.closest("label, button, [role=button]"); const rr = h && h !== el ? h.getBoundingClientRect() : r;
    // la zone de toucher élargie par un ::after/::before absolu (palette : width:max(100%,var(--mx-ziel))) compte comme cible
    const ps = [el, h].filter(Boolean).flatMap((n) => ["::after", "::before"].map((pe) => getComputedStyle(n, pe))).filter((p) => p.content !== "none" && p.position === "absolute" && p.pointerEvents !== "none");
    const pw = Math.max(0, ...ps.map((p) => parseFloat(p.width) || 0)), ph = Math.max(0, ...ps.map((p) => parseFloat(p.height) || 0));
    const w = Math.max(r.width, rr.width, pw), hh = Math.max(r.height, rr.height, ph);
    if (w < 43.5 || hh < 43.5) out.klein.push({ el: pfad(el), t: txt(el), w: Math.round(w), h: Math.round(hh) }); }
  // 2b) saisies sous 16 px sur écran tactile : Safari (iPhone, iPad) zoome la page au toucher
  out.zoom = touch ? [...root.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=hidden]), textarea, select")].filter(sichtbar)
    .map((el) => ({ el: pfad(el), fs: parseFloat(getComputedStyle(el).fontSize) })).filter((x) => x.fs < 15.5) : [];
  // 3) textes tronqués sans « … » (dépassent leur boîte qui coupe) et textes coupés par un ancêtre qui coupe
  for (const el of blätter) { const cs = getComputedStyle(el);
    if (el.clientWidth <= 2 || el.clientHeight <= 2) continue;   // masqué pour l'œil, gardé pour le lecteur d'écran (sr-only) : pas une troncature
    if (el.scrollWidth > el.clientWidth + 1 && /(hidden|clip)/.test(cs.overflowX) && cs.textOverflow !== "ellipsis" && !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
      out.gekappt.push({ el: pfad(el), t: txt(el), art: "eigen", sw: el.scrollWidth, cw: el.clientWidth });
    else { const r = el.getBoundingClientRect();
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const pc = getComputedStyle(p);
        if (/(auto|scroll)/.test(pc.overflowX) || /(auto|scroll)/.test(pc.overflowY)) break;
        if (/(hidden|clip)/.test(pc.overflowX) || /(hidden|clip)/.test(pc.overflowY)) { const pr = p.getBoundingClientRect();
          if (r.right > pr.right + 2 || r.bottom > pr.bottom + 2 && /(hidden|clip)/.test(pc.overflowY)) {
            if (cs.textOverflow === "ellipsis" || pc.textOverflow === "ellipsis" || cs.webkitLineClamp !== "none" && cs.webkitLineClamp) break;
            if (r.left >= pr.right || r.top >= pr.bottom) break;   // entièrement caché (repli voulu)
            out.gekappt.push({ el: pfad(el), t: txt(el), art: "ahn", par: pfad(p) }); }
          break; } } } }
  // 4) textes qui se chevauchent (deux feuilles visibles, ni l'une dans l'autre, recouvrement > 40 % de la plus petite)
  // le rectangle du TEXTE (pas de la boîte : un bloc large et un texte court ne se chevauchent pas pour l'œil)
  const textRect = (el) => { let l = Infinity, t = Infinity, ri = -Infinity, b = -Infinity;
    for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) { l = Math.min(l, q.left); t = Math.min(t, q.top); ri = Math.max(ri, q.right); b = Math.max(b, q.bottom); } }
    if (l === Infinity) return el.getBoundingClientRect();
    // ce qu'un ancêtre qui coupe (overflow ≠ visible) cache n'est pas vu : on rogne le texte à chaque boîte qui coupe
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) { const cs = getComputedStyle(n);
      if (cs.overflowX !== "visible" || cs.overflowY !== "visible") { const q = n.getBoundingClientRect();
        if (cs.overflowX !== "visible") { l = Math.max(l, q.left); ri = Math.min(ri, q.right); }
        if (cs.overflowY !== "visible") { t = Math.max(t, q.top); b = Math.min(b, q.bottom); } } }
    return { left: l, top: t, right: ri, bottom: b, width: Math.max(0, ri - l), height: Math.max(0, b - t) }; };
  const bl = blätter.map((el) => ({ el, r: textRect(el) })).filter((b) => b.r.bottom > 0 && b.r.top < H && b.r.right > 0 && b.r.left < W).slice(0, 600);
  for (let i = 0; i < bl.length; i++) for (let j = i + 1; j < bl.length; j++) { const a = bl[i], b = bl[j];
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (ix <= 2 || iy <= 2) continue; const kl = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
    if (ix * iy > 0.4 * kl && fixAhn(a.el) === fixAhn(b.el)) {
      // l'un est-il réellement dessus (peint) ? on ne compte que ce que l'œil voit en double
      const cx = (Math.max(a.r.left, b.r.left) + Math.min(a.r.right, b.r.right)) / 2, cy = (Math.max(a.r.top, b.r.top) + Math.min(a.r.bottom, b.r.bottom)) / 2;
      const hit = document.elementFromPoint(cx, cy); if (!hit) continue;
      out.ueberlapp.push({ a: pfad(a.el), at: txt(a.el), b: pfad(b.el), bt: txt(b.el), x: Math.round(cx), y: Math.round(cy) }); } }
  // 5) dialogues ouverts : plus hauts que l'écran sans défilement ? bouton d'action atteignable ?
  for (const d of document.querySelectorAll("[role=dialog], dialog[open], .modal, .sheet, .mx-sheet.on, .blatt, .md-sheet, .ov, .overlay, [aria-modal=true]")) {
    if (!sichtbar(d)) continue; const r = d.getBoundingClientRect(); let kann = false;
    for (let n = d; n; n = n.parentElement) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) { kann = true; break; } if (n === document.documentElement) break; }
    for (const n of d.querySelectorAll("*")) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) { kann = true; break; } }
    out.dialoge.push({ el: pfad(d), ...R(r), zuHoch: r.height > H + 1 || r.top < -1 || r.bottom > H + 1, scrollbar: kann }); }
  return out;
}).replace(/^function messen/, "function");

// recouvrement par une barre fixe / un bouton flottant : en haut (scroll 0) et en bas (scroll max)
const VERDECKT = String(function (lage) {
  const W = innerWidth, H = innerHeight; const res = [];
  const pfad = (el) => { const t = []; for (let n = el; n && n !== document.body && t.length < 3; n = n.parentElement) { let s = n.tagName.toLowerCase(); const k = (typeof n.className === "string") ? n.className.trim().split(/\s+/).slice(0, 2).join(".") : ""; if (k) s += "." + k; const a = n.getAttribute && n.getAttribute("data-anker"); if (a) s += `[${a}]`; t.unshift(s); } return t.join(">"); };
  const fix = (el) => { for (let n = el; n && n !== document.documentElement; n = n.parentElement) { const p = getComputedStyle(n).position; if (p === "fixed" || p === "sticky") return n; } return null; };
  const offen = [...document.querySelectorAll(".mx-sheet.on, [role=dialog], [aria-modal=true], dialog[open]")].filter((d) => d.getBoundingClientRect().height > 0 && getComputedStyle(d).visibility !== "hidden").pop();
  if (offen) { const sc = [offen, ...offen.querySelectorAll("*")].filter((n) => /(auto|scroll)/.test(getComputedStyle(n).overflowY) && n.scrollHeight > n.clientHeight + 1);
    for (const n of sc) n.scrollTop = lage === "unten" ? n.scrollHeight : 0; }
  const fix0 = fix;
  for (const el of (offen ? offen.querySelectorAll("button, a[href], input, select, textarea, [role=button]") : document.querySelectorAll(".macontent button, .macontent a[href], .macontent input, .macontent select, .macontent textarea, .macontent [role=button], main button, form button, form input"))) {
    if (offen) { const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") continue; const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (cy < 0 || cy > H || cx < 0 || cx > W) continue;
      if (lage === "oben" && cy > H / 2) continue; if (lage === "unten" && cy < H / 2) continue;
      let innen = false; for (let p = el.parentElement; p && p !== offen.parentElement; p = p.parentElement) { const pc = getComputedStyle(p);
        if (/(auto|scroll)/.test(pc.overflowY) && p.scrollHeight > p.clientHeight + 1) { innen = lage === "unten" ? p.scrollTop + p.clientHeight < p.scrollHeight - 1 : p.scrollTop > 0; break; } }
      if (innen) continue;
      const hit = document.elementFromPoint(cx, cy); if (!hit || el.contains(hit) || hit.contains(el)) continue;
      if (offen.contains(hit) && !fix0(hit)?.closest?.(".mx-sheet.on, [role=dialog]")) { /* même dialogue, pas une barre */ }
      res.push({ el: pfad(el), t: (el.innerText || el.value || el.getAttribute("aria-label") || "").trim().slice(0, 30), unter: pfad(hit), y: Math.round(cy), dialog: true });
      continue; }
    const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") continue;
    const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
    if (fix(el)) continue;   // l'élément vit lui-même dans la barre
    const cx = Math.min(Math.max(r.left + r.width / 2, 1), W - 1), cy = r.top + r.height / 2;
    if (cy < 0 || cy > H) continue;
    if (lage === "oben" && cy > H / 2) continue; if (lage === "unten" && cy < H / 2) continue;
    // en défilement interne (ancêtre qui défile en y et peut encore descendre/monter), pas de faute
    let innen = false; for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) { const pc = getComputedStyle(p);
      if (/(auto|scroll)/.test(pc.overflowY) && p.scrollHeight > p.clientHeight + 1) { innen = lage === "unten" ? p.scrollTop + p.clientHeight < p.scrollHeight - 1 : p.scrollTop > 0; if (!innen) { /* au bout : la faute compte */ } break; } }
    if (innen) continue;
    const hit = document.elementFromPoint(cx, cy); if (!hit || el.contains(hit) || hit.contains(el)) continue;
    const f = fix(hit); if (!f || f.contains(el)) continue;
    res.push({ el: pfad(el), t: (el.innerText || el.value || el.getAttribute("aria-label") || "").trim().slice(0, 30), unter: pfad(f), y: Math.round(cy) });
  }
  return res;
});

async function zuTeam(page) { await page.evaluate(() => document.querySelector('[data-anker="ma-tab-chat"]')?.click()); await page.waitForTimeout(1500); }
async function oeffneAntraege(page) {
  await page.evaluate(() => { window.posten = () => { const d = [...document.querySelectorAll(".mx-sheet.on, [role=dialog], [aria-modal=true], .md-sheet, .sheet")].filter((x) => x.getBoundingClientRect().height > 50).pop();
    return d ? [...d.querySelectorAll("button, [role=button], a[href]")].filter((b) => b.getBoundingClientRect().width > 0 && !/schlie|zurück|abbrech|✕|×/i.test((b.innerText || b.getAttribute("aria-label") || "").trim()) && (b.innerText || "").trim().length > 2) : []; }; });
  return page.evaluate(() => { const b = document.querySelector('[data-anker="ma-team-b1.antraege-voll"]') || [...document.querySelectorAll("button")].find((x) => /Anträge\s*&\s*Belege/.test(x.innerText || ""));
    if (!b) return false; b.click(); return true; });
}
async function warteApp(page) {
  await page.waitForSelector(".maapp .macontent", { timeout: 120000 });
  await page.waitForTimeout(1800);
}
async function messe(page, c, extra = {}) {
  const m = await page.evaluate(`(${MESSEN})(${JSON.stringify({ touch: c.touch })})`);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(150);
  const oben = await page.evaluate(`(${VERDECKT})("oben")`);
  await page.evaluate(() => window.scrollTo(0, 1e7)); await page.waitForTimeout(250);
  const unten = await page.evaluate(`(${VERDECKT})("unten")`);
  await page.evaluate(() => window.scrollTo(0, 0));
  if (SONDE) m.sonde = await page.evaluate(SONDE).catch((e) => String(e));
  m.verdeckt = [...oben.map((x) => ({ ...x, lage: "oben" })), ...unten.map((x) => ({ ...x, lage: "unten" }))];
  return { ...m, ...extra };
}
const bild = async (page, c, ecran) => { if (!BILDER) return null; const nom = `${ecran}-${c.name}${MARQUE ? "-" + MARQUE : ""}.png`;
  await page.screenshot({ path: path.join(SORTIE, nom) }); return nom; };

// --- le login une fois (session du double, sans état serveur : réutilisable) ---
async function anmelden(c) {
  const { ctx, page } = await kontext(c, null);
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 90000 });
  await page.waitForTimeout(1200);
  const login = ECRANS.includes("login") ? await messe(page, c) : null;
  const loginBild = login ? await bild(page, c, "login") : null;
  // clavier virtuel : la hauteur fond (≈ 45 % sur téléphone, 40 % sur tablette), le champ mot de passe reste-t-il visible ?
  let loginTastatur = null;
  if (ECRANS.includes("tastatur") && c.touch) {
    const hk = Math.round(c.h * (c.art === "tel" ? 0.55 : 0.6));
    await page.setViewportSize({ width: c.w, height: hk }); await page.focus("input[type=password]"); await page.waitForTimeout(500);
    loginTastatur = await page.evaluate(() => { const i = document.querySelector("input[type=password]"); const b = document.querySelector("form button[type=submit]");
      const r = i.getBoundingClientRect(), rb = b && b.getBoundingClientRect(); const H = innerHeight;
      return { H, feld: { y: Math.round(r.top), u: Math.round(r.bottom) }, feldSichtbar: r.top >= -2 && r.bottom <= H + 2, knopf: rb ? { y: Math.round(rb.top), u: Math.round(rb.bottom) } : null,
        knopfErreichbar: (document.scrollingElement.scrollHeight > H) || (rb && rb.bottom <= H) }; });
    await page.setViewportSize({ width: c.w, height: c.h });
  }
  await page.click("[data-welt=mitarbeiter]").catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await warteApp(page);
  return { ctx, page, login: login ? { ...login, bild: loginBild, tastatur: loginTastatur } : null };
}

async function eineConfig(c, state) {
  const res = { config: c.name, w: c.w, h: c.h, art: c.art, ua: c.uaName, touch: c.touch, mobile: c.mobile, ecrans: {} };
  let ctx, page;
  if (ECRANS.includes("login")) { const a = await anmelden(c); ctx = a.ctx; page = a.page; res.ecrans.login = a.login; }
  else { ({ ctx, page } = await kontext(c, state)); await page.goto(APP + "/ma/plan", { waitUntil: "domcontentloaded" }); await warteApp(page); }
  for (const e of ["heute", "plan", "stunden", "chat", "tank", "material", "antr", "menu", "profil"]) {
    await page.keyboard.press("Escape").catch(() => {});
    if (!ECRANS.includes(e)) continue;
    try {
      if (e === "menu") { const ok = await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-kopf-menu"], [data-anker="ma-tab-profil"]'); if (!b) return false; b.click(); return true; });
        if (!ok) { res.ecrans[e] = { fehlt: true }; continue; } await page.waitForTimeout(1200); }
      else if (e === "profil") { await page.evaluate(() => document.querySelector('[data-anker="ma-kopf-menu"]')?.click()); await page.waitForTimeout(900);
        const ok = await page.evaluate(() => { const d = document.querySelector('[role=dialog], [aria-modal=true], .mx-sheet.on'); const bs = [...(d || document).querySelectorAll("button, a")];
          const b = (d && bs.find((x) => x.getAttribute("data-anker") === "ma-avatar" || /^profil/i.test((x.innerText || x.getAttribute("aria-label") || "").trim()))) || document.querySelector('[data-anker="ma-tab-profil"]'); if (!b) return false; b.click(); return true; });
        if (!ok) { res.ecrans[e] = { fehlt: true }; continue; } await page.waitForTimeout(1800); }
      else if (e === "profil_alt") { const ok = await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-tab-profil"]') || document.querySelector('[data-anker="ma-avatar"]') || [...document.querySelectorAll("header button, .mx-top button")].find((x) => /profil/i.test((x.getAttribute("aria-label") || "") + (x.title || ""))); if (!b) return false; b.click(); return true; });
        if (!ok) { res.ecrans[e] = { fehlt: true }; continue; } await page.waitForTimeout(1800); }
      else if (e === "antr") { await page.evaluate(() => document.querySelector('[data-anker="ma-tab-chat"]')?.click()); await page.waitForTimeout(1500);
        const ok = await oeffneAntraege(page); if (!ok) { res.ecrans[e] = { fehlt: true }; continue; } await page.waitForTimeout(1500); }
      else { const ok = await page.evaluate((id) => { const b = document.querySelector(`[data-anker="ma-tab-${id}"]`); if (!b) return false; b.click(); return true; }, e);
        if (!ok) { res.ecrans[e] = { fehlt: true }; continue; } await page.waitForTimeout(1800); }
      const m = await messe(page, c, { tab: await page.evaluate(() => document.querySelector(".macontent")?.getAttribute("data-ma-tab")) });
      m.bild = await bild(page, c, e); res.ecrans[e] = m;
    } catch (err) { res.ecrans[e] = { fehler: String(err).slice(0, 200) }; }
  }
  // les dialogues de « Anträge & Belege » (Team) : chaque formulaire, son bouton d'envoi, le clavier
  if (ECRANS.includes("dialoge")) {
    const zahl = await (async () => { await zuTeam(page); if (!(await oeffneAntraege(page))) return 0; await page.waitForTimeout(1200);
      return page.evaluate(() => posten().length); })().catch(() => 0);
    res.ecrans.dialoge_zahl = zahl;
    for (let i = 0; i < zahl; i++) {
      try {
        await zuTeam(page); await oeffneAntraege(page); await page.waitForTimeout(1000);
        const label = await page.evaluate((k) => { const p = posten()[k]; if (!p) return null; const t = (p.innerText || "").trim().split("\n")[0].slice(0, 30); p.click(); return t; }, i);
        if (!label) continue; await page.waitForTimeout(1500);
        const m = await messe(page, c);
        m.label = label;
        m.aktion = await page.evaluate(() => { const H = innerHeight; const bs = [...document.querySelectorAll("button")].filter((b) => /(speichern|senden|absenden|einreichen|beantragen|abschicken|melden|hochladen|bestätigen)\s*$/i.test((b.innerText || "").trim()) && b.getBoundingClientRect().width > 0);
          return bs.slice(0, 3).map((b) => { b.scrollIntoView({ block: "center", behavior: "instant" }); for (let p = b.parentElement; p; p = p.parentElement) { if (p.scrollHeight > p.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(p).overflowY)) { const pr = p.getBoundingClientRect(), br = b.getBoundingClientRect(); p.scrollTop += br.top - pr.top - pr.height / 2; } } b.scrollIntoView({ block: "center", behavior: "instant" }); const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return { t: (b.innerText || "").trim().slice(0, 25), y: Math.round(r.top), u: Math.round(r.bottom), H, erreichbar: !!hit && (b === hit || b.contains(hit)), unter: hit && !(b === hit || b.contains(hit)) ? (hit.className || hit.tagName).toString().slice(0, 40) : null }; }); });
        m.bild = await bild(page, c, "dialog-" + i);
        if (c.touch) {   // clavier : 55 % (tél.) / 60 % (tablette) de la hauteur, le champ touché reste visible ?
          const hk = Math.round(c.h * (c.art === "tel" ? 0.55 : 0.6));
          const feld = await page.$("[role=dialog] input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]), [role=dialog] textarea, .modal input:not([type=hidden]):not([type=file]), .modal textarea, .ov input:not([type=hidden]):not([type=file]), .ov textarea, input[type=text], input[type=number], input[type=date], textarea");
          if (feld) { await page.setViewportSize({ width: c.w, height: hk }); await feld.focus().catch(() => {}); await feld.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(500);
            m.tastatur = await feld.evaluate((f) => { const r = f.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + Math.min(10, r.width / 2), r.top + r.height / 2); return { H: innerHeight, y: Math.round(r.top), u: Math.round(r.bottom), sichtbar: r.top >= -2 && r.bottom <= innerHeight + 2 && !!hit && (hit === f || f.contains(hit) || hit.contains(f) || (!!f.closest("label") && hit.closest("label") === f.closest("label"))), deckt: hit && !(hit === f || f.contains(hit) || hit.contains(f)) ? String((hit.className && hit.className.baseVal != null ? hit.className.baseVal : hit.className) || hit.tagName).slice(0, 50) + (hit.closest ? " < " + String((hit.closest("label,div") || {}).className || "").slice(0, 40) : "") : null }; });
            await page.setViewportSize({ width: c.w, height: c.h }); await page.waitForTimeout(300); }
        }
        res.ecrans["dialog-" + i] = m;
      } catch (err) { res.ecrans["dialog-" + i] = { fehler: String(err).slice(0, 200) }; }
      await page.keyboard.press("Escape").catch(() => {}); await page.keyboard.press("Escape").catch(() => {});
      await page.goto(APP + "/ma/plan", { waitUntil: "domcontentloaded" }); await warteApp(page);
    }
  }
  // rotation sans recharger (tablettes et téléphone) : la mise en page suit-elle ?
  if (ECRANS.includes("rotation") && c.art !== "desk") {
    try {
      await page.goto(APP + "/ma/plan", { waitUntil: "domcontentloaded" }); await warteApp(page);
      const vor = await page.evaluate(`(${MESSEN})(${JSON.stringify({ touch: c.touch })})`);
      await page.setViewportSize({ width: c.h, height: c.w }); await page.waitForTimeout(1200);
      const nach = await page.evaluate(`(${MESSEN})(${JSON.stringify({ touch: c.touch })})`);
      const b2 = await bild(page, c, "rotation");
      await page.setViewportSize({ width: c.w, height: c.h }); await page.waitForTimeout(800);
      res.ecrans.rotation = { vor: { nav: vor.nav, hscroll: vor.hscroll, content: vor.content }, nach: { ...nach, nav: nach.nav }, bild: b2,
        erwartetForm: c.h >= 1024 ? "side" : "tabbar" };
    } catch (err) { res.ecrans.rotation = { fehler: String(err).slice(0, 200) }; }
  }
  await ctx.close();
  return res;
}

// session d'abord (une fois), puis toutes les configs en parallèle
let state = null;
{ const c0 = C.find((c) => c.name === "tel-390x844"); const { ctx } = await (async () => { const a = await anmelden({ ...c0 }); return a; })();
  state = await ctx.storageState(); await ctx.close(); }
const ergebnis = [];
const queue = [...CONFIGS];
await Promise.all(Array.from({ length: Math.min(PAR, queue.length) }, async () => {
  while (queue.length) { const c = queue.shift(); const t0 = Date.now();
    try { ergebnis.push(await eineConfig(c, state)); console.error(`[${c.name}] fertig ${Math.round((Date.now() - t0) / 1000)} s`); }
    catch (err) { ergebnis.push({ config: c.name, fehler: String(err).slice(0, 300) }); console.error(`[${c.name}] FEHLER ${err}`); } }
}));
ergebnis.sort((a, b) => C.findIndex((c) => c.name === a.config) - C.findIndex((c) => c.name === b.config));
const aus = { marque: MARQUE, fremd: [...new Set(fremd)], ergebnis };
const ziel = path.join(SORTIE, "mesures" + (MARQUE ? "-" + MARQUE : "") + ".json");
fs.writeFileSync(ziel, JSON.stringify(aus, null, 1));
console.error("mesures → " + ziel + " ; appels hors 127.0.0.1 : " + aus.fremd.length);
await browser.close(); server.close();
process.exit(0);
