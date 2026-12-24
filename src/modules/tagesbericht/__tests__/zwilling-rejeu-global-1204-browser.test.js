// ============================================================
//  ZWILLING · REJEU GLOBAL (M10, 04.12 ; lot G1, clé client zwilling:rejeu_global_1204) — MESURÉ DANS CHROMIUM.
//  Scène browser/netz-rejeu-global.jsx : le vrai onglet Abläufe, la vraie feuille, lot R « an », Leitung ; la clé G1 lue dans l'URL.
//  ① AUS (clé absente, « aus », « AN ») : le DOM de la carte « Einstellung testen » — repliée, puis après « Simulieren » d'une Frist,
//     d'un Träger, d'une chaîne d'étape, de paliers, d'une Stufe ; et au volume réel (Frist) — md5 = celui de la prod 3ae450df14
//     pris AVANT toute modification (fixtures/zwilling-rejeu-global-1204-aus.json, clé `dom` ; GLOBAL_FIXTURE_SCHREIBEN=1 l'écrit).
//  ② AN, 390 / 1280 px × clair / sombre : la différence de TOUT le réseau (Frist, Stufe, paliers) — aucun défilement horizontal, rien
//     hors de la fenêtre, chaque bouton de la carte ≥ 44 × 44 px, contraste AA ; Simulieren = AUCUN appel ; ni « zu groß » ni « nur
//     dieser Ablauf ». Captures PNG + mesures txt : $GLOBAL_BILDER (sinon aucune).
//  ③ AN, AU TÉLÉPHONE SIMULÉ (390 px, CDP Emulation.setCPUThrottlingRate 4), AU VOLUME RÉEL (?gross=1 : 48 Abläufe, ≈ 3 700 étapes,
//     5 000 gestes) : du clic au résultat, AUCUNE tâche du fil principal ≥ 50 ms (PerformanceObserver longtask) ; la barre avance ;
//     le total est affiché ; « avant » vient de la mémoire au 2e clic ; « Abbrechen » arrête (rien d'affiché, le bouton revient).
//     Témoins : une boucle de 150 ms est vue ; le même rejeu global d'un tenant sur le fil = une tâche longue.
//     G1-bis (M10-A2, 04.12) : la borne de 50 ms est INCHANGÉE. Le calcul tourne dans le Web Worker du rejeu global (le verlauf y part
//     par morceaux) : l'assertion « aucun Worker » d'hier devient « calculé dans le Worker » (data-regel-rechner) ; témoin en plus :
//     le résultat du Worker = celui du fil, à l'octet, dans ce navigateur. « Abbrechen » est cliqué DANS la page dès que la barre
//     montre ≥ 10 % (hier : un clic Playwright après coup, juste seulement parce que le calcul sur le fil durait > 1 s).
//  DONNÉES INVENTÉES.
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
const SEITE = "/src/modules/tagesbericht/__tests__/browser/netz-rejeu-global.html";
const FIXTURE = path.join(WURZEL, "src/modules/tagesbericht/__tests__/fixtures/zwilling-rejeu-global-1204-aus.json");
const md5 = (s) => createHash("md5").update(s).digest("hex");
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const FRIST = { art: "frist", ablaufId: "urlaubsantrag", nr: 2, wert: 20, alt: 2, quelle: "lernen", beleg: { n: 6, median_wt: 9, tage: 28 } };
const KETTE = { art: "eskalation", ablaufId: "urlaubsantrag", nr: 2, wert: ["erinnerung", "vertretung", "leitung"], quelle: "lernen", beleg: { n: 9, tage: 30 } };
const PALIERS = { art: "eskalation", ablaufId: "urlaubsantrag", nr: 2, wert: ["erinnerung:2", "vertretung:3", "leitung:5"], quelle: "lernen" };
const STUFE = { art: "stufe", ablaufId: "krankmeldung", nr: null, wert: 3, quelle: "hand" };

