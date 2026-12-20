#!/usr/bin/env node
// QUELLEN (19.12) · chasse ID / ARTEFAKT / NULL0 sur les écrans HORS V2 de la prod, dans l'APP RÉELLE (build de l'arbre),
// sur la boot-bank R33 (PGlite, migrations, monde ERFUNDEN, aucun réseau) — harnais de scripts/visuel-v2-1219/visuel.mjs.
// Carte = welt0 + toutes les clés de CLES-AN-PROD.txt (« an » ; absente = AUS).
//   node scripts/quellen-chasse/chasse.mjs --karte <CLES-AN-PROD.txt> --out <f.json hors dépôt> [--profile …] [--breiten 1280,390]
// Écrans : Mein Zwilling, Leitstand (/lage), Cockpit, Mein Zwilling › Planspiel (+ TOURNÉE de toutes les stations et histoires) ; MA :
// heute, plan. Classes : ID, ARTEFAKT, NULL0 (0 à côté d'un « nicht gelesen/gemessen », « 0 von 0 ») ; tournée Planspiel : la
// liste interdite de muster.mjs (daten.json) : strict sur les signatures sûres (décimales MÉTIER, WELT, ARTEFAKT) ; entiers, GOLD et
// OFFEN rapportés (HINWEIS), car avec une base remplie ils peuvent venir d'une vraie lecture. STRICT : code 1 si une classe rouge est vue hors ERLAUBT, une requête sort, ou une erreur JS ; 0 sinon.
// Aucun fichier de paie lu (la carte et la boot-bank : exécution seule).
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { musterAus, erlaubt } from "./muster.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const PROFILE = String(arg("profile", "chefin,master,teamleiter,einsatzleiter,verwaltung,mitarbeiter")).split(",");
const BREITEN = String(arg("breiten", "1280,390")).split(",").map(Number);
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-chasse-dist")));
const FAKE = "https://bank.supabase.co";
const log = (s) => console.error(s);
const UHR = new Date(arg("uhr", "2026-12-16T09:00:00Z"));
const PROD_AN = fs.readFileSync(arg("karte"), "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));

if (!fs.existsSync(path.join(DIST, "index.html"))) {
  log("vite build → " + DIST);
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) { log("chasse : le build porte un hôte Supabase réel ; arrêt."); process.exit(2); } }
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
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const KARTE = { ...welt0, ...Object.fromEntries(PROD_AN.map((k) => [k, "an"])) };
await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(KARTE)]);
const MA = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value).mitarbeiter.map((m) => String(m.id));
const MA_IDS = MA.filter((x) => /[a-z]/i.test(x) && x.length >= 3);

const SCHIRME_BUERO = [
  { id: "mein_zwilling", pfad: "/mein_zwilling" }, { id: "lage (Leitstand)", pfad: "/lage" }, { id: "cockpit", pfad: "/cockpit" },
  { id: "mein_zwilling>Planspiel", pfad: "/mein_zwilling", geste: "planspiel-reiter-planspiel", warte: 6000 },
];
const SCHIRME_MA = [{ id: "ma/heute", tab: "heute" }, { id: "ma/plan", tab: "plan" }, { id: "ma/zwilling", tab: "zwilling" }];

const PL_MUSTER = musterAus(process.cwd()).filter((m) => m.klasse !== "META").map((m) => ({ klasse: m.klasse, wert: m.wert, q: m.re.source, f: m.re.flags }));
// DANS L'APP la base est remplie : un ENTIER ou un nombre du registre (GOLD) peut tomber par hasard sur une vraie lecture
// (« Ist 23 Std. », un délai « 72 Std. »). Strict ici : les SIGNATURES du monde factice seulement — décimales de daten.json
// (280,5…), textes du monde (« Übungswelt »…), artefacts. Le reste est rapporté (HINWEIS). La preuve complète, chiffre par
// chiffre, est planspiel-kreuz.mjs (lecteurs VIDES : tout chiffre de daten.json y est rouge).
const istSicher = (x) => x.klasse === "WELT" || x.klasse === "ARTEFAKT" || (x.klasse === "METIER" && /,/.test(String(x.wert)));
const ESC = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const ID_RE = [/\bv2[·.:][\w-]{3,}/, /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-/i, /\b[a-z]+:[a-z0-9_]+_1[0-9]{3}\b/, /\b\w+\|\d+\|\d+\b/,
  ...(MA_IDS.length ? [new RegExp(`(^|[^\\w-])(${MA_IDS.map(ESC).join("|")})(?![\\w-])`)] : [])];
