// ============================================================
//  M3.rech (13.11.2026) — CONTRÔLE VISUEL de l'express n° 3 « Rechnungsausgang v5 » (règle du propriétaire 16:54Z).
//  Copie du pilote src/__tests__/allumage-37-rendu/rendu-37.mjs (M1.allumage, @7b4996dd3d) : mêmes mesures (kahl, kleber,
//  fokus, débordement), même build de prod local, même monde PGlite, même double PostgREST ; rien d'autre ne sort.
//  Écrans : a = Leistungsnachweise › Rechnungen (bloc « Erlös je Schicht ») ; b = Statistik › Wirtschaft (même bloc) ;
//  c = Finanzen (import du Register). Clé : read_from["rechnung.register_v5"] = "an" sous --ein, absente sinon.
//  Registre INVENTÉ (NAV-1..3 payées, NAV-9 stornée) ; la fiche se voit au banc nav (geste).
//    node src/modules/ln/__tests__/hotfix-1113-register-v5/rendu-v5.mjs --dist <dir> [--ein] [--neu-bauen] [--bilder <dir>] [--breite 390|1440] [--dunkel] [--nur a-master,...]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../../../scripts/r33/boot-bank/pgrest.mjs";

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
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "rendu-v5-dist")));
const BILDER = arg("bilder", "");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

// Les valeurs EIN exactes, lues dans le code de la tête b003a4f881 (docs/ALLUMAGE-37/ALLUMAGE-37-VERIF.md).
export const SCHLUESSEL = { "rechnung.register_v5": "an" };

