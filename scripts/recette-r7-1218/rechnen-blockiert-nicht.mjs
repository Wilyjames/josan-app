// ============================================================
//  18.12.2026 · R7 PERF — « le calcul V2 ne bloque pas l'écran » (LISTE-RESTE-V2-1218 §3.G, concept 16.4,
//  rechnen.js du LOT 7). Le trou laissé par les autres lots : V2-RECETTE prouve la concurrence au niveau API
//  (scripts/v2-recette-staging) ; VITESSE (V2-SELBST) mesure le démarrage. Ici : pendant le calcul de la semaine.
//
//  CE QUI EST MESURÉ, DANS LA PAGE (sonde posée avant tout script, rechnen-pruefung.mjs SONDE) :
//   · la plus longue tâche du fil principal pendant le calcul (PerformanceObserver « longtask ») — seuil 200 ms ;
//   · l'écho du clavier pendant le calcul (frappe → image suivante) — p95 ≤ 100 ms ;
//   · le premier résultat (la bande « n von m » ou le contenu) — ≤ 2 s ; et la fin du calcul.
//  Processeur ralenti ×4 (CDP) comme le banc VITESSE, pour approcher un portable de chantier.
//
//  À SEC (--trocken) : le script lance son vite sur 127.0.0.1 (adresses Supabase mortes), ouvre la scène
//  scripts/recette-r7-1218/buehne.html : l'écran Krise V2 réel sur une semaine INVENTÉE (mess/grosseWelt.js),
//  aux tailles klein / voll / gross. Aucun réseau hors 127.0.0.1.
//  STAGING : connexion admin, menu « Zwilling-Steuerung » → onglet « Szenarien » (l'écran Krise V2 sur les données
//  du staging) ; LECTURE SEULE — aucun clic qui écrit. Les clés V2 doivent être allumées sur staging (lues, dites).
//
//  ENVIRONNEMENT (staging seulement, jamais imprimé) : VITE_SUPABASE_URL_STAGING, SUPABASE_SERVICE_KEY_STAGING
//  (sinon VITE_SUPABASE_KEY_STAGING ; sert à LIRE read_from), RECETTE_ADMIN_EMAIL, RECETTE_ADMIN_PASSWORT.
//  Variable manquante → code 3 et son NOM. Production refusée (code 2). Sortie hors du dépôt.
//
//  COMMANDES :
//    à sec   : node scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs --trocken --sortie /tmp/recette-r7-1218/rechnen-trocken
//    staging : node scripts/recette-r7-1218/rechnen-blockiert-nicht.mjs --sortie /tmp/recette-r7-1218/rechnen-staging
//  Options : --groessen klein,voll,gross (à sec) · --cpu 4 · --port 5243 · --worker an (PERF-LAUF : clé perf:lauf_worker_1218)
//  Code 0 = tout vert ; 1 = une case rouge ; 2 = garde ; 3 = variable manquante.
// ============================================================
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { zielPruefen, hostErlaubt, maskieren, STAGING_BASE } from "./ziel.mjs";
import { SEUILS, GROESSEN, SONDE, auswerten, urteil, tabelle } from "./rechnen-pruefung.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const TROCKEN = args.includes("--trocken");
const STEMPEL = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const SORTIE = path.resolve(opt("--sortie", path.join("/tmp", "recette-r7-1218", "rechnen-" + STEMPEL)));
const PORT = Number(opt("--port", 5243));
const CPU = Math.max(1, Number(opt("--cpu", 4)) || 4);
const WORKER = opt("--worker", "aus") === "an";   // PERF-LAUF : la scène allume perf:lauf_worker_1218 (à sec seulement)
const BASE = TROCKEN ? `http://127.0.0.1:${PORT}` : STAGING_BASE;
const SB = TROCKEN ? "http://127.0.0.1:9" : String(process.env.VITE_SUPABASE_URL_STAGING || "").replace(/\/+$/, "");
const KEY_NAME = process.env.SUPABASE_SERVICE_KEY_STAGING ? "SUPABASE_SERVICE_KEY_STAGING" : "VITE_SUPABASE_KEY_STAGING";
const ENV = TROCKEN ? {} : { admin: process.env.RECETTE_ADMIN_EMAIL, pw: process.env.RECETTE_ADMIN_PASSWORT, key: process.env[KEY_NAME] };
const GEHEIM = [ENV.pw, ENV.key];
const log = (...t) => console.log(maskieren(t.join(" "), GEHEIM));
const raus = (code, grund) => { console.error(maskieren(grund, GEHEIM)); process.exit(code); };
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const V2_SCHLUESSEL = ["concept:v2_echte_daten_1217", "concept:v2_ecran_krise_1217"];

