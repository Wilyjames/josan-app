// ============================================================
//  M3.css37b (13.11.2026, train 38) — CONTRÔLE VISUEL de ui:barrierefrei et ui:zentrale_kopf (règle du propriétaire :
//  vu par nav37/nav37b avant allumage, 390 et 1440, clair et sombre). Demande M2.nav37b …1kv8.
//  COPIE du banc M1.allumage rendu-37.mjs (m1/rendu-37-1113 @7b4996dd3d) ; seul ajout : la liste SCHIRME_UI (fin de la
//  table des écrans), atteinte par --nur. Rien d'autre n'est changé (build, monde, double, mesures, piège).
//  39 (ordre M3 23:39Z) : arbre m3/t32-ressort-39-1113 (base a/train39b-1113). kopf-lohn par le rôle lohn ; kopf-ln par l'onglet
//  « Ausgabe · Rückgabe » (LnZentrale y vit) ; --sonde : règles CSS qui donnent fond/couleur au bandeau (CDP), sans rien changer.
// ============================================================
// ============================================================
//  M1.allumage (13.11.2026, ordre M1 09:36Z) — RENDU DES ÉCRANS ALLUMÉS AU TRAIN 37.
//  Leçon du matin : les cartes SMART de la Lage, allumées, sans polster (texte collé au bord, bouton gris natif).
//  Gabarit : src/modules/ln/__tests__/hotfix-1113-register-v5/erloes-mehrfach.mjs et perf-stamm-1111/stamm-oeffnen.mjs
//  (build de prod local, monde PGlite scripts/r33/boot-bank/welt.mjs, double PostgREST). Tout ce qui n'est ni l'app
//  locale ni le double est abandonné et compté. DONNÉES INVENTÉES (le monde du banc, rien de plus).
//
//    node src/__tests__/sicht-39-ui/rendu-ui.mjs --dist <dir> [--ein] [--neu-bauen] [--bilder <dir>]
//
//  --ein : les clés du 37 (sauf 315, 334) posées dans read_from à leur valeur EIN exacte (an / ein).
//  Pour chaque nr : l'écran s'ouvre, sa racine est là, et on mesure dans la racine :
//    kahl    : boutons au style natif du navigateur (bord outset ou fond buttonface) ;
//    kleber  : texte collé (< 4 px) au bord d'une carte (bordure ou ombre) sans padding ;
//    fokus   : boutons dont le focus clavier ne se voit pas (ni outline ni box-shadow) ;
//    ohne    : classes sans aucune règle CSS (rapporté, pas jugé seul) ;
//    zeichen : l'élément propre à la clé (présent / absent) ;
//  plus les erreurs console et les requêtes sortantes. Rend une ligne « ERGEBNIS {json} ».
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { PNG } from "pngjs";   // sonde n°4 : lire un pixel des captures
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const EIN = process.argv.includes("--ein");
// CONTRÔLE VISUEL (règle du propriétaire 13.11 16:54Z, M4 …kacj) : --breite <px> (390 ou 1440), --dunkel (html[data-theme=dark]
// maintenu par un script d'init), --nur <nr,nr> (écrans choisis), --schluessel k=v,k=v (SEULES ces clés à EIN, au lieu du lot).
// Captures pleine page : <bilder>/<ein|aus>-<nr>-<breite>-<hell|dunkel>.png ; mesure de débordement pour tous les écrans.
const BREITE = arg("breite", "") ? Number(arg("breite", "")) : null;
const DUNKEL = process.argv.includes("--dunkel");
const NUR = arg("nur", "") ? arg("nur", "").split(",").map((x) => x.trim()).filter(Boolean) : null;
const SCHL_ARG = arg("schluessel", "") ? Object.fromEntries(arg("schluessel", "").split(",").map((kv) => { const i = kv.indexOf("="); return [kv.slice(0, i).trim(), kv.slice(i + 1).trim()]; })) : null;
const SUFFIX = (BREITE || DUNKEL) ? `-${BREITE || "std"}-${DUNKEL ? "dunkel" : "hell"}` : "";
// LOT 2 (M1 12:39Z) : --nur315 = seule la clé 315 (dokumente:ma_beteiligt_schluessel = "ein") sous EIN, et seulement les écrans
// des documents (MA et Verwaltung) : la fiche dit « octet pour octet égale à AUS » ; le banc compare le texte rendu.
const NUR315 = process.argv.includes("--nur315");
// M1 12:52Z : --nur334 = seule postfach:domaenen = "an" sous EIN (fiche m3/fiche-postfach-domaenen-37-1113), Datencenter à 390 px.
const NUR334 = process.argv.includes("--nur334");
const SONDE = process.argv.includes("--sonde");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "rendu-ui-39-dist")));
const BILDER = arg("bilder", "");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

