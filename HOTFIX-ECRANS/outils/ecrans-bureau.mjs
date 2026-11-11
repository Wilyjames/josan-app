// ============================================================
//  HOTFIX-ECRANS (11.11.2026) · l'INSTRUMENT DES ÉCRANS DE BUREAU — toutes les vues du menu,
//  pour plusieurs rôles de bureau, à toutes les tailles (téléphones, tablettes / iPad portrait ET
//  paysage, bureau). Copié de HOTFIX-TEAM-CSS/outils/ecrans.mjs (M2) et élargi.
//
//  L'app BÂTIE (vite build, adresse Supabase factice https://bank.supabase.co) tourne sous
//  http://bank.staging.localhost:<port> ; chaque appel Supabase est rendu par le double
//  scripts/r33/boot-bank/pgrest.mjs sur PGlite (toutes les migrations, RLS par compte).
//  Tout le reste que 127.0.0.1 est ABANDONNÉ et compté : rien n'atteint le staging ni la prod.
//  Comptes : p-rolle-<drole>@bank.test (monde de banc, données inventées). TZ=UTC.
//
//  iPad : chaque taille iPad est jouée DEUX fois — user-agent iPad, puis user-agent Mac + tactile
//  (iPadOS Safari se présente comme un Mac, maxTouchPoints 5, pointer: coarse).
//
//    node HOTFIX-ECRANS/outils/ecrans-bureau.mjs --dist <dir> --sortie <dir>
//        [--rollen master,einsatzleiter,verwaltung,chefin] [--profile <nom,…>] [--vues <id,…>]
//        [--marque avant|apres] [--captures alle|rot|keine] [--rotation ja|nein]
//
//  Ne touche à AUCUN fichier de l'app : il lit, mesure, et écrit des captures + un JSON.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "/tmp/josan-bank-dist"));
const SORTIE = path.resolve(arg("sortie", "/tmp/hotfix-ecrans"));
const MARQUE = arg("marque", "");
const CAPTURES = arg("captures", "rot");
const ROTATION = arg("rotation", "ja") === "ja";
const FAKE = "https://bank.supabase.co";
const ROLLEN = String(arg("rollen", "master,einsatzleiter,verwaltung,chefin")).split(",");
const VUES = arg("vues", "") ? String(arg("vues")).split(",") : null;
fs.mkdirSync(SORTIE, { recursive: true });

const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  androidtab: "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  ipad: "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
};
const P = (name, w, h, art, ua, extra = {}) => ({ name, w, h, art, ua, ...extra });
const IPAD = [[744, 1133, "ipadmini"], [768, 1024, "ipad97"], [810, 1080, "ipad102"], [820, 1180, "ipadair"], [834, 1194, "ipadpro11"], [1024, 1366, "ipadpro129"]];
export const PROFILE = [
  P("tel-360x740", 360, 740, "tel", "android"), P("tel-390x844", 390, 844, "tel", "iphone"), P("tel-430x932", 430, 932, "tel", "iphone"),
  P("telq-844x390", 844, 390, "tel", "iphone"),
  ...IPAD.flatMap(([w, h, n]) => [P(`tab-${w}x${h}-ipad`, w, h, "tab", "ipad"), P(`tab-${w}x${h}-mac`, w, h, "tab", "mac")]),
  ...IPAD.flatMap(([w, h]) => [P(`tabq-${h}x${w}-ipad`, h, w, "tab", "ipad"), P(`tabq-${h}x${w}-mac`, h, w, "tab", "mac")]),
  P("tab-800x1280-android", 800, 1280, "tab", "androidtab"), P("tabq-1280x800-android", 1280, 800, "tab", "androidtab"),
  P("desk-1280x720", 1280, 720, "desk", null), P("desk-1440x900", 1440, 900, "desk", null), P("desk-1920x1080", 1920, 1080, "desk", null),
];
const PROFILE_WAHL = arg("profile", "") ? PROFILE.filter((p) => String(arg("profile")).split(",").some((x) => p.name === x || p.name.startsWith(x))) : PROFILE;

