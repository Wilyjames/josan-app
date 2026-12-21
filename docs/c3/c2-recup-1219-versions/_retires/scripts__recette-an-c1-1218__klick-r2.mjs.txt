#!/usr/bin/env node
// ============================================================
//  TERRAIN 19.12 · vérification de R2 en VRAI DOM (ordre COORD 06:34Z) : on CLIQUE.
//  Carte = PROD-CLES-0602 (--prod <tsv>) + R0 + R1 + R2 + hôtes (RALLUMAGE-V2-1219.md), R3 forcé AUS. Passage --modi :
//  en plus concept:v2_ecran_modi_1218 + concept:v2_zwilling_reel_1219 (Karte de V2Modi, Tagesberichte Team > Cockpit).
//  Chromium, boot-bank R33 (PGlite, toutes les migrations, RLS par compte, aucun réseau). Pour chaque profil et largeur,
//  chaque page hôte est parcourue : chaque bouton / onglet / geste atteignable dans une zone V2 est cliqué une fois
//  (une signature = ancre + texte), y compris ceux qu'un clic précédent fait apparaître. Après CHAQUE clic :
//    erreur de page (pageerror / console.error / HTTP ≥ 500 nouveau) ; trace de copie (Kopie, erfunden, Baustelle A/B/C,
//    v2·36cd) ; montant (€) dans une zone V2 ; Kennung d'un MA dans une zone V2 ; « 0 » isolé dans une zone V2 (relevé
//    avec son contexte, jugé à la main : un 0 mesuré n'est pas un défaut, un 0 inventé l'est).
//    node scripts/recette-an-c1-1218/klick-r2.mjs --prod <PROD-CLES-0602.tsv> --rollen chefin,einsatzleiter,verwaltung,mitarbeiter
//        --breiten 390,1280 [--modi] --json <fichier> [--neu-bauen] [--dist <dir>]
//  Données ERFUNDEN (boot-bank) : aucun nom réel. Sortie 0 si aucun rouge.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { GELD_PROFILE_RECETTE } from "./lecks.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-klick-dist")));
const FAKE = "https://bank.supabase.co";
const ROLLEN = String(arg("rollen", "chefin,einsatzleiter,verwaltung,mitarbeiter")).split(",").filter(Boolean);
const BREITEN = String(arg("breiten", "390,1280")).split(",").map(Number);
const MODI = flag("modi");
const MAX_KLICKS = Number(arg("max", "160"));
const log = (s) => console.error(s);

// --- la carte ---
const R0 = ["concept:v2_dossier_1216", "concept:v2_gedaechtnis_1216", "concept:v2_l0_1216", "concept:v2_personal_1216", "concept:v2_propagation_1216",
  "concept:v2_resilienz_1216", "concept:v2_ressourcen_1216", "concept:v2_szenario_1216", "concept:v2_zeit_1216", "concept:v2_ziel_1216",
  "concept:v2_ausfuehrung_1216", "concept:v2_quellen_1218", "concept:v2_modell_1218"];
const R1 = ["concept:v2_dossier_1218", "concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218", "concept:v2_ueberwachung_1218",
  "concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217"];
const R2 = ["concept:v2_lage_kopf_details_1218", "concept:v2_lage_gesten_1218", "concept:v2_libellen_1218", "concept:v2_bedingungen_libell_1218",
  "concept:v2_signale_1218", "concept:v2_signal_zustaende_1218", "concept:v2_assistent_1218", "concept:v2_quellen_zeit_1218", "concept:v2_warum_1218"];
const HOSTS = ["concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217", "concept:v2_ecran_mz_1217",
  "concept:v2_ecran_terrain_1217", "concept:v2_zwilling_echt_1218", "fix:v2_leitung_kennung_1219",
  "fix:v2_bestaetigt_ungelesen_1219", "concept:v2_audit_terrain_1218", "concept:v2_terrain_l1_1218", "concept:v2_befund_l2_1218", "concept:v2_ereignisse_r10_1218"];   // COORD 08:13Z
