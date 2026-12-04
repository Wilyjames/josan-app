// ============================================================
//  NETZ · STEUERUNG SCHNELL MESURÉE dans Chromium (M10, 04.12 ; lot P, clé zwilling:steuerung_tempo_1204).
//  Le verlauf AU VOLUME RÉEL : le monde PGlite du banc du lot R (48 Abläufe, 28 jours, 300 dossiers, 900 étapes faites,
//  2 000 notifications), lu par netz_zwilling_verlauf(28) comme la Leitung ; servi à la scène browser/netz-steuerung-tempo.jsx.
//   ① clé AN, processeur ralenti ×4 (CDP Emulation.setCPUThrottlingRate 4) : « Simulieren » rend le résultat ; aucune tâche de la
//      page ne dépasse 100 ms (PerformanceObserver « longtask » + un battement de 10 ms) ; la progression s'affiche ;
//   ② clé AN, sans ralenti : la durée d'un « Simulieren » complet (6 rejeux) ;
//   ③ 390 et 1280 px × clair / sombre : pendant le calcul (progression + « Abbrechen ») et après, aucun débordement, cibles ≥ 44 px ;
//      « Abbrechen » arrête : rien n'est annoncé au serveur, le message le dit. Captures : TEMPO_BILDER=<dossier> (PNG).
//  DONNÉES INVENTÉES (ids et nombres ; aucune personne).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "../../../lib/zwilling/__tests__/_netz-volumen.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/netz-steuerung-tempo.html";
const BILDER = process.env.TEMPO_BILDER || "";
let server, browser, basis, verlaufJson;
/** Les mesures : à l'écran (console) et, avec TEMPO_BILDER, dans <dossier>/tempo-messung.txt (la sortie des bancs peut être muette). */
const melden = (z) => { console.log(z); if (BILDER) fs.appendFileSync(path.join(BILDER, "tempo-messung.txt"), z + "\n"); };

beforeAll(async () => {
  const db = await weltAufbauen();
  await netzVolumen(db, { ablaeufe: 48, tage: 28, dossiers: 300, erledigt: 900, notifications: 2000 });
  await db.exec("begin");
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
  await db.exec("set local role authenticated");
  const v = (await db.query("select public.netz_zwilling_verlauf(28) r")).rows[0].r;
  await db.exec("commit");
  await db.close();
  verlaufJson = JSON.stringify(v);
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 600000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite({ breite = 1280, dark = false, drossel = 1 } = {}) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === "/__tempo/verlauf.json") return r.fulfill({ status: 200, contentType: "application/json", body: verlaufJson });
    return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort();
  });
  await page.goto(`${basis}${SEITE}?tempo=an&dark=${dark ? 1 : 0}`, { timeout: 180000 });
  await page.waitForSelector("[data-steuerung-geste='simulieren']", { timeout: 180000 });
  if (drossel > 1) { const cdp = await page.context().newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: drossel }); }
  // un brouillon : Einspruchsfrist 24 → 12 h ; un motif
  await page.click("[data-steuerung-gruppe='global'] button");
  await page.fill("[data-steuerung-global='einspruch_stunden'] input", "12");
  await page.fill("[data-steuerung-feld='grund']", "Lot P Messung Tempo");
  await page.waitForFunction(() => !document.querySelector("[data-steuerung-geste='simulieren']").disabled);
  return page;
}
/** Le battement : un setInterval de 10 ms ; le plus grand écart vu = le plus long moment où la page n'a pas répondu (tâches
 *  enchaînées comprises). Les écarts > 20 ms sont gardés avec leur instant, pour les ranger (clic / calcul / résultat). */
const battementAn = (page) => page.evaluate(() => { window.__schlag = { max: 0, letzt: performance.now(), luecken: [] }; window.__schlagId = setInterval(() => {
  const t = performance.now(); const d = t - window.__schlag.letzt;
  window.__schlag.max = Math.max(window.__schlag.max, d); if (d > 20) window.__schlag.luecken.push({ start: window.__schlag.letzt, dauer: d });
  window.__schlag.letzt = t; }, 10); });
