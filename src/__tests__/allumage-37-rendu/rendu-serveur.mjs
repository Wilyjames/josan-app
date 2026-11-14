// ============================================================
//  M1.allumage (13.11.2026, ordre M4 …qnjw « tout l'allumage maintenant ») — BANC DE RENDU DES CLÉS SERVEUR LIVRÉES AUS.
//  Dérivé de rendu-37.mjs (même build local, même monde PGlite scripts/r33/boot-bank/welt.mjs, même double PostgREST).
//  Une clé à la fois :  node rendu-serveur.mjs --dist <dir> --satz <notiz|maregel|austritt> [--ein] [--neu-bauen] [--bilder <dir>]
//    notiz    : fuhrpark:fahrzeug_notiz_eng = "an"       (migration 432910) — MA : Tank, Neue Anfrage ; fuhrpark : Fuhrpark.
//    maregel  : app_state.ma_schreiben_nur_regel = "ein" (migration 432530) — MA : Heute, Plan, Anträge, Tank, Profil.
//    austritt : verlauf:austritt_satz_maske = "an"       (migration 432360) — Verlauf chez teamleiter, qm, lohn, master ;
//               les deux mondes portent verlauf:lohnsatz_maske = "an" (état de prod depuis 13.11 06:01Z) et une ligne
//               mitarbeiter_entfernt INVENTÉE avec details.stundenlohn = 17.5.
//  En plus des mesures de rendu-37 (kahl, kleber, fokus, zeichen, console, sorties), JOURNAL REST : chaque appel au double
//  PostgREST (méthode, chemin, statut, nombre de lignes) ; pour austritt, le Stundenlohn TROUVÉ dans les réponses du Verlauf.
//  Tous les écrans à 390 px. DONNÉES INVENTÉES (le monde du banc, rien de plus). Rend une ligne « ERGEBNIS {json} ».
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const EIN = process.argv.includes("--ein");
// LOT 2 (M1 12:39Z) : --nur315 = seule la clé 315 (dokumente:ma_beteiligt_schluessel = "ein") sous EIN, et seulement les écrans
// des documents (MA et Verwaltung) : la fiche dit « octet pour octet égale à AUS » ; le banc compare le texte rendu.
const NUR315 = false;   // rendu-serveur : jamais 315
// M1 12:52Z : --nur334 = seule postfach:domaenen = "an" sous EIN (fiche m3/fiche-postfach-domaenen-37-1113), Datencenter à 390 px.
const NUR334 = false;   // rendu-serveur : jamais 334
const SATZ = arg("satz", "");
const CLES = { notiz: ["fuhrpark:fahrzeug_notiz_eng", "an"], maregel: ["app_state.ma_schreiben_nur_regel", "ein"], austritt: ["verlauf:austritt_satz_maske", "an"] };
if (!CLES[SATZ]) { console.error("--satz notiz|maregel|austritt"); process.exit(2); }
const [CLE, WERT] = CLES[SATZ];
// état de prod commun aux deux mondes (AUS et EIN), pour austritt : le masque ÉCRAN est déjà allumé en prod.
// v3 (nav37b …xxl3) : le monde porte les MODES de prod qui touchent la clé (instantané prod-read-from-1112.json, lu par A
// le 12.11 08:49Z), dans AUS ET dans EIN. Sans eux, l'écran lit une autre source qu'en prod (verlauf=kv par défaut ici).
const PROD = JSON.parse(fs.readFileSync(new URL("./prod-read-from-1112.json", import.meta.url), "utf8")).read_from;
const MODE = { austritt: /^verlauf(:kv)?$/, notiz: /^(kraftstoff|kvs:fuhrpark(:seit)?)$/, maregel: /^(eigen_zeile\.|antraege|kvs:antraege|abwesenheit:)/ }[SATZ];
const BASIS = { ...Object.fromEntries(Object.entries(PROD).filter(([k]) => MODE.test(k))),
  ...(SATZ === "austritt" ? { "verlauf:lohnsatz_maske": "an" } : {}) };   // lohnsatz_maske : allumée en prod le 13.11 06:01Z
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "rendu-37-dist")));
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
await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || $1::jsonb where key = 'read_from'`, [JSON.stringify({ ...BASIS, ...(EIN ? { [CLE]: WERT } : {}) })]);
// notiz : le monde n'a aucun véhicule ; 3 véhicules INVENTÉS (une note libre, un objet daten, un TÜV expiré), mêmes dans AUS et EIN.
if (SATZ === "notiz") {
  for (const [kz, typ, l100, tuev, notiz] of [["RB-RN 101", "auto", 6.5, "2027-06-30", "Rendu Notiz eins"], ["RB-RN 202", "bus", 9.8, "2026-02-01", "Rendu Notiz zwei"], ["RB-RN 303", "auto", null, "2027-12-31", null]]) {
    await db.query(`insert into public.fahrzeuge (kennzeichen, typ, verbrauch_l_100km, tuev_bis, notiz, daten) values ($1, $2::public.fahrzeug_typ, $3, $4::date, $5, $6::jsonb)`,
      [kz, typ, l100, tuev, notiz, JSON.stringify({ kennzeichen: kz, notiz })]);
  }
}
// austritt : une sortie INVENTÉE avec Stundenlohn (même forme que la ligne a2e-satz du banc pglite de a2-droits).
if (SATZ === "austritt") {
  const akteur = KONTEN.find((k) => k.drole === "master").id;
  const det = { id: "ma-rendu-a2e", name: "Rendu Austritt", austritt: "2026-11-13", unbestaetigt: 2, stundenlohn: 17.5 };
  await db.query(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, payload, demo, quelle_key)
                  values (now(), 'stammdaten.rendu', 'stammdaten', 'mitarbeiter_entfernt', $1, 'Rendu', 'verwaltung', 'rendu-a2e-satz', 'Rendu Austritt', null, $2::jsonb, false, 'verlauf')`,
    [akteur, JSON.stringify({ details: det })]);
}
const readFrom = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0];

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