async function seite({ breite = 390, dark = "0", global = undefined, gross = false } = {}) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  const q = new URLSearchParams({ dark });
  if (global !== undefined) q.set("global", global);
  if (gross) q.set("gross", "1");
  await page.goto(`${basis}${SEITE}?${q}`, { timeout: 120000 });
  await page.waitForSelector("[data-cockpit='regel-test']", { timeout: 90000 });
  await page.waitForFunction(() => document.querySelectorAll("[data-cockpit-karte='laufen']").length === 2);
  return page;
}
const karteHtml = (page) => page.evaluate(() => document.querySelector("[data-cockpit='regel-test']").outerHTML);
async function simulieren(page, art) {
  await page.waitForSelector("[data-regel-geste='simulieren']:not([disabled])", { timeout: 60000 });
  await page.click("[data-regel-geste='simulieren']");
  await page.waitForSelector(`[data-regel-ergebnis='${art}']`, { timeout: 180000 });
  await page.waitForTimeout(50);
}
const wahl = async (page, k, text) => { await page.click(`[data-regel-wahl='${k}']`); await page.getByRole("option", { name: text, exact: true }).click(); };

// 24.12.2026 (e04a97ec1e3, ordre du Chef) : le motif est facultatif. L'empreinte d'hier n'est PAS refaite : ces deux différences, et elles seules, sont
// remises comme hier avant de comparer ; sans l'une d'elles dans la page, l'essai rougit.
const GRUND_FREI = [
  ['</label><div style="display: flex; flex-wrap: wrap; gap: var(--sp-2); min-width: 0px;"><button type="button" class="tb-knopf-prim" data-regel-geste="uebernehmen" style=',
    '</label><p class="tb-hinweis" style="color: var(--tx-muted);">Bitte einen Grund angeben (3–300 Zeichen).</p><div style="display: flex; flex-wrap: wrap; gap: var(--sp-2); min-width: 0px;"><button type="button" class="tb-knopf-prim" data-regel-geste="uebernehmen" disabled="" title="Bitte einen Grund angeben" style='],
];
const wieGestern = (h) => GRUND_FREI.reduce((s, [neu, alt]) => { expect(s.split(neu).length, "le motif facultatif, une fois").toBe(2); return s.replace(neu, alt); }, h);
/** Le parcours du lot R : l'empreinte du DOM de la carte à chaque étape. */
async function parcours(global) {
  const page = await seite({ global });
  const dom = { zu: md5(await karteHtml(page)) };
  await page.evaluate((e) => window.__entwurf(e), FRIST);
  await simulieren(page, "frist");
  dom.frist = md5(await karteHtml(page));
  await page.click("[data-regel-geste='verwerfen']");
  await wahl(page, "art", "Träger eines Schritts");
  await wahl(page, "wert", "Disposition");
  await simulieren(page, "traeger");
  dom.traeger = md5(wieGestern(await karteHtml(page)));
  await page.click("[data-regel-geste='verwerfen']");
  await page.evaluate((e) => window.__entwurf(e), KETTE);
  await page.waitForSelector("[data-regel-kette]");
  await simulieren(page, "eskalation");
  dom.kette = md5(await karteHtml(page));
  await page.click("[data-regel-geste='verwerfen']");
  await page.evaluate((e) => window.__entwurf(e), PALIERS);
  await simulieren(page, "eskalation");
  dom.paliers = md5(await karteHtml(page));
  await page.click("[data-regel-geste='verwerfen']");
  await page.evaluate((e) => window.__entwurf(e), STUFE);
  await simulieren(page, "stufe");
  dom.stufe = md5(wieGestern(await karteHtml(page)));
  await page.click("[data-regel-geste='verwerfen']");
  dom.verworfen = md5(await karteHtml(page));
  const rufe = await page.evaluate(() => window.__rufe);
  await page.close();
  const gp = await seite({ global, gross: true });
  await gp.evaluate((e) => window.__entwurf(e), FRIST);
  await simulieren(gp, "frist");
  dom.gross_frist = md5(await karteHtml(gp));
  await gp.close();
  return { dom, rufe };
}

describe("ZWILLING · rejeu global — ① AUS : le DOM Chromium d'hier à l'octet", () => {
  it("clé absente, « aus », « AN » : chaque étape du parcours = l'empreinte de la prod 3ae450df14", async () => {
    if (process.env.GLOBAL_FIXTURE_SCHREIBEN === "1") {
      const { dom } = await parcours(undefined);
      const alt = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
      fs.writeFileSync(FIXTURE, `${JSON.stringify({ ...alt, dom }, null, 2)}\n`);
    }
    const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8")).dom;
    expect(Object.keys(soll).length).toBe(8);
    for (const w of [undefined, "aus", "AN"]) {
      const { dom, rufe } = await parcours(w);
      expect(dom, String(w)).toEqual(soll);
      expect(rufe.filter((n) => /anwenden|zurueck|melden/.test(n)), String(w)).toEqual([]);   // Simulieren / Verwerfen : rien n'est écrit
    }
  }, 900000);
});