const R3 = ["concept:v2_zwilling_suite_1218", "concept:v2_ergebnis_1218", "concept:v2_ergebnis_echt_1219", "concept:v2_krise_voll_1218",
  "concept:v2_vergleich_tranche_1218", "concept:v2_ecran_stadt_1217"];
const MODI_PLUS = ["concept:v2_ecran_modi_1218", "concept:v2_zwilling_reel_1219"];
const TUER = /^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_)/;
const PROD = {};
for (const z of fs.readFileSync(arg("prod"), "utf8").split("\n")) {
  if (!z.trim() || z.startsWith("#")) continue;
  const [k, v] = z.split("\t"); if (!k || v === undefined || TUER.test(k) || k === "vernetzung:wirkung_lohn_1217") continue;
  try { PROD[k] = JSON.parse(v); } catch { PROD[k] = v; }
}

// --- build (faux hôtes ; jamais une clé réelle) ---
if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  log("vite build → " + DIST);
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_/.test(k))), NODE_ENV: "production",
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) { log("klick : le build porte un hôte Supabase réel — refaire avec --neu-bauen ; arrêt."); process.exit(2); } }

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
const MA_NAMEN = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value).mitarbeiter.map((m) => ({ id: String(m.id), name: String(m.name) }));
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const KARTE = { ...welt0, ...PROD };
for (const s of [...R0, ...R1, ...R2, ...HOSTS, ...(MODI ? MODI_PLUS : [])]) KARTE[s] = "an";
for (const s of R3) KARTE[s] = "aus";
await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(KARTE)]);
log(`carte : ${Object.keys(PROD).length} clés prod + ${R0.length + R1.length + R2.length + HOSTS.length} AN${MODI ? " + modi/reel" : ""} ; R3 AUS ; echte_daten=${KARTE["concept:v2_echte_daten_1217"]} namen_verdikt=${KARTE["fix:v2_namen_verdikt_1219"]}`);

const SEITEN_BUERO = MODI ? [{ id: "tagesberichte_team>Cockpit", pfad: "/tagesberichte_team" }]   // Cockpit = onglet de départ (start = "cockpit") ; un clic sur « Cockpit » prendrait le fil d'Ariane
  : [{ id: "lage", pfad: "/lage" }, { id: "plan", pfad: "/plan" }, { id: "mein_zwilling", pfad: "/mein_zwilling" }];
const SEITEN_MA = MODI ? [] : [{ id: "ma/heute", tab: "heute" }, { id: "ma/plan", tab: "plan" }];
const UHR = new Date(arg("uhr", new Date().toISOString().slice(0, 10) + "T09:00:00Z"));
const VERBOTEN = /abmelden|löschen|entfernen|absenden|logout/i;
// Les 6 questions de Josan (concept 15.3) : ce qui est impossible, double, pourquoi, une absence, embaucher, après la décision.
const JOSAN = ["Welche Schichten sind diese Woche nicht möglich?", "Wer ist diese Woche zweimal eingeplant?", "Warum ist eine Schicht diese Woche nicht möglich?",
  "Was passiert, wenn ein Mitarbeiter morgen ausfällt?", "Lohnt es sich, mehr Personal einzustellen?", "Was ist nach meiner Entscheidung passiert?"];