{
  const rel = path.relative(ROOT, SORTIE);
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) raus(2, `GARDE : la sortie ${SORTIE} est dans le dépôt — choisis un dossier hors dépôt.`);
  if (!TROCKEN) {
    const fehlt = [["VITE_SUPABASE_URL_STAGING", SB], [KEY_NAME, ENV.key], ["RECETTE_ADMIN_EMAIL", ENV.admin], ["RECETTE_ADMIN_PASSWORT", ENV.pw]].filter(([, v]) => !v).map(([n]) => n);
    if (fehlt.length) raus(3, "variable d'environnement manquante : " + fehlt.join(", "));
  }
  const z = zielPruefen({ base: BASE, supabaseUrl: SB, trocken: TROCKEN });
  if (!z.ok) raus(2, "GARDE : " + z.grund);
}
const GR = TROCKEN ? String(opt("--groessen", "klein,voll,gross")).split(",").filter((g) => g in GROESSEN) : ["staging"];
if (!GR.length) raus(2, "--groessen : klein, voll, gross");

async function viteStarten() {
  const tot = "http://127.0.0.1:9";
  const env = { ...process.env, VITE_SUPABASE_URL: tot, VITE_SUPABASE_ANON_KEY: "banc", VITE_SUPABASE_KEY: "banc",
    VITE_SUPABASE_URL_PRODUKTION: tot, VITE_SUPABASE_ANON_KEY_PRODUKTION: "banc", VITE_SUPABASE_KEY_PRODUKTION: "banc",
    VITE_SUPABASE_URL_STAGING: tot, VITE_SUPABASE_ANON_KEY_STAGING: "banc", VITE_SUPABASE_KEY_STAGING: "banc" };
  const p = spawn("npx", ["vite", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], { cwd: ROOT, env, stdio: "ignore", detached: true });
  for (let i = 0; i < 120; i++) {
    try { const r = await fetch(BASE + "/"); if (r.ok) return p; } catch { /* pas encore */ }
    await warte(500);
  }
  try { process.kill(-p.pid); } catch { /* déjà parti */ }
  raus(2, "vite local ne répond pas");
}

const versuche = [];
async function kontext(browser) {
  const ctx = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1280, height: 900 } });
  await ctx.route("**/*", (r) => { const u = r.request().url(); if (hostErlaubt(u, { base: BASE, trocken: TROCKEN })) return r.fallback(); versuche.push(u.slice(0, 80)); return r.abort(); });
  await ctx.addInitScript(SONDE);
  return ctx;
}
async function bremsen(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
}

/** Frappe régulière dans le champ d'écho tant que le calcul tourne (au plus `max` ms). */
async function tippen(page, sel, max = 20000) {
  await page.focus(sel);
  const t0 = Date.now();
  while (Date.now() - t0 < max) {
    if (await page.evaluate(() => !!(window.__r7 && window.__r7.fertig))) break;
    await page.keyboard.press("a");
    await warte(40);
  }
}

async function trocken(browser, groesse) {
  const ctx = await kontext(browser);
  const page = await ctx.newPage();
  const g = GROESSEN[groesse];
  await page.goto(`${BASE}/scripts/recette-r7-1218/buehne.html?kaesten=${g.kaesten}&personen=${g.personen}&doppelt=${g.doppelt}${WORKER ? "&worker=an" : ""}`, { waitUntil: "load" });
  await page.waitForFunction(() => typeof window.__starten === "function", null, { timeout: 120000 });
  await bremsen(page);
  await page.focus("#r7-echo");
  await page.evaluate(() => window.__starten());
  await tippen(page, "#r7-echo");
  await page.waitForFunction(() => window.__r7.fertig, null, { timeout: 60000 }).catch(() => {});
  const m = await page.evaluate(() => ({ ...window.__r7, masse: window.__masse }));
  await ctx.close();
  return { ...m, groesse };
}

async function lesen(chemin) {
  const r = await fetch(SB + chemin, { headers: { apikey: ENV.key, Authorization: `Bearer ${ENV.key}` } });
  let j = null; try { j = await r.json(); } catch { /* vide */ }
  return { ok: r.ok, statut: r.status, corps: j };
}