const BILDER = process.env.GLOBAL_BILDER || "";
const messen = (sel = "[data-cockpit='regel-test']") => {
  const d = document.documentElement;
  const c = document.querySelector(sel);
  const alle = c ? [c, ...c.querySelectorAll("*")] : [];
  const rechts = Math.max(...alle.map((e) => e.getBoundingClientRect().right));
  const links = Math.min(...alle.map((e) => e.getBoundingClientRect().left));
  const klein = [...(c ? c.querySelectorAll("button") : [])].map((b) => { const r = b.getBoundingClientRect(); return { t: b.innerText.slice(0, 30), w: r.width, h: r.height }; })
    .filter((b) => b.w < 44 || b.h < 44);
  const rgb = (s) => {
    let m = /rgba?\(([^)]+)\)/.exec(s);
    if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
    m = /color\(srgb ([^)]+)\)/.exec(s);
    if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; }
    return null;
  };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => {
    const schichten = [];
    for (let x = e; x; x = x.parentElement) { const b = rgb(getComputedStyle(x).backgroundColor); if (b && b.a > 0) { schichten.push(b); if (b.a >= 1) break; } }
    if (!schichten.length || schichten[schichten.length - 1].a < 1) schichten.push(rgb(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 });
    let o = schichten.pop();
    while (schichten.length) { const s = schichten.pop(); o = { r: s.r * s.a + o.r * (1 - s.a), g: s.g * s.a + o.g * (1 - s.a), b: s.b * s.a + o.b * (1 - s.a), a: 1 }; }
    return o;
  };
  const schwach = [];
  for (const e of alle) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue;
    const st = getComputedStyle(e);
    if (st.visibility === "hidden" || st.display === "none") continue;
    const fg = rgb(st.color); const bg = fond(e);
    if (!fg || !bg) continue;
    const l1 = lum(fg); const l2 = lum(bg);
    const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(st.fontSize); const fett = Number(st.fontWeight) >= 700;
    const soll = px >= 24 || (fett && px >= 18.66) ? 3 : 4.5;
    const btn = e.closest("button");
    if (k < soll && !(btn && btn.disabled)) schwach.push(`${e.textContent.trim().slice(0, 40)} ${k.toFixed(2)}<${soll}`);
  }
  return { scroll: d.scrollWidth - d.clientWidth, rechts, links, klein, schwach, text: c ? c.innerText : "", rufe: [...window.__rufe] };
};

