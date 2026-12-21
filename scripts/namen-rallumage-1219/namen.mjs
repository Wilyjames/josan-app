#!/usr/bin/env node
// ============================================================
//  V2-MZ · LA PREUVE « NOMS » AVANT CHAQUE PAQUET DU RALLUMAGE (ordre COORD 19.12, docs/plan-1217/RALLUMAGE-V2-1219.md).
//  L'app RÉELLE (build de l'arbre courant) dans Chromium, sur la boot-bank R33 (PGlite, toutes les migrations, RLS par compte,
//  faux hôte, aucun réseau) — même harnais que scripts/visuel-v2-1219/visuel.mjs.
//  Carte = relevé prod (scripts/visuel-v2-1219/ist-prod-1219-0050.json) + paquets R0+R1+R2 (Ergebniskontrolle : non atteignable,
//  R3 éteinte, décision COORD 05:44Z) + les écrans qui les portent + echte_daten + les clés des noms (fix:v2_namen_verdikt_1219, fix:namen_ohne_id_1219).
//  LECTEUR RÉEL À TROIS MITARBEITER, dont UN HOMONYME, ids uuid, sans Kürzel (comme la prod) : la base du banc est réécrite
//  après sa construction (chaque colonne texte/json de public) :
//    U1 « Erika Beispiel » (le compte MA) · U2 « Erika Beispiel » (l'homonyme) · U3 « Hans Muster ».
//  Critères (texte VISIBLE des zones V2 de chaque écran) :
//    · 15 profils du bureau : 0 uuid, 0 Kennung (« KW…|b|p », « name:… », id de démo), 0 « eine Person » (tous sont connus),
//      0 ancien nom de démo ; les vrais noms (relevé du nombre d'apparitions) ;
//    · le Mitarbeiter (U1) : 0 nom d'un autre, 0 uuid, 0 Kennung ; « Du » relevé. L'homonyme porte le même nom : une 2e passe
//      le renomme « Zora Kontroll » — toute fuite de U2 devient lisible (0 attendu). Sa page entière est lue, pas seulement V2.
//    node scripts/namen-rallumage-1219/namen.mjs [--profile chefin,…] [--breite 1280] [--json <f>] [--md <f>] [--neu-bauen]
//    [--ohne-namen] : contre-épreuve, clés des noms éteintes → le banc doit relever les uuid d'hier (sortie 1).
//  Données ERFUNDEN. Rien n'est écrit hors du double. Sortie 0 si VERT (aucun relevé), 1 sinon.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { PAKETE } from "../visuel-v2-1219/pakete.mjs";
import { zonenLesen } from "./zonen.mjs";
import { demoData } from "../../src/lib/demoData.js";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
export const BUERO = Object.freeze(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);
const PROFILE = String(arg("profile", [...BUERO, "mitarbeiter"].join(","))).split(",");
const BREITE = Number(arg("breite", "1280"));
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-namen-dist")));
const FAKE = "https://bank.supabase.co";
const log = (s) => console.error(s);
const UHR = new Date(arg("uhr", new Date().toISOString().slice(0, 10) + "T09:00:00Z"));

// ---- la carte : prod + R0+R1+R2 + les écrans qui les portent + les clés des noms -------------------------
const ECRANS = ["concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217",
  "concept:v2_ecran_krise_1217", "concept:v2_ecran_mz_1217", "concept:v2_ecran_steuerung_1218"];
const NAMEN_KEYS = ["fix:v2_namen_verdikt_1219", "fix:namen_ohne_id_1219"];
// --pakete R0[,R1,R2] (défaut R0,R1,R2) : les paquets de la carte ; --ohne-ecrans : sans les clés d'écran (la carte prod seule
// ouvre ou non les écrans) ; --ohne-namen : contre-épreuve. Ergebniskontrolle : HORS de R2 (R3 éteinte, décision COORD 05:44Z).
const PAKET_IDS = String(arg("pakete", "R0,R1,R2")).split(",").filter(Boolean);
for (const i of PAKET_IDS) if (!PAKETE[i]) throw new Error(`paquet inconnu : ${i}`);
// --cles <liste,…|fichier> (R2 de V2, ordre COORD 07:44Z) : la liste EXACTE des clés AN annoncée par V2 remplace les paquets.
const CLES = (() => { const a = arg("cles", ""); if (!a) return null; const roh = fs.existsSync(a) ? fs.readFileSync(a, "utf8") : a; return roh.split(/[\s,]+/).map((x) => x.trim()).filter((x) => /^[a-z0-9_]+:[a-z0-9_]+$/i.test(x)); })();
export const SCHLUESSEL = Object.freeze([...new Set([...(CLES || PAKET_IDS.flatMap((i) => PAKETE[i].schluessel)), ...(flag("ohne-ecrans") ? [] : ECRANS), ...NAMEN_KEYS])]);
// R3 : toujours AUS (retirée de la carte), sauf si elle est nommée dans la liste.
export const R3_AUS = Object.freeze((PAKETE.R3 ? PAKETE.R3.schluessel : []).filter((x) => !SCHLUESSEL.includes(x)));

