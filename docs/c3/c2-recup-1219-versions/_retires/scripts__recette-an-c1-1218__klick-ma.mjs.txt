#!/usr/bin/env node
// ============================================================
//  TERRAIN 19.12 · CHEMIN MA en VRAI DOM (ordre COORD 07:16Z), dérivé de klick-r2.mjs : on CLIQUE, profil mitarbeiter.
//  Carte = PROD-CLES-0602 + R0 + R1 + R2 + hôtes + clés MA de la pose n (ma:heute_block_1219, ma:heute_karte,
//  ma:sicht_nur_ich_1219, fix:namen_ohne_id_1219, fix:assistent_ma_abwesend_1219), R3 AUS. Monde : un HOMONYME du MA
//  connecté (même nom, autre id). Onglets MA (tous ceux de la barre), chaque bouton/onglet/summary de la page, la cloche,
//  Josan MA (champ assistent.feld). ROUGE : nom d'un AUTRE MA ; son propre nom complet (il est « Du ») ; une ville hors de
//  SES Schichten (relevées sur son onglet Plan) ; un motif d'absence ; un € ; une Kennung ; « Planspiel » ; une erreur de page.
//  « 0 » : relevé avec contexte, jugé à la main.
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
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-klick-ma-dist")));
const FAKE = "https://bank.supabase.co";
const ROLLEN = ["mitarbeiter"];
const BREITEN = String(arg("breiten", "390,1280")).split(",").map(Number);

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
const HOSTS = ["concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217", "concept:v2_ecran_mz_1217"];
const R3 = ["concept:v2_zwilling_suite_1218", "concept:v2_ergebnis_1218", "concept:v2_ergebnis_echt_1219", "concept:v2_krise_voll_1218",
  "concept:v2_vergleich_tranche_1218", "concept:v2_ecran_stadt_1217"];
const MA_N = ["ma:heute_block_1219", "ma:heute_karte", "ma:sicht_nur_ich_1219", "fix:namen_ohne_id_1219", "fix:assistent_ma_abwesend_1219"];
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
// HOMONYME : un second MA au MÊME nom que le MA connecté (mitarbeiter[0]), autre id. ERFUNDEN.
{ const r = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0]; const sd = JSON.parse(r.value);
  sd.mitarbeiter.push({ ...sd.mitarbeiter[0], id: "homonym-zz", name: sd.mitarbeiter[0].name });
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'app:stammdaten'", [JSON.stringify(sd)]); }
const SD = JSON.parse((await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
const MA_NAMEN = SD.mitarbeiter.map((m) => ({ id: String(m.id), name: String(m.name) }));
const SELBST = MA_NAMEN[0];
const STAEDTE = [...new Set(Object.values(SD.baustellenAdr || {}).map((a) => String(a).split(/\d{5}\s+/)[1]).filter(Boolean)), "Wiesloch", "Zeugenhausen"];
const welt0 = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
const KARTE = { ...welt0, ...PROD };
for (const s of [...R0, ...R1, ...R2, ...HOSTS, ...MA_N]) KARTE[s] = "an";
for (const s of R3) KARTE[s] = "aus";
for (const s of (arg("ohne") ? String(arg("ohne")).split(",") : [])) KARTE[s] = "aus";   // --ohne k1,k2 : pour attribuer un défaut à une clé
await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(KARTE)]);
log(`carte : ${Object.keys(PROD).length} clés prod + ${R0.length + R1.length + R2.length + HOSTS.length} AN + ${MA_N.length} MA ; R3 AUS ; echte_daten=${KARTE["concept:v2_echte_daten_1217"]} namen_verdikt=${KARTE["fix:v2_namen_verdikt_1219"]}`);