const DISPO_WURZEL = "main.main .content";
// nr → écran. schritte : clics (sélecteurs CSS, cliqués par evaluate), tippen : [sélecteur, texte].
// zeichen : l'élément propre à la clé ; zeichenEin : true = doit être là sous EIN, false = doit avoir disparu sous EIN.
export const SCHIRME = [
  { nr: "a-master", drole: "master", view: "ln", textKnopf: ["button[data-gruppe=\"abrechnung\"]", "Rechnungen"], wurzel: '[data-anker="erloes-schirm"]', zeichen: '[data-anker="erloes-mehrfach"]', zeichenEin: true },
  { nr: "a-chefin", drole: "chefin", view: "ln", textKnopf: ["button[data-gruppe=\"abrechnung\"]", "Rechnungen"], wurzel: '[data-anker="erloes-schirm"]', zeichen: '[data-anker="erloes-mehrfach"]', zeichenEin: true },
  { nr: "a-teamleiter", drole: "teamleiter", view: "ln", textKnopf: ["button[data-gruppe=\"abrechnung\"]", "Rechnungen"], wurzel: '[data-anker="erloes-schirm"]', zeichen: '[data-anker="erloes-mehrfach"]', zeichenEin: true },
  { nr: "a-lnb", drole: "lnb", view: "ln", textKnopf: ["button[data-gruppe=\"abrechnung\"]", "Rechnungen"], wurzel: '[data-anker="erloes-schirm"]', zeichen: '[data-anker="erloes-mehrfach"]', zeichenEin: true },
  { nr: "a-qm", drole: "qm", view: "ln", textKnopf: ["button[data-gruppe=\"abrechnung\"]", "Rechnungen"], wurzel: '[data-anker="erloes-schirm"]', zeichen: '[data-anker="erloes-mehrfach"]', zeichenEin: true },
  { nr: "b-master", drole: "master", view: "defizit", wurzel: '[data-anker="erloes-schirm"]', zeichen: '[data-anker="erloes-mehrfach"]', zeichenEin: true },
  { nr: "b-chefin", drole: "chefin", view: "defizit", wurzel: '[data-anker="erloes-schirm"]', zeichen: '[data-anker="erloes-mehrfach"]', zeichenEin: true },
  { nr: "b-statistiker", drole: "statistiker", view: "defizit", wurzel: '[data-anker="erloes-schirm"]', zeichen: '[data-anker="erloes-mehrfach"]', zeichenEin: true },
  { nr: "b-qm", drole: "qm", view: "defizit", wurzel: '[data-anker="erloes-schirm"]', zeichen: '[data-anker="erloes-mehrfach"]', zeichenEin: true },
  { nr: "c-master", drole: "master", view: "finanzen", wurzel: '[data-anker="finanzen"]', zeichen: null },
  { nr: "c-chefin", drole: "chefin", view: "finanzen", wurzel: '[data-anker="finanzen"]', zeichen: null },
  { nr: "c-teamleiter", drole: "teamleiter", view: "finanzen", wurzel: '[data-anker="finanzen"]', zeichen: null },
  { nr: "c-statistiker", drole: "statistiker", view: "finanzen", wurzel: '[data-anker="finanzen"]', zeichen: null },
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
// Le registre inventé : trois factures payées (100, 200, 300 netto encaissés) portant l'A-Nr. de la 1re Schicht
// de la semaine courante, et une stornée. Lu dans la semaine du monde pour coller à ce que l'écran montre.
const pad = (n) => String(n).padStart(2, "0");
const heute = new Date(); const lu = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - ((heute.getDay() + 6) % 7));
const so = new Date(lu.getTime() + 6 * 86400000);
const TAG = `${pad(lu.getDate())}.${pad(lu.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
const wRow = (await db.query("select value from public.app_state where key = $1", ["plan:week:" + TAG])).rows[0];
let ANR = "";
// La semaine du KV est COMPACTÉE (packWeek : `d` = tableaux, l'A-Nr. en 3e place, « A-2270 ») : on lit la première A-Nr. dans la valeur brute.
if (wRow) { const roh = typeof wRow.value === "string" ? wRow.value : JSON.stringify(wRow.value); ANR = ((/"anr"\s*:\s*"([^"]+)"/.exec(roh) || /"(A-?\d{3,})"/.exec(roh) || [])[1]) || ""; }
const RE = (nr, ein, extra = {}) => ({ nr, anr: ANR, baustelle: "", netto: 1000, brutto: 1190, eingB: ein * 1.19, eingNetto: ein, offen: 0, status: "bez.",
  kunde: "Kunde Nord GmbH", datum: "2026-11-02T12:00:00.000Z", faellig: "2026-11-16T12:00:00.000Z", zeitraumText: "02 -06.11.2026", bestellnr: "BEST-NAV", blatt: "November", ...extra });
const REG = { stand: "2026-11-13T08:00:00.000Z", rows: [RE("NAV-1", 100), RE("NAV-2", 200), RE("NAV-3", 300), RE("NAV-9", 50, { status: "storniert" })] };
await db.query(`insert into public.app_state (key, value, version) values ('state:rechnreg', $1, 900001)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(REG)]);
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
  if (s.textKnopf) { const ok = await page.evaluate(([sel, t]) => { const b = [...document.querySelectorAll(sel)].find((x) => (x.textContent || "").trim().startsWith(t)); if (b) b.click(); return !!b; }, s.textKnopf); r.schritte.push("texte « " + s.textKnopf[1] + " »" + (ok ? " ✓" : " absent")); await warten(2500); }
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
  // n°6 (nav37b …yxn4) : une boîte à défilement INTERNE dans le bloc Erlös (contenu plus haut que la boîte) cache des cartes
  // à la capture pleine page. On relève chaque boîte de la racine dont le contenu dépasse et qui défile (overflow-y auto/scroll).
  r.innen = r.wurzel ? await page.evaluate((w) => [...document.querySelectorAll(w + " *")].filter((el) => {
    const st = getComputedStyle(el); return /auto|scroll/.test(st.overflowY) && el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0;
  }).map((el) => (el.getAttribute("data-anker") || el.className || el.tagName) + " " + el.clientHeight + "/" + el.scrollHeight), s.wurzel) : null;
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
const ALLE = [...SCHIRME, ...SCHIRME_334, ...SCHIRME_315, { ...SCHIRME.find((x) => x.nr === "326"), nr: "326-qm", drole: "qm" }];   // contrôle visuel : 326 vu aussi par QM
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