// Les valeurs EIN exactes, lues dans le code de la tête b003a4f881 (docs/ALLUMAGE-37/ALLUMAGE-37-VERIF.md).
export const SCHLUESSEL = {
  "audit:kennzahlen_schirm": "an", "cockpit:metier": "an", "verwaltung:kosten_archiviert": "an", "lesen:fehler_gnade": "an",
  "josan.dimensionen": "ein", "projekte:nachtrag_tracker": "an", "ma:plan_nur_echter_storno": "an",
  "notation:bitte_zur_karte": "an", "notation:objektiv_mit_punkten": "an", "verlauf:archiv_tabelle": "an",
  "josan.gedaechtnis": "ein", "unterkunft:meldung_status": "an", "ma:arbeitsunfall": "an", "kraftstoff:ma_nachtraeglich": "ein",
  "notify:id_stabil": "ein", "nk:zweite_meldung": "an", "material:stueck_familien": "an", "funktion.code_normalisieren": "ein",
  "plan.sperre_serveur": "ein", "plansperre.je_funktion": "ein", "lohn:abrechnung_nur_lohn": "an", "buero:alter_monat_sperre": "an",
  "arbeitsunfall:foto_nur_verbandbuch": "an", "arbeitsunfall:unfall_ohne_fileindex": "an", "komm:anfragen_nur_mit_recht": "an",
  "notation:bewertet_schliesst": "an", "todo:team_person_allein": "an", "todo:fremde_abteilung_sperre": "an",
};

const DISPO_WURZEL = "main.main .content";
// nr → écran. schritte : clics (sélecteurs CSS, cliqués par evaluate), tippen : [sélecteur, texte].
// zeichen : l'élément propre à la clé ; zeichenEin : true = doit être là sous EIN, false = doit avoir disparu sous EIN.
export const SCHIRME = [
  { nr: "301", drole: "master", view: "auditmappe", wurzel: '[data-anker="auditmappe.tor"]', zeichen: '[data-anker="auditmappe.kennzahlen"]', zeichenEin: true },
  { nr: "302", drole: "lohn", view: "lage", wurzel: '[data-anker="lage.tor"]', zeichen: '[data-anker="lage.cockpit-metier"]', zeichenEin: true },
  { nr: "303", drole: "verwaltung", view: "kosten", schritte: [".kos-akt"], wurzel: '[data-anker="kosten"]', zeichen: '[data-anker="kosten.auch-archivierte"]', zeichenEin: true },
  { nr: "305", drole: "statistiker", view: "assistent", tippen: ['[data-anker="assistent.eingabe"]', "Was kommt diese Woche?"], schritte: ['[data-anker="assistent.fragen"]'], wurzel: '[data-anker="assistent.feld"]', zeichen: '[data-anker="assistent.satz"]', zeichenEin: null },
  { nr: "306", drole: "projektmanager", view: "projekte", wurzel: DISPO_WURZEL, zeichen: null },
  { nr: "307", drole: "mitarbeiter", tab: "plan", wurzel: '.macontent[data-ma-tab="plan"]', zeichen: null },   // passe 92 : ma-woche n'est pas monté au Plan
  { nr: "308", drole: "mitarbeiter", tab: "heute", schritte: ['[data-anker="schale-glocke-knopf"]'], wurzel: '[data-anker="schale-glocke-panel"]', zeichen: null },
  { nr: "309", drole: "master", view: "notation", wurzel: '[data-anker="notation"]', zeichen: null },
  { nr: "310", drole: "master", view: "verlauf", wurzel: '[data-anker="verlauf"]', zeichen: null },
  { nr: "312", drole: "unterkunft", view: "unterkunft", wurzel: DISPO_WURZEL, zeichen: '[data-anker="unterkunft.gemeldete-probleme"]', zeichenEin: true },
  { nr: "313", drole: "mitarbeiter", tab: "chat", schritte: ['[data-anker="ma-team-b1.antraege"]', 'button[data-a="w-form"][data-v="problem"]'], wurzel: '[data-anker="ma-einreichen.blatt"]', zeichen: 'button[data-a="w-problem"][data-v="unfall"]', zeichenEin: true,
    danach: { klick: 'button[data-a="w-problem"][data-v="unfall"]', wurzel: '[data-anker="arbeitsunfall.blatt"]' } },
  { nr: "313-verbandbuch", drole: "verwaltung", view: "medizinisch", wurzel: '[data-anker="medizinisch"]', zeichen: '[data-anker="verbandbuch"]', zeichenEin: true },
  { nr: "314", drole: "mitarbeiter", tab: "tank", wurzel: '.macontent[data-ma-tab="tank"]', zeichen: 'button[data-a="tkNotfall"]', zeichenEin: true,
    danach: { klick: 'button[data-a="tkNotfall"]', wurzel: '[data-t04="notfall"]' } },
  { nr: "318", drole: "material", view: "material", wurzel: DISPO_WURZEL, zeichen: null },
  { nr: "321", drole: "verwaltung", view: "dokumente", wurzel: '[data-anker="verwaltung.plansperre-je-funktion"]', zeichen: '[data-testid="plansperre-schalter-aus"]', zeichenEin: false },
  // 324 : pas d'écran propre (porte serveur). Ce qui RESTE se rend : le Verbandbuch de qui garde lesen.verbandbuch.
  { nr: "324", drole: "verwaltung", view: "medizinisch", wurzel: '[data-anker="medizinisch"]', zeichen: '[data-anker="verbandbuch"]', zeichenEin: true },
  { nr: "326", drole: "teamleiter", view: "showroom", ecranPruef: '[data-anker="team.chat"]', schritte: ['[data-anker="team.rail.anfr"]'], wurzel: '[data-anker="team.chat"]', zeichen: '[data-anker="team.anfragen.geste"]', zeichenEin: false },
  { nr: "327", drole: "mitarbeiter", tab: "chat", schritte: ['[data-anker="ma-team-b1.antraege"]'], wurzel: ".macontent", zeichen: null },
  { nr: "328", drole: "chefin", view: "todos", schritte: ['[data-anker="aufgabe-panel-filter-meine"]'], wurzel: '[data-anker="aufgabe-panel"]', zeichen: null },
  { nr: "329", drole: "einsatzleiter", view: "todos", schritte: ['[data-anker="aufgabe-panel-zeile"]'], wurzel: '[data-anker="aufgabe-panel"]', zeichen: '[data-anker="aufgabe-panel-starten"]', zeichenEin: false },
];

