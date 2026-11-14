// ============================================================
//  M1.allumage (13.11.2026, ordre M1 09:36Z) — RENDU DES ÉCRANS ALLUMÉS AU TRAIN 37.
//  Leçon du matin : les cartes SMART de la Lage, allumées, sans polster (texte collé au bord, bouton gris natif).
//  Gabarit : src/modules/ln/__tests__/hotfix-1113-register-v5/erloes-mehrfach.mjs et perf-stamm-1111/stamm-oeffnen.mjs
//  (build de prod local, monde PGlite scripts/r33/boot-bank/welt.mjs, double PostgREST). Tout ce qui n'est ni l'app
//  locale ni le double est abandonné et compté. DONNÉES INVENTÉES (le monde du banc, rien de plus).
//
//    node src/__tests__/allumage-37-rendu/rendu-37.mjs --dist <dir> [--ein] [--neu-bauen] [--bilder <dir>]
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
// --welt-cles (nav37 …nf28) : le monde de démo n'a ni projet, ni leçon, ni véhicule, ni dossier, ni document de Personal.
// On en pose UN de chaque, INVENTÉ, dans AUS ET dans EIN (mêmes données), pour que les clés C, D3, D5 aient quelque chose à montrer.
if (process.argv.includes("--welt-cles")) {
  const kvSetz = (k, w) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1000)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(w)]);
  const LV_POS = { nr: "01.01.0010.", kurztext: "[h] Einsatz Sicherungsaufsicht", preis: 50, mengeLV: 1000, mengeNT: 0 };
  await kvSetz("state:projekte", [{ id: "P-T51", titel: "Projekt T51 (fiktiv)", pnr: "T51-0001", kunde: "InfraGo", anrs: [],
    zeitraum: { von: "2026-09-01", bis: "2026-12-31" }, budget: { gesamt: 50000 }, sollStunden: {}, archiviert: false,
    lose: [{ id: "los_010", projektNr: "T51-LOS-010", titel: "Los 010", abrufe: [], rechnungsSchluessel: [], positionen: [LV_POS] }] }]);
  await kvSetz("state:nachtraege", [{ id: "nt1", nr: "N-001", projektId: "P-T51", ref: "lv:los_010", typ: "budget", betreff: "NT N-001",
    status: "eingereicht", betrag: 15000, eingereichtTs: "2026-11-02T08:00:00.000Z", verlauf: [],
    positionen: [{ nr: "01.01.0010.", kurztext: LV_POS.kurztext, einheit: "h", preis: 50, menge: 300 }] }]);
  await kvSetz("state:lehren", [
    { id: "lehre:ln:bank1", text: "Unterschrift nur durch Bauüberwacher vor Ort (erfunden)", bereich: "ln", geltung: { kunde: "InfraGo" },
      aktion: "kontakt_unterschrift", quelle: { verlaufIds: ["bank-v1"], dokumente: [] }, autor: "Bank", am: "2026-11-01T08:00:00Z", ereignisse: [] },
    { id: "lehre:ln:bank2", text: "Anderer Kunde: Stundenzettel doppelt (erfunden)", bereich: "ln", geltung: { kunde: "Fwd" },
      aktion: "kontakt_unterschrift", quelle: { verlaufIds: ["bank-v2"], dokumente: [] }, autor: "Bank", am: "2026-11-01T08:00:00Z", ereignisse: [] }]);
  await kvSetz("state:fuhrpark", { fahrzeuge: [{ id: "fz-bank-1", kennzeichen: "KL-JS 101", name: "VW Caddy", typ: "auto", status: "verfuegbar", tuevBis: "2027-06-30" }],
    zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [] });
  await kvSetz("state:dossiers", [{ id: "dos-bank1-1", faktId: "f-bank-1", nr: 1, stand: "offen", version: 1, profile: ["chefin"], woche: null,
    angelegtAm: "2026-11-12T08:00:00Z", fakt: { id: "f-bank-1", regel: "R7", text: "Prüfung offen – Gerüst", baustelle: "Baustelle Süd", besitzer: "chefin", schwere: "orange" },
    faktDa: true, fassungen: [], loesung: null, aufschub: null, entscheidungen: [], abschluss: null, weitergegebenAn: [], ketten: [], verlauf: [] }]);
  await kvSetz("state:anschlaege", { items: [{ id: "an-bank-1", titel: "Aushang Bank (erfunden)", text: "Sicherheitsunterweisung am Montag 7 Uhr (erfunden).",
    dateiName: null, dateiId: null, zielgruppe: "alle", gueltigBis: null, von: "Bank", vonRolle: "chefin", ts: "2026-11-12T08:00:00.000Z" }] });
  await kvSetz("state:verwaltung", { dokumentTypen: [{ id: "dt-bank-1", name: "Führungszeugnis", kategorie: "allgemein", warnungTage: 30 }],
    maDokumente: [{ id: "md-bank-1", mitarbeiterId: "fabian-nack", typId: "dt-bank-1", ausgestelltAm: "2026-01-10", ablaufAm: "2027-01-10" }], schulungen: [], kostenPositionen: [] });
}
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
  // nav37 …nf28 : étapes génériques. « wahl » : [déclencheur, début du texte de l'option] (JosanWahl) ; « klickText » : un bouton par son texte.
  for (const st of s.vorher || []) {
    if (st.wahl) {
      const a = await klickWarten(page, st.wahl[0]); await warten(800);
      const b = await page.evaluate((t) => { const o = [...document.querySelectorAll('[role=option]')].find((x) => (x.textContent || "").trim().startsWith(t)); if (o) o.click(); return !!o; }, st.wahl[1]);
      r.schritte.push(`wahl ${st.wahl[0]} « ${st.wahl[1]} » ` + (a && b ? "✓" : "absent")); await warten(2000);
    } else if (st.wenn) {
      // [sélecteur, attribut, valeur, à cliquer] : clique seulement si l'attribut a cette valeur (ex. en-tête de Team replié : data-kopf="zu").
      const ok = await page.evaluate(([q, at, w, k]) => { const e = document.querySelector(q); if (!e || e.getAttribute(at) !== w) return "déjà"; const b = document.querySelector(k); if (b) b.click(); return b ? "✓" : "absent"; }, st.wenn);
      r.schritte.push(`wenn ${st.wenn[0]}[${st.wenn[1]}=${st.wenn[2]}] → ${st.wenn[3]} ${ok}`); await warten(1500);
    } else if (st.text) {
      const ok = await page.evaluate((t) => { const b = [...document.querySelectorAll("button, [role=button], summary, a, tr, li")].find((x) => (x.textContent || "").includes(t) && x.getBoundingClientRect().width > 0); if (b) b.click(); return !!b; }, st.text);
      r.schritte.push(`texte « ${st.text} » ` + (ok ? "✓" : "absent")); await warten(2000);
    } else { const ok = await klickWarten(page, st.sel); r.schritte.push(st.sel + (ok ? " ✓" : " absent")); await warten(1800); }
  }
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
// Clés C, D3, D5 (nav37 …nf28 ; chemins lus dans le code de la prod 1e9ec7af02) — à jouer avec --welt-cles.
const PROJ = '[data-anker="projekte.projekt"][data-such-key="projekt:P-T51"]';
const SCHIRME_CLES = [
  { nr: "C-register", drole: "projektmanager", view: "projekte", vorher: [{ sel: PROJ }], wurzel: '[data-anker="projekte.nachtraege"]', zeichen: '[data-tracker="register"]', zeichenEin: true },
  { nr: "C-alarm", drole: "projektmanager", view: "projekte", vorher: [{ sel: PROJ }, { sel: '[data-testid="trk-reiter-alarm"]' }], wurzel: '[data-testid="lv-lose"]', zeichen: '[data-anker="tracker-alarm-zentrale"]', zeichenEin: true },
  { nr: "C-erfassen", drole: "projektmanager", view: "projekte", vorher: [{ sel: PROJ }, { text: "Nachtrag frei erfassen" }], wurzel: '[data-anker="projekte.nachtraege"]', zeichen: '[data-tracker="los-wahl"]', zeichenEin: true },
  { nr: "D3-akte", drole: "chefin", view: "postfach", vorher: [{ wahl: ['[data-anker="postfach"] button', "Karlsruhe Gbf"] }, { sel: '[data-anker="bau-postfach.akte"]' }, { sel: '[data-anker="akte.verbunden-mehr"]' }, { text: "Lektion" }],
    wurzel: '[data-anker="akte.verbunden-schirm"]', zeichen: '[data-anker="verbunden-zeile"]', zeichenEin: true },
  { nr: "D5-ln", drole: "lnb", view: "ln", vorher: [{ sel: '.ln-reiter button[data-gruppe="vorbereitung"]' }, { sel: '[data-anker="lnw.baustelle-waehlen"]' }, { sel: '[data-anker="lnw.baustelle-waehlen.blatt"] [role=option]:not([data-wert=""])' }],
    wurzel: "body", zeichen: '[data-anker="verbunden"][data-objekt="ln"]', zeichenEin: true },
  { nr: "D5-fahrzeug", drole: "fuhrpark", view: "fzliste", wurzel: '[data-anker="fzliste"]', zeichen: '[data-anker="verbunden"][data-objekt="fahrzeug"]', zeichenEin: true },
  { nr: "D5-monat", drole: "lohn", view: "lohnauto", wurzel: '[data-anker="lohnauto"]', zeichen: '[data-anker="verbunden"][data-objekt="monat"]', zeichenEin: true },
  { nr: "D5-dossier", drole: "chefin", view: "lage", vorher: [{ sel: '[data-anker="lage.dossiers.oeffnen"][data-stapel="offen"]' }, { sel: '[data-anker="dossiers.zeile"][data-dossier="dos-bank1-1"]' }],
    wurzel: '[data-anker="dossier.tor"]', zeichen: '[data-anker="verbunden"][data-objekt="dossier"]', zeichenEin: true },
  // Programme complet l.9 (anschlaege:nur_besetzte_rollen) : Team › Schwarzes Brett de la chefin (darfVerwalten → compteur « x/y Disposition »),
  // chemin du parcours P067-1a. L'élément est là sous AUS ET sous EIN (dans le monde de banc tous les rôles sont portés) : on juge l'écran.
  { nr: "B9-brett", drole: "chefin", view: "showroom", vorher: [{ wenn: ["#komm-maquette #app", "data-kopf", "zu", '[data-anker="team.kopf.umschalten.liste"]'] }, { text: "Schwarzes Brett" }],
    wurzel: '[data-anker="teamleiter-schwarzes-brett"]', zeichen: '[data-anker="teamleiter-schwarzes-brett"]', zeichenEin: null },
  // Programme complet l.15 (kraftstoff:wochen_archiv=an) : Leitstand › Verbrauch (KraftstoffFuelView, App.jsx view "fuel") et Tank du MA (TankMa).
  { nr: "K15-leitstand", drole: "kraftstoff", view: "fuel", vorher: [{ sel: '[data-anker="kraftstoff.reiter-verbrauch"]' }], wurzel: '[data-anker="kraftstoff.leitstand"]', zeichen: '[data-anker="kraftstoff.dossier"]', zeichenEin: true },
  { nr: "K15-ma", drole: "mitarbeiter", tab: "tank", wurzel: '.macontent[data-ma-tab="tank"]', zeichen: '[data-anker="kraftstoff.meine-wochen"]', zeichenEin: true },
  // L3 (clone M5, 13.11) : l.17 chat:nach_abschluss(+_tage) — Team du MA (TeamFil) ; l.20 nk:zweite_meldung — registre NK du QM
  // (App.jsx view "abweichungen" → NkRegister). Effets surtout serveur : on juge l'écran avec la clé EIN (zeichen null, comme 307/310).
  { nr: "L17-chat", drole: "mitarbeiter", tab: "chat", wurzel: '.macontent[data-ma-tab="chat"]', zeichen: null },
  { nr: "L20-nk-qm", drole: "qm", view: "abweichungen", wurzel: '[data-anker="abweichungen.tor"]', zeichen: null },
  // L38-A (clone M5, 14.11, prod d1566 = train 38) : 12 gardes client. Écrans : Durchführung (App.jsx view "durchfuehrung", volet df-volet)
  // et Lohn › Monat (lohnauto) ; + 315-ma-heute (Für dich), 315-ma-profil (Meine Unterschriften), 302 (Lage : Ketten-Kompass). zeichen null.
  { nr: "L38-df", drole: "chefin", view: "durchfuehrung", wurzel: DISPO_WURZEL, zeichen: null },
  { nr: "L38-lohn", drole: "lohn", view: "lohnauto", wurzel: '[data-anker="lohnauto"]', zeichen: null },
  { nr: "D5-dokument", drole: "verwaltung", view: "dokumente", vorher: [{ text: "Fabian Nack" }], wurzel: "body", zeichen: '[data-anker="verbunden"][data-objekt="dokument"]', zeichenEin: true },
];
const ALLE = [...SCHIRME_CLES, ...SCHIRME, ...SCHIRME_334, ...SCHIRME_315, { ...SCHIRME.find((x) => x.nr === "326"), nr: "326-qm", drole: "qm" }];   // contrôle visuel : 326 vu aussi par QM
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