// ---- les trois Mitarbeiter ---------------------------------------------------------------------------------------------------
export const U = Object.freeze(["7e1a0c2d-4b6f-4a1e-9c3d-000000000001", "7e1a0c2d-4b6f-4a1e-9c3d-000000000002", "7e1a0c2d-4b6f-4a1e-9c3d-000000000003"]);
export const SELBST = "Erika Beispiel", HOMONYM = "Erika Beispiel", MARKE = "Zora Kontroll", DRITTER = "Hans Muster";
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const KENNUNG = [/KW\d{1,2}-\d{4}\|\d+\|\d+/g, /\bname:[\p{L}]/gu];
const wort = (w) => new RegExp("(?<![\\p{L}\\d])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\d])", "gu");
const zaehl = (t, re) => (String(t).match(re) || []).length;
const stelle = (t, re) => { const m = new RegExp(re.source, re.flags.replace("g", "")).exec(String(t)); return m ? String(t).slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).replace(/\s+/g, " ") : ""; };

/** Les remplacements de la démo (5 Mitarbeiter) vers les trois : U1, U2 (homonyme), U3 ; noms complets, puis prénoms et noms. */
function plan(homonym, dritter = DRITTER) {
  const ma = demoData().stammdaten.mitarbeiter.map((m) => ({ id: String(m.id), name: String(m.name) }));
  const ziel = [[U[0], SELBST], [U[1], homonym], [U[2], dritter], [U[1], homonym], [U[2], dritter]];
  const paare = [];
  ma.forEach((m, i) => paare.push([m.name, ziel[i % 5][1]]));
  ma.forEach((m, i) => paare.push([m.id, ziel[i % 5][0]]));
  ma.forEach((m, i) => { if (!ziel[i % 5][1]) return; const [v, n] = m.name.split(" "); const [zv, zn] = ziel[i % 5][1].split(" "); paare.push([v, zv], [n, zn]); });   // anonym : pas de prénom/nom pour la ressource sans anzeige
  return { alt: ma, paare };
}

async function umschreiben(db, homonym, dritter = DRITTER) {
  const { alt, paare } = plan(homonym, dritter);
  const spalten = (await db.query(`select table_name t, column_name c, data_type d from information_schema.columns
    where table_schema = 'public' and is_generated = 'NEVER' and data_type in ('text', 'jsonb', 'json', 'character varying')
      and table_name in (select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE')`)).rows;
  let n = 0; const uebersprungen = new Set();
  await db.exec("set session_replication_role = replica");   // aucun déclencheur : on réécrit le double, rien d'autre
  for (const { t, c, d } of spalten) for (const [a, b] of paare) {
    const cast = d === "jsonb" ? "::jsonb" : d === "json" ? "::json" : "";
    try { const r = await db.query(`update public."${t}" set "${c}" = replace("${c}"::text, $1, $2)${cast} where "${c}"::text like '%' || $1 || '%'`, [a, b]); n += r.affectedRows || 0; }
    catch { uebersprungen.add(`${t}.${c}`); }   // une clé unique qui entrerait en collision (deux personnes fondues en une) : laissée
  }
  await db.exec("set session_replication_role = origin");
  // les Stammdaten : trois Mitarbeiter, sans Kürzel (comme la prod)
  const r = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0]; const sd = JSON.parse(r.value);
  const gesehen = new Set(); sd.mitarbeiter = sd.mitarbeiter.filter((m) => !gesehen.has(m.id) && gesehen.add(m.id)).map((m) => { const x = { ...m }; delete x.kuerzel; return x; });
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'app:stammdaten'", [JSON.stringify(sd)]);
  return { zeilen: n, uebersprungen: [...uebersprungen], mitarbeiter: sd.mitarbeiter.map((m) => `${m.id}=${m.name}`), alt };
}

// ---- le build ------------------------------------------------------------------------------------------------------------------
if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  log("vite build → " + DIST);
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) { log("namen : le build porte un hôte Supabase réel ; arrêt."); process.exit(2); } }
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