// ---------------- mesure dans la page (aucun réseau) ----------------
function messen(wurzelSel) {
  const w = document.querySelector(wurzelSel);
  if (!w) return null;
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const name = (el) => (el.tagName.toLowerCase() + (el.getAttribute("data-anker") ? `[${el.getAttribute("data-anker")}]` : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "") + " «" + (el.textContent || "").trim().slice(0, 30) + "»");
  const UA_FOND = new Set(["rgb(239, 239, 239)", "rgb(240, 240, 240)", "rgb(233, 233, 237)", "rgb(221, 221, 221)"]);
  const knoepfe = [...w.querySelectorAll("button")].filter(sichtbar);
  const kahl = knoepfe.filter((b) => { const s = getComputedStyle(b); return s.borderTopStyle === "outset" || (UA_FOND.has(s.backgroundColor) && s.borderTopWidth === "2px"); }).map(name);
  // carte = bordure visible ou ombre ; texte direct à moins de 4 px de son bord gauche/droit intérieur.
  const karte = (el) => { const s = getComputedStyle(el); return (parseFloat(s.borderLeftWidth) > 0 && s.borderLeftStyle !== "none") || (s.boxShadow && s.boxShadow !== "none"); };
  const kleber = [];
  const walker = document.createTreeWalker(w, NodeFilter.SHOW_TEXT);
  let n; const gesehen = new Set();
  while ((n = walker.nextNode()) && kleber.length < 20) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement; if (!el || !sichtbar(el) || el.closest("button,input,select,textarea,svg")) continue;
    let a = el; while (a && a !== w.parentElement && !karte(a)) a = a.parentElement;
    if (!a || a === w.parentElement || gesehen.has(el)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const t = rg.getBoundingClientRect(); const k = a.getBoundingClientRect();
    if (!t.width) continue;
    const s = getComputedStyle(a);
    const innenL = k.left + parseFloat(s.borderLeftWidth); const innenR = k.right - parseFloat(s.borderRightWidth);
    if (t.left - innenL < 4 || innenR - t.right < 0) { gesehen.add(el); kleber.push(name(el) + " ⊂ " + name(a)); }
  }
  // règles CSS connues (feuilles du même domaine), pour « ohne ».
  const sel = []; const lauf = (rules) => { for (const r of rules) { if (r.selectorText) sel.push(r.selectorText); if (r.cssRules) lauf(r.cssRules); } };
  for (const sh of document.styleSheets) { try { lauf(sh.cssRules); } catch { /* étrangère */ } }
  const alle = sel.join("\n");
  const klassen = new Set(); for (const el of w.querySelectorAll("[class]")) for (const c of String(el.getAttribute("class")).split(/\s+/)) if (c) klassen.add(c);
  const ohne = [...klassen].filter((c) => !new RegExp("\\." + c.replace(/[^\w-]/g, "\\$&") + "(?![\\w-])").test(alle));
  return { knoepfe: knoepfe.length, kahl, kleber, ohne: ohne.slice(0, 40), breite: Math.round(w.getBoundingClientRect().width) };
}
function fokusMessen(wurzelSel) {
  const w = document.querySelector(wurzelSel); if (!w) return [];
  const out = [];
  for (const b of [...w.querySelectorAll("button:not([disabled])")].filter((x) => x.getBoundingClientRect().width > 0).slice(0, 6)) {
    b.focus();
    const s = getComputedStyle(b);
    const sichtbar = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none");
    if (!sichtbar) out.push((b.getAttribute("data-anker") || b.className || "button") + " «" + (b.textContent || "").trim().slice(0, 30) + "»");
    b.blur();
  }
  return out;
}