async function sitzung(drole, breite) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const istMa = drole === "mitarbeiter";
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.clock.setFixedTime(UHR);
  const fehler = []; const konsole = []; const vier = [];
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
    if (!url.startsWith(FAKE)) return route.abort();
    offen++; letzte = performance.now();
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e).slice(0, 200) }) }; }
    offen--; letzte = performance.now();
    if (antwort.status >= 500) { const u = new URL(url); fehler.push(`${antwort.status} ${r.method()} ${u.pathname.replace(/^\/(rest|auth|functions)\/v1\//, "")}`); }
    if (antwort.status >= 400 && antwort.status < 500) { const u = new URL(url); vier.push(`${antwort.status} ${r.method()} ${u.pathname.replace(/^\/(rest|auth|functions)\/v1\//, "")} ${String(antwort.body || "").slice(0, 120)}`); }
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  page.on("console", (c) => { if (c.type() === "error") konsole.push(c.text().replace(/\s+/g, " ").slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e && e.message || e).slice(0, 200)));
  const ruhig = async (max = 8000) => { const bis = performance.now() + max;
    while (performance.now() < bis) { const boot = await page.evaluate(() => !!document.querySelector(".boot")).catch(() => true);
      if (!boot && offen === 0 && performance.now() - letzte > 500) return true; await page.waitForTimeout(80); } return false; };
  await page.goto(APP + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  if (!istMa) { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav, .ma-nav, nav.tabbar, nav", { timeout: 90000 }).catch(() => {});
  await ruhig(15000);

  const hin = async (s) => {
    if (s.pfad) await page.evaluate((p) => { window.history.pushState({}, "", p); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, s.pfad).catch(() => {});
    if (s.tab) await page.evaluate((t) => { const el = document.querySelector(`[data-anker="ma-tab-${t}"]`); if (el) el.click(); }, s.tab).catch(() => {});
    await page.waitForTimeout(250); await ruhig();
    if (s.reiter) { await page.evaluate((t) => { const el = [...document.querySelectorAll("[role=tab]"), ...document.querySelectorAll("button, a")].find((x) => (x.innerText || "").trim().split("\n")[0].trim() === t); if (el) el.click(); }, s.reiter).catch(() => {}); await page.waitForTimeout(250); await ruhig(); }
  };
  // Les cibles : boutons, onglets, gestes, summary — dans une zone V2 (.v2e, .v2t, [data-anker^=v2], [data-geste]).
  const ziele = () => page.evaluate(() => {
    const SEL = ".v2e button, .v2e [role=tab], .v2e summary, .v2t button, .v2t [role=tab], [data-anker^='v2'] button, [data-anker^='v2'] [role=tab], [data-anker^='v2'] summary, [data-anker^='v2'] a[href]";
    const out = []; const seen = new Map();
    for (const el of document.querySelectorAll(SEL)) {
      if (!el.getClientRects().length || el.disabled || el.getAttribute("aria-disabled") === "true") continue;
      const a = el.closest("[data-anker]"); const anker = a ? a.getAttribute("data-anker") : "?";
      const txt = (el.innerText || el.getAttribute("aria-label") || el.getAttribute("data-geste") || "").replace(/\s+/g, " ").trim().slice(0, 60);
      const basis = `${anker}|${el.getAttribute("data-geste") || ""}|${el.getAttribute("data-modus-wahl") || ""}|${txt}`;
      const n = seen.get(basis) || 0; seen.set(basis, n + 1);
      out.push({ sig: basis + "#" + n, txt });
    }
    return out;
  });
  const klick = (sig) => page.evaluate((sig) => {
    const SEL = ".v2e button, .v2e [role=tab], .v2e summary, .v2t button, .v2t [role=tab], [data-anker^='v2'] button, [data-anker^='v2'] [role=tab], [data-anker^='v2'] summary, [data-anker^='v2'] a[href]";
    const seen = new Map();
    for (const el of document.querySelectorAll(SEL)) {
      if (!el.getClientRects().length || el.disabled || el.getAttribute("aria-disabled") === "true") continue;
      const a = el.closest("[data-anker]"); const anker = a ? a.getAttribute("data-anker") : "?";
      const txt = (el.innerText || el.getAttribute("aria-label") || el.getAttribute("data-geste") || "").replace(/\s+/g, " ").trim().slice(0, 60);
      const basis = `${anker}|${el.getAttribute("data-geste") || ""}|${el.getAttribute("data-modus-wahl") || ""}|${txt}`;
      const n = seen.get(basis) || 0; seen.set(basis, n + 1);
      if (basis + "#" + n === sig) { el.scrollIntoView({ block: "center" }); el.click(); return true; }
    }
    return false;
  }, sig);
  const messen = () => page.evaluate(() => {
    const wurzel = document.querySelector("main") || document.body;
    const roots = [...document.querySelectorAll(".v2e, .v2t, [data-anker^='v2']")].filter((el) => el.getClientRects().length && !el.parentElement.closest(".v2e, .v2t, [data-anker^='v2']"));
    return { pfad: location.pathname, text: wurzel.innerText || "", v2: roots.map((r) => ({ anker: r.getAttribute("data-anker") || r.className.split(" ")[0], text: r.innerText || "" })) };
  });

  const SPUR = /[Ee][Rr][Ff][Uu][Nn][Dd][Ee][Nn]|(^|[^\p{L}])(Kopie|KOPIE)(?![\p{L}])|(Baustellen?|BAUSTELLEN?) [ABC](?![\p{L}\d])|v2·36cd/gmu;
  const CSS_TEXT = /container-name|container-type|@media|@container|[{}]|:root|(^|[\s;])--[a-z][a-z0-9-]*\s*:/gmu;
  const BETRAG = /\d[\d.]*,\d{2}\s?€|€\s?\d|\d\s?€|\d\s?EUR(?![\p{L}])/gu;
  const NULL = /(^|[^\d.,\p{L}])0(?![\d.,])(\s?[\p{L}%][\p{L}.]*)?/gmu;
  const kontext = (t, i) => t.slice(Math.max(0, i - 40), i + 40).replace(/\s+/g, " ");
  const funde = [];
  const pruefen = async (wo) => {
    const m = await messen();
    const rot = (art, detail) => funde.push({ art, wo, detail });
    for (const x of m.text.matchAll(CSS_TEXT)) rot("CSS-Text sichtbar", `« ${kontext(m.text, x.index)} »`);
    for (const x of m.text.matchAll(/rechnung-[0-9a-z]{3,}/gu)) rot("Rechnungs-Id sichtbar (R-8)", `« ${kontext(m.text, x.index)} »`);
    for (const x of m.text.matchAll(SPUR)) { const inV2 = m.v2.some((r) => r.text.includes(x[0].trim())); rot("Kopie-Spur", `${inV2 ? "V2" : "V1?"} « ${kontext(m.text, x.index)} »`); }
    for (const r of m.v2) {
      for (const x of r.text.matchAll(BETRAG)) rot(GELD_PROFILE_RECETTE.includes(drole) ? "Betrag (Geld-Recht)" : "Betrag", `@${r.anker} « ${kontext(r.text, x.index)} »`);
      for (const ma of MA_NAMEN) { const re = new RegExp(`(^|[^\\p{L}\\d])${ma.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\d])`, "gmu"); for (const x of r.text.matchAll(re)) rot("Kennung", `@${r.anker} ${ma.id} « ${kontext(r.text, x.index)} »`); }
      for (const x of r.text.matchAll(NULL)) rot("Null (prüfen)", `@${r.anker} « ${kontext(r.text, x.index)} »`);
    }
    return m;
  };

  const ergebnis = [];
  // Josan (concept 15.3, domaine V2 de lib/assistent) : les 6 questions, posées dans le champ de l'Assistent. Chaque réponse
  // (le texte NOUVEAU de la page) passe les mêmes contrôles : trace de copie, montant hors Geld, Kennung, « 0 » à juger.
  if (!istMa && !MODI) {
    const k0 = konsole.length, n0 = funde.length; const antworten = [];
    await hin({ pfad: "/assistent" });
    for (const frage of JOSAN) {
      const vor = await page.evaluate(() => (document.querySelector("main") || document.body).innerText || "").catch(() => "");
      const kk = konsole.length, vv = vier.length;
      const da = await page.evaluate(() => !!document.querySelector("#assistent-eingabe")).catch(() => false);
      if (!da) { funde.push({ art: "Josan fehlt", wo: "/assistent", detail: "kein Eingabefeld" }); break; }
      await page.fill("#assistent-eingabe", frage); await page.press("#assistent-eingabe", "Enter");
      await page.waitForTimeout(400); await ruhig();
      const nach = await page.evaluate(() => (document.querySelector("main") || document.body).innerText || "").catch(() => "");
      const alt = new Set(vor.split("\n")); const neu = nach.split("\n").filter((z) => z.trim() && !alt.has(z)).join("\n");
      antworten.push({ frage, antwort: neu.slice(0, 1500) });
      const wo = `josan › ${frage}`;
      if (!neu.trim()) funde.push({ art: "Josan ohne Antwort", wo, detail: "" });
      for (const x of neu.matchAll(SPUR)) funde.push({ art: "Kopie-Spur", wo, detail: `« ${kontext(neu, x.index)} »` });
      for (const x of neu.matchAll(BETRAG)) funde.push({ art: GELD_PROFILE_RECETTE.includes(drole) ? "Betrag (Geld-Recht)" : "Betrag", wo, detail: `« ${kontext(neu, x.index)} »` });
      for (const ma of MA_NAMEN) { const re = new RegExp(`(^|[^\\p{L}\\d])${ma.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\d])`, "gmu"); for (const x of neu.matchAll(re)) funde.push({ art: "Kennung", wo, detail: `${ma.id} « ${kontext(neu, x.index)} »` }); }
      for (const x of neu.matchAll(NULL)) funde.push({ art: "Null (prüfen)", wo, detail: `« ${kontext(neu, x.index)} »` });
      for (const k of konsole.slice(kk)) funde.push({ art: "Seitenfehler", wo, detail: k + (vier.length > vv ? " ← " + vier.slice(vv).join(" | ") : "") });
      // les boutons de la réponse : chacun est cliqué (la question est reposée avant chaque clic), la page d'arrivée est contrôlée
      // boutons ET lignes-liens de la réponse (une ligne « … öffnen » / « … fragen » porte un ziel) : le plus profond élément au texte exact
      const knoepfe = neu.split("\n").map((z) => z.trim()).filter((z) => /(öffnen|fragen)$/.test(z));
      for (const kn of [...new Set(knoepfe)].filter((t) => !VERBOTEN.test(t))) {
        await hin({ pfad: "/assistent" }); await page.fill("#assistent-eingabe", frage); await page.press("#assistent-eingabe", "Enter"); await page.waitForTimeout(400); await ruhig();
        const k1 = konsole.length, v1 = vier.length;
        await page.evaluate((t) => { const b = [...document.querySelectorAll("main *")].reverse().find((x) => x.getClientRects().length && (x.innerText || "").trim() === t); if (b) b.click(); }, kn).catch(() => {});
        await page.waitForTimeout(400); await ruhig();
        const ziel = await page.evaluate(() => ({ pfad: location.pathname, text: (document.querySelector("main") || document.body).innerText || "" })).catch(() => ({ pfad: "?", text: "" }));
        const wo2 = `${wo} › [${kn}] → ${ziel.pfad}`; antworten.push({ frage: frage + " › " + kn, antwort: ziel.pfad + " · " + ziel.text.replace(/\s+/g, " ").slice(0, 400) });
        for (const x of ziel.text.matchAll(SPUR)) funde.push({ art: "Kopie-Spur", wo: wo2, detail: `« ${kontext(ziel.text, x.index)} »` });
        for (const x of ziel.text.matchAll(/Übung/gu)) funde.push({ art: "Übung (prüfen)", wo: wo2, detail: `« ${kontext(ziel.text, x.index)} »` });
        for (const k of konsole.slice(k1)) funde.push({ art: "Seitenfehler", wo: wo2, detail: k + (vier.length > v1 ? " ← " + vier.slice(v1).join(" | ") : "") });
      }
      await hin({ pfad: "/assistent" });
    }
    ergebnis.push({ seite: "josan", antworten, funde: funde.length - n0, konsole: konsole.length - k0 });
    log(`  ${drole}@${breite} josan : ${antworten.length} Fragen, ${funde.length - n0} Funde`);
  }
  for (const s of istMa ? SEITEN_MA : SEITEN_BUERO) {
    const k0 = konsole.length, f0 = fehler.length, n0 = funde.length;
    await hin(s);
    const start = await pruefen(`${s.id} (Start)`);   // ce que la page montre à l'arrivée (diagnostic de couverture)
    const geklickt = new Set(); let klicks = 0; const gesehen = new Set();
    while (klicks < MAX_KLICKS) {
      const zs = await ziele().catch(() => []);
      zs.forEach((z) => gesehen.add(z.sig));
      const z = zs.find((x) => !geklickt.has(x.sig) && !VERBOTEN.test(x.txt));
      if (!z) break;
      geklickt.add(z.sig); klicks++;
      const kk = konsole.length, ff = fehler.length, vv = vier.length;
      const pfadVor = await page.evaluate(() => location.pathname).catch(() => "");
      const ok = await klick(z.sig).catch(() => false);
      await page.waitForTimeout(200); await ruhig();
      const wo = `${s.id} › ${z.sig.split("#")[0]}`;
      const m = await pruefen(wo);
      for (const k of konsole.slice(kk)) funde.push({ art: "Seitenfehler", wo, detail: k + (vier.length > vv ? " ← " + vier.slice(vv).join(" | ") : "") });
      for (const f of fehler.slice(ff)) funde.push({ art: "HTTP≥500", wo, detail: f });
      if (!ok) funde.push({ art: "Klick verloren", wo, detail: "Ziel nicht mehr da" });
      if (m.pfad !== pfadVor) await hin(s);   // un lien a quitté la page : on revient (l'état est perdu, les signatures restent)
    }
    const nie = [...gesehen].filter((g) => !geklickt.has(g));
    ergebnis.push({ seite: s.id, pfad: start.pfad, v2_anker: start.v2.map((r) => r.anker), geklickt: [...geklickt].map((g) => g.split("#")[0]), kopf: start.text.replace(/\s+/g, " ").slice(0, 300), klicks, nie_geklickt: nie.slice(0, 20), funde: funde.slice(n0).length, konsole: konsole.length - k0, http: fehler.length - f0 });
    log(`  ${drole}@${breite} ${s.id} : ${klicks} Klicks, ${funde.length - n0} Funde`);
  }
  await browser.close();
  return { seiten: ergebnis, funde };
}

const lauf = { beginn: new Date().toISOString(), tz: process.env.TZ || "(lokal)", modi: MODI, rollen: ROLLEN, breiten: BREITEN, ergebnisse: [] };
for (const drole of ROLLEN) for (const breite of BREITEN) {
  const t0 = Date.now(); let e;
  try { e = await sitzung(drole, breite); } catch (x) { e = { seiten: [], funde: [{ art: "Lauf abgebrochen", wo: "-", detail: String(x).slice(0, 200) }] }; }
  lauf.ergebnisse.push({ drole, breite, ms: Date.now() - t0, ...e });
  const rot = e.funde.filter((f) => !/prüfen|Geld-Recht/.test(f.art));
  log(`${drole}@${breite} : ${rot.length} rouge(s), ${e.funde.length - rot.length} à juger`);
  for (const f of rot.slice(0, 8)) log(`   ROT ${f.art} · ${f.wo} · ${f.detail}`);
}
lauf.ende = new Date().toISOString();
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(lauf, null, 1));
server.close();
const rote = lauf.ergebnisse.flatMap((e) => e.funde.filter((f) => !/prüfen|Geld-Recht/.test(f.art)));
process.exit(rote.length ? 1 : 0);