describe("ZWILLING · rejeu global — ② AN : 390/1280 × clair/sombre", () => {
  it("la différence de tout le réseau : aucun débordement, cibles ≥ 44 px, contraste AA, Simulieren sans appel", async () => {
    const fehler = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const name = `${breite}px-${dark === "1" ? "dunkel" : "hell"}`;
      const page = await seite({ breite, dark, global: "an" });
      const pruefen = async (schritt) => {
        await page.mouse.move(0, 0);
        await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
        const m = await page.evaluate(messen);
        const n = `${name} ${schritt}`;
        if (m.scroll > 0) fehler.push(`${n}: défilement horizontal ${m.scroll}`);
        if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${n}: déborde (${m.links}…${m.rechts})`);
        if (m.klein.length) fehler.push(`${n}: cibles < 44 px ${JSON.stringify(m.klein)}`);
        if (m.schwach.length) fehler.push(`${n}: contraste ${m.schwach.join(" | ")}`);
        if (/Zu viele Schritte|nachgespielt wurde nur|nicht mitgerechnet/.test(m.text)) fehler.push(`${n}: texte du lot R (Ausschnitt / zu groß)`);
        if (BILDER) await (await page.$("[data-cockpit='regel-test']")).screenshot({ path: path.join(BILDER, `${name}-${schritt}.png`) });
        return m;
      };
      let m = await pruefen("zu");
      if (m.rufe.includes("netz_zwilling_verlauf")) fehler.push(`${name}: lecture avant ouverture`);
      for (const [schritt, e, art] of [["frist", FRIST, "frist"], ["stufe", STUFE, "stufe"], ["paliers", PALIERS, "eskalation"]]) {
        await page.evaluate((x) => window.__entwurf(x), e);
        await page.waitForSelector("[data-regel-geste='simulieren']:not([disabled])");
        const vorher = await page.evaluate(() => window.__rufe.length);
        await page.click("[data-regel-geste='simulieren']");
        await page.waitForSelector(`[data-regel-ergebnis='${art}'][data-regel-global]`, { timeout: 120000 });
        m = await pruefen(schritt);
        if (m.rufe.length !== vorher) fehler.push(`${name}: appel au clic Simulieren (${schritt}) ${JSON.stringify(m.rufe.slice(vorher))}`);
        expect(m.text).toContain("Ganzes Netz nachgespielt: 3 Abläufe, vier Wochen · gerechnet in");
        expect(m.text).toContain("Obergrenzen aller Abläufe (neu gerechnet)");
        expect(m.text).toContain("Zurückgehalten durch die Grenze je Empfänger und Tag");
        expect(m.text).toContain("Gesten des Netzes, die sich ändern würden (alle Abläufe):");
        if (schritt === "frist") { expect(m.text).toContain("Verspätungen vermieden: 6"); expect(m.text).toContain("Median gemessen: 9 Werktage"); }
        await page.click("[data-regel-ergebnis] [data-regel-geste='verwerfen']");
      }
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);
});

describe("ZWILLING · rejeu global — ③ AN : téléphone simulé (CPU ×4), volume réel", () => {
  it("aucune tâche ≥ 50 ms du clic au résultat ; barre, total affiché, mémoire de « avant », Abbrechen", async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    const worker = [];
    page.on("worker", (w) => worker.push(w.url()));
    await page.addInitScript(() => {
      window.__lang = [];
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lang.push({ t: e.startTime, d: e.duration }); }).observe({ type: "longtask", buffered: true });
    });
    await page.goto(`${basis}${SEITE}?gross=1&global=an`, { timeout: 120000 });
    await page.waitForSelector("[data-cockpit='regel-test']", { timeout: 90000 });
    await page.waitForFunction(() => document.querySelectorAll("[data-cockpit-karte='laufen']").length === 2);
    await page.evaluate((e) => window.__entwurf(e), FRIST);
    await page.waitForSelector("[data-regel-geste='simulieren']:not([disabled])", { timeout: 60000 });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.waitForTimeout(800);
    const messung = async (name, nachKlick = null) => {
      const t0 = await page.evaluate(() => { window.__lang = []; window.__prozent = []; window.__t0 = performance.now(); return window.__t0; });
      await page.evaluate(() => {   // l'avancement, tel que l'écran le montre
        window.__beob = new MutationObserver(() => { const b = document.querySelector("[data-regel-fortschritt]"); if (b) { const p = Number(b.getAttribute("data-regel-fortschritt")); if (!window.__prozent.includes(p)) window.__prozent.push(p); } });
        window.__beob.observe(document.querySelector("[data-cockpit='regel-test']"), { childList: true, subtree: true, attributes: true });
      });
      await page.click("[data-regel-geste='simulieren']");
      if (nachKlick) await nachKlick();
      else await page.waitForSelector("[data-regel-ergebnis][data-regel-global]", { timeout: 300000 });
      await page.waitForTimeout(300);   // la tâche qui dessine le résultat est comptée
      const r = await page.evaluate((s) => { window.__beob.disconnect(); return { ms: performance.now() - s, lang: window.__lang.filter((x) => x.t >= s), prozent: window.__prozent }; }, t0);
      const dauer = await page.evaluate(() => { const e = document.querySelector("[data-regel-dauer]"); return e ? Number(e.getAttribute("data-regel-dauer")) : null; });
      const rechner = await page.evaluate(() => { const e = document.querySelector("[data-regel-rechner]"); return e ? e.getAttribute("data-regel-rechner") : null; });
      const max = r.lang.reduce((m, x) => Math.max(m, x.d), 0);
      return { name, gesamt: Math.round(r.ms - 300), angezeigt: dauer, max: Math.round(max), n: r.lang.length, prozent: r.prozent, rechner };
    };
    const m1 = await messung("frist urlaubsantrag#2 (avant + après)");
    const text1 = await page.evaluate(() => document.querySelector("[data-cockpit='regel-test']").innerText);
    await page.click("[data-regel-ergebnis] [data-regel-geste='verwerfen']");
    await page.evaluate((e) => window.__entwurf(e), STUFE);
    await page.waitForSelector("[data-regel-geste='simulieren']:not([disabled])");
    const m2 = await messung("stufe krankmeldung (avant en mémoire)");
    const text2 = await page.evaluate(() => document.querySelector("[data-cockpit='regel-test']").innerText);
    await page.click("[data-regel-ergebnis] [data-regel-geste='verwerfen']");
    await page.evaluate((e) => window.__entwurf(e), PALIERS);
    await page.waitForSelector("[data-regel-geste='simulieren']:not([disabled])");
    let abbruchMs = null;
    // G1-bis : un Worker neuf pour ce calcul (envoi + « avant » + « après »), et le clic « Abbrechen » part dans la page, à la tâche
    // même où la barre montre ≥ 10 % — sans course avec la fin du calcul
    await page.evaluate(`(async () => {
      (await import("/src/modules/zwillingRechner/rejeuGlobalRechner.js")).globalRechnerSchliessen();
      window.__abbruch = new Promise((fertig) => {
        const o = new MutationObserver(() => {
          const b = document.querySelector("[data-regel-fortschritt]");
          if (!b || Number(b.getAttribute("data-regel-fortschritt")) < 10) return;
          o.disconnect(); const t = performance.now();
          document.querySelector("[data-regel-geste='abbrechen']").click();
          const m = new MutationObserver(() => { if (document.querySelector("[data-regel-meldung='ok']")) { m.disconnect(); fertig(Math.round(performance.now() - t)); } });
          m.observe(document.querySelector("[data-cockpit='regel-test']"), { childList: true, subtree: true, attributes: true });
        });
        o.observe(document.querySelector("[data-cockpit='regel-test']"), { childList: true, subtree: true, attributes: true });
      });
    })()`);
    const m3 = await messung("paliers, Abbrechen", async () => {
      abbruchMs = await page.evaluate(() => window.__abbruch);
      await page.waitForSelector("[data-regel-meldung='ok']");
      await page.waitForTimeout(2000);
    });
    const nachAbbruch = await page.evaluate(() => ({ ergebnis: document.querySelectorAll("[data-regel-ergebnis]").length, laeuft: document.querySelectorAll("[data-regel-laeuft]").length,
      knopf: document.querySelector("[data-regel-geste='simulieren']").innerText, aus: !!document.querySelector("[data-regel-geste='simulieren']").disabled,
      meldung: (document.querySelector("[data-regel-meldung]") || {}).innerText || "" }));
    const rufe = await page.evaluate(() => window.__rufe);
    // témoins (APRÈS les mesures) : l'observateur voit une tâche longue ; le même rejeu global d'un tenant, sur le fil, en serait une
    const zeuge = await page.evaluate(`(async () => {
      window.__lang = [];
      const t = performance.now(); while (performance.now() - t < 150) { /* tâche longue voulue */ }
      await new Promise((r) => { setTimeout(r, 0); });
      const R = await import("/src/modules/tagesbericht/rejeuReglage.js");
      const G = await import("/src/modules/tagesbericht/rejeuGlobal.js");
      G._bancGlobalSpeicherLeeren();
      const a = R.aenderungAus({ art: "frist", ablaufId: "urlaubsantrag", nr: 2, wert: 20 }, window.__verlauf);
      const t1 = performance.now(); const soll = JSON.stringify(G.rejeuGlobal(window.__verlauf, a)); const sync = performance.now() - t1;
      await new Promise((r) => { setTimeout(r, 200); });
      const lang = window.__lang.map((x) => Math.round(x.d));
      // G1-bis : le résultat du Worker (verlauf envoyé par morceaux, recollé) = celui du fil, à l'octet
      const N = await import("/src/modules/zwillingRechner/rejeuGlobalRechner.js");
      N.globalRechnerSchliessen();
      const x = await N.globalRechnenNetz(window.__verlauf, a, { gesamt: G.globalEinheiten(window.__verlauf), faden: () => G.rejeuGlobalSchritte(window.__verlauf, a) }).ergebnis;
      N.globalRechnerSchliessen();
      return { lang, sync: Math.round(sync), imWorker: x.worker, gleich: JSON.stringify(x.wert) === soll, zeichen: soll.length };
    })()`);
    if (BILDER) {   // la capture de l'avancement (hors mesure, encore sous CPU ×4 : la mémoire de « avant » vient d'être vidée)
      await page.click("[data-regel-geste='simulieren']");
      await page.waitForFunction(() => { const b = document.querySelector("[data-regel-fortschritt]"); return b && Number(b.getAttribute("data-regel-fortschritt")) >= 10; }, null, { timeout: 60000 });
      await (await page.$("[data-cockpit='regel-test']")).screenshot({ path: path.join(BILDER, "390px-hell-rechnet.png") });
      await page.evaluate(() => { const b = document.querySelector("[data-regel-geste='abbrechen']"); if (b) b.click(); });   // fini entre-temps : rien à arrêter
    }
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    const zeile = `MESSUNG G1 (390 px, CPU ×4, volume réel, ${await page.evaluate(() => navigator.hardwareConcurrency)} cœurs) : `
      + [m1, m2, m3].map((m) => `${m.name} : total ${m.gesamt} ms (affiché ${m.angezeigt} ms), plus longue tâche ${m.max} ms (${m.n} ≥ 50 ms), barre ${m.prozent.length} pas`).join(" · ")
      + ` · Abbrechen → message ${abbruchMs} ms · Worker : ${worker.length} (calcul : ${[m1, m2].map((m) => m.rechner).join(", ")}) · Worker = fil à l'octet : ${zeuge.gleich} (${zeuge.zeichen} caractères) · témoins : boucle 150 ms vue ${JSON.stringify(zeuge.lang)}, rejeu global d'un tenant sur le fil ${zeuge.sync} ms`;
    process.stderr.write(`${zeile}\n`);
    if (BILDER) fs.writeFileSync(path.join(BILDER, "messung-g1.txt"), `${zeile}\n`);
    await page.close();
    expect(zeuge.lang.some((d) => d >= 150)).toBe(true);
    expect(Math.max(...zeuge.lang)).toBeGreaterThanOrEqual(100);
    expect(text1).toContain("Verspätungen vermieden:");
    expect(text1).toContain("Ganzes Netz nachgespielt: 48 Abläufe");
    expect(text2).toContain("Nebenwirkungen in anderen Abläufen");
    for (const m of [m1, m2, m3]) expect(m.n, `${m.name} ${JSON.stringify(m)}`).toBe(0);
    expect(m1.angezeigt).toBeGreaterThan(0);
    expect(m1.prozent.length).toBeGreaterThan(3);
    expect(m2.gesamt).toBeLessThan(m1.gesamt);
    // Porte visuelle 6 (M10-V5), même principe que la décision 65 (« premium sous AN » prime) : sous la clé AN du global,
    // le glyphe ▶ du bouton est remplacé par l'icône LinienIcon « chevron » (aria-hidden) ; libellé exact, assertion
    // toujours stricte (toEqual sur l'objet entier). Sous AUS (bancs 1203), « ▶ Simulieren » reste à l'identique.
    expect(nachAbbruch).toEqual({ ergebnis: 0, laeuft: 0, knopf: "Simulieren", aus: false, meldung: "Simulation abgebrochen — nichts gespeichert." });
    expect(rufe.filter((n) => /anwenden|zurueck|melden/.test(n))).toEqual([]);
    // G1-bis : le global tourne dans SON Worker (hier : par tranches sur le fil, aucun Worker) — et rend le résultat du fil, à l'octet
    expect([m1.rechner, m2.rechner]).toEqual(["worker", "worker"]);
    expect(worker.length).toBeGreaterThanOrEqual(1);
    expect([zeuge.imWorker, zeuge.gleich]).toEqual([true, true]);
    expect(zeuge.zeichen).toBeGreaterThan(1000);
  }, 900000);
});
