#!/usr/bin/env node
// ============================================================
//  RECETTE-AN · COMPTE 1 (18.12.2026, ordre COORD « RECETTE-AN COMPTE 1 »).
//
//  Avant que la coordination allume en prod : TOUTES les clés de la pose m (docs/plan-1217/allumage-pose-m.md,
//  sauf §12 pont) et du groupe B de allumage-pose-l-reste.md (B.1–B.18) passent AN ENSEMBLE, dans Chromium,
//  sur le double PGlite de la boot-bank R33 (toutes les migrations, RLS par compte, aucun réseau).
//
//  Pour les 16 profils BUERO + un Mitarbeiter, à 390 et 1280 de large :
//    ① BASE (prod d'aujourd'hui : relevé ist-prod + clés déjà allumées) — référence de chaque écran ;
//    ② les 31 clés AN — chaque écran V2 et le Planspiel s'ouvrent, sans erreur console ni réponse 4xx/5xx
//       nouvelle ; fuites = 0 (noms : le MA ne voit aucun autre nom, ni le sien — « Du » ; aucun montant de paie ;
//       absence = « abwesend » seulement, jamais le motif ; aucune ville pour un MA ; aucun montant pour un profil
//       hors Geld) ;
//    ③ retour à la BASE — chaque écran rend le MÊME HTML qu'en ① (octet pour octet).
//  Une fuite est comptée quand un mot interdit apparaît PLUS souvent en ② qu'en ① sur le même écran (la partie V1
//  de l'écran, inchangée, ne compte pas). Le témoin du lieu de vie (WOHNORT_ZEUGE) ne doit apparaître nulle part.
//
//    node scripts/recette-an-c1-1218/recette.mjs [--rollen master,mitarbeiter] [--breiten 390,1280]
//        [--json <fichier>] [--md <fichier>] [--neu-bauen] [--dist <dir>]
//  Sortie 0 si aucun défaut, 1 sinon. Les données sont ERFUNDEN (demoData + témoins) : aucun nom réel.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { SCHLUESSEL_AN, BASIS_AN } from "./schluessel.mjs";
import { lecksZaehlen, GELD_PROFILE_RECETTE, WOHNORT_ZEUGE } from "./lecks.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const ROOT = process.cwd();
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-recette-dist")));
const FAKE = "https://bank.supabase.co";
const ROLLEN = String(arg("rollen", KONTEN.map((k) => k.drole).join(","))).split(",").filter(Boolean);
const BREITEN = String(arg("breiten", "390,1280")).split(",").map(Number);
const log = (s) => console.error(s);
// --nur k1,k2 : pour isoler un défaut, seules ces clés passent AN (le reste de la recette est identique).
const NUR = arg("nur") ? String(arg("nur")).split(",").filter(Boolean) : null;
// TERRAIN 19.12 (verdict CSS des clés terrain) : --plus = clés AN EN PLUS de la liste ; --schemen hell,dunkel (le thème de
// l'appareil, josan:anzeige.theme, + prefers-color-scheme) ; --nur-an = passage CSS seul (une session AN par profil, pas de
// base : console/HTTP/fuites/AUS restent au passage complet).
const PLUS = arg("plus") ? String(arg("plus")).split(",").filter(Boolean) : [];
const SCHEMEN = String(arg("schemen", "hell")).split(",").filter(Boolean);
const NUR_AN = flag("nur-an");

// --- build (faux hôtes ; jamais une clé réelle) ---
if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  log("vite build → " + DIST);
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) { log("recette : le build porte un hôte Supabase réel — refaire avec --neu-bauen ; arrêt."); process.exit(2); } }

// --- serveur statique (SPA) ---
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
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

