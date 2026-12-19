#!/usr/bin/env node
// ============================================================
//  V2 · VÉRIFICATION CSS AVANT ALLUMAGE (19.12.2026, ordre COORD « PRIORITÉ 1 » : toutes les clés allumées, CSS vérifié avant).
//  L'app RÉELLE (build de l'arbre courant, ex. prod cff1236f3d) dans Chromium, sur la boot-bank R33 (PGlite, toutes les
//  migrations, RLS par compte, faux hôte, aucun réseau) — même harnais que scripts/recette-an-c1-1218/.
//  Carte = relevé prod (scripts/visuel-v2-1219/ist-prod-1219-0050.json, valeurs « an »/« ein ») + un PAQUET de clés AN
//  (avec ses prérequis). Pour chaque profil × largeur × thème, chaque écran V2 (et le Planspiel) est ouvert ; dans les
//  ZONES V2 (data-anker « v2… », classes v2*), relève (méthode de scripts/planspiel-1219/visuel-390.mjs, PLANSPIEL-3) :
//    débordement horizontal (zone et page), texte tronqué, chevauchement, contraste < 4,5 (< 3 grand texte),
//    cible tactile < 2,75rem (44 px) aux largeurs ≤ 414, texte < 12 px, texte interne visible ; erreurs de page ;
//  et les fuites (lecks.mjs de la recette : paie, motif d'absence, ville/nom pour le MA, Kennung, lieu de vie témoin) par
//  différence avec la même session SANS le paquet (390, clair).
//  Chaque relevé est rattaché à son ancre V2 la plus proche (data-anker), puis à la clé qui monte cette ancre (ANKER_ZU_KEY).
//    node scripts/visuel-v2-1219/visuel.mjs --paket P1 [--profile chefin,…] [--breiten 360,390,414,1280] [--themen hell,dunkel]
//        [--json <f>] [--md <f>] [--neu-bauen] [--dist <dir>]
//  Données ERFUNDEN. Rien n'est écrit hors du double. Sortie 0 si VERT (aucun relevé), 1 sinon.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { lecksZaehlen, WOHNORT_ZEUGE } from "../recette-an-c1-1218/lecks.mjs";
import { PAKETE } from "./pakete.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
// « --paket R0+R1+R2 » : les paquets s'ajoutent (rallumage par étapes, chaque étape sur la précédente).
const PAKET = (() => { const ids = String(arg("paket", "P1")).split("+"); for (const i of ids) if (!PAKETE[i]) throw new Error(`paquet inconnu : ${i}`);
  return ids.length === 1 ? PAKETE[ids[0]] : { titel: ids.map((i) => PAKETE[i].titel).join(" + "), schluessel: [...new Set(ids.flatMap((i) => PAKETE[i].schluessel))] }; })();
if (!PAKET) { console.error("paquet inconnu : " + Object.keys(PAKETE).join(", ")); process.exit(2); }
const PROFILE = String(arg("profile", "chefin,master,teamleiter,einsatzleiter,verwaltung,mitarbeiter")).split(",");
const BREITEN = String(arg("breiten", "360,390,414,1280")).split(",").map(Number);
const THEMEN = String(arg("themen", "hell,dunkel")).split(",");
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-visuel-dist")));   // 19.12 : sans --neu-bauen, l'assemblage existant est RÉUTILISÉ (il peut venir d'un autre code) — toujours --neu-bauen pour un verdict
const FAKE = "https://bank.supabase.co";
const log = (s) => console.error(s);
const UHR = new Date(arg("uhr", new Date().toISOString().slice(0, 10) + "T09:00:00Z"));

if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  log("vite build → " + DIST);
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) { log("visuel : le build porte un hôte Supabase réel ; arrêt."); process.exit(2); } }

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://bank.staging.localhost:${server.address().port}`;