// ---------------- build, serveur, monde ----------------
if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", DIST, "--emptyOutDir"], { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      // jamais les vraies clés PROD de la machine dans ce build.
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
if (EIN) await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify(SCHL_ARG ? SCHL_ARG : NUR315 ? { "dokumente:ma_beteiligt_schluessel": "ein" } : NUR334 ? { "postfach:domaenen": "an" } : SCHLUESSEL)]);
const readFrom = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0];

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

async function anmelden(drole) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: BREITE || ((drole === "mitarbeiter" || NUR334) ? 390 : 1600), height: 1000 }, serviceWorkers: "block", colorScheme: DUNKEL ? "dark" : "light" });
  if (DUNKEL) await ctx.addInitScript(() => {
    const setz = () => { if (document.documentElement.getAttribute("data-theme") !== "dark") document.documentElement.setAttribute("data-theme", "dark"); };
    setz(); new MutationObserver(setz).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  });
  const page = await ctx.newPage();
  const fremd = []; const konsole = [];
  page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 200)));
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
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  if (drole !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const fertig = drole === "mitarbeiter" ? '[data-anker="ma-tabbar"]' : "nav.side-nav";
  await page.waitForFunction((f) => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && !!document.querySelector(f), fertig, { timeout: 120000 });
  await warten(5000);
  return { ctx, page, fremd, konsole };
}

const klick = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
// passe 92 : l'écran Team (KommTeam) se charge à la demande ; on attend l'élément avant de le cliquer.
const klickWarten = async (page, sel, ms = 20000) => { await page.waitForSelector(sel, { timeout: ms, state: "attached" }).catch(() => {}); return klick(page, sel); };