// --- la welt : boot-bank + témoins ---
const { db } = await weltBauen({ log: (s) => log("[welt] " + s), lesetuer: LESETUER_STAGING });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
{ // témoin du lieu de vie : chaque Mitarbeiter porte un « wohnort » inventé, qui ne doit apparaître nulle part.
  const r = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
  const sd = JSON.parse(r.value);
  sd.mitarbeiter = sd.mitarbeiter.map((m) => ({ ...m, wohnort: WOHNORT_ZEUGE, adresse: "Zeugenweg 9, 99999 " + WOHNORT_ZEUGE }));
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'app:stammdaten'", [JSON.stringify(sd)]);
}
// Une RPC « stable »/« immutable » ne peut pas écrire : seules les « volatile » (et les verbes REST d'écriture) comptent.
const VOLATIL = new Set((await db.query(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.provolatile = 'v'`)).rows.map((r) => r.proname));
const MA_NAMEN = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value).mitarbeiter.map((m) => ({ id: String(m.id), name: String(m.name) }));
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const BASIS = { ...welt0, ...BASIS_AN };
async function karteSetzen(an) {
  const k = { ...BASIS };
  if (an) for (const s of [...(NUR || SCHLUESSEL_AN), ...PLUS]) k[s] = "an";
  await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]);
}

// --- les écrans ---
const ZR_REITER = ["Vergleich", "Szenarien", "Selbstständigkeit"];
const SCHIRME_BUERO = [
  { id: "lage", pfad: "/lage" }, { id: "plan", pfad: "/plan" }, { id: "cockpit", pfad: "/cockpit" }, { id: "fuel", pfad: "/fuel" },
  { id: "tagesberichte_team", pfad: "/tagesberichte_team" },
  ...ZR_REITER.map((t) => ({ id: "zwilling_regler>" + t, pfad: "/zwilling_regler", reiter: t })),
  // Ergebniskontrolle : l'accueil « Zwilling-Steuerung » (onglet Ziele), choix « Ergebniskontrolle » (geste v2-steuerung-ergebnis).
  { id: "zwilling_regler>Ziele>Ergebniskontrolle", pfad: "/zwilling_regler", reiter: "Ziele", geste: "v2-steuerung-ergebnis" },   // les onglets [role=tab] d'abord (sinon « Ziele » viserait le menu /ziele),
  { id: "mein_zwilling", pfad: "/mein_zwilling" },
  { id: "mein_zwilling>Planspiel", pfad: "/mein_zwilling", geste: "planspiel-reiter-planspiel" },
];
const SCHIRME_MA = [{ id: "ma/heute", tab: "heute" }, { id: "ma/plan", tab: "plan" }];
// L'heure du navigateur est FIGÉE (même instant pour les trois passages) : « Stand hh:mm Uhr » ne doit pas faire une différence.
const UHR = new Date(arg("uhr", new Date().toISOString().slice(0, 10) + "T09:00:00Z"));

async function sitzung(drole, breite, schema = "hell") {
  const konto = KONTEN.find((k) => k.drole === drole);
  if (!konto) throw new Error("Rolle unbekannt: " + drole);
  const istMa = drole === "mitarbeiter";
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, serviceWorkers: "block", colorScheme: schema === "dunkel" ? "dark" : "light" });
  await ctx.addInitScript((t) => { try { const k = "josan:anzeige"; const v = JSON.parse(localStorage.getItem(k) || "{}"); v.theme = t; localStorage.setItem(k, JSON.stringify(v)); } catch { /* sans stockage */ } }, schema === "dunkel" ? "dunkel" : "hell");
  const page = await ctx.newPage();
  await page.clock.setFixedTime(UHR);
  const fehler = []; const konsole = []; const fremd = []; const schreib = [];
  let offen = 0; let letzte = performance.now();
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
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 80)); return route.abort(); }
    offen++; letzte = performance.now();
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    offen--; letzte = performance.now();
    const rpc = (/\/rest\/v1\/rpc\/([^/?]+)/.exec(url) || [])[1];
    if (r.method() !== "GET" && r.method() !== "HEAD" && antwort.status < 300 && !/\/auth\/v1\//.test(url) && (!rpc || VOLATIL.has(rpc))) { const u = new URL(url); let k = ""; try { const b = JSON.parse(r.postData() || "null"); const z = Array.isArray(b) ? b[0] : b; k = z ? String(z.key || z.p_key || "") : ""; } catch { /* corps non JSON */ } schreib.push(`${r.method()} ${u.pathname.replace(/^\/rest\/v1\//, "")}${k ? "[" + k.slice(0, 60) + "]" : ""}`); }
    if (antwort.status >= 400) { const u = new URL(url); fehler.push(`${antwort.status} ${r.method()} ${u.pathname.replace(/^\/(rest|auth|functions)\/v1\//, "")}${/key=(eq|in)\./.test(u.search) ? "?" + decodeURIComponent(/key=(?:eq|in)\.([^&]+)/.exec(u.search)[1]).slice(0, 50) : ""}`); }
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  page.on("console", (c) => { if (c.type() === "error") konsole.push(c.text().replace(/\s+/g, " ").slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e && e.message || e).slice(0, 200)));
  const ruhig = async (max = 10000) => { const bis = performance.now() + max;
    while (performance.now() < bis) { const boot = await page.evaluate(() => !!document.querySelector(".boot")).catch(() => true);
      if (!boot && offen === 0 && performance.now() - letzte > 900) return true; await page.waitForTimeout(100); } return false; };
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  if (!istMa) { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar, nav", { timeout: 90000 }).catch(() => {});
  await ruhig(15000);
  const schirme = [];
  for (const s of istMa ? SCHIRME_MA : SCHIRME_BUERO) {
    const k0 = konsole.length, f0 = fehler.length, s0 = schreib.length;
    let griff = "";
    // Navigation DANS l'app (Retour/Avance du navigateur : App.jsx relit l'adresse sur popstate) ; le MA : sa barre d'onglets.
    if (s.pfad) await page.evaluate((p) => { window.history.pushState({}, "", p); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, s.pfad).catch(() => {});
    if (s.tab) { const t = await page.evaluate((t) => { const el = document.querySelector(`[data-anker="ma-tab-${t}"]`); if (el) { el.click(); return "ok"; } return "Tab fehlt"; }, s.tab).catch(() => "Tab fehlt"); if (t !== "ok") griff = t; }
    await page.waitForTimeout(300); await ruhig(15000);
    if (s.reiter) griff = await page.evaluate((t) => { const el = [...document.querySelectorAll("[role=tab]"), ...document.querySelectorAll("button, a")].find((x) => (x.innerText || "").trim().split("\n")[0].trim() === t); if (el) { el.click(); return "ok"; } return "Reiter fehlt"; }, s.reiter).catch(() => "Reiter fehlt");
    if (s.reiter && s.geste) { await page.waitForTimeout(300); await ruhig(15000); }
    if (s.geste && (!griff || griff === "ok")) griff = await page.evaluate((g) => { const el = document.querySelector(`[data-geste="${g}"]`); if (el) { el.click(); return "ok"; }
      // Diagnostic : le bouton voisin désactivé (lien présent mais indisponible) et sa raison, sinon rien.
      const z = document.querySelector("[data-ziel-anker]"); return "Geste fehlt" + (z ? ` (Knopf ${z.disabled ? "gesperrt" : "da"} : ${(z.parentElement && z.parentElement.innerText || "").replace(/\s+/g, " ").slice(0, 120)})` : document.querySelector("[data-wahl]") ? " (Steuerung da, kein Link)" : " (keine Steuerung)"); }, s.geste).catch(() => "Geste fehlt");
    if (s.reiter || s.geste) { await page.waitForTimeout(300); await ruhig(15000); }
    // TERRAIN 19.12 (Mängel UTC « Basis instabil » / cx 236.0 ≠ 237.1 : ville Planspiel animée) : on attend la FIN de
    // l'animation avant la capture — le même innerHTML sur 3 relevés à 400 ms d'écart (12 s au plus). Un écran qui bouge
    // encore au bout du délai est noté « stabil: false » (défaut de mesure, jamais un défaut de clé).
    const stabil = await (async () => { let vor = null, gleich = 0; const bis = performance.now() + 12000;
      while (performance.now() < bis) { const h = await page.evaluate(() => (document.querySelector("main") || document.body).innerHTML.replace(/_r_[0-9a-z]+_/g, "_r_")).catch(() => null);
        if (h !== null && h === vor) { if (++gleich >= 2) return true; } else gleich = 0; vor = h; await page.waitForTimeout(400); } return false; })();
    const z = await page.evaluate(() => {
      const wurzel = document.querySelector("main") || document.body;
      // Les attributs de temps de vie (style d'animation, horodatage de rendu) ne sont pas retirés : on compare le DOM tel quel.
      // Seule neutralisation : les identifiants React useId (« _r_7_ ») dépendent de l'ordre de montage entre deux sessions,
      // pas du contenu ; ils sont ramenés à « _r_ » (et rien d'autre n'est touché).
      // TERRAIN 19.12 · débordements : un élément V2 qui sort de l'écran, ou dont le contenu sort de sa boîte (overflow visible),
      // hors d'un cadre qui défile/coupe. Repère : le data-anker le plus proche. Plus le débordement de la page entière.
      const W = window.innerWidth; const css = []; const vu = new Set();
      const rahmen = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== "visible") return { p, rollt: o === "auto" || o === "scroll" }; } return null; };
      const name = (el) => el.tagName.toLowerCase() + [...el.classList].slice(0, 2).map((c) => "." + c).join("");
      let chips = 0;
      for (const el of document.querySelectorAll(".v2e, .v2e *, .v2t, .v2t *, [data-anker^='v2'], [data-anker^='v2'] *")) {
        if (!el.getClientRects().length) continue; const r = el.getBoundingClientRect(); if (!r.width) continue;
        if (el.classList.contains("v2e-chip")) chips++;
        const f = rahmen(el); if (f && f.rollt) continue;   // un cadre qui défile : voulu
        const box = f ? f.p.getBoundingClientRect() : { left: 0, right: W };
        const raus = Math.max(r.right - Math.min(box.right, W), Math.max(box.left, 0) - r.left);
        const innen = getComputedStyle(el).overflowX === "visible" && el.clientWidth > 0 ? el.scrollWidth - el.clientWidth : 0;
        const px = Math.round(Math.max(raus, innen)); if (px <= 1) continue;
        const a = el.closest("[data-anker]"); const d = name(el) + " @" + (a ? a.getAttribute("data-anker") : "?") + (raus > 1 ? (f ? " (abgeschnitten)" : " (aus dem Bild)") : " (Inhalt > Kasten)");
        if (!vu.has(d)) { vu.add(d); css.push({ d, px }); }
      }
      const seite = document.documentElement.scrollWidth - W; if (seite > 1) css.push({ d: "Seite (waagrechtes Scrollen)", px: seite });
      const terrain = [...new Set([...document.querySelectorAll("[data-anker^='v2.terrain']")].filter((x) => x.getClientRects().length).map((x) => x.getAttribute("data-anker")))];
      return { terrain, chips, thema: document.documentElement.dataset.theme || "", css: css.slice(0, 30), pfad: location.pathname, text: (wurzel.innerText || ""), html: wurzel.innerHTML.replace(/_r_[0-9a-z]+_/g, "_r_"), verweigert: /Diese Seite gibt es nicht|keinen Zugriff|nicht freigegeben/i.test(document.body.innerText || "") };
    }).catch((e) => ({ pfad: "?", text: "", html: "", fehler: String(e).slice(0, 120) }));
    schirme.push({ id: s.id, griff, stabil, ...z, konsole: konsole.slice(k0), http: fehler.slice(f0), schreib: schreib.slice(s0) });
  }
  await browser.close();
  return { boot: { fremd: fremd.length }, schirme, schreib };
}

// --- les trois passages ---
const lauf = { beginn: new Date().toISOString(), tz: process.env.TZ || "(lokal)", schluessel: [...(NUR || SCHLUESSEL_AN), ...PLUS], schemen: SCHEMEN, nur_an: NUR_AN, rollen: ROLLEN, breiten: BREITEN, ergebnisse: [] };
const maSelbst = MA_NAMEN[0];   // le compte MA = premier Mitarbeiter (welt.mjs)
const maeng = [];
/** La clé que vise un débordement (repère du data-anker / de la classe) ; « * » sinon. */
const cssSchluessel = (d) => (/@v2\.terrain\.leitung/.test(d) ? "concept:v2_ecran_terrain_1217 · fix:v2_leitung_kennung_1219" : /@v2\.terrain/.test(d) || /\.v2t/.test(d) ? "concept:v2_ecran_terrain_1217" : /v2e-chip|v2e-kopie/.test(d) ? "concept:v2_echte_daten_1217" : "*");
/** HOTFIX7 (19.12) : les traces de la Kopie de démonstration — « erfunden », « Kopie », « Baustelle A/B/C », un id v2·xxxx. */
const KOPIE_SPUR = /[Ee][Rr][Ff][Uu][Nn][Dd][Ee][Nn]|(?<![\p{L}])(?:Kopie|KOPIE)(?![\p{L}])|(?:Baustellen?|BAUSTELLEN?) [ABC](?![\p{L}\d])|v2·36cd/gu;   // insensible à la casse : « (ERFUNDEN) » en capitales (text-transform) ; « Übung » légitime retiré (COORD 05:17Z)
const kopieSpuren = (t) => [...String(t || "").matchAll(KOPIE_SPUR)].map((m) => String(t).slice(Math.max(0, m.index - 50), m.index + m[0].length + 50).replace(/\s+/g, " "));
const mangel = (schluessel, profil, schirm, art, detail) => maeng.push({ schluessel, profil, schirm, art, detail: String(detail).slice(0, 240) });
for (const drole of ROLLEN) for (const breite of BREITEN) for (const schema of SCHEMEN) {
  const t0 = performance.now();
  // Aufwärmen : un premier passage jeté (premier démarrage du compte : toasts « une fois », annuaire) — la base est le 2e.
  if (NUR_AN) { await karteSetzen(true); const b = await sitzung(drole, breite, schema); const profil = `${drole}@${breite}${schema === "dunkel" ? "·dunkel" : ""}`;
    for (const B of b.schirme) { for (const c of B.css || []) mangel(cssSchluessel(c.d), profil, B.id, "CSS", `${c.d} +${c.px}px`); for (const k of kopieSpuren(B.text)) mangel("concept:v2_echte_daten_1217", profil, B.id, "Kopie-Spur", k); }
    lauf.ergebnisse.push({ profil, ms: Math.round(performance.now() - t0), schirme: b.schirme.map((x) => ({ id: x.id, pfad: x.pfad, griff: x.griff, stabil: x.stabil, thema: x.thema, chips: x.chips, terrain: x.terrain, css: x.css })) });
    log(`${profil} : ${Math.round(performance.now() - t0)} ms, ${maeng.filter((m) => m.profil === profil).length} Mängel`); continue; }
  await karteSetzen(false); const w = await sitzung(drole, breite, schema);   // Aufwärmen = aussi une 2e base : un écran qui diffère entre
  const a = await sitzung(drole, breite, schema);                              // les deux bases est INSTABLE (rendu tardif), pas un défaut de clé.
  await karteSetzen(true); const b = await sitzung(drole, breite, schema);
  await karteSetzen(false); const c = await sitzung(drole, breite, schema);
  const profil = `${drole}@${breite}${schema === "dunkel" ? "·dunkel" : ""}`;
  for (let i = 0; i < b.schirme.length; i++) {
    const A = a.schirme[i], B = b.schirme[i], C = c.schirme[i];
    if (B.griff && B.griff !== "ok" && (!A.griff || A.griff === "ok")) mangel("*", profil, B.id, "öffnet nicht", B.griff);
    const neuK = B.konsole.filter((x) => !A.konsole.includes(x));
    for (const x of neuK) mangel("*", profil, B.id, "Konsole", x);
    const neuH = B.http.filter((x) => !A.http.includes(x));
    for (const x of neuH) mangel("*", profil, B.id, "HTTP", x);
    for (const l of lecksZaehlen({ drole, basis: A.text, an: B.text, maNamen: MA_NAMEN, maSelbst })) mangel("*", profil, B.id, "Leck " + l.art, l.detail);
    const cssA = new Set((A.css || []).map((c) => c.d)); for (const c of B.css || []) if (!cssA.has(c.d)) mangel(cssSchluessel(c.d), profil, B.id, "CSS", `${c.d} +${c.px}px`);
    const instabil = w.schirme[i].html !== A.html;
    if (A.html !== C.html && instabil) mangel("—", profil, B.id, "Basis instabil", `les deux bases diffèrent déjà (rendu tardif) : comparaison AUS non probante · ruhig ${[w.schirme[i], A, C].map((x) => (x.stabil ? "ja" : "nein")).join("/")}`);
    else if (A.html !== C.html) {
      let j = 0; while (j < A.html.length && A.html[j] === C.html[j]) j++;
      mangel("*", profil, B.id, "AUS ≠ Basis", `HTML ${A.html.length}→${C.html.length} Bytes, erste Abweichung bei ${j}: «${A.html.slice(Math.max(0, j - 40), j + 60)}» / «${C.html.slice(Math.max(0, j - 40), j + 60)}»`);
    }
  }
  const neuS = b.schreib.filter((x) => !a.schreib.includes(x));
  for (const x of [...new Set(neuS)]) mangel("*", profil, "(Sitzung)", "schreibt bei AN", x);
  if (b.boot.fremd) mangel("*", profil, "boot", "fremde Adresse", b.boot.fremd + " abgebrochen");
  const zeile = { profil, ms: Math.round(performance.now() - t0), schirme: b.schirme.map((s, i) => ({ id: s.id, pfad: s.pfad, pfad_basis: a.schirme[i].pfad, griff: s.griff, griff_basis: a.schirme[i].griff, v2_sichtbar: s.text !== a.schirme[i].text, verweigert: s.verweigert, zeichen_basis: a.schirme[i].text.length, zeichen_an: s.text.length, konsole_an: s.konsole.length, http_an: s.http.length, aus_gleich: a.schirme[i].html === c.schirme[i].html })) };
  if (arg("texte")) { fs.mkdirSync(arg("texte"), { recursive: true }); for (let i = 0; i < b.schirme.length; i++) for (const [n, x] of [["basis", a], ["an", b]]) fs.writeFileSync(path.join(arg("texte"), `${profil}_${b.schirme[i].id.replace(/[^\w.-]+/g, "_")}_${n}.txt`), x.schirme[i].text); }   // --texte <dir> : les textes, pour une preuve
  zeile.terrain = b.schirme.map((x) => ({ id: x.id, terrain: x.terrain, thema: x.thema }));
  lauf.ergebnisse.push(zeile);
  log(`${profil} : ${zeile.ms} ms, ${maeng.filter((m) => m.profil === profil).length} Mängel`);
}
lauf.ende = new Date().toISOString();
lauf.maengel = maeng;
server.close();
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(lauf, null, 1));
const md = ["| Schlüssel | Profil | Schirm | Art | Detail |", "|---|---|---|---|---|", ...maeng.map((m) => `| ${m.schluessel} | ${m.profil} | ${m.schirm} | ${m.art} | ${m.detail.replace(/\|/g, "/").replace(/\n/g, " ")} |`)].join("\n");
if (arg("md")) fs.writeFileSync(arg("md"), md + "\n");
console.log(JSON.stringify({ tz: lauf.tz, profile: lauf.ergebnisse.length, maengel: maeng.length, beginn: lauf.beginn, ende: lauf.ende }));
process.exit(maeng.length ? 1 : 0);