const { db } = await weltBauen({ log: (s) => log("[welt] " + s), lesetuer: LESETUER_STAGING });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
{ const r = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0]; const sd = JSON.parse(r.value);
  sd.mitarbeiter = sd.mitarbeiter.map((m) => ({ ...m, wohnort: WOHNORT_ZEUGE, adresse: "Zeugenweg 9, 99999 " + WOHNORT_ZEUGE }));
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'app:stammdaten'", [JSON.stringify(sd)]); }
const MA_NAMEN = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value).mitarbeiter.map((m) => ({ id: String(m.id), name: String(m.name) }));
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const IST = (() => { const c = JSON.parse(fs.readFileSync(new URL("./ist-prod-1219-0050.json", import.meta.url), "utf8")).cles;
  // VISUEL_IST_OHNE_V2=1 : la prod après l'incident Kopie (19.12) — toutes les concept:v2_* éteintes ; le paquet rallume.
  return process.env.VISUEL_IST_OHNE_V2 ? Object.fromEntries(Object.entries(c).filter(([k]) => !k.startsWith("concept:v2_"))) : c; })();
const OHNE = /^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_zeile\.|eigen_lesen|eigen_eintrag)/;
const BASIS = { ...(process.env.VISUEL_IST_OHNE_V2 ? Object.fromEntries(Object.entries(welt0).filter(([k]) => !k.startsWith("concept:v2_"))) : welt0), ...Object.fromEntries(Object.entries(IST).filter(([k, v]) => (v === "an" || v === "ein") && !OHNE.test(k))) };
delete BASIS["vernetzung:wirkung_lohn_1217"];
async function karte(an) { const k = { ...BASIS }; if (an) for (const s of PAKET.schluessel) k[s] = "an";
  await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); }