async function schirm(sitz, s) {
  const { page } = sitz; const k0 = sitz.konsole.length; const f0 = sitz.fremd.length;
  const r = { nr: s.nr, drole: s.drole, wo: s.view || "ma-tab-" + s.tab, schritte: [] };
  // passe 92 : l'entrée du menu latéral d'abord (le 1er [data-view] du DOM peut être une copie), sinon le 1er [data-view].
  r.navigiert = s.view ? ((await klick(page, `[data-anker="menue-eintrag-${s.view}"]`)) || (await klick(page, `[data-view="${s.view}"]`))) : await klick(page, `[data-anker="ma-tab-${s.tab}"]`);
  await warten(2500);
  const titel = () => page.evaluate(() => ((document.querySelector('[data-anker="schale-schirm-titel"]') || {}).textContent || "").trim());
  r.titel = [await titel()];
  // passe 95 (326) : le menu a laissé le Teamleiter sur « Bestätigungen ». Si l'écran attendu n'est pas monté, on passe par
  // l'onglet de la bande Zentrale (même go(view) que le menu, ZentraleBand.jsx:70/84), et on relève le titre à chaque essai.
  // M1 11:38Z : (a) le clic du MENU est relevé tel quel (r.menueOk, r.titel[0]) AVANT tout contournement.
  //   Cause lue dans le code : l'entrée showroom est la TÊTE de la Zentrale Kommunikation (App.jsx:5358, data-zentrale-kopf),
  //   et son clic ouvre le premier écran du groupe qui porte un compte (zentralen.js:294 zentraleZiel, AUDIT-2 G1 du 07.11) :
  //   avec des Schichten non confirmées, c'est « unbest » (Bestätigungen). Voulu, pas un refus de droit.
  if (s.view && s.ecranPruef) r.menueOk = await page.waitForSelector(s.ecranPruef, { timeout: 15000, state: "attached" }).then(() => true).catch(() => false);
  if (s.view && s.ecranPruef) r.menueKopf = await page.evaluate((v) => { const b = document.querySelector(`[data-anker="menue-eintrag-${v}"]`); return b ? { zentrale: b.getAttribute("data-zentrale"), kopf: b.getAttribute("data-zentrale-kopf") } : null; }, s.view);
  if (s.view && s.ecranPruef && !r.menueOk) {
    r.zentrale = await klick(page, `[data-anker^="zentrale."][data-anker$=".${s.view}"]`);
    await warten(2500); r.titel.push(await titel());
    r.menue = await page.evaluate((v) => [...document.querySelectorAll(`[data-anker="menue-eintrag-${v}"], [data-view="${v}"], [data-anker^="zentrale."][data-anker$=".${v}"]`)].map((e) => e.getAttribute("data-anker") || e.tagName), s.view);
  }
  if (s.tippen) { await page.fill(s.tippen[0], s.tippen[1]).catch(() => r.schritte.push("tippen: " + s.tippen[0] + " absent")); }
  for (const sel of s.schritte || []) { const ok = await klickWarten(page, sel); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(1500); }
  r.wurzel = await page.waitForSelector(s.wurzel, { timeout: 20000 }).then(() => true).catch(() => false);
  await warten(1500);
  // nav37b …q1eo : le script d'init seul ne tenait pas (thème « light » mesuré) ; on pose le sombre juste avant de mesurer et de capturer.
  if (DUNKEL) { await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark")); await warten(600); }
  r.thema = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  r.mass = await page.evaluate(messen, s.wurzel);
  await page.keyboard.press("Tab");
  r.fokus = r.wurzel ? await page.evaluate(fokusMessen, s.wurzel) : null;
  r.zeichen = s.zeichen ? (await page.locator(s.zeichen).count()) : null;
  // M3.css37b (39) : --sonde — d'où viennent fond et couleur du bandeau (nav37 …m8w6 : « RESSORT » illisible sous EIN).
  if (SONDE && s.zeichen && r.zeichen) {
    r.sonde = {};
    for (const sel of [s.zeichen, s.zeichen + " .mod-kopf-ueber", s.zeichen + " .mod-kopf-titel"]) {
      try {
        const cdp = await page.context().newCDPSession(page);
        await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
        const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
        const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: sel });
        if (!nodeId) { r.sonde[sel] = "absent"; continue; }
        const m = await cdp.send("CSS.getMatchedStylesForNode", { nodeId });
        const regeln = (m.matchedCSSRules || []).map((x) => ({ sel: x.rule.selectorList.text.slice(0, 220),
          decl: (x.rule.style.cssProperties || []).filter((q) => !q.disabled && /^(background|background-color|background-image|color|opacity|filter|mix-blend-mode)$/.test(q.name)).map((q) => q.name + ":" + q.value) })).filter((x) => x.decl.length);
        const kette = await page.evaluate((q) => { const out = []; for (let e = document.querySelector(q); e && out.length < 6; e = e.parentElement) { const c = getComputedStyle(e);
          out.push({ tag: e.tagName, cls: String(e.className || "").slice(0, 60), anker: e.getAttribute("data-anker"), bg: c.backgroundColor, bgi: c.backgroundImage.slice(0, 80), col: c.color, op: c.opacity, fi: c.filter }); } return out; }, sel);
        r.sonde[sel] = { regeln, kette };
        if (sel === s.zeichen) r.sondeZeit = await page.evaluate((q) => new Promise((ok) => {   // remontages du bandeau sur 4 s + animations en cours
          const t0 = performance.now(), ein = [], anim = []; let alt = document.querySelector(q);
          const mo = new MutationObserver(() => { const neu = document.querySelector(q); if (neu && neu !== alt) { ein.push(Math.round(performance.now() - t0)); alt = neu; } });
          mo.observe(document.body, { childList: true, subtree: true });
          const blick = () => { const e = document.querySelector(q); anim.push({ t: Math.round(performance.now() - t0), op: e ? getComputedStyle(e).opacity : null, a: e ? e.getAnimations({ subtree: true }).map((x) => (x.animationName || x.constructor.name) + "@" + Math.round(x.currentTime || 0) + "/" + x.playState + "/" + (x.effect && x.effect.target ? x.effect.target.tagName + "." + String(x.effect.target.className || "").slice(0, 30) : "")) : null }); };
          blick(); const iv = setInterval(blick, 250);
          setTimeout(() => { clearInterval(iv); mo.disconnect(); ok({ remontages: ein, blicke: anim }); }, 4000);
        }), sel);
        await cdp.detach();
      } catch (e) { r.sonde[sel] = "Fehler: " + String(e).slice(0, 160); }
    }
  }
  if (NUR334) {
    r.domaenen = await page.evaluate(() => [...document.querySelectorAll('[data-anker="datencenter.postfach"] [data-domaene]')].map((b) => b.getAttribute("data-domaene")));
    r.stumm = await page.evaluate(() => [...document.querySelectorAll("[data-quelle-stumm]")].map((b) => b.getAttribute("data-quelle-stumm")));
    r.breite = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, sicht: window.innerWidth }));
  }
  if (!r.breite) r.breite = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, sicht: window.innerWidth }));
  r.themaEnd = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  r.text = r.wurzel ? await page.evaluate((w) => ((document.querySelector(w) || {}).innerText || "").replace(/\s+/g, " ").trim(), s.wurzel) : null;
  r.zeichenMass = s.zeichen && r.zeichen ? await page.evaluate(messen, s.zeichen) : null;
  if (DUNKEL) await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  if (SONDE && s.zeichen) r.sondeStapel = await page.evaluate((q) => {   // sonde n°3 : toute la pile au centre du bandeau, sur le titre et sur le sur-titre
    const e = document.querySelector(q); if (!e) return null;
    const pseudo = (el, w) => { const c = getComputedStyle(el, w); return c.content === "none" || c.content === "normal" ? null : { content: c.content.slice(0, 30), pos: c.position, inset: [c.top, c.right, c.bottom, c.left].join(" "), z: c.zIndex, bg: c.backgroundColor, bgi: c.backgroundImage.slice(0, 120), op: c.opacity, w: c.width, h: c.height, mix: c.mixBlendMode, bf: c.backdropFilter }; };
    const punkte = []; const rb = e.getBoundingClientRect(); punkte.push(["mitte", rb.left + rb.width / 2, rb.top + rb.height / 2]);
    for (const [n, sel] of [["titel", ".mod-kopf-titel"], ["ueber", ".mod-kopf-ueber"]]) { const t = e.querySelector(sel); if (t) { const r2 = t.getBoundingClientRect(); punkte.push([n, r2.left + Math.min(20, r2.width / 2), r2.top + r2.height / 2]); } }
    return { rect: [Math.round(rb.left), Math.round(rb.top), Math.round(rb.width), Math.round(rb.height)], scrollY: window.scrollY, punkte: punkte.map(([n, x, y]) => ({ n, x: Math.round(x), y: Math.round(y), stapel: document.elementsFromPoint(x, y).slice(0, 14).map((el) => { const c = getComputedStyle(el);
      return { tag: el.tagName, cls: String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || "").slice(0, 70), anker: el.getAttribute("data-anker"), pos: c.position, z: c.zIndex, op: c.opacity, bg: c.backgroundColor, bgi: c.backgroundImage.slice(0, 100), bf: c.backdropFilter, fi: c.filter, mix: c.mixBlendMode, iso: c.isolation, before: pseudo(el, "::before"), after: pseudo(el, "::after") }; }) })) };
  }, s.zeichen);
  if (SONDE && s.zeichen) r.sondeBild = await page.evaluate((q) => { const e = document.querySelector(q); return e ? { op: getComputedStyle(e).opacity, a: document.getAnimations().filter((x) => x.effect && x.effect.target && (x.effect.target === e || x.effect.target.contains(e) || e.contains(x.effect.target))).map((x) => (x.animationName || "?") + "@" + Math.round(x.currentTime || 0) + "/" + x.playState + "/" + x.effect.target.tagName + "." + String(x.effect.target.className || "").slice(0, 30)) } : null; }, s.zeichen);   // juste avant la capture
  if (SONDE && s.zeichen) {   // sonde n°4 (nav37 …wcl3, OUI M4) : fenêtre seule vs fullPage, animations avant/après, fond relu après la capture, fullPage transitions figées
    try {
      const ort = await page.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left + 40), yFenster: Math.round(b.top + b.height / 2), ySeite: Math.round(b.top + window.scrollY + b.height / 2) }; }, s.zeichen);
      const px = (buf, x, y) => { const im = PNG.sync.read(buf); if (x >= im.width || y >= im.height) return "hors " + im.width + "x" + im.height; const i = (im.width * y + x) << 2; return [im.data[i], im.data[i + 1], im.data[i + 2]].join(","); };
      const anim = () => page.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const kette = []; for (let x = e; x; x = x.parentElement) kette.push(x);
        return document.getAnimations().filter((a) => a.effect && kette.includes(a.effect.target)).map((a) => a.constructor.name + ":" + (a.transitionProperty || a.animationName || "?") + "@" + Math.round(a.currentTime || 0) + "/" + a.playState + "/" + a.effect.target.tagName + "." + String(a.effect.target.className || "").slice(0, 24)); }, s.zeichen);
      const fond = () => page.evaluate((q) => new Promise((ok) => requestAnimationFrame(() => { const e = document.querySelector(q); ok(e ? getComputedStyle(e).backgroundColor : null); })), s.zeichen);
      const v = {}; v.ort = ort; v.animVor = await anim(); v.fondVor = await fond();
      if (ort) {
        v.pxFenster = px(await page.screenshot({ fullPage: false }), ort.x, ort.yFenster);
        v.animNachFenster = await anim(); v.fondNachFenster = await fond();
        v.pxSeite = px(await page.screenshot({ fullPage: true }), ort.x, ort.ySeite);
        v.animNachSeite = await anim(); v.fondNachSeite = await fond();
        const st = await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
        v.pxSeiteStarr = px(await page.screenshot({ fullPage: true }), ort.x, ort.ySeite);
        await st.evaluate((n) => n.remove());
        v.hoehe = await page.evaluate(() => ({ seite: document.documentElement.scrollHeight, fenster: window.innerHeight }));
      }
      r.sondeVier = v;
    } catch (e) { r.sondeVier = "Fehler: " + String(e).slice(0, 200); }
  }
  if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, `${EIN ? "ein" : "aus"}-${s.nr}${SUFFIX}.png`), fullPage: SUFFIX ? true : false }).catch(() => {}); }
  if (s.danach && r.zeichen) {
    await klick(page, s.danach.klick); await warten(2000);
    const da = await page.waitForSelector(s.danach.wurzel, { timeout: 15000 }).then(() => true).catch(() => false);
    r.danach = { wurzel: da, mass: da ? await page.evaluate(messen, s.danach.wurzel) : null, fokus: da ? await page.evaluate(fokusMessen, s.danach.wurzel) : null };
    if (BILDER) await page.screenshot({ path: path.join(BILDER, `${EIN ? "ein" : "aus"}-${s.nr}-danach${SUFFIX}.png`), fullPage: !!SUFFIX }).catch(() => {});
    await page.keyboard.press("Escape").catch(() => {});
  }
  r.konsole = sitz.konsole.slice(k0); r.fremd = sitz.fremd.slice(f0);
  return r;
}