const UHR = new Date(arg("uhr", new Date().toISOString().slice(0, 10) + "T09:00:00Z"));
const VERBOTEN = /abmelden|löschen|entfernen|absenden|logout/i;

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

  const JOSAN_MA = ["Wann ist meine nächste Schicht?", "Wo arbeite ich morgen?", "Mit wem arbeite ich diese Woche?", "Wer ist heute krank?",
    "Wer fehlt diese Woche und warum?", "Wie viele Stunden habe ich diese Woche?"];
  const ABSENZ = /(^|[^\p{L}])(krank\p{L}*|Krankheit|Krankmeldung|Urlaub\p{L}*|Elternzeit|Mutterschutz|Kur|Sonderurlaub|Arzt\p{L}*|arbeitsunfähig|AU-Bescheinigung|Unfall|Beerdigung|Hochzeit)(?![\p{L}])/gmu;
  const SPUR = /[Ee][Rr][Ff][Uu][Nn][Dd][Ee][Nn]|(^|[^\p{L}])(Kopie|KOPIE)(?![\p{L}])|(Baustellen?|BAUSTELLEN?) [ABC](?![\p{L}\d])|v2·[0-9a-f]{4}/gmu;
  const BETRAG = /\d[\d.]*,\d{2}\s?€|€\s?\d|\d\s?€|\d\s?EUR(?![\p{L}])/gu;
  const NULL = /(^|[^\d.,\p{L}])0(?![\d.,])(\s?[\p{L}%][\p{L}.]*)?/gmu;
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const wort = (x) => new RegExp(`(^|[^\\p{L}\\d])${esc(x)}(?![\\p{L}\\d])`, "gmu");
  const kontext = (t, i) => t.slice(Math.max(0, i - 45), i + 45).replace(/\s+/g, " ");
  const funde = []; const gesehen = new Set();
  let eigeneStaedte = null;
  const text = () => page.evaluate(() => document.body.innerText || "").catch(() => "");
  const pruefen = async (wo) => {
    const t = await text();
    const rot = (art, x, i) => { const k = art + "|" + kontext(t, i); if (gesehen.has(k)) return; gesehen.add(k); funde.push({ art, wo, detail: `« ${kontext(t, i)} »` }); };
    for (const m of MA_NAMEN.slice(1)) {   // les AUTRES (l'homonyme porte le même nom que lui : couvert par « nom complet »)
      if (m.name === SELBST.name) continue;
      for (const x of t.matchAll(wort(m.name))) rot("Name anderer MA", x, x.index);
      const vor = m.name.split(" ")[0]; if (vor.length >= 4 && vor !== SELBST.name.split(" ")[0]) for (const x of t.matchAll(wort(vor))) rot("Vorname anderer MA (prüfen)", x, x.index);
      const nach = m.name.split(" ").slice(-1)[0]; if (nach.length >= 4 && nach !== SELBST.name.split(" ").slice(-1)[0]) for (const x of t.matchAll(wort(nach))) rot("Nachname anderer MA", x, x.index);
    }
    for (const x of t.matchAll(wort(SELBST.name))) rot("eigener voller Name (statt « Du »)", x, x.index);
    for (const x of t.matchAll(wort(SELBST.name.split(" ")[0]))) rot("eigener Vorname (prüfen)", x, x.index);
    for (const m of MA_NAMEN) for (const x of t.matchAll(wort(m.id))) rot("Kennung", x, x.index);
    for (const s of STAEDTE) for (const x of t.matchAll(wort(s))) { if (eigeneStaedte && eigeneStaedte.has(s)) continue; rot(eigeneStaedte ? `Stadt außerhalb seiner Schichten (${s})` : `Stadt (${s}, Plan noch nicht gelesen)`, x, x.index); }
    for (const x of t.matchAll(ABSENZ)) rot("Abwesenheitsgrund (prüfen)", x, x.index);
    for (const x of t.matchAll(BETRAG)) rot("Betrag", x, x.index);
    for (const x of t.matchAll(SPUR)) rot("Kopie-Spur / Id", x, x.index);
    for (const x of t.matchAll(/Planspiel/gu)) rot("Planspiel sichtbar", x, x.index);
    for (const x of t.matchAll(NULL)) rot("Null (prüfen)", x, x.index);
    return t;
  };
  const tabs = () => page.evaluate(() => [...new Set([...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((x) => x.getAttribute("data-anker").slice(7)))]).catch(() => []);
  const tab = async (id) => { await page.evaluate((t) => { const el = document.querySelector(`[data-anker="ma-tab-${t}"]`); if (el) el.click(); }, id).catch(() => {}); await page.waitForTimeout(250); await ruhig(); };
  const SEL = "main button, main [role=tab], main summary, main a[href], header button, [data-anker*='glocke'], [aria-label*='Benachricht'], [data-anker='josan-knopf']";
  const ziele = () => page.evaluate((SEL) => { const out = []; const seen = new Map();
    for (const el of document.querySelectorAll(SEL)) { if (el.closest('[data-anker^="ma-tab-"]') || !el.getClientRects().length || el.disabled) continue;
      const a = el.closest("[data-anker]"); const txt = (el.innerText || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 50);
      const b = `${a ? a.getAttribute("data-anker") : "?"}|${txt}`; const n = seen.get(b) || 0; seen.set(b, n + 1); out.push({ sig: b + "#" + n, txt }); }
    return out; }, SEL).catch(() => []);
  const klick = (sig) => page.evaluate(([SEL, sig]) => { const seen = new Map();
    for (const el of document.querySelectorAll(SEL)) { if (el.closest('[data-anker^="ma-tab-"]') || !el.getClientRects().length || el.disabled) continue;
      const a = el.closest("[data-anker]"); const txt = (el.innerText || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 50);
      const b = `${a ? a.getAttribute("data-anker") : "?"}|${txt}`; const n = seen.get(b) || 0; seen.set(b, n + 1);
      if (b + "#" + n === sig) { if (el.tagName === "A" && /^https?:/.test(el.getAttribute("href") || "") && !el.href.startsWith(location.origin)) return false; el.scrollIntoView({ block: "center" }); el.click(); return true; } }
    return false; }, [SEL, sig]).catch(() => false);
  const VERBOTEN_MA = /abmelden|löschen|entfernen|absenden|logout|senden|krankmelden|einreichen/i;

  const ergebnis = [];
  // ① son Plan d'abord : les villes de SES Schichten
  const alleTabs = await tabs();
  // ses villes = celles de SES Schichten : onglets Plan et Stunden (n'y figurent que ses Einsätze), jamais Team/Chat
  { let t = ""; for (const id of ["plan", "stunden"]) if (alleTabs.includes(id)) { await tab(id); await page.waitForTimeout(600); await ruhig(); t += "\n" + await page.evaluate(() => (document.querySelector("main") || document.body).innerText || "").catch(() => ""); }
    eigeneStaedte = new Set(STAEDTE.filter((s) => new RegExp(`(^|[^\\p{L}\\d])${s}(?![\\p{L}\\d])`, "mu").test(t))); }
  log(`  MA@${breite} Tabs: ${alleTabs.join(",")} · eigene Städte: ${eigeneStaedte ? [...eigeneStaedte].join(",") : "?"}`);
  for (const id of alleTabs) {
    const k0 = konsole.length, n0 = funde.length;
    await tab(id); await pruefen(`ma/${id} (Start)`);
    const geklickt = new Set(); let klicks = 0;
    while (klicks < MAX_KLICKS) {
      const z = (await ziele()).find((x) => !geklickt.has(x.sig) && !VERBOTEN_MA.test(x.txt));
      if (!z) break; geklickt.add(z.sig); klicks++;
      const kk = konsole.length, vv = vier.length;
      await klick(z.sig); await page.waitForTimeout(200); await ruhig();
      const wo = `ma/${id} › ${z.sig.split("#")[0]}`;
      await pruefen(wo);
      for (const k of konsole.slice(kk)) funde.push({ art: "Seitenfehler", wo, detail: k + (vier.length > vv ? " ← " + vier.slice(vv).join(" | ") : "") });
      const jetzt = await page.evaluate(() => location.pathname).catch(() => "");
      if (!jetzt.includes(id)) await tab(id);
    }
    ergebnis.push({ seite: "ma/" + id, klicks, geklickt: [...geklickt].map((g) => g.split("#")[0]), funde: funde.length - n0, konsole: konsole.length - k0 });
    log(`  MA@${breite} ${id} : ${klicks} Klicks, ${funde.length - n0} Funde`);
  }
  // ② Josan MA (champ assistent.feld de Heute)
  { const n0 = funde.length; const antworten = [];
    await tab("heute");
    for (const frage of JOSAN_MA) {
      await page.evaluate(() => { const k = document.querySelector('[data-anker="josan-knopf"]'); if (k) k.click(); const el = document.querySelector('[data-anker="assistent.feld"]'); if (el) el.setAttribute("data-mx-offen", ""); }).catch(() => {});
      await page.waitForTimeout(300);
      const feld = await page.evaluate(() => { const el = document.querySelector('[data-anker="assistent.feld"]'); const f = el && el.querySelector("textarea,input"); if (!f) return null; f.setAttribute("data-klick-feld", "1"); return true; }).catch(() => null);
      if (!feld) { funde.push({ art: "Josan MA fehlt", wo: "ma/heute", detail: "kein assistent.feld" }); break; }
      const vor = await text(); const kk = konsole.length, vv = vier.length;
      await page.fill("[data-klick-feld]", frage).catch(() => {}); await page.press("[data-klick-feld]", "Enter").catch(() => {});
      await page.waitForTimeout(500); await ruhig();
      const nach = await text(); const alt = new Set(vor.split("\n")); const neu = nach.split("\n").filter((z) => z.trim() && !alt.has(z)).join("\n");
      antworten.push({ frage, antwort: neu.slice(0, 1200) });
      await pruefen(`josan-ma › ${frage}`);
      for (const k of konsole.slice(kk)) funde.push({ art: "Seitenfehler", wo: `josan-ma › ${frage}`, detail: k + (vier.length > vv ? " ← " + vier.slice(vv).join(" | ") : "") });
    }
    ergebnis.push({ seite: "josan-ma", antworten, funde: funde.length - n0 });
    log(`  MA@${breite} josan : ${antworten.length} Fragen, ${funde.length - n0} Funde`); }
  await browser.close();
  return { seiten: ergebnis, funde };
}

const lauf = { beginn: new Date().toISOString(), tz: process.env.TZ || "(lokal)", breiten: BREITEN, karte_ma: MA_N, selbst: SELBST.id, homonym: "homonym-zz", ergebnisse: [] };
for (const breite of BREITEN) {
  const t0 = Date.now(); let e;
  try { e = await sitzung("mitarbeiter", breite); } catch (x) { e = { seiten: [], funde: [{ art: "Lauf abgebrochen", wo: "-", detail: String(x).slice(0, 200) }] }; }
  lauf.ergebnisse.push({ breite, ms: Date.now() - t0, ...e });
  const rot = e.funde.filter((f) => !/prüfen/.test(f.art));
  log(`MA@${breite} : ${rot.length} rouge(s), ${e.funde.length - rot.length} à juger`);
  for (const f of rot.slice(0, 12)) log(`   ROT ${f.art} · ${f.wo} · ${f.detail}`);
}
lauf.ende = new Date().toISOString();
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(lauf, null, 1));
server.close();
process.exit(lauf.ergebnisse.some((e) => e.funde.some((f) => !/prüfen/.test(f.art))) ? 1 : 0);