async function thema(t) { // l'app lit app:ui (applyUi : theme « dunkel » → data-theme=dark)
  const r = (await db.query("select value from public.app_state where key = 'app:ui'")).rows[0];
  const u = { ...(r ? JSON.parse(r.value) : {}), theme: t === "dunkel" ? "dunkel" : "hell" };
  await db.query(`insert into public.app_state (key, value, version) values ('app:ui', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify(u)]); }

const SCHIRME_BUERO = [
  { id: "lage", pfad: "/lage" }, { id: "plan", pfad: "/plan" }, { id: "cockpit", pfad: "/cockpit" }, { id: "fuel", pfad: "/fuel" },
  { id: "tagesberichte_team", pfad: "/tagesberichte_team" },
  { id: "lage>Simulation", pfad: "/lage", geste: '[data-geste="v2l-modus"][data-modus="simulation"]' },
  { id: "lage>Festgestellt", pfad: "/lage", geste: '[data-geste="v2l-modus"][data-modus="festgestellt"]' },   // R2 R-1 : 400 au clic   // HOTFIX7 D1 : le mode Simulation de la Lage
  ...["Vergleich", "Szenarien", "Selbstständigkeit", "Ziele"].map((t) => ({ id: "zwilling_regler>" + t, pfad: "/zwilling_regler", reiter: t })),
  { id: "zwilling_regler>Ziele>Ergebniskontrolle", pfad: "/zwilling_regler", reiter: "Ziele", geste: "v2-steuerung-ergebnis" },
  { id: "mein_zwilling", pfad: "/mein_zwilling" }, { id: "mein_zwilling>Planspiel", pfad: "/mein_zwilling", geste: "planspiel-reiter-planspiel" },
];
const SCHIRME_MA = [{ id: "ma/heute", tab: "heute" }, { id: "ma/plan", tab: "plan" }];

/** Le relevé, DANS la page, limité aux zones V2. (Méthode : scripts/planspiel-1219/visuel-390.mjs, PLANSPIEL-3.) */
const KOPIE_SPUREN = [["erfunden", /erfunden/giu], ["Kopie", /(?<![\p{L}])Kopie(?![\p{L}])/gu], ["Baustelle A/B/C", /Baustelle [ABC](?![\p{L}\p{N}])/gu], ["id de la copie", /v2·36cd/gu], ["CSS sichtbar", /container-name|[.#][\w-]+\s*\{|\{[a-z-]+:[^}]*\}/gu], ["Kennung v2·", /v2·[0-9a-f]{4}/gu]];   // 19.12 : feuille de style rendue en texte (MZ) ; aucune Kennung v2· visible (R-3)
function relevePage({ mobil }) {
  const zonen = [...document.querySelectorAll("[data-anker^='v2'], [class^='v2'], [class*=' v2']")].filter((z) => !z.parentElement || !z.parentElement.closest("[data-anker^='v2'], [class^='v2'], [class*=' v2']"));
  const sichtbar = (e) => { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const anker = (e) => { const a = e.closest("[data-anker^='v2']"); return a ? a.getAttribute("data-anker") : (e.closest("[class^='v2'], [class*=' v2']") || e).className.toString().split(" ").find((c) => c.startsWith("v2")) || "v2?"; };
  const name = (e) => { let s = e.tagName.toLowerCase(); if (e.classList.length) s += "." + [...e.classList].slice(0, 3).join("."); for (const a of ["data-geste", "data-block", "data-wahl", "data-v2t-leer"]) if (e.hasAttribute(a)) { s += `[${a}=${e.getAttribute(a)}]`; break; } return s; };
  const pfad = (e) => { const t = []; let x = e; for (let i = 0; x && x !== document.body && i < 3; i++, x = x.parentElement) t.unshift(name(x)); return t.join(" > "); };
  const text = (e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 70);
  const alle = []; const raus = new Set();
  for (const z of zonen) for (const e of [z, ...z.querySelectorAll("*")]) { if (raus.has(e)) continue; raus.add(e); if (e.closest("svg") && e.tagName.toLowerCase() !== "svg") continue; if (/^(CANVAS|STYLE|SCRIPT)$/.test(e.tagName)) continue; if (sichtbar(e)) alle.push(e); }
  const gesehen0 = new Set();
  const B = []; const add = (art, e, extra = {}) => B.push({ art, anker: anker(e), wo: pfad(e), text: text(e), ...extra });
  const seite = { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, zonen: zonen.filter(sichtbar).length };
  for (const e of alle) {
    const s = getComputedStyle(e);
    if (e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1 && e.tagName !== "svg") {
      const ox = s.overflowX; const mal = ox === "hidden" || ox === "clip" ? "coupé" : ox === "auto" || ox === "scroll" ? "défile" : "déborde";
      if (s.textOverflow === "ellipsis") add("tronque", e, { mal: "ellipsis", px: e.scrollWidth - e.clientWidth });
      else if (mal !== "défile") {
        // La CAUSE : le descendant visible le plus profond qui dépasse le bord droit de e (sinon e lui-même). Un même fautif
        // fait déborder tous ses ancêtres : il n'est relevé qu'une fois (clé = le fautif).
        const re = e.getBoundingClientRect().right; let fautif = null;
        for (const d of e.querySelectorAll("*")) { if (!sichtbar(d) || d.closest("svg") && d.tagName.toLowerCase() !== "svg") continue; const rd = d.getBoundingClientRect(); if (rd.right > re + 1 && rd.width > 0) fautif = d; }
        const f = fautif || e; if (!gesehen0.has(f)) { gesehen0.add(f); add("debordement", f, { mal, px: Math.round((fautif ? f.getBoundingClientRect().right : re + e.scrollWidth - e.clientWidth) - re), cadre: name(e), breite: Math.round(f.getBoundingClientRect().width), minw: getComputedStyle(f).minWidth, ws: getComputedStyle(f).whiteSpace }); }
      }
    }
    if (s.webkitLineClamp && s.webkitLineClamp !== "none" && e.scrollHeight > e.clientHeight + 1) add("tronque", e, { mal: "line-clamp" });
    const r = e.getBoundingClientRect();
    // « hors écran » : sauf dans un cadre qui DÉFILE en largeur (overflow-x auto/scroll) — c'est du contenu à faire défiler.
    const imScroll = (() => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if (o === "auto" || o === "scroll") return true; } return false; })();
    if (!imScroll && r.right > window.innerWidth + 1 && r.left < window.innerWidth && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) add("debordement", e, { mal: "hors écran", px: Math.round(r.right - window.innerWidth) });
  }
  const traeger = alle.filter((e) => e.matches("button, a, [role=button], li, span, b, em, i, h1, h2, h3, h4, p, label") && !e.closest("button *, a *"));
  const jeEltern = new Map(); for (const e of traeger) { const p = e.parentElement; if (!jeEltern.has(p)) jeEltern.set(p, []); jeEltern.get(p).push(e); }
  for (const l of jeEltern.values()) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    // Boîtes PAR LIGNE (getClientRects) : un élément en ligne qui passe à la ligne a une boîte englobante qui couvre ses
    // voisins de la première ligne sans les toucher (faux chevauchement).
    let flaeche = 0;
    for (const a of l[i].getClientRects()) for (const b of l[j].getClientRects()) {
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 2 && h > 2) flaeche += w * h; }
    if (flaeche > 4 && getComputedStyle(l[i]).position !== "absolute" && getComputedStyle(l[j]).position !== "absolute") add("chevauchement", l[i], { mit: `${name(l[j])} « ${text(l[j]).slice(0, 30)} »`, px: Math.round(flaeche) });
  }
  // (« v2·xxxx » = la référence d'un verdict, voulue par le contrat §2 : pas un texte interne.)
  const INTERN = [/\b(undefined|null|NaN)\b/, /\[object /, /\b[a-z]+:[a-z0-9_]+_1[0-9]{3}\b/, /\b[0-9a-f]{8}-[0-9a-f]{4}-/i];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const gesehen = new Set();
  for (let n = tw.nextNode(); n; n = tw.nextNode()) { const e = n.parentElement; if (!e || !raus.has(e)) continue; const t = n.textContent.replace(/\s+/g, " ").trim(); if (!t) continue;
    for (const re of INTERN) { const m = re.exec(t); if (m && !gesehen.has(m[0] + pfad(e))) { gesehen.add(m[0] + pfad(e)); add("intern", e, { treffer: m[0] }); } } }
  const farbe = (c) => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const grund = (e) => { const st = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage && s.backgroundImage !== "none") return null; const c = farbe(s.backgroundColor); if (c && c[3] > 0) { st.push(c); if (c[3] >= 1) break; } } let r = [255, 255, 255]; if (document.documentElement.dataset.theme === "dark" && !st.length) r = [20, 20, 20]; for (const c of st.reverse()) r = [0, 1, 2].map((k) => c[k] * c[3] + r[k] * (1 - c[3])); return r; };
  for (const e of alle) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(e), fs = parseFloat(s.fontSize), fett = Number(s.fontWeight) >= 700;
    if (fs < 12) add("klein", e, { mal: "schrift", px: Math.round(fs * 10) / 10 });
    const v = farbe(s.color), g = grund(e);
    if (v && g && !e.closest("button[disabled], [aria-disabled=true]")) { const vv = [0, 1, 2].map((k) => v[k] * v[3] + g[k] * (1 - v[3])); const a = lum(vv), b = lum(g); const k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); const gross = fs >= 24 || (fett && fs >= 18.66); if (k < (gross ? 3 : 4.5)) add("kontrast", e, { k: Math.round(k * 100) / 100, soll: gross ? 3 : 4.5 }); }
  }
  if (mobil) for (const e of alle.filter((x) => x.matches("button, a[href], [role=button], input, [tabindex='0']"))) { const r = e.getBoundingClientRect(); if (r.height < 44 || r.width < 44) add("klein", e, { mal: "cible < 2,75rem", px: `${Math.round(r.width)}×${Math.round(r.height)}` }); }
  return { seite, befunde: B, text: zonen.map((z) => z.innerText || "").join("\n") };
}

async function sitzung(drole, breite, th, { messen = true } = {}) {
  const konto = KONTEN.find((k) => k.drole === drole); const istMa = drole === "mitarbeiter";
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 }, serviceWorkers: "block", colorScheme: th === "dunkel" ? "dark" : "light", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: breite <= 414 });
  const page = await ctx.newPage(); await page.clock.setFixedTime(UHR);
  const fehler = []; const konsole = []; let offen = 0; let letzte = performance.now();
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue(); if (!url.startsWith(FAKE)) return route.abort();
    offen++; letzte = performance.now(); let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    offen--; letzte = performance.now();
    if (antwort.status >= 400) fehler.push(`${antwort.status} ${r.method()} ${new URL(url).pathname.replace(/^\/(rest|auth|functions)\/v1\//, "")}`);
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body }); });
  page.on("console", (c) => { if (c.type() === "error") konsole.push(c.text().replace(/\s+/g, " ").slice(0, 160)); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e && e.message || e).slice(0, 160)));
  const ruhig = async (max = 12000) => { const bis = performance.now() + max; while (performance.now() < bis) { const boot = await page.evaluate(() => !!document.querySelector(".boot")).catch(() => true); if (!boot && offen === 0 && performance.now() - letzte > 900) return; await page.waitForTimeout(100); } };
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 60000 });
  if (!istMa) { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar, nav", { timeout: 90000 }).catch(() => {}); await ruhig(15000);
  const schirme = [];
  for (const s of istMa ? SCHIRME_MA : SCHIRME_BUERO) {
    const k0 = konsole.length, f0 = fehler.length; let griff = "";
    if (s.pfad) await page.evaluate((p) => { window.history.pushState({}, "", p); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, s.pfad).catch(() => {});
    if (s.tab) { const t = await page.evaluate((t) => { const el = document.querySelector(`[data-anker="ma-tab-${t}"]`); if (el) { el.click(); return "ok"; } return "Tab fehlt"; }, s.tab).catch(() => "Tab fehlt"); if (t !== "ok") griff = t; }
    await page.waitForTimeout(300); await ruhig();
    if (s.reiter) griff = await page.evaluate((t) => { const el = [...document.querySelectorAll("[role=tab]"), ...document.querySelectorAll("button, a")].find((x) => (x.innerText || "").trim().split("\n")[0].trim() === t); if (el) { el.click(); return "ok"; } return "Reiter fehlt"; }, s.reiter).catch(() => "Reiter fehlt");
    if (s.reiter) { await page.waitForTimeout(300); await ruhig(); }
    if (s.geste && (!griff || griff === "ok")) { griff = await page.evaluate((g) => { const el = document.querySelector(g.startsWith("[") ? g : `[data-geste="${g}"]`); if (el) { el.click(); return "ok"; } return "Geste fehlt"; }, s.geste).catch(() => "Geste fehlt"); await page.waitForTimeout(300); await ruhig(); }
    const ziel = s.pfad ? "/" + s.id.split(">")[0] : null;
    const pfadJetzt = await page.evaluate(() => location.pathname).catch(() => "?");
    const erreicht = (!ziel || pfadJetzt.startsWith(ziel)) && (!griff || griff === "ok");
    const r = messen && erreicht ? await page.evaluate(relevePage, { mobil: breite <= 414 }).catch((e) => ({ seite: {}, befunde: [{ art: "fehler", anker: "—", wo: "relevé", text: String(e).slice(0, 100) }], text: "" })) : { seite: {}, befunde: [], text: "" };
    if (process.env.VISUEL_BILD && new RegExp(process.env.VISUEL_BILD).test(s.id)) { const z = await page.$("[data-v2-tranche-vergleich], [data-v2s], section.v2e"); const ziel = `${process.env.VISUEL_BILD_DIR || "/tmp"}/${drole}-${breite}-${th}-${s.id.replace(/[^a-z0-9]+/gi, "_")}.png`; await (z || page).screenshot({ path: ziel }).catch(() => {}); }
    const textAlles = await page.evaluate(() => (document.querySelector("main") || document.body).innerText || "").catch(() => "");
    const seiteBreit = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth).catch(() => 0);
    schirme.push({ id: s.id, erreicht, griff, seiteBreit, zonen: r.seite.zonen || 0, befunde: r.befunde, text: textAlles, konsole: konsole.slice(k0), http: fehler.slice(f0) });
  }
  await browser.close();
  return schirme;
}