const out = { ein: EIN, nur315: NUR315, nur334: NUR334, schluessel334: readFrom ? (typeof readFrom.value === "string" ? JSON.parse(readFrom.value) : readFrom.value)["postfach:domaenen"] || null : null, schluessel315: readFrom ? (typeof readFrom.value === "string" ? JSON.parse(readFrom.value) : readFrom.value)["dokumente:ma_beteiligt_schluessel"] || null : null, read_from_schluessel: Object.keys(SCHLUESSEL).filter((k) => readFrom && readFrom.value && JSON.parse(typeof readFrom.value === "string" ? readFrom.value : JSON.stringify(readFrom.value))[k] === SCHLUESSEL[k]).length, schirme: [], anmeldung: {} };
out.breite = BREITE; out.dunkel = DUNKEL; out.nur = NUR; out.schluesselArg = SCHL_ARG;
const sitze = new Map();
const P334 = { view: "datencenter", schritte: ['[data-anker="datencenter.postfach.rahmen"] > summary'], wurzel: '[data-anker="datencenter"]', zeichen: '[data-anker="datencenter.postfach"]', zeichenEin: true };
const SCHIRME_334 = ["chefin", "lohn", "material", "einsatzleiter"].map((d) => ({ nr: "334-" + d, drole: d, ...P334 }));
const SCHIRME_315 = [
  { nr: "315-ma-heute", drole: "mitarbeiter", tab: "heute", wurzel: '.macontent[data-ma-tab="heute"]', zeichen: null },
  { nr: "315-ma-profil", drole: "mitarbeiter", tab: "heute", schritte: ['[data-anker="ma-kopf-menu"]', '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]'], wurzel: '.macontent[data-ma-tab="profil"]', zeichen: null },   // MeineUnterschriften (maKatalog → dokumente_ma_koepfe_lesen) ; nav37 13:38Z : avatar = ma-kopf-menu → ligne Profil (MaKopfTor.jsx:60/137)
];
// M3.css37b : écrans de ui:barrierefrei (bf-*) et ui:zentrale_kopf (kopf-*). zeichenEin true = l'élément doit paraître sous EIN ;
// null = relevé seulement (l'élément peut demander un geste de plus). Rôle master : la vue est dans son menu.
const SCHIRME_UI = [
  { nr: "bf-fuel", drole: "master", view: "fuel", schritte: ['[data-anker="kraftstoff.leitstand"]'], wurzel: '[data-anker="fuel"]', zeichen: 'label[for^="bf-"]', zeichenEin: true },
  { nr: "bf-antr", drole: "master", view: "antr", wurzel: DISPO_WURZEL, zeichen: 'label[for^="bf-"]', zeichenEin: null },
  { nr: "bf-verwaltung", drole: "master", view: "dokumente", wurzel: DISPO_WURZEL, zeichen: 'label[for^="bf-"]', zeichenEin: null },
  { nr: "bf-fuhrpark", drole: "master", view: "fzliste", wurzel: DISPO_WURZEL, zeichen: 'label[for^="bf-"]', zeichenEin: null },
  { nr: "bf-lohn", drole: "master", view: "lohnauto", wurzel: '[data-anker="lohnauto"]', zeichen: '[data-anker="lohnauto"] [role="button"][tabindex="0"]', zeichenEin: null },
  { nr: "kopf-ln", drole: "master", view: "ln", schritte: ['[data-anker="ln-volet-ausgabe-rueckgabe"]'], wurzel: DISPO_WURZEL, zeichen: '[data-anker="ln-zentrale.kopf"]', zeichenEin: true },
  { nr: "kopf-lohn", drole: "lohn", view: "lohnauto", wurzel: '[data-anker="lohnauto"]', zeichen: '[data-anker="lohn-zentrale.kopf"]', zeichenEin: true },
  { nr: "kopf-controlling", drole: "master", view: "rentab", wurzel: DISPO_WURZEL, zeichen: '[data-anker="controlling-zentrale.kopf"]', zeichenEin: true },
  { nr: "kopf-personal", drole: "master", view: "dokumente", wurzel: DISPO_WURZEL, zeichen: '[data-anker="personal-zentrale.kopf"]', zeichenEin: true },
  { nr: "kopf-doku", drole: "master", view: "dokumentation", wurzel: '[data-anker="dokumentation"]', zeichen: '[data-anker="dokumentation-zentrale.kopf"]', zeichenEin: true },
  { nr: "kopf-fuhrpark", drole: "master", view: "fzliste", wurzel: DISPO_WURZEL, zeichen: '[data-anker="fuhrpark-zentrale.kopf"]', zeichenEin: true },
];
const ALLE = [...SCHIRME, ...SCHIRME_334, ...SCHIRME_315, ...SCHIRME_UI, { ...SCHIRME.find((x) => x.nr === "326"), nr: "326-qm", drole: "qm" }];   // contrôle visuel : 326 vu aussi par QM
const WAHL = NUR ? NUR.map((nr) => ALLE.find((x) => x.nr === nr) || { nr, fehler: "nr inconnu" }) : (NUR315 ? SCHIRME_315 : NUR334 ? SCHIRME_334 : SCHIRME);
for (const s of WAHL) {
  if (s.fehler) { out.schirme.push({ nr: s.nr, fehler: s.fehler }); continue; }
  try {
    // un contexte neuf par écran : aucun état d'un écran ne fuit dans le suivant.
    const sitz = await anmelden(s.drole);
    out.anmeldung[s.drole] = { konsole: sitz.konsole.slice(), fremd: sitz.fremd.slice() };
    out.schirme.push(await schirm(sitz, s));
    await sitz.ctx.close();
  } catch (e) { out.schirme.push({ nr: s.nr, fehler: String(e).slice(0, 300) }); }
}
void sitze;
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify(out));
process.exit(0);