function kontext(p) {
  const touch = p.art !== "desk";
  const o = { viewport: { width: p.w, height: p.h }, deviceScaleFactor: 1, serviceWorkers: "block", hasTouch: touch };
  if (p.ua) o.userAgent = UA[p.ua];
  // isMobile : vrai pour téléphones, iPad (UA iPad) et Android ; FAUX pour l'iPad qui se dit Mac (Safari « bureau »).
  o.isMobile = touch && p.ua !== "mac";
  return o;
}

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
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

const { db } = await weltBauen({ groessen: {}, log: (s) => process.env.WELT_LOG && console.error("[welt] " + s) });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const fremd = [];

// ---------------------------------------------------------------- la MESURE (dans la page)
const MESSEN = String.raw`(() => {
  const W = innerWidth, H = innerHeight;
  const sichtbar = (e) => { const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || Number(c.opacity) === 0) return false;
    const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const name = (e) => { if (!e) return ""; const a = e.getAttribute && (e.getAttribute("data-anker") || e.id); const k = (e.className && typeof e.className === "string") ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    const t = (e.innerText || e.value || e.getAttribute("aria-label") || "").trim().split("\n")[0].slice(0, 30);
    return e.tagName.toLowerCase() + (a ? "[" + a + "]" : "") + k + (t ? " «" + t + "»" : ""); };
  // un ancêtre qui ROGNE horizontalement (overflow ≠ visible) : l'élément n'est pas « hors écran », il est dans un défileur / rogné
  const rogneX = (e) => { for (let n = e.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    const c = getComputedStyle(n); if (c.overflowX !== "visible") return n; } return null; };
  const doc = document.documentElement;
  const r = { W, H, coarse: matchMedia("(pointer:coarse)").matches, hover: matchMedia("(hover:hover)").matches, mtp: navigator.maxTouchPoints,
    hscroll: Math.max(doc.scrollWidth, document.body.scrollWidth) - W };
  // --- navigation
  const g = (s) => { const e = document.querySelector(s); if (!e || !sichtbar(e)) return null; const b = e.getBoundingClientRect();
    return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
  r.nav = { side: g("aside.side"), sideOpen: !!document.querySelector("aside.side.open"), burger: g("button.burger"), mobbar: g("nav.mobbar"), main: g("main.main"), content: g("main.main .content"), topbar: g(".topbar, header.top, main.main > header") };
  r.nav.sideImBild = !!(r.nav.side && r.nav.side.x >= 0 && r.nav.side.x < W);
  // --- éléments interactifs ou textes visibles HORS de l'écran (sans ancêtre qui rogne)
  const hors = [];
  const knoepfe = [...document.querySelectorAll("button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=tab], label")].filter(sichtbar);
  for (const e of knoepfe) { const b = e.getBoundingClientRect(); if ((b.right > W + 1 || b.left < -1) && !rogneX(e)) {
    if (e.closest("aside.side:not(.open)")) continue; hors.push({ e: name(e), l: Math.round(b.left), r: Math.round(b.right) }); } }
  r.hors = hors.slice(0, 12); r.horsN = hors.length;
  // --- tableaux plus larges que leur place, sans défileur à eux
  const tabs = [];
  for (const t of document.querySelectorAll("table")) { if (!sichtbar(t)) continue; const b = t.getBoundingClientRect();
    const rg = rogneX(t); const scroller = rg && /auto|scroll/.test(getComputedStyle(rg).overflowX);
    if (b.right > W + 1 && !scroller) tabs.push({ e: name(t), w: Math.round(b.width), r: Math.round(b.right), rogne: rg ? name(rg) : null });
    else if (rg && !scroller && t.scrollWidth > rg.clientWidth + 2) tabs.push({ e: name(t), w: Math.round(t.scrollWidth), platz: rg.clientWidth, rogne: name(rg), cache: true }); }
  r.tabellen = tabs.slice(0, 8); r.tabellenN = tabs.length;
  r.tabellenAlle = [...document.querySelectorAll("table")].filter(sichtbar).length;
  // --- cibles tactiles < 44 px (seulement si l'écran est tactile)
  if (r.coarse || navigator.maxTouchPoints > 0) {
    const klein = []; const sorten = {};
    for (const e of knoepfe) { if (e.tagName === "LABEL" && !e.querySelector("input")) continue; if (e.closest("aside.side:not(.open)")) continue;
      const b = e.getBoundingClientRect(); if (b.bottom < 0 || b.top > H || b.right < 0 || b.left > W) continue;
      if (e.tagName === "INPUT" && /checkbox|radio/.test(e.type) && e.closest("label")) continue;
      if (Math.min(b.width, b.height) < 44 - 0.5) { klein.push({ e: name(e), w: Math.round(b.width), h: Math.round(b.height) });
        const k = e.tagName.toLowerCase() + ((e.className && typeof e.className === "string") ? "." + e.className.trim().split(/\s+/)[0] : ""); sorten[k] = (sorten[k] || 0) + 1; } }
    r.kleinN = klein.length; r.klein = klein.slice(0, 6); r.kleinSorten = Object.entries(sorten).sort((a, b) => b[1] - a[1]).slice(0, 6);
    r.zielN = knoepfe.filter((e) => { const b = e.getBoundingClientRect(); return b.bottom > 0 && b.top < H && b.right > 0 && b.left < W; }).length;
  }
  // --- textes coupés sans « … » (débordement horizontal rogné, text-overflow ≠ ellipsis)
  const coupe = [];
  for (const e of document.querySelectorAll("main.main *")) { if (e.children.length > 0) continue; const t = (e.textContent || "").trim(); if (t.length < 3) continue;
    if (e.scrollWidth <= e.clientWidth + 1 || e.clientWidth <= 2) continue; const c = getComputedStyle(e);
    if (c.overflowX === "visible" || c.textOverflow === "ellipsis") continue; if (!sichtbar(e)) continue;
    const b = e.getBoundingClientRect(); if (b.bottom < 0 || b.top > H) continue; coupe.push({ e: name(e), sw: e.scrollWidth, cw: e.clientWidth }); }
  r.coupeN = coupe.length; r.coupe = coupe.slice(0, 6);
  // --- barres fixes qui CACHENT un bouton (point du centre du bouton tombe sur la barre)
  const fix = [...document.querySelectorAll("body *")].filter((e) => { const c = getComputedStyle(e); return (c.position === "fixed" || c.position === "sticky") && sichtbar(e); });
  const verdeckt = [];
  for (const e of knoepfe) { const b = e.getBoundingClientRect(); if (b.bottom <= 0 || b.top >= H || b.right <= 0 || b.left >= W) continue;
    if (e.closest("aside.side:not(.open)")) continue;
    const x = Math.min(W - 1, Math.max(0, b.left + b.width / 2)), y = Math.min(H - 1, Math.max(0, b.top + b.height / 2));
    // rogné par un défileur ancêtre (défilé hors de sa boîte) : atteignable en défilant, pas « caché »
    let rogne = false; for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n);
      if (c.overflowX !== "visible" || c.overflowY !== "visible") { const nb = n.getBoundingClientRect(); const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        if (cx < nb.left || cx > nb.right || cy < nb.top || cy > nb.bottom) { rogne = true; break; } } }
    if (rogne) continue;
    const hit = document.elementFromPoint(x, y); if (!hit || e.contains(hit) || hit.contains(e)) continue;
    const f = fix.find((z) => z.contains(hit) && !z.contains(e)); if (!f) continue;
    // au HAUT du défilement seule une barre du haut cache vraiment ; en BAS seule une barre du bas (le reste se fait défiler)
    const fb = f.getBoundingClientRect(); const barreBas = (fb.top + fb.height / 2) > H / 2;
    if ((window.__ende ? barreBas : !barreBas)) verdeckt.push({ e: name(e), von: name(f), hit: name(hit) }); }
  r.verdecktN = verdeckt.length; r.verdeckt = verdeckt.slice(0, 6);
  // --- dialogue ouvert plus haut que l'écran, sans défileur
  const dlg = [];
  for (const d of document.querySelectorAll("[role=dialog], dialog[open], .modal, .modal-card, .overlay > div")) { if (!sichtbar(d)) continue; const b = d.getBoundingClientRect();
    let sc = false; for (let n = d; n; n = n.parentElement) { const c = getComputedStyle(n); if (/auto|scroll/.test(c.overflowY) && n.scrollHeight > n.clientHeight) { sc = true; break; } }
    if (b.bottom > H + 1 || b.top < -1 || b.right > W + 1) dlg.push({ e: name(d), top: Math.round(b.top), bottom: Math.round(b.bottom), w: Math.round(b.width), scroll: sc }); }
  r.dialoge = dlg;
  r.titel = (document.querySelector("main.main h1, main.main h2, .topbar h1") || {}).innerText || "";
  r.titel = r.titel.trim().split("\n")[0].slice(0, 60);
  return r;
})()`;