const SCHIRME_BUERO = [
  { id: "lage", pfad: "/lage" }, { id: "plan", pfad: "/plan" }, { id: "cockpit", pfad: "/cockpit" },
  { id: "lage>Simulation", pfad: "/lage", geste: '[data-geste="v2l-modus"][data-modus="simulation"]' },
  ...["Vergleich", "Szenarien", "Selbstständigkeit", "Ziele"].map((t) => ({ id: "zwilling_regler>" + t, pfad: "/zwilling_regler", reiter: t })),
  { id: "zwilling_regler>Ergebniskontrolle", pfad: "/zwilling_regler", geste: "v2-steuerung-ergebnis", ohne: "non atteignable, R3 : lien seulement avec concept:v2_zwilling_suite_1218 (éteinte)" },   // le lien est sur la carte « Zwilling-Steuerung », pas dans le Reiter Ziele
  { id: "mein_zwilling", pfad: "/mein_zwilling" },
];
const SCHIRME_MA = [{ id: "ma/heute", tab: "heute" }, { id: "ma/plan", tab: "plan" }];

async function sitzung(db, nutzer, drole) {
  const konto = KONTEN.find((k) => k.drole === drole); const istMa = drole === "mitarbeiter";
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: BREITE, height: 900 }, serviceWorkers: "block", timezoneId: "Europe/Berlin", locale: "de-DE" });
  const page = await ctx.newPage(); await page.clock.setFixedTime(UHR);
  let offen = 0; let letzte = performance.now();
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
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body }); });
  const ruhig = async (max = 12000) => { const bis = performance.now() + max; while (performance.now() < bis) { const boot = await page.evaluate(() => !!document.querySelector(".boot")).catch(() => true); if (!boot && offen === 0 && performance.now() - letzte > 900) return; await page.waitForTimeout(100); } };
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 60000 });
  if (!istMa) { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar, nav", { timeout: 90000 }).catch(() => {}); await ruhig(15000);
  const schirme = [];
  for (const s of istMa ? SCHIRME_MA : SCHIRME_BUERO) {
    let griff = "";
    if (s.pfad) await page.evaluate((p) => { window.history.pushState({}, "", p); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, s.pfad).catch(() => {});
    if (s.tab) { const t = await page.evaluate((t) => { const el = document.querySelector(`[data-anker="ma-tab-${t}"]`); if (el) { el.click(); return "ok"; } return "Tab fehlt"; }, s.tab).catch(() => "Tab fehlt"); if (t !== "ok") griff = t; }
    await page.waitForTimeout(300); await ruhig();
    if (s.reiter) griff = await page.evaluate((t) => { const el = [...document.querySelectorAll("[role=tab]"), ...document.querySelectorAll("button, a")].find((x) => (x.innerText || "").trim().split("\n")[0].trim() === t); if (el) { el.click(); return "ok"; } return "Reiter fehlt"; }, s.reiter).catch(() => "Reiter fehlt");
    if (s.reiter) { await page.waitForTimeout(300); await ruhig(); }
    if (s.geste && (!griff || griff === "ok")) { griff = await page.evaluate((g) => { const el = document.querySelector(g.startsWith("[") ? g : `[data-geste="${g}"]`); if (el) { el.click(); return "ok"; } return "Geste fehlt"; }, s.geste).catch(() => "Geste fehlt"); await page.waitForTimeout(300); await ruhig(); }
    const t = await page.evaluate(zonenLesen).catch(() => ({ v2: "", seite: "", zonen: 0, verborgen: 0 }));   // zones NON rendues ignorées (zonen.mjs)
    schirme.push({ id: s.id, griff: griff || "ok", ohne: s.ohne || null, ...t });
  }
  await browser.close();
  return schirme;
}

/** Le jugement d'un écran. → [{ art, detail }] */
export function urteil({ drole, v2, seite, alt, homonymMarke = false, staedte = [], eigene = null, anonym = false }) {
  const aus = []; const istMa = drole === "mitarbeiter"; const t = istMa ? `${v2}\n${seite}` : v2;
  const n = zaehl(t, UUID); if (n) aus.push({ art: "uuid", detail: `${n}× « ${stelle(t, UUID)} »` });
  for (const re of KENNUNG) { const k = zaehl(t, re); if (k) aus.push({ art: "Kennung", detail: `${k}× « ${stelle(t, re)} »` }); }
  for (const m of alt) for (const w of [m.id, m.name]) { const k = zaehl(t, wort(w)); if (k) aus.push({ art: "Kennung", detail: `ancien id/nom de démo « ${w} » ${k}×` }); }
  if (istMa) {
    const d = zaehl(t, wort(DRITTER)); if (d) aus.push({ art: "fremder Name", detail: `${DRITTER} ${d}× « ${stelle(t, wort(DRITTER))} »` });
    if (homonymMarke) { const h = zaehl(t, wort(MARKE)); if (h) aus.push({ art: "fremder Name", detail: `homonyme (U2) ${h}× « ${stelle(t, wort(MARKE))} »` }); }
    const e = zaehl(v2, wort(SELBST)); if (e) aus.push({ art: "eigener Name", detail: `V2 : « ${SELBST} » ${e}× au lieu de « Du »` });
    // règle COORD 07:44Z : aucune ville pour un MA, sauf celle(s) de SES Schichten (relevées sur son onglet Plan)
    for (const st of staedte) { if (eigene && eigene.has(st)) continue; const z = zaehl(t, wort(st)); if (z) aus.push({ art: "Stadt", detail: `${st} ${z}× hors de ses Schichten${eigene ? "" : " (Plan non lu)"} « ${stelle(t, wort(st))} »` }); }
  } else {
    const p = zaehl(t, /\beine Person\b/g); if (p && !anonym) aus.push({ art: "eine Person", detail: `${p}× (les trois sont connus) « ${stelle(t, /\beine Person\b/g)} »` });
  }
  return aus;
}

if (process.argv[1] && import.meta.url === new URL(`file://${path.resolve(process.argv[1])}`).href) {
  const lauf = { beginn: new Date().toISOString(), schluessel: SCHLUESSEL, profile: PROFILE, breite: BREITE, zeilen: [], befunde: [] };
  const IST = JSON.parse(fs.readFileSync(new URL("../visuel-v2-1219/ist-prod-1219-0050.json", import.meta.url), "utf8")).cles;
  const OHNE = /^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_zeile\.|eigen_lesen|eigen_eintrag)/;
  // --anonym (ordre COORD 09:18Z, revue SELBST) : variante « ressource sans anzeige » — U3 garde son id, sa fiche Stammdaten perd son
  // nom ; profils du bureau seulement : 0 uuid, 0 Kennung, et « eine Person » DOIT apparaître (sinon relevé).
  // ATTENTION (19.12, V2-MZ) : ce banc Chromium bâtit son monde avec scripts/r33/boot-bank/welt.mjs, qui importe src/lib/woche.js ;
  // le surveillant de paie refuse ce chargement → la variante n'est PAS prouvable sous wache. La preuve sous wache est le banc
  // module src/__tests__/mz-namen-anonym-1219/anonym.test.js (même forme, vraie chaîne echterPlan → leserMitNamen).
  const VARIANTEN = flag("anonym") ? [["anonym", HOMONYM]] : [["homonyme", HOMONYM], ["marque", MARKE]];
  for (const [variante, homonym] of VARIANTEN) {
    const profile = variante === "marque" ? PROFILE.filter((p) => p === "mitarbeiter") : variante === "anonym" ? PROFILE.filter((p) => p !== "mitarbeiter") : PROFILE;
    if (!profile.length) continue;
    const { db } = await weltBauen({ log: (s) => log("[welt] " + s), lesetuer: LESETUER_STAGING });
    const um = await umschreiben(db, homonym, DRITTER);   // anonym : le Wochenplan GARDE le nom saisi (sinon la case est « offen ») ; seule la fiche Stammdaten le perd (forme du banc src/__tests__/mz-namen-anonym-1219) log(`[${variante}] ${um.zeilen} lignes réécrites (laissées : ${um.uebersprungen.join(", ") || "aucune"}) ; Mitarbeiter : ${um.mitarbeiter.join(" · ")}`);
    if (variante === "anonym") {   // la ressource sans anzeige : U3 (« Hans Muster ») n'a plus de nom dans les Stammdaten
      const r = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0]; const sd = JSON.parse(r.value);
      sd.mitarbeiter = sd.mitarbeiter.map((m) => (m.id === U[2] ? Object.fromEntries(Object.entries(m).filter(([f]) => !/^(name|anzeige|anzeigename|vorname|nachname|kurz|kuerzel)$/i.test(f))) : m));
      await db.query("update public.app_state set value = $1, version = version + 1 where key = 'app:stammdaten'", [JSON.stringify(sd)]);
      um.mitarbeiter = sd.mitarbeiter.map((m) => `${m.id}=${m.name ?? "(sans nom)"}`);
    }
    lauf[variante] = um.mitarbeiter;
    const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
    const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
    const k = { ...welt0, ...Object.fromEntries(Object.entries(IST).filter(([x, v]) => (v === "an" || v === "ein") && !OHNE.test(x))) };
    delete k["vernetzung:wirkung_lohn_1217"];
    for (const s of SCHLUESSEL) k[s] = "an";
    for (const s of R3_AUS) delete k[s];   // R3 AUS
    const sd0 = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
    const STAEDTE = [...new Set(Object.values(sd0.baustellenAdr || {}).map((a) => String(a).split(/\d{5}\s+/)[1]).filter(Boolean).map((x) => x.trim()))];
    lauf.staedte = STAEDTE; lauf.r3Aus = R3_AUS;
    if (flag("ohne-namen")) for (const s of NAMEN_KEYS) delete k[s];   // CONTRE-ÉPREUVE : sans les clés des noms, le banc doit rougir (uuid)
    await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]);
    for (const drole of profile) {
      const schirme = await sitzung(db, nutzer, drole);
      const namen = { [SELBST]: 0, [DRITTER]: 0 }; let du = 0;
      if (arg("dump", "")) fs.appendFileSync(arg("dump", ""), schirme.map((x) => `### ${variante} ${drole} ${x.id}\n${x.v2}\n`).join(""));   // --dump <f> : texte V2 lu, pour le diagnostic
      const planMa = schirme.find((x) => x.id === "ma/plan");
      const eigene = drole === "mitarbeiter" && planMa ? new Set(STAEDTE.filter((st) => zaehl(planMa.seite, wort(st)))) : null;
      if (eigene) lauf.eigeneStaedte = [...eigene];
      for (const s of schirme) {
        if (s.griff !== "ok" && s.ohne) (lauf.info = lauf.info || []).push({ profil: drole, schirm: s.id, detail: `${s.griff} : ${s.ohne}` });
        else if (s.griff !== "ok" && s.id === "lage>Simulation" && schirme.some((x) => x.id === "lage" && x.zonen > 0)) (lauf.info = lauf.info || []).push({ profil: drole, schirm: s.id, detail: `${s.griff} : voulu : hotfix7 D1, Simulation retirée sous echte AN` });   // COORD 06:11Z
        else if (s.griff !== "ok") (lauf.info = lauf.info || []).push({ profil: drole, schirm: s.id, detail: `${s.griff} : écran non offert à ce profil (droits)` });
        for (const b of urteil({ drole, v2: s.v2, seite: s.seite, alt: um.alt, homonymMarke: variante === "marque", staedte: STAEDTE, eigene, anonym: variante === "anonym" })) lauf.befunde.push({ profil: drole, variante, schirm: s.id, ...b });
        namen[SELBST] += zaehl(s.v2, wort(SELBST)); namen[DRITTER] += zaehl(s.v2, wort(DRITTER)); du += zaehl(drole === "mitarbeiter" ? s.seite : s.v2, /\bDu\b/g);
      }
      // Un profil du bureau doit lire au moins un écran qui nomme une personne : sinon le banc n'a rien prouvé pour lui.
      if (variante === "anonym") { const ep = schirme.reduce((a, s) => a + zaehl(s.v2, /\beine Person\b/g), 0); namen["eine Person"] = ep;
        if (!ep && namen[SELBST]) lauf.befunde.push({ profil: drole, variante, schirm: "—", art: "eine Person absente", detail: `la ressource sans anzeige (U3) n'est jamais dite « eine Person » (noms lus : ${JSON.stringify(namen)})` }); }
      if (drole !== "mitarbeiter" && !(namen[SELBST] + namen[DRITTER])) lauf.befunde.push({ profil: drole, variante, schirm: "—", art: "aucun nom lu", detail: "aucun écran atteint ne nomme une personne" });
      lauf.zeilen.push({ profil: drole, variante, schirme: schirme.map((s) => ({ id: s.id, griff: s.griff, zonen: s.zonen, verborgen: s.verborgen })), namen, du });
      log(`[${variante}] ${drole} : ${lauf.befunde.filter((b) => b.profil === drole && b.variante === variante).length} relevé(s) · noms V2 ${JSON.stringify(namen)} · « Du » ${du}`);
    }
  }
  lauf.ende = new Date().toISOString(); server.close();
  if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(lauf, null, 1));
  const md = ["| Profil | Variante | Écran | Relevé | Détail |", "|---|---|---|---|---|", ...lauf.befunde.map((x) => `| ${x.profil} | ${x.variante} | ${x.schirm} | ${x.art} | ${String(x.detail).replace(/\|/g, "/").slice(0, 200)} |`)].join("\n");
  if (arg("md")) fs.writeFileSync(arg("md"), md + "\n");
  console.log(JSON.stringify({ relevés: lauf.befunde.length, profile: PROFILE.length, beginn: lauf.beginn, ende: lauf.ende }));
  process.exit(lauf.befunde.length ? 1 : 0);
} else server.close();