const ART = /\b(null|undefined|NaN)\b|\[object /;
const NICHT = /nicht (gelesen|gemessen|geladen|geprüft|bekannt)|noch nicht (gelesen|geladen)|keine Daten/i;
const NULL0 = /(^|[^\d,.:/-])0(?![\d,.:])(?=\s|$|[^\w])/;
function pruefen(text) {
  const z = text.split("\n").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
  const f = [];
  z.forEach((t, i) => {
    for (const re of ID_RE) { const m = re.exec(t); if (m) f.push({ k: "ID", t, treffer: m[0] }); }
    const a = ART.exec(t); if (a) f.push({ k: "ARTEFAKT", t, treffer: a[0] });
    const nah = [z[i - 1] || "", t, z[i + 1] || ""].join(" ⏎ ");
    if ((NULL0.test(t) && NICHT.test(nah)) || /\b0 von 0\b/.test(t)) f.push({ k: "NULL0", t, ctx: nah.slice(0, 220) });
  });
  return f;
}

async function sitzung(drole, breite) {
  const konto = KONTEN.find((k) => k.drole === drole); const istMa = drole === "mitarbeiter";
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: breite <= 414 });
  const page = await ctx.newPage(); await page.clock.setFixedTime(UHR);
  const konsole = []; let offen = 0; let letzte = performance.now(); const fremd = [];
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP)) return route.continue(); if (!url.startsWith(FAKE)) { fremd.push(new URL(url).host); return route.abort(); }
    offen++; letzte = performance.now(); let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    offen--; letzte = performance.now();
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body }); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e && e.message || e).slice(0, 160)));
  const ruhig = async (max = 12000) => { const bis = performance.now() + max; while (performance.now() < bis) { const boot = await page.evaluate(() => !!document.querySelector(".boot")).catch(() => true); if (!boot && offen === 0 && performance.now() - letzte > 900) return; await page.waitForTimeout(100); } };
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 60000 });
  if (!istMa) { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar, nav", { timeout: 90000 }).catch(() => {}); await ruhig(15000);
  const out = [];
  for (const s of istMa ? SCHIRME_MA : SCHIRME_BUERO) {
    const k0 = konsole.length; let griff = "ok";
    if (s.pfad) await page.evaluate((p) => { window.history.pushState({}, "", p); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, s.pfad).catch(() => {});
    if (s.tab) griff = await page.evaluate((t) => { const el = document.querySelector(`[data-anker="ma-tab-${t}"]`); if (el) { el.click(); return "ok"; } return "Tab fehlt"; }, s.tab).catch(() => "Tab fehlt");
    await page.waitForTimeout(300); await ruhig();
    if (s.geste) { griff = await page.evaluate((g) => { const el = document.querySelector(`[data-geste="${g}"]`); if (el) { el.click(); return "ok"; } return "Geste fehlt"; }, s.geste).catch(() => "Geste fehlt"); await page.waitForTimeout(s.warte || 300); await ruhig(); }
    await page.evaluate(() => { for (const d of document.querySelectorAll("main details, body details")) d.open = true; }).catch(() => {});
    if (/Planspiel/.test(s.id)) {
      const treffer = await page.evaluate(async (V) => {
        const tx = () => {   // le Planspiel seul (div.ps1215 de PlanspielTor.jsx et ses calques pl-*), jamais le cadre de l'app (menu, zoom)
          const H = document.querySelector(".ps1215"); const teile = H ? [H.innerText || ""] : [];
          for (const e of document.querySelectorAll("[class^='pl-'], [class*=' pl-']")) if (!(H && H.contains(e)) && !(e.parentElement && e.parentElement.closest("[class^='pl-'], [class*=' pl-']"))) teile.push(e.innerText || "");
          return teile.join("\n"); };
        const out = [];
        const pruef = (wo, t) => { for (const v of V) { const re = new RegExp(v.q, v.f); const m = re.exec(t); if (m) out.push({ wo, klasse: v.klasse, wert: v.wert, ctx: t.slice(Math.max(0, m.index - 80), m.index + 80).replace(/\s+/g, " ") }); } };
        const ids = (() => { try { return window.PL.ids(); } catch { return []; } })();
        for (const id of ids) { try { window.PL_SEITE.oeffne(id); } catch {} await new Promise((r) => setTimeout(r, 40)); pruef("ort:" + id, tx()); }
        const P = window.PL; const ks = ["kreis", "stunde", "tour", ...ids.filter((i) => /^prof\./.test(i)).flatMap((i) => [`profil:${i.slice(5)}`, `ausfall:${i.slice(5)}`])];   // même liste que planspiel-kreuz.mjs
        try { for (const a of (P.A.ablaeufe() || [])) if (a && a.id) ks.push(`abl:${a.id}`); } catch {}
        try { for (const g of (P.A.signale() || [])) if (g && g.typ) ks.push(`sig:${g.typ}`); } catch {}
        for (const k of ks) { try { const r = window.PL.spiel.geschichte(k); pruef("geschichte:" + k, JSON.stringify(r || "")); } catch {} }
        return { n: ids.length, out };
      }, PL_MUSTER).catch((e) => ({ n: -1, out: [], e: String(e) }));
      out.push({ id: s.id + ">tour", griff: treffer.n > 0 ? "ok" : "PL fehlt", pfad: "", zeilen: treffer.n,
        funde: treffer.out.map((x) => ({ k: istSicher(x) ? "FAKE:" + x.klasse : "HINWEIS:" + x.klasse, klasse: x.klasse, t: x.ctx, text: x.ctx, treffer: `${x.wert} @ ${x.wo}` })), konsole: [] });
    }
    await page.waitForTimeout(200);
    const text = await page.evaluate(() => (document.querySelector("main") || document.body).innerText || "").catch(() => "");
    const attr = await page.evaluate(() => [...document.querySelectorAll("main [title], main [aria-label]")].map((e) => e.getAttribute("title") || e.getAttribute("aria-label")).filter(Boolean).join("\n")).catch(() => "");
    const pfadJetzt = await page.evaluate(() => location.pathname).catch(() => "?");
    out.push({ id: s.id, griff, pfad: pfadJetzt, zeilen: text.split("\n").filter((x) => x.trim()).length, funde: [...pruefen(text), ...pruefen(attr).map((f) => ({ ...f, attr: true }))], konsole: konsole.slice(k0) });
  }
  await browser.close();
  return { drole, breite, fremd: [...new Set(fremd)], schirme: out };
}

const ERG = [];
for (const b of BREITEN) for (const p of PROFILE) { log(`${p} · ${b}`); try { ERG.push(await sitzung(p, b)); } catch (e) { ERG.push({ drole: p, breite: b, fehler: String(e).slice(0, 300) }); } }
// cas ARBITRÉS (COORD 19.12) : compteurs du Leitstand sur une période LUE (« … nichts in diesem Zeitraum » ; « Ursache nicht gemessen » est un libellé)
const ERLAUBT_NULL0 = [/Verschwunden, Ursache nicht gemessen|Angenommen und erledigt|Mit Entscheidung geschlossen/];
const rot = [];
for (const s of ERG) {
  if (s.fehler) { rot.push(`${s.drole}@${s.breite} : banc ${s.fehler}`); continue; }
  for (const h of s.fremd) rot.push(`${s.drole}@${s.breite} : requête vers ${h}`);
  for (const x of s.schirme) {
    for (const k of x.konsole) rot.push(`${s.drole}@${s.breite} ${x.id} : ${k}`);
    for (const f of x.funde) {
      if (f.k.startsWith("HINWEIS:")) continue;
      if (f.k === "NULL0" && ERLAUBT_NULL0.some((re) => re.test(f.ctx || ""))) { f.erlaubt = true; continue; }
      if (f.k.startsWith("FAKE:") && erlaubt(f)) { f.erlaubt = true; continue; }
      rot.push(`${s.drole}@${s.breite} ${x.id} [${f.k}] « ${String(f.t).slice(0, 120)} »${f.treffer ? ` (${f.treffer})` : ""}`);
    }
  }
}
fs.writeFileSync(arg("out", "/tmp/chasse.json"), JSON.stringify({ karte: PROD_AN.length, uhr: UHR, rot, ERG }, null, 1));
console.log(rot.length ? `ROUGE (${rot.length}) :\n` + [...new Set(rot)].join("\n") : "VERT");
server.close(); process.exit(rot.length ? 1 : 0);