// défiler jusqu'en BAS du défileur principal puis remesurer les barres fixes (dernier bouton caché ?)
const BAS = String.raw`(() => { window.__ende = true; const cs = [document.scrollingElement, ...document.querySelectorAll("main.main, main.main .content, main.main .content > *")];
  for (const c of cs) if (c && c.scrollHeight > c.clientHeight + 4) c.scrollTo({ top: c.scrollHeight, behavior: "instant" }); window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }); return true; })()`;
const HAUT = String.raw`(() => { window.__ende = false; const cs = [document.scrollingElement, ...document.querySelectorAll("main.main, main.main .content, main.main .content > *")];
  for (const c of cs) if (c) c.scrollTo({ top: 0, behavior: "instant" }); window.scrollTo({ top: 0, behavior: "instant" }); return true; })()`;

async function anmelden(page, konto) {
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 90000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(300);
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar", { timeout: 120000 });
  await page.waitForTimeout(2500);
}

async function routen(ctx, rest) {
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
}

const rot = (m) => [m.hscroll > 1 && "hscroll", m.horsN > 0 && "hors", m.tabellenN > 0 && "tabelle", m.verdecktN > 0 && "verdeckt",
  (m.dialoge || []).some((d) => !d.scroll) && "dialog", m.coupeN > 0 && "coupe", m.kleinN > 0 && "klein", m.navFehler && "nav"].filter(Boolean);

