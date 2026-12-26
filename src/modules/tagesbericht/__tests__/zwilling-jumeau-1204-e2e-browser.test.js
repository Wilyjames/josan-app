// ============================================================
//  ZWILLING · BANC DE BOUT EN BOUT DES LOTS L + R + QV-2 (M10, 04.12 ; branche combinée m10/zw-jumeau-1203). Chromium, réseau
//  bloqué hors 127.0.0.1, client Supabase simulé (aucun serveur), DONNÉES INVENTÉES. Scènes browser/zwilling-jumeau{,-aus}.jsx :
//  le VRAI onglet « Abläufe » (Cockpit) sous la vraie feuille.
//   ① L « Simulieren » d'un délai → la carte R s'ouvre, se montre, PRÉ-REMPLIE (Ablauf, étape, Frist = médiane, preuve) →
//      Simulieren (Worker) → diff → Verwerfen = 0 écriture ; refaire → Übernehmen = 1 appel netz_reglage_anwenden, le bon brouillon.
//   ② L escalade « Als Entwurf öffnen » → carte R en chaîne → niveau visé ou « Schon so eingestellt » (Simulieren : 0 appel).
//   ③ Entlastung « Durchspielen » → « entscheiden » → carte R pré-remplie Träger (quelle entlastung) ; Lohn / Geld jamais proposés.
//   ④ Einsatzleitung : « Mein Teil des Netzes » sans bouton ; ni L, ni R, ni Entlastung.
//   ⑤ les 3 clés AUS : la scène = l'octet de la base 35e5c3b641 (md5 du DOM de <main> et liste des appels, fixture prise sur un
//      worktree de la base) ; 0 appel neuf.
//   ⑥ 390 / 1280 × clair / sombre : 0 débordement, cibles ≥ 44 px (cartes L, R, Entlastung, lecture QV). Captures : $JUMEAU_BILDER.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/zwilling-jumeau.html";
const SEITE_AUS = "/src/modules/tagesbericht/__tests__/browser/zwilling-jumeau-aus.html";
const BASIS_AUS = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/modules/tagesbericht/__tests__/fixtures/zwilling-jumeau-1204-aus.json"), "utf8"));
const BILDER = process.env.JUMEAU_BILDER || "";
const SCHREIBEN = ["netz_reglage_anwenden", "netz_reglage_zurueck", "netz_steuerung_anwenden", "netz_steuerung_simulation_melden", "netz_steuerung_zurueck", "netz_echt_fortsetzen"];
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

/** Géométrie d'un bloc : défilement horizontal de la page, bloc hors fenêtre, boutons < 44 px. */
const messen = (sel) => {
  const d = document.documentElement;
  const c = document.querySelector(sel);
  const alle = c ? [c, ...c.querySelectorAll("*")] : [];
  const rechts = alle.length ? Math.max(...alle.map((e) => e.getBoundingClientRect().right)) : 0;
  const links = alle.length ? Math.min(...alle.map((e) => e.getBoundingClientRect().left)) : 0;
  const klein = [...(c ? c.querySelectorAll("button") : [])].filter((b) => b.offsetParent !== null)
    .map((b) => { const r = b.getBoundingClientRect(); return { t: b.innerText.slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) }; })
    .filter((b) => b.w < 44 || b.h < 44);
  return { da: !!c, scroll: d.scrollWidth - d.clientWidth, rechts, links, klein, text: c ? c.innerText : "" };
};
const rufe = (page) => page.evaluate(() => window.__rufe.map((x) => x[0]));
const schreibRufe = async (page) => (await page.evaluate(() => window.__rufe)).filter(([n]) => SCHREIBEN.includes(n));
const ruhig = async (page) => { await page.mouse.move(0, 0); await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running")); };
const oeffnen = async (seite, breite, dark, wer = "leitung") => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(BILDER ? { deviceScaleFactor: 2 } : {}) });
  page.on("pageerror", (e) => { page.__fehler = (page.__fehler || []).concat(e.message); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${seite}?dark=${dark}&wer=${wer}`, { timeout: 120000 });
  return page;
};
/** Attend que la page ne fasse plus d'appel pendant 1,5 s (la lecture groupée du Cockpit puis la mesure). */
const stillAbwarten = async (page) => {
  let n = -1;
  for (let i = 0; i < 40; i += 1) { const m = await page.evaluate(() => window.__rufe.length); if (m === n) return; n = m; await page.waitForTimeout(1500); }
};
const pruefen = (fehler, name, m, breite) => {
  if (!m.da) { fehler.push(`${name}: bloc absent`); return; }
  if (m.scroll > 0) fehler.push(`${name}: défilement horizontal ${m.scroll}`);
  if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${name}: déborde (${m.links}…${m.rechts})`);
  if (m.klein.length) fehler.push(`${name}: cibles < 44 px ${JSON.stringify(m.klein)}`);
};
const knipsen = async (page, datei, sel) => {
  if (!BILDER) return;
  const e = await page.$(sel);
  if (e) await e.screenshot({ path: path.join(BILDER, datei) });
};
const sichtbar = (page, sel) => page.waitForFunction((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }, sel);
const R = "[data-cockpit='regel-test']";