const lauf = { beginn: new Date().toISOString(), paket: arg("paket", "P1"), schluessel: PAKET.schluessel, profile: PROFILE, breiten: BREITEN, themen: THEMEN, zeilen: [] };
const R = []; const add = (x) => R.push(x); const info = {};
for (const drole of PROFILE) {
  await thema("hell"); await karte(false); const basis = await sitzung(drole, 390, "hell", { messen: false });
  for (const breite of BREITEN) for (const th of THEMEN) {
    await thema(th); await karte(false);
    await karte(true); const an = await sitzung(drole, breite, th);
    const p = `${drole}@${breite}/${th}`;
    an.forEach((s, i) => {
      // La page qui défile en largeur : comptée seulement si une ZONE V2 sort de la fenêtre (relevé « hors écran ») ; la
      // largeur de page seule est donnée pour information (la partie V1 peut déjà la causer).
      if (s.seiteBreit > 1 && s.befunde.some((b) => b.mal === "hors écran")) add({ profil: p, schirm: s.id, art: "debordement", anker: "page", detail: `la page défile en largeur (+${s.seiteBreit} px)` });
      // « texte < 12 px » n'est pas un critère de l'ordre (le jeton --fs-xs de l'app vaut 11 px à 1280) : compté à part, pour information.
      for (const b of s.befunde.filter((x) => x.art === "klein" && x.mal === "schrift")) info[b.anker] = (info[b.anker] || 0) + 1;
      for (const b of s.befunde.filter((x) => !(x.art === "klein" && x.mal === "schrift"))) add({ profil: p, schirm: s.id, art: b.art, anker: b.anker, detail: `${b.mal ? b.mal + " · " : ""}${b.k ? "k=" + b.k + " < " + b.soll + " · " : ""}${b.px != null ? b.px + " px · " : ""}${b.treffer ? "« " + b.treffer + " » · " : ""}${b.mit ? "avec " + b.mit + " · " : ""}${b.cadre ? "sort de " + b.cadre + " (largeur " + b.breite + " px, min-width " + b.minw + ", white-space " + b.ws + ") · " : ""}${b.wo} « ${b.text} »` });
      // Erreur de page : seulement si la base (même profil, sans le paquet) ne l'a pas déjà sur cet écran.
      for (const k of s.konsole.filter((x) => !basis[i].konsole.includes(x))) add({ profil: p, schirm: s.id, art: "erreur de page", anker: "—", detail: k });
      // HOTFIX7 (incident Kopie 19.12) : avec VISUEL_KOPIE=1, toute trace de la copie de démonstration en plus de la base est relevée.
      if (process.env.VISUEL_KOPIE) for (const [nom, re] of KOPIE_SPUREN) {
        const n = (t) => (String(t || "").match(re) || []).length, plus = n(s.text) - n(basis[i].text);
        if (plus > 0) { const m = String(s.text).replace(/\s+/g, " ").match(new RegExp(`.{0,${process.env.VISUEL_KONTEXT || 40}}(?:${re.source}).{0,30}`, "iu")); add({ profil: p, schirm: s.id, art: "Kopie sichtbar", anker: "—", detail: `${nom} +${plus} « ${m ? m[0] : ""} »` }); }
      }
      if (breite === 390 && th === "hell") { const bz = basis[i];
        for (const l of lecksZaehlen({ drole, basis: bz.text, an: s.text, maNamen: MA_NAMEN, maSelbst: MA_NAMEN[0] })) add({ profil: p, schirm: s.id, art: "fuite " + l.art, anker: "—", detail: l.detail });
        for (const h of s.http.filter((x) => !bz.http.includes(x))) add({ profil: p, schirm: s.id, art: "HTTP", anker: "—", detail: h }); }
    });
    lauf.zeilen.push({ profil: p, schirme: an.map((s) => ({ id: s.id, erreicht: s.erreicht, zonen: s.zonen, befunde: s.befunde.length })) });
    log(`${p} : ${R.filter((x) => x.profil === p).length} relevé(s)`);
  }
}
lauf.ende = new Date().toISOString(); lauf.befunde = R; lauf.info_schrift_unter_12px = info; server.close();
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(lauf, null, 1));
const md = ["| Profil | Écran | Ancre V2 | Relevé | Détail |", "|---|---|---|---|---|", ...R.map((x) => `| ${x.profil} | ${x.schirm} | ${x.anker} | ${x.art} | ${String(x.detail).replace(/\|/g, "/").slice(0, 220)} |`)].join("\n");
if (arg("md")) fs.writeFileSync(arg("md"), md + "\n");
console.log(JSON.stringify({ paket: lauf.paket, relevés: R.length, beginn: lauf.beginn, ende: lauf.ende }));
process.exit(R.length ? 1 : 0);