function navUrteil(p, m) {
  // menu de bureau tassé sur tablette portrait / menu téléphone étiré sur paysage
  const n = m.nav; const f = [];
  if (!n.burger && !n.sideImBild && !n.mobbar) f.push("aucune navigation visible");
  if (n.sideImBild && !n.sideOpen && n.content && n.content.w < 560) f.push(`menu fixe + contenu ${n.content.w}px`);
  if (n.mobbar && p.w >= 700) f.push(`barre téléphone à ${p.w}px`);
  return f.length ? f.join(" ; ") : null;
}

// ---------------------------------------------------------------- les DIALOGUES (formulaires « Neu / Anlegen »)
export const DIALOGE = [
  ["gfcockpit", "＋ Neue Aufgabe"], ["koord", "＋ Aufgabe zuweisen"], ["ziele", "＋ Ziel anlegen"], ["plan", "＋ Papier-Leistungsnachweis erfassen"],
  ["material", "+ Material"], ["antr", "☎ Abwesenheit erfassen"], ["fzliste", "＋ Fahrzeug hinzufügen"], ["fzereignis", "＋ Ereignis"],
  ["fzkosten", "＋ Kfz-Kosten"], ["schulungen", "＋ Schulung"], ["stamm", "+ Mitarbeiter"], ["projekte", "Neues Projekt →"],
  ["auditmappe", "Neue Audit-Mappe"], ["abweichungen", "Abweichung erfassen"], ["psakleidung", "＋ PSA-Artikel"], ["kosten", "＋ Kostenposition"],
];
const DIALOG_MESSEN = String.raw`((klein, oeffner) => {
  const W = innerWidth, H = innerHeight;
  const sichtbar = (e) => { const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden") return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const kand = [...document.querySelectorAll("[role=dialog], dialog[open], .modal, .modal-card, [aria-modal=true]")].filter(sichtbar);
  if (!kand.length && klein !== null) { const main = document.querySelector("main.main"); if (main) kand.push(Object.assign(main, { __inline: true })); }
  if (!kand.length) return { offen: false, fixe: [...document.querySelectorAll("body *")].filter((e) => { const c = getComputedStyle(e); return c.position === "fixed" && sichtbar(e) && e.getBoundingClientRect().height > 150; }).map((e) => e.tagName + "." + e.className).slice(0, 5) };
  const d = kand.sort((a, b) => b.getBoundingClientRect().height * b.getBoundingClientRect().width - a.getBoundingClientRect().height * a.getBoundingClientRect().width)[0];
  const b = d.getBoundingClientRect();
  let scroller = null; for (let n = d; n && n !== document.documentElement; n = n.parentElement) { const c = getComputedStyle(n); if (/auto|scroll/.test(c.overflowY) && n.scrollHeight > n.clientHeight + 2) { scroller = n; break; } }
  if (!scroller) for (const n of d.querySelectorAll("*")) { const c = getComputedStyle(n); if (/auto|scroll/.test(c.overflowY) && n.scrollHeight > n.clientHeight + 2) { scroller = n; break; } }
  const r = { offen: true, inline: !!d.__inline, cls: (d.className || d.tagName) + "", top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height), W, H, scroller: !!scroller };
  if (d.__inline) { r.hoeherAlsSchirm = false; r.ausserhalb = false; } else {
  r.hoeherAlsSchirm = b.height > H + 1; r.ausserhalb = b.top < -1 || b.bottom > H + 1 || b.left < -1 || b.right > W + 1; }
  const knopf = [...(d.__inline ? (document.activeElement && document.activeElement.closest("form, .sec, .card, section") || d) : d).querySelectorAll("button")].filter(sichtbar).filter((x) => (x.innerText || "").trim() !== oeffner).reverse().find((x) => /speichern|anlegen|hinzufügen|übernehmen|sichern|zuweisen|erfassen|hochladen|weiter|erstellen|senden|^ok$/i.test((x.innerText || "").trim()));
  if (knopf) { knopf.scrollIntoView({ block: "nearest", behavior: "instant" }); const kb = knopf.getBoundingClientRect(); const hit = document.elementFromPoint(Math.min(W - 1, kb.left + kb.width / 2), Math.min(H - 1, kb.top + kb.height / 2));
    r.speichern = { text: knopf.innerText.trim().slice(0, 30), top: Math.round(kb.top), bottom: Math.round(kb.bottom), imBild: kb.top >= 0 && kb.bottom <= H + 1 && kb.left >= 0 && kb.right <= W + 1, frei: !!hit && (knopf.contains(hit) || hit.contains(knopf)), h: Math.round(kb.height) }; }
  else r.speichern = null;
  const feld = [...d.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea")].filter(sichtbar);
  r.felder = feld.length;
  if (klein && feld.length) { const f = feld[feld.length - 1]; f.focus(); f.scrollIntoView({ block: "nearest", behavior: "instant" }); const fb = f.getBoundingClientRect();
    const hit = document.elementFromPoint(Math.min(W - 1, Math.max(0, fb.left + 4)), Math.min(H - 1, Math.max(0, fb.top + fb.height / 2)));
    r.tastatur = { feldTop: Math.round(fb.top), feldBottom: Math.round(fb.bottom), imBild: fb.top >= 0 && fb.bottom <= H + 1, frei: !!hit && (f.contains(hit) || hit === f) }; }
  return r; })`;