describe("ZWILLING · bout en bout L + R + QV-2 (Leitung, 3 clés AN) — Chromium 390/1280 × clair/sombre", () => {
  it("① délai L → R pré-rempli → Simulieren → Verwerfen (0) / Übernehmen (1) ; ② escalade L → R ; ③ Entlastung → R Träger ; ⑥ géométrie", async () => {
    const fehler = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const name = `${breite}px-${dark === "1" ? "dunkel" : "hell"}`;
      const page = await oeffnen(SEITE, breite, dark);
      await page.waitForSelector("[data-cockpit='lernen'] [data-lern-geste]", { timeout: 90000 });
      await page.waitForSelector("[data-cockpit='entlastung'] [data-entlastung-geste='rechnen']");
      await page.waitForSelector(R);
      await stillAbwarten(page);
      const nachLesen = (await rufe(page)).length;
      for (const sel of ["[data-cockpit='lernen']", "[data-cockpit='entlastung']", R]) { await ruhig(page); pruefen(fehler, `${name} ${sel} (Ruhe)`, await page.evaluate(messen, sel), breite); }

      // ① le délai de L (Baustelle vorbereiten · 1 : Frist 3 → médiane 5, 9 cas)
      const fristZeile = page.locator("[data-lern-zeile='frist']", { hasText: "Baustelle vorbereiten · 1." });
      await page.evaluate(() => window.scrollTo(0, 0));
      await fristZeile.locator("[data-lern-geste='frist']").click();
      await page.waitForSelector("[data-lern-meldung='geoeffnet']");
      await page.waitForSelector(`${R} [data-regel-geste='simulieren']`);
      await sichtbar(page, R);
      let rt = await page.$eval(R, (e) => e.innerText);
      for (const t of ["Baustelle vorbereiten", "Verkehrsschilder bestellen", "Median gemessen: 5 Werktage", "9 Fälle"]) if (!rt.includes(t)) fehler.push(`${name} ①: pré-rempli sans « ${t} »`);
      const frist = await page.$eval(`${R} [data-regel-zahl]`, (e) => e.value).catch(() => null);
      if (frist !== "5") fehler.push(`${name} ①: Frist pré-remplie ${frist} (attendu 5)`);
      if (!(await page.$(`${R} [data-regel-quelle='lernen']`))) fehler.push(`${name} ①: quelle lernen non affichée`);
      let vor = (await rufe(page)).length;
      await page.click(`${R} [data-regel-geste='simulieren']`);
      await page.waitForSelector(`${R} [data-regel-ergebnis='frist']`, { timeout: 60000 });
      if ((await rufe(page)).length !== vor) fehler.push(`${name} ①: appel pendant Simulieren ${JSON.stringify((await rufe(page)).slice(vor))}`);
      rt = await page.$eval(R, (e) => e.innerText);
      if (!/Verspätungen vermieden: [1-9]/.test(rt)) fehler.push(`${name} ①: diff sans retards évités`);
      await ruhig(page); pruefen(fehler, `${name} ① simuliert`, await page.evaluate(messen, R), breite);
      await knipsen(page, `e2e-1-simuliert-${name}.png`, R);
      await page.click(`${R} [data-regel-geste='verwerfen']`);
      await page.waitForTimeout(300);
      if ((await schreibRufe(page)).length) fehler.push(`${name} ①: Verwerfen a écrit ${JSON.stringify(await schreibRufe(page))}`);
      // refaire → Übernehmen
      await page.evaluate(() => window.scrollTo(0, 0));
      await fristZeile.locator("[data-lern-geste='frist']").click();
      await page.waitForSelector(`${R} [data-regel-geste='simulieren']:not([disabled])`);
      await page.click(`${R} [data-regel-geste='simulieren']`);
      await page.waitForSelector(`${R} [data-regel-geste='uebernehmen']:not([disabled])`, { timeout: 60000 });
      await page.click(`${R} [data-regel-geste='uebernehmen']`);
      await page.waitForFunction(() => window.__rufe.some(([n]) => n === "netz_reglage_anwenden"));
      await page.waitForTimeout(500);
      const geschrieben = await schreibRufe(page);
      if (geschrieben.length !== 1 || geschrieben[0][0] !== "netz_reglage_anwenden") fehler.push(`${name} ①: écritures ${JSON.stringify(geschrieben.map((x) => x[0]))} (attendu 1 × netz_reglage_anwenden)`);
      else {
        const a = geschrieben[0][1];
        if (JSON.stringify(a.p_entwurf) !== JSON.stringify({ art: "frist", ablauf_id: "baustelle_vorbereiten", nr: 1, wert: 5, quelle: "lernen" }))
          fehler.push(`${name} ①: brouillon envoyé ${JSON.stringify(a.p_entwurf)}`);
        if (a.p_ablauf_version !== 1) fehler.push(`${name} ①: p_ablauf_version ${a.p_ablauf_version}`);
        if (!a.p_ergebnis || a.p_ergebnis.art !== "frist") fehler.push(`${name} ①: p_ergebnis ${JSON.stringify(a.p_ergebnis)}`);
        if (!a.p_grund || a.p_grund.length < 3) fehler.push(`${name} ①: p_grund vide`);
      }
      await knipsen(page, `e2e-1-uebernommen-${name}.png`, R);

      // ② l'escalade de L (Baustelle vorbereiten · 1 : Erinnerung → Vertretung → Leitung)
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.locator("[data-lern-zeile='eskalation']", { hasText: "Baustelle vorbereiten · 1." }).locator("[data-lern-geste='eskalation']").click();
      await page.waitForSelector(`${R} [data-regel-kette]`);
      await sichtbar(page, R);
      vor = (await rufe(page)).length;
      const vorSchreib = (await schreibRufe(page)).length;
      const sim2 = await page.$(`${R} [data-regel-geste='simulieren']:not([disabled])`);
      if (sim2) {
        await sim2.click();
        await page.waitForSelector(`${R} [data-regel-ergebnis], ${R} [data-regel-fehler]`, { timeout: 60000 });
      }
      rt = await page.$eval(R, (e) => e.innerText);
      if (!/Stufe \d → \d|Schon so eingestellt/.test(rt)) fehler.push(`${name} ②: ni niveau visé ni « Schon so eingestellt » : ${rt.slice(0, 300)}`);
      if (/nicht verfügbar/.test(rt)) fehler.push(`${name} ②: « nicht verfügbar » sur la chaîne de L`);
      if ((await rufe(page)).length !== vor) fehler.push(`${name} ②: appel pendant Simulieren`);
      if ((await schreibRufe(page)).length !== vorSchreib) fehler.push(`${name} ②: écriture sans Übernehmen`);
      await ruhig(page); pruefen(fehler, `${name} ② Kette`, await page.evaluate(messen, R), breite);
      await page.click(`${R} [data-regel-geste='verwerfen']`);

      // ③ Entlastung : Durchspielen → entscheiden → carte R pré-remplie Träger, quelle entlastung ; Lohn / Geld jamais proposés
      await page.evaluate(() => window.scrollTo(0, 0));
      vor = (await rufe(page)).length;
      await page.click("[data-cockpit='entlastung'] [data-entlastung-geste='rechnen']");
      await page.waitForSelector("[data-entlastung='liste']");
      const et = await page.$eval("[data-cockpit='entlastung']", (e) => e.innerText);
      const zeilen = await page.$$eval("[data-entlastung-zeile]", (xs) => xs.map((x) => x.innerText));
      if (!zeilen.length) fehler.push(`${name} ③: aucune étape proposée`);
      for (const z of zeilen) if (/Monatsabschluss|Auslagen|Erstatten|Lohn|Vorschuss|Wochenplan|Plansperre/.test(z)) fehler.push(`${name} ③: étape Lohn/Geld proposée : ${z.slice(0, 80)}`);
      await ruhig(page); pruefen(fehler, `${name} ③ durchgespielt`, await page.evaluate(messen, "[data-cockpit='entlastung']"), breite);
      await knipsen(page, `e2e-3-entlastung-${name}.png`, "[data-cockpit='entlastung']");
      const erste = page.locator("[data-entlastung-zeile]").first();
      const ersteText = await erste.innerText();
      await erste.locator("[data-entlastung-geste='entscheiden']").click();
      await page.waitForSelector(`${R} [data-regel-quelle='entlastung']`);
      await sichtbar(page, R);
      rt = await page.$eval(R, (e) => e.innerText);
      const form = await page.$eval(`${R} [data-regel-form]`, (e) => e.dataset.regelForm).catch(() => null);
      if (form !== "traeger") fehler.push(`${name} ③: formulaire R « ${form} » (attendu traeger)`);
      const neu = await page.$eval(`${R} [data-regel-wahl='wert']`, (e) => `${e.value || ""} ${e.innerText || ""}`).catch(() => "");
      if (!/fuhrpark_uebergabe|Fuhrpark/.test(neu)) fehler.push(`${name} ③: nouveau Träger pré-rempli « ${neu.trim()} » (attendu Fuhrpark)`);
      // la 1re ligne = la seule étape MESURÉE (fahrgemeinschaft_ausfall · 1, 7 cas) → Fuhrpark
      if (!/Fahrgemeinschaft ausfall/i.test(ersteText)) fehler.push(`${name} ③: 1re ligne inattendue (${ersteText.slice(0, 80)})`);
      if (!/Fahrgemeinschaft ausfall/i.test(rt)) fehler.push(`${name} ③: carte R sans l'Ablauf de la ligne : ${rt.slice(0, 200)}`);
      if (/Simulieren ist nicht verfügbar/.test(et + rt)) fehler.push(`${name} ③: « nicht verfügbar » alors que R écoute`);
      await page.click(`${R} [data-regel-geste='simulieren']`);
      await page.waitForSelector(`${R} [data-regel-ergebnis='traeger']`, { timeout: 60000 });
      rt = await page.$eval(R, (e) => e.innerText);
      if (!rt.includes("Belastung je Funktion")) fehler.push(`${name} ③: diff sans charge par fonction`);
      if ((await rufe(page)).length !== vor) fehler.push(`${name} ③: appel pendant Durchspielen / Simulieren ${JSON.stringify((await rufe(page)).slice(vor))}`);
      await ruhig(page); pruefen(fehler, `${name} ③ R Träger`, await page.evaluate(messen, R), breite);
      await knipsen(page, `e2e-3-traeger-${name}.png`, R);
      await page.click(`${R} [data-regel-geste='verwerfen']`);
      await page.waitForTimeout(300);
      if ((await schreibRufe(page)).length !== 1) fehler.push(`${name}: écritures totales ${(await schreibRufe(page)).length} (attendu 1, l'Übernehmen de ①)`);
      if (page.__fehler) fehler.push(`${name}: erreurs JS ${page.__fehler.join(" | ")}`);
      expect(nachLesen).toBeGreaterThan(0);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 900000);
});

describe("ZWILLING · bout en bout — ④ Einsatzleitung (3 clés AN)", () => {
  it("« Mein Teil des Netzes » en lecture, aucun bouton ; ni L, ni R, ni Entlastung ; 390/1280 × clair/sombre", async () => {
    const fehler = [];
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const name = `EL ${breite}px-${dark === "1" ? "dunkel" : "hell"}`;
      const page = await oeffnen(SEITE, breite, dark, "el");
      await page.waitForSelector("[data-anker='tagesbericht.netz.qv'] [data-qv='status']", { timeout: 90000 });
      await stillAbwarten(page);
      const qv = "[data-anker='tagesbericht.netz.qv']";
      const knoepfe = await page.$$eval(`${qv} button, ${qv} a, ${qv} input, ${qv} select`, (xs) => xs.length);
      if (knoepfe) fehler.push(`${name}: ${knoepfe} élément(s) d'action dans « Mein Teil des Netzes »`);
      for (const k of ["lernen", "regel-test", "entlastung"]) if (await page.$(`[data-cockpit='${k}']`)) fehler.push(`${name}: carte ${k} visible pour l'Einsatzleitung`);
      const r = await rufe(page);
      for (const n of ["netz_zwilling_verlauf", "netz_reglage_versionen", ...SCHREIBEN]) if (r.includes(n)) fehler.push(`${name}: appel ${n}`);
      const m = await page.evaluate(messen, qv);
      pruefen(fehler, `${name} lecture`, m, breite);
      if (!/Teil des Netzes/.test(m.text)) fehler.push(`${name}: texte QV absent`);
      if (page.__fehler) fehler.push(`${name}: erreurs JS ${page.__fehler.join(" | ")}`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);
});

describe("ZWILLING · bout en bout — ⑤ les 3 clés AUS = la base 35e5c3b641 à l'octet", () => {
  it("md5 du DOM de <main> et liste des appels identiques à la base (Leitung et Einsatzleitung), 0 appel neuf", async () => {
    for (const wer of ["leitung", "el"]) {
      const page = await oeffnen(SEITE_AUS, 1280, "0", wer);
      await page.waitForSelector("[data-cockpit='messung']", { timeout: 90000 });
      if (wer === "el") await page.waitForSelector("[data-geste='erledigt']");
      await stillAbwarten(page);
      await ruhig(page);
      const html = await page.$eval("main", (e) => e.outerHTML);
      const r = (await rufe(page)).slice().sort();
      const ist = { md5: createHash("md5").update(html).digest("hex"), laenge: html.length, rufe: r };
      expect(ist, wer).toEqual(BASIS_AUS[wer]);
      for (const k of ["lernen", "regel-test", "entlastung"]) expect(await page.$(`[data-cockpit='${k}']`), `${wer} ${k}`).toBeNull();
      expect(await page.$("[data-anker='tagesbericht.netz.qv']"), wer).toBeNull();
      await page.close();
    }
  }, 600000);
});