async function staging(browser) {
  const ctx = await kontext(browser);
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  const welt = page.locator('[data-welt="disposition"]'); if (await welt.count()) await welt.click();
  await page.fill('input[aria-label="E-Mail"]', ENV.admin);
  await page.fill('input[aria-label="Passwort"]', ENV.pw);
  await page.getByRole("button", { name: "Anmelden" }).click();
  await warte(3000);
  const admin = page.getByRole("button", { name: /^Administrator/ }); if (await admin.count()) await admin.first().click();
  // le champ d'écho : posé par la sonde dans la page de l'app (aucune écriture : il n'appartient à aucun formulaire)
  await page.evaluate(() => { const i = document.createElement("input"); i.id = "r7-echo"; i.setAttribute("aria-label", "Echo"); i.style.cssText = "position:fixed;right:1px;bottom:1px;width:1px;height:1px;opacity:.01"; document.body.appendChild(i); });
  await page.waitForFunction(() => [...document.querySelectorAll("button")].some((x) => /Zwilling-Steuerung|Regler & Simulation/.test(x.textContent)), null, { timeout: 60000 });
  await bremsen(page);
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zwilling-Steuerung|Regler & Simulation/.test(x.textContent)); b.click(); });
  await page.getByRole("button", { name: /^Szenarien/ }).first().click({ timeout: 60000 });
  // le départ : le clic sur l'onglet ; la fin : plus de bande « wird gerechnet », du contenu Krise
  await page.evaluate(() => {
    const M = window.__r7; M.start = performance.now();
    const schauen = () => { const band = document.querySelector("[data-v2-rechnen]"); const krise = document.querySelector('[data-anker^="v2"], [data-v2-verdikt-id]');
      if ((band || krise) && M.ersteAntwort == null) M.ersteAntwort = performance.now();
      if (band) { const t = band.textContent; if (t !== M.letzterText) { M.letzterText = t; M.schritte = (M.schritte || 0) + 1; } if (M.erstesErgebnis == null && /\d+ von \d+/.test(t)) M.erstesErgebnis = performance.now(); }
      if (krise && !band && M.ende == null) { M.ende = performance.now(); M.fertig = true; if (M.erstesErgebnis == null) M.erstesErgebnis = M.ende; } };
    new MutationObserver(schauen).observe(document.body, { childList: true, subtree: true, characterData: true }); schauen();
  });
  await tippen(page, "#r7-echo", 60000);
  await page.waitForFunction(() => window.__r7.fertig, null, { timeout: 60000 }).catch(() => {});
  const m = await page.evaluate(() => ({ ...window.__r7 }));
  await ctx.close();
  return { ...m, groesse: "staging" };
}

async function main() {
  fs.mkdirSync(SORTIE, { recursive: true });
  const faelle = [];
  if (!TROCKEN) {
    const cfg = await lesen("/rest/v1/app_config?key=eq.read_from&select=value");
    const karte = (cfg.ok && Array.isArray(cfg.corps) && cfg.corps[0] && cfg.corps[0].value) || {};
    for (const k of V2_SCHLUESSEL) faelle.push({ pruefung: `Schlüssel ${k} an`, ok: karte[k] === "an", detail: karte[k] || (cfg.ok ? "absente" : `lecture HTTP ${cfg.statut}`) });
    if (faelle.some((f) => !f.ok)) return ende(faelle, []);
  }
  const vite = TROCKEN ? await viteStarten() : null;
  const { chromium } = TROCKEN ? await import("../lib/playwright-garde.mjs") : await import("playwright");
  const browser = await chromium.launch();
  const zahlen = [];
  try {
    for (const g of GR) {
      try {
        const m = TROCKEN ? await trocken(browser, g) : await staging(browser);
        const z = auswerten(m); z.masse = m.masse || null; z.textHash = m.textHash || null; z.aufgaben = (m.aufgaben || []).map((a) => ({ ab: Math.round(a.start - (m.start || 0)), ms: Math.round(a.dauer) })); z.textLaenge = m.textLaenge ?? null; zahlen.push(z);
        faelle.push(...urteil(z, { beobachtbar: m.beobachtbar !== false }));
        log(`${g} : erste Antwort ${z.ersteAntwortMs ?? "—"} ms · erstes Ergebnis ${z.erstesErgebnisMs ?? "—"} ms · gesamt ${z.gesamtMs ?? "—"} ms · längste Aufgabe ${z.laengsteAufgabeMs} ms · Echo p95 ${z.echoP95Ms ?? "—"} ms`);
      } catch (e) { faelle.push({ pruefung: `${g} · Ablauf ohne Fehler`, ok: false, detail: String((e && e.message) || e).split("\n")[0] }); }
    }
  } finally {
    await browser.close();
    if (vite) { try { process.kill(-vite.pid); } catch { /* déjà parti */ } }
  }
  return ende(faelle, zahlen);
}

function ende(faelle, zahlen) {
  if (versuche.length) faelle.push({ pruefung: "kein anderes Hôte", ok: false, detail: versuche.slice(0, 5).join(" · ") });
  const gruen = faelle.length > 0 && faelle.every((f) => f.ok);
  const aus = { stempel: STEMPEL, modus: TROCKEN ? "trocken" : "staging", cpu: CPU, worker: WORKER ? "an" : "aus", seuils: SEUILS, zahlen, faelle, gruen };
  fs.writeFileSync(path.join(SORTIE, "ergebnis.json"), maskieren(JSON.stringify(aus, null, 1), GEHEIM));
  fs.writeFileSync(path.join(SORTIE, "tabelle.md"), maskieren(tabelle(faelle, zahlen), GEHEIM) + "\n");
  log(tabelle(faelle, zahlen));
  log(`→ ${gruen ? "GRÜN" : "ROT"} · ${SORTIE}`);
  process.exitCode = gruen ? 0 : 1;
}

main().catch((e) => { console.error(maskieren(String((e && e.stack) || e), GEHEIM)); process.exitCode = 1; });