async function dialogeMessen(page, p, drole, vues) {
  const aus = {};
  for (const [v, text] of DIALOGE) {
    if (!vues.includes(v)) continue;
    await page.setViewportSize({ width: p.w, height: p.h });
    await page.evaluate((vv) => { const e = document.querySelector(`nav.side-nav [data-view="${vv}"]`); if (e) e.click(); }, v);
    await page.waitForTimeout(1000); await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(200);
    const ok = await page.evaluate((t) => { const b = [...document.querySelectorAll("main.main button")].find((x) => (x.innerText || "").trim() === t); if (!b) return false; b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true; }, text);
    if (!ok) { aus[v] = { gefunden: false }; continue; }
    await page.waitForTimeout(900);
    const m = await page.evaluate(`(${DIALOG_MESSEN})(false, ${JSON.stringify(text)})`);
    if (m.offen) {
      const nom = `dialog-${drole}-${v}-${p.name}${MARQUE ? "-" + MARQUE : ""}.jpg`;
      m.fehler = [m.hoeherAlsSchirm && !m.scroller && "plus haut que l'écran sans défilement", m.ausserhalb && !m.scroller && "hors écran", m.speichern && !m.speichern.imBild && "Speichern hors écran", m.speichern && m.speichern.imBild && !m.speichern.frei && "Speichern caché"].filter(Boolean);
      if (m.fehler.length || CAPTURES === "alle") { await page.screenshot({ path: path.join(SORTIE, nom), type: "jpeg", quality: 55 }); m.bild = nom; }
      // clavier virtuel : la hauteur visible tombe à 55 %
      await page.setViewportSize({ width: p.w, height: Math.round(p.h * 0.55) }); await page.waitForTimeout(400);
      const k = await page.evaluate(`(${DIALOG_MESSEN})(true, ${JSON.stringify(text)})`);
      m.tastatur = k.tastatur || null; m.tastaturSpeichern = k.speichern || null;
      if (k.tastatur && (!k.tastatur.imBild || !k.tastatur.frei)) m.fehler.push("clavier : champ caché");
      if (k.speichern && !k.speichern.imBild) m.fehler.push("clavier : Speichern hors écran");
      if (m.fehler.length && !m.bildTast) { const nk = `dialog-tastatur-${drole}-${v}-${p.name}${MARQUE ? "-" + MARQUE : ""}.jpg`; await page.screenshot({ path: path.join(SORTIE, nk), type: "jpeg", quality: 55 }); m.bildTast = nk; }
      await page.setViewportSize({ width: p.w, height: p.h });
    }
    if (!m.offen && CAPTURES === "alle") await page.screenshot({ path: path.join(SORTIE, `dialog-zu-${v}-${p.name}.jpg`), type: "jpeg", quality: 55 });
    aus[v] = m;
    console.error(`[${p.name}] ${drole} DIALOG ${v} : ${!m.offen ? "kein Dialog erkannt " + JSON.stringify(m.fixe || []) : (m.fehler.length ? m.fehler.join(" ; ") : "vert")} ${m.offen ? m.w + "x" + m.h : ""}`);
    for (let i = 0; i < 3; i++) { await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(200); }
    await page.evaluate(() => { const d = document.querySelector("[role=dialog], dialog[open], .modal, [aria-modal=true]"); if (!d) return; const b = [...d.querySelectorAll("button")].find((x) => /abbrechen|schließen|✕|×|zurück/i.test((x.innerText || x.getAttribute("aria-label") || "").trim())); if (b) b.click(); });
    await page.waitForTimeout(300);
  }
  return aus;
}