async function anmelden(drole) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 1000 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const fremd = []; const konsole = []; const rest_log = [];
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
    try {
      const u = new URL(url); let n = null; let lohn = false;
      try { const b = JSON.parse(antwort.body || "null"); n = Array.isArray(b) ? b.length : (b == null ? 0 : 1); lohn = /"stundenlohn"\s*:\s*17\.5/.test(antwort.body || ""); } catch { /* pas du JSON */ }
      rest_log.push({ m: r.method(), pfad: u.pathname.replace(/^\/rest\/v1\//, ""), status: antwort.status, n, lohn });
    } catch { /* journal seul */ }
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
  return { ctx, page, fremd, konsole, rest_log };
}

const klick = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
// passe 92 : l'écran Team (KommTeam) se charge à la demande ; on attend l'élément avant de le cliquer.
const klickWarten = async (page, sel, ms = 20000) => { await page.waitForSelector(sel, { timeout: ms, state: "attached" }).catch(() => {}); return klick(page, sel); };

async function schirm(sitz, s) {
  const { page } = sitz; const k0 = sitz.konsole.length; const f0 = sitz.fremd.length; const r0 = sitz.rest_log.length;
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
  if (s.klickText) {
    const ok = await page.evaluate((t) => { const b = [...document.querySelectorAll("button")].find((x) => (x.textContent || "").trim().includes(t)); if (b) b.click(); return !!b; }, s.klickText);
    r.schritte.push("texte « " + s.klickText + " »" + (ok ? " ✓" : " absent")); await warten(3000);
  } else for (const sel of s.schritte || []) { const ok = await klickWarten(page, sel); r.schritte.push(sel + (ok ? " ✓" : " absent")); await warten(1500); }
  r.wurzel = await page.waitForSelector(s.wurzel, { timeout: 20000 }).then(() => true).catch(() => false);
  await warten(1500);
  r.mass = await page.evaluate(messen, s.wurzel);
  await page.keyboard.press("Tab");
  r.fokus = r.wurzel ? await page.evaluate(fokusMessen, s.wurzel) : null;
  r.zeichen = s.zeichen ? (await page.locator(s.zeichen).count()) : null;
  if (NUR334) {
    r.domaenen = await page.evaluate(() => [...document.querySelectorAll('[data-anker="datencenter.postfach"] [data-domaene]')].map((b) => b.getAttribute("data-domaene")));
    r.stumm = await page.evaluate(() => [...document.querySelectorAll("[data-quelle-stumm]")].map((b) => b.getAttribute("data-quelle-stumm")));
    r.breite = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, sicht: window.innerWidth }));
  }
  r.text = r.wurzel ? await page.evaluate((w) => ((document.querySelector(w) || {}).innerText || "").replace(/\s+/g, " ").trim(), s.wurzel) : null;
  r.zeichenMass = s.zeichen && r.zeichen ? await page.evaluate(messen, s.zeichen) : null;
  if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, `${EIN ? "ein" : "aus"}-${s.nr}.png`), fullPage: false }).catch(() => {}); }
  if (s.danach && r.zeichen) {
    await klick(page, s.danach.klick); await warten(2000);
    const da = await page.waitForSelector(s.danach.wurzel, { timeout: 15000 }).then(() => true).catch(() => false);
    r.danach = { wurzel: da, mass: da ? await page.evaluate(messen, s.danach.wurzel) : null, fokus: da ? await page.evaluate(fokusMessen, s.danach.wurzel) : null };
    if (BILDER) await page.screenshot({ path: path.join(BILDER, `${EIN ? "ein" : "aus"}-${s.nr}-danach.png`) }).catch(() => {});
    await page.keyboard.press("Escape").catch(() => {});
  }
  const nVorSonde = sitz.rest_log.length; const kVorSonde = sitz.konsole.length;   // les appels de la sonde ne comptent pas dans le jugement « REST en erreur neuf », ni sa console (A8 : son refus VOULU sous EIN, 403, s'écrit en console)
  if (s.sonde && SATZ === "notiz") {
    // appel DIRECT au serveur (double), avec la session du profil : la liste (sans notiz) et la colonne notiz.
    r.sonde = await page.evaluate(async (fake) => {
      const k = Object.keys(localStorage).find((x) => /auth-token/.test(x));
      const tok = k ? (JSON.parse(localStorage.getItem(k)) || {}).access_token : null;
      if (!tok) return { fehler: "kein Token" };
      const h = { apikey: "sb_publishable_bank", Authorization: "Bearer " + tok };
      const liste = await fetch(fake + "/rest/v1/fahrzeuge?select=id,kennzeichen,tuev_bis&kennzeichen=like.RB-RN*", { headers: h });
      const lt = await liste.text(); let ln = null; try { const b = JSON.parse(lt); ln = Array.isArray(b) ? b.length : null; } catch { /* rien */ }
      const notiz = await fetch(fake + "/rest/v1/fahrzeuge?select=kennzeichen,notiz&kennzeichen=like.RB-RN*", { headers: h });
      const nt = await notiz.text();
      return { listeStatus: liste.status, listeN: ln, notizStatus: notiz.status, notizGesehen: /Rendu Notiz/.test(nt) };
    }, FAKE).catch((e) => ({ fehler: String(e).slice(0, 200) }));
  } else if (s.sonde) {
    // appel DIRECT au serveur (double), avec la session du profil : RPC verlauf_seite et lecture d'event_log.
    r.sonde = await page.evaluate(async (fake) => {
      const k = Object.keys(localStorage).find((x) => /auth-token/.test(x));
      const tok = k ? (JSON.parse(localStorage.getItem(k)) || {}).access_token : null;
      if (!tok) return { fehler: "kein Token" };
      const h = { apikey: "sb_publishable_bank", Authorization: "Bearer " + tok, "content-type": "application/json" };
      const rpc = await fetch(fake + "/rest/v1/rpc/verlauf_seite", { method: "POST", headers: h, body: JSON.stringify({ p_domaene: "stammdaten", p_limit: 500 }) });
      const rt = await rpc.text();
      const dir = await fetch(fake + "/rest/v1/event_log?select=ref_text,payload&ref_text=eq.rendu-a2e-satz", { headers: h });
      const dt = await dir.text();
      const lohn = (t) => /"stundenlohn"\s*:\s*17\.5/.test(t);
      let dn = null; try { const b = JSON.parse(dt); dn = Array.isArray(b) ? b.length : null; } catch { /* rien */ }
      return { rpcStatus: rpc.status, rpcZeile: /rendu-a2e-satz/.test(rt), rpcLohn: lohn(rt), direktStatus: dir.status, direktN: dn, direktLohn: lohn(dt) };
    }, FAKE).catch((e) => ({ fehler: String(e).slice(0, 200) }));
  }
  r.konsole = sitz.konsole.slice(k0, kVorSonde); r.sondeKonsole = sitz.konsole.slice(kVorSonde); r.fremd = sitz.fremd.slice(f0);   // A8 : console de l'écran seule ; celle de la sonde à part, non jugée
  // journal REST de l'écran, à partir de l'ouverture de la session (le chargement compte : l'app lit au démarrage).
  r.rest = sitz.rest_log.slice(0, nVorSonde);
  r.restFehler = [...new Set(r.rest.filter((x) => x.status >= 400).map((x) => x.m + " " + x.pfad + " " + x.status))];
  r.lohnGesehen = r.rest.some((x) => x.lohn);
  r.fahrzeugeN = (r.rest.filter((x) => x.m === "GET" && /^fahrzeuge$/.test(x.pfad) && x.status < 400).map((x) => x.n).pop()) ?? null;
  r.breite = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, sicht: window.innerWidth }));
  void r0;
  return r;
}