const messen = (page) => page.evaluate(() => {
  const d = document.documentElement; const klein = [];
  for (const b of document.querySelectorAll("[data-anker='tagesbericht.netz.steuerung'] button")) {
    const r = b.getBoundingClientRect(); if (r.width && (r.height < 44 || r.width < 44)) klein.push(`${b.textContent.trim().slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  const f = document.querySelector("[data-steuerung-fortschritt]");
  const fr = f ? f.getBoundingClientRect() : null;
  return { scroll: d.scrollWidth - d.clientWidth, klein, fortschritt: f ? f.getAttribute("data-steuerung-fortschritt") : null,
    fortschrittRechts: fr ? fr.right : null, breite: window.innerWidth };
});

describe("NETZ · Steuerung schnell — Chromium, volume réel", () => {
  it("① CPU ×4 : aucune tâche > 100 ms pendant « Simulieren » ; la progression s'affiche ; le résultat arrive", async () => {
    const page = await seite({ drossel: 4 });
    await battementAn(page);
    // les instants (horloge de la page) où la progression apparaît et où le résultat est posé : pour ranger les tâches longues
    await page.evaluate(() => { window.__zeit = { p: null, erg: null }; new MutationObserver(() => {
      const t = performance.now();
      if (window.__zeit.p === null && document.querySelector("[data-steuerung-fortschritt]")) window.__zeit.p = t;
      if (window.__zeit.erg === null && document.querySelector("[data-anker='tagesbericht.netz.steuerung.ergebnis']")) window.__zeit.erg = t;
    }).observe(document.body, { subtree: true, childList: true, attributes: true }); });
    // la réponse aux gestes PENDANT le calcul : délai entre l'appui (horodatage de l'événement) et son traitement par la page
    await page.evaluate(() => { window.__gesten = []; document.addEventListener("pointerdown", (e) => {
      window.__gesten.push({ start: e.timeStamp, dauer: 0, verzug: performance.now() - e.timeStamp }); }, true); });
    const vorher = await page.evaluate(() => window.__lang.length);
    await page.click("[data-steuerung-geste='simulieren']");
    await page.waitForSelector("[data-steuerung-fortschritt]", { timeout: 60000 });
    const zwischen = await messen(page);
    // cinq appuis sur le texte de la progression (sans effet) pendant le calcul
    const ziel = await page.locator("[data-steuerung-fortschritt] p").boundingBox();
    for (let i = 0; i < 5 && ziel; i += 1) {
      if (await page.$("[data-anker='tagesbericht.netz.steuerung.ergebnis']")) break;
      await page.mouse.click(ziel.x + 4, ziel.y + ziel.height / 2); await page.waitForTimeout(300);
    }
    await page.waitForSelector("[data-anker='tagesbericht.netz.steuerung.ergebnis']", { timeout: 600000 });
    await page.waitForTimeout(300);
    const m = await page.evaluate((n) => ({ lang: window.__lang.slice(n), schlag: window.__schlag, rufe: window.__rufe, zeit: window.__zeit,
      gesten: window.__gesten, klick: window.__klicks[window.__klicks.length - 1] }), vorher);
    const dauer = Math.round(m.rufe[0][2] - m.klick);   // du clic à l'annonce du résultat (calcul compris), dans la page
    const maxLang = m.lang.reduce((x, e) => Math.max(x, e.dauer), 0);
    // le clic (le rendu de l'écran — le même qu'hier — avant la première tranche), le calcul (entre la progression et le résultat :
    // les tranches), le rendu du résultat (l'écran d'hier, sa mise en page)
    const art = (e) => (e.start < m.zeit.p ? "clic" : (e.start + e.dauer >= m.zeit.erg - 5 ? "résultat" : "calcul"));
    const liste = (l) => l.map((e) => `${art(e)} ${e.dauer.toFixed(0)}`).join(", ") || "aucune";
    const imCalcul = (l) => l.filter((e) => art(e) === "calcul").reduce((x, e) => Math.max(x, e.dauer), 0);
    const grosse = m.schlag.luecken.filter((e) => e.dauer > 45);
    const gesten = m.gesten.filter((e) => art(e) === "calcul");
    const verzug = gesten.reduce((x, e) => Math.max(x, e.verzug), 0);
    melden(`[tempo] CPU×4 : Simulieren ${dauer} ms (du clic à l'annonce) ; tâches longues ${m.lang.length} (max ${maxLang.toFixed(0)} ms : ${liste(m.lang)}) ; `
      + `gestes pendant le calcul ${gesten.length} (délai max ${verzug.toFixed(0)} ms) ; `
      + `battement 10 ms (indicatif : les minuteries passent après les tranches) : max ${m.schlag.max.toFixed(0)} ms (écarts > 45 ms : ${liste(grosse)}) ; progression vue ${zwischen.fortschritt} %`);
    expect(maxLang).toBeLessThan(100);                       // aucune tâche > 100 ms (clic, tranches, résultat)
    expect(imCalcul(m.lang)).toBeLessThan(100);              // les tranches (exigence du lot : < 100 ms sous CPU ×4)
    expect(gesten.length).toBeGreaterThan(0);
    expect(verzug).toBeLessThan(100);                        // pendant le calcul, un appui est traité en moins de 100 ms
    expect(m.rufe.length).toBe(1);
    expect(zwischen.fortschritt).not.toBeNull();
    await page.close();
  }, 900000);

  it("② sans ralenti : un « Simulieren » complet (6 rejeux) ; un second (le rejeu « en vigueur » gardé)", async () => {
    const page = await seite();
    // durées DANS LA PAGE : du clic sur « Simulieren » à l'annonce du résultat (les 6 rejeux, en tranches)
    const dauerBis = (n) => page.evaluate((k) => Math.round(window.__rufe[k - 1][2] - window.__klicks[window.__klicks.length - 1]), n);
    await page.click("[data-steuerung-geste='simulieren']");
    await page.waitForSelector("[data-anker='tagesbericht.netz.steuerung.ergebnis']", { timeout: 300000 });
    const d1 = await dauerBis(1);
    await page.fill("[data-steuerung-global='einspruch_stunden'] input", "6");
    await page.waitForFunction(() => !document.querySelector("[data-steuerung-geste='simulieren']").disabled);
    await page.click("[data-steuerung-geste='simulieren']");
    await page.waitForFunction(() => window.__rufe.length === 2, null, { timeout: 300000 });
    const d2 = await dauerBis(2);
    melden(`[tempo] sans ralenti : Simulieren ${d1} ms (du clic à l'annonce) ; second (alt gardé) ${d2} ms`);
    expect(d1).toBeLessThan(2000);
    await page.close();
  }, 900000);

  it("③ 390 / 1280 × clair / sombre : progression et « Abbrechen », puis résultat — aucun débordement, cibles ≥ 44 px", async () => {
    const fehler = [];
    for (const breite of [390, 1280]) for (const dark of [false, true]) {
      const name = `${breite}px ${dark ? "dunkel" : "hell"}`;
      const page = await seite({ breite, dark, drossel: 4 });
      await page.click("[data-steuerung-geste='simulieren']");
      await page.waitForSelector("[data-steuerung-fortschritt]", { timeout: 60000 });
      const a = await messen(page);
      if (BILDER) {
        await page.evaluate(() => { const f = document.querySelector("[data-steuerung-fortschritt]"); if (f) f.scrollIntoView({ block: "center", behavior: "instant" }); });
        await page.screenshot({ path: path.join(BILDER, `tempo-${breite}-${dark ? "dunkel" : "hell"}-1-laeuft.png`), fullPage: false });
      }
      await page.click("[data-steuerung-geste='abbrechen']");
      await page.waitForSelector("[data-steuerung-fortschritt]", { state: "detached", timeout: 60000 });
      const nachAbbruch = await page.evaluate(() => ({ rufe: window.__rufe.length, text: document.querySelector("[aria-live='polite']").innerText,
        ergebnis: !!document.querySelector("[data-anker='tagesbericht.netz.steuerung.ergebnis']") }));
      if (BILDER) {
        await page.evaluate(() => { const x = document.querySelector("[aria-live='polite']"); if (x) x.scrollIntoView({ block: "center", behavior: "instant" }); });
        await page.screenshot({ path: path.join(BILDER, `tempo-${breite}-${dark ? "dunkel" : "hell"}-2-abgebrochen.png`), fullPage: false });
      }
      const cdp = await page.context().newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      await page.click("[data-steuerung-geste='simulieren']");
      await page.waitForSelector("[data-anker='tagesbericht.netz.steuerung.ergebnis']", { timeout: 300000 });
      const b = await messen(page);
      if (BILDER) {
        await page.evaluate(() => document.querySelector("[data-anker='tagesbericht.netz.steuerung.ergebnis']").scrollIntoView({ block: "start", behavior: "instant" }));
        await page.screenshot({ path: path.join(BILDER, `tempo-${breite}-${dark ? "dunkel" : "hell"}-3-ergebnis.png`), fullPage: false });
      }
      melden(`[tempo] ${name} : défilement horizontal ${a.scroll} / ${b.scroll} px ; cibles < 44 px ${a.klein.length} / ${b.klein.length} (pendant / résultat) ; après « Abbrechen » : ${nachAbbruch.rufe} appel`);
      for (const [w, m] of [["läuft", a], ["Ergebnis", b]]) {
        if (m.scroll > 0) fehler.push(`${name} ${w}: défilement horizontal ${m.scroll}`);
        if (m.klein.length) fehler.push(`${name} ${w}: cibles < 44 px ${JSON.stringify(m.klein)}`);
      }
      if (a.fortschrittRechts > breite + 0.5) fehler.push(`${name}: la progression déborde`);
      if (nachAbbruch.rufe !== 0 || nachAbbruch.ergebnis) fehler.push(`${name}: après « Abbrechen » ${JSON.stringify(nachAbbruch)}`);
      if (!/Simulation abgebrochen/.test(nachAbbruch.text)) fehler.push(`${name}: message d'arrêt absent`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 1800000);
});