async function eineRolle(p, drole, browser) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext(kontext(p));
  if (p.ua === "mac" || p.ua === "ipad") await ctx.addInitScript(() => { try { Object.defineProperty(Navigator.prototype, "maxTouchPoints", { get: () => 5 }); } catch { /* */ } });
  await routen(ctx, rest);
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e).slice(0, 160)));
  await anmelden(page, konto);
  const vues = await page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((e) => e.getAttribute("data-view")))]);
  const je = {};
  for (const v of vues) {
    if (VUES && !VUES.includes(v)) continue;
    await page.evaluate((vv) => { const e = document.querySelector(`nav.side-nav [data-view="${vv}"]`); if (e) e.click(); }, v);
    await page.waitForTimeout(1100);
    // tiroir encore ouvert après le choix (tablette/téléphone) : on le ferme comme un utilisateur (Échap)
    await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(250);
    await page.evaluate(HAUT); await page.waitForTimeout(250);
    const m = await page.evaluate(MESSEN);
    await page.evaluate(BAS); await page.waitForTimeout(350);
    const mb = await page.evaluate(MESSEN);
    m.verdecktBasN = mb.verdecktN; m.verdecktBas = mb.verdeckt;
    if (mb.verdecktN > m.verdecktN) { m.verdecktN = mb.verdecktN; m.verdeckt = mb.verdeckt; }
    if (process.env.DEBUG_EVAL) { try { m.debug = await page.evaluate(process.env.DEBUG_EVAL); } catch (e) { m.debug = String(e).slice(0, 200); } }
    m.navFehler = navUrteil(p, m);
    m.rot = rot(m);
    const schwer = m.rot.filter((x) => x !== "klein");
    if (CAPTURES === "alle" || (CAPTURES === "rot" && schwer.length)) {
      const nom = `${drole}-${v}-${p.name}${MARQUE ? "-" + MARQUE : ""}.jpg`;
      await page.evaluate(HAUT);
      await page.screenshot({ path: path.join(SORTIE, nom), type: "jpeg", quality: 55 }); m.bild = nom;
    }
    je[v] = m;
    console.error(`[${p.name}] ${drole} ${v} : ${m.rot.join(",") || "vert"}${m.hscroll > 1 ? " h+" + m.hscroll : ""}${m.navFehler ? " NAV " + m.navFehler : ""}`);
  }
  // --- ROTATION sans recharger (tablettes seulement, premier rôle seulement)
  let rotation = null;
  if (ROTATION && p.art === "tab" && drole === ROLLEN[0]) {
    rotation = {};
    for (const v of vues.filter((x) => !VUES || VUES.includes(x)).slice(0, 6)) {
      await page.setViewportSize({ width: p.w, height: p.h });
      await page.evaluate((vv) => { const e = document.querySelector(`nav.side-nav [data-view="${vv}"]`); if (e) e.click(); }, v);
      await page.waitForTimeout(1000); await page.keyboard.press("Escape").catch(() => {});
      await page.setViewportSize({ width: p.h, height: p.w }); await page.waitForTimeout(900);
      const m = await page.evaluate(MESSEN); m.navFehler = navUrteil({ ...p, w: p.h, h: p.w }, m); m.rot = rot(m).filter((x) => x !== "klein");
      rotation[v] = { hscroll: m.hscroll, horsN: m.horsN, nav: m.nav, navFehler: m.navFehler, rot: m.rot };
      if (m.rot.length) { const nom = `rotation-${drole}-${v}-${p.name}${MARQUE ? "-" + MARQUE : ""}.jpg`; await page.screenshot({ path: path.join(SORTIE, nom), type: "jpeg", quality: 55 }); rotation[v].bild = nom; }
      console.error(`[${p.name} ↻ ${p.h}x${p.w}] ${v} : ${m.rot.join(",") || "vert"}`);
    }
    await page.setViewportSize({ width: p.w, height: p.h });
  }
  const dialoge = process.env.DIALOGE === "nein" ? null : await dialogeMessen(page, p, drole, vues);
  await ctx.close();
  return { vues: je, rotation, dialoge, fehler: [...new Set(fehler)].slice(0, 10) };
}

const aus = { profile: {}, meta: { marque: MARQUE, rollen: ROLLEN, le: new Date().toISOString() } };
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1`] });
for (const p of PROFILE_WAHL) {
  aus.profile[p.name] = { p, rollen: {} };
  for (const r of ROLLEN) {
    try { aus.profile[p.name].rollen[r] = await eineRolle(p, r, browser); }
    catch (e) { aus.profile[p.name].rollen[r] = { abbruch: String(e).slice(0, 300) }; console.error(`[${p.name}] ${r} ABBRUCH ${String(e).slice(0, 200)}`); }
  }
  fs.writeFileSync(arg("json", path.join(SORTIE, "mesures" + (MARQUE ? "-" + MARQUE : "") + ".json")) + ".teil", JSON.stringify(aus));   // lisible en cours de route
}
await browser.close();
aus.fremd = [...new Set(fremd)];
const ziel = arg("json", path.join(SORTIE, "mesures" + (MARQUE ? "-" + MARQUE : "") + ".json"));
fs.writeFileSync(ziel, JSON.stringify(aus, null, 1));
console.error("mesures → " + ziel + " ; appels hors 127.0.0.1 : " + aus.fremd.length);
server.close();
process.exit(0);