const out = { ein: EIN, nur315: NUR315, nur334: NUR334, schluessel334: readFrom ? (typeof readFrom.value === "string" ? JSON.parse(readFrom.value) : readFrom.value)["postfach:domaenen"] || null : null, schluessel315: readFrom ? (typeof readFrom.value === "string" ? JSON.parse(readFrom.value) : readFrom.value)["dokumente:ma_beteiligt_schluessel"] || null : null, read_from_schluessel: Object.keys(SCHLUESSEL).filter((k) => readFrom && readFrom.value && JSON.parse(typeof readFrom.value === "string" ? readFrom.value : JSON.stringify(readFrom.value))[k] === SCHLUESSEL[k]).length, schirme: [], anmeldung: {} };
out.satz = SATZ; out.cle = CLE; out.wert = EIN ? WERT : null;
out.readFrom = readFrom ? (typeof readFrom.value === "string" ? JSON.parse(readFrom.value) : readFrom.value) : null;
const sitze = new Map();
const P334 = { view: "datencenter", schritte: ['[data-anker="datencenter.postfach.rahmen"] > summary'], wurzel: '[data-anker="datencenter"]', zeichen: '[data-anker="datencenter.postfach"]', zeichenEin: true };
const SCHIRME_334 = ["chefin", "lohn", "material", "einsatzleiter"].map((d) => ({ nr: "334-" + d, drole: d, ...P334 }));
const SCHIRME_315 = [
  { nr: "315-ma-heute", drole: "mitarbeiter", tab: "heute", wurzel: '.macontent[data-ma-tab="heute"]', zeichen: null },
  { nr: "315-ma-profil", drole: "mitarbeiter", tab: "heute", schritte: ['[data-anker="ma-kopf-menu"]', '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]'], wurzel: '.macontent[data-ma-tab="profil"]', zeichen: null },   // MeineUnterschriften (maKatalog → dokumente_ma_koepfe_lesen) ; nav37 13:38Z : avatar = ma-kopf-menu → ligne Profil (MaKopfTor.jsx:60/137)
];
const MA = (nr, tab, extra = {}) => ({ nr, drole: "mitarbeiter", tab, wurzel: `.macontent[data-ma-tab="${tab}"]`, zeichen: null, ...extra });
const SAETZE = {
  notiz: [
    MA("notiz-ma-tank", "tank"),
    // « Neue Anfrage » (TankMa.jsx:84) ouvre TankBlattNeu → KraftstoffAnfrage, qui lit la liste des véhicules (kraftstoff/repository.js:2580).
    MA("notiz-ma-anfrage", "tank", { klickText: "Neue Anfrage", wurzel: "body", zeichen: ".kfs-list .kfs-schicht", sonde: true }),
    // Dispo : la Lage (écran de départ, prouvé au banc 302) ; le journal REST couvre les lectures du démarrage (fuhrpark/uebersicht, leitstand).
    { nr: "notiz-fuhrpark", drole: "fuhrpark", view: "lage", wurzel: '[data-anker="lage.tor"]', zeichen: null, sonde: true },
    { nr: "notiz-kraftstoff", drole: "kraftstoff", view: "lage", wurzel: '[data-anker="lage.tor"]', zeichen: null },
  ],
  maregel: ["heute", "plan", "antr", "tank", "profil", "chat"].map((t) => MA("maregel-" + t, t)),
  // nav37b …xxl3 : en prod read_from.verlauf = "kv" (ETAT-CIBLE) : l'écran Verlauf du TL lit le KV, pas verlauf_seite. La fuite
  // que ferme la clé passe par le SERVEUR, appelé directement avec la session du profil : la sonde (sonde: true) le fait
  // depuis la page, avec le jeton de la session, vers le double. lohn n'a pas le menu Verlauf : sa Lage (elle lit verlauf_seite).
  austritt: [
    ...["teamleiter", "qm", "master"].map((d) => ({ nr: "austritt-" + d, drole: d, view: "verlauf", wurzel: '[data-anker="verlauf"]', zeichen: null, sonde: true })),
    { nr: "austritt-lohn", drole: "lohn", view: "lage", wurzel: '[data-anker="lage.tor"]', zeichen: null, sonde: true },
  ],
};
for (const s of SAETZE[SATZ]) {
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
