// ============================================================
//  ZWILLING · « Funktion einstellen » (lot T7, M10-A8 04.12) MESURÉ DANS CHROMIUM. Scène browser/funktion-regler.html : le vrai
//  onglet Abläufe, la vraie feuille, les clés de « Was wäre » (T9 compris) et zwilling:funktion_regler_1204 « an ».
//  390 / 1280 px × clair / sombre × trois réglages durchgespielt (Höchstlast ; Vertretung « keine » + Ausfall ; Abläufe en plus) :
//  aucun défilement horizontal, rien hors de la fenêtre, chaque bouton de la carte ≥ 44 × 44 px, contraste AA ; appels :
//  repliée 0, ouverte 1 (netz_funktion_last_lesen), Durchspielen 1 lecture du verlauf au premier clic et rien d'autre ;
//  Übernehmen = 1 écriture (forme fermée, aucune hypothèse de personne) + 1 relecture. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/funktion-regler.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = (sel) => {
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
  const schwach = []; let gemessen = 0;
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
    gemessen += 1;
    const btn = e.closest("button");
    if (k < soll && !(btn && btn.disabled)) schwach.push(`${e.textContent.trim().slice(0, 40)} ${k.toFixed(2)}<${soll}`);
  }
  return { scroll: d.scrollWidth - d.clientWidth, rechts, links, klein, schwach, gemessen, text: c ? c.innerText : "", rufe: [...window.__rufe] };
};
const KARTE = "[data-cockpit='funktion-regler']";

describe("ZWILLING · Funktion einstellen — Chromium, 390/1280 × clair/sombre × 3 réglages", () => {
  it("aucun débordement, cibles ≥ 44 px, contraste AA ; 1 lecture à l'ouverture, le verlauf une fois, Übernehmen = 1 écriture fermée", async () => {
    const fehler = [];
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const name0 = `${breite}px ${dark === "1" ? "dunkel" : "hell"}`;
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      const js = [];
      page.on("pageerror", (e) => js.push(String(e)));
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}&was=zu`, { timeout: 120000 });
      await page.waitForSelector(KARTE, { timeout: 90000 });
      await page.waitForSelector("[data-cockpit='was-waere']");
      const r0 = await page.evaluate(() => window.__rufe.filter((n) => /funktion_last/.test(n)).length);
      if (r0) fehler.push(`${name0}: repliée, ${r0} appel(s) du lot`);
      const zu = await page.evaluate(messen, KARTE);
      if (zu.klein.length) fehler.push(`${name0} repliée: cibles < 44 px ${JSON.stringify(zu.klein)}`);
      await page.click(`${KARTE} [data-fregler-geste='oeffnen']`);
      await page.waitForSelector("[data-fregler-form]");
      await page.waitForFunction(() => !document.querySelector("[data-fregler-liest]"));
      const vorher = await page.evaluate(() => window.__rufe.length);
      const wahl = async (feld, wert) => { await page.click(`[data-fregler-feld='${feld}']`); await page.click(`[role='option'][data-wert='${wert}']`); };
      await wahl("funktion", "disposition_el");
      const faelle = [
        ["last", async () => { await page.fill("[data-fregler-feld='last']", "1"); }, (t) => t.includes("Höchstlast von Disposition: 3 pro Tag → 1 pro Tag")],
        ["ausfall", async () => { await page.fill("[data-fregler-feld='last']", ""); await wahl("vertretung", "keine"); await wahl("ausfall", "ja"); await page.fill("[data-fregler-feld='tage']", "5"); },
          (t) => t.includes("Wer trägt die Funktion") && t.includes("Annahmen")],
        ["mehr", async () => { await wahl("ausfall", "nein"); await wahl("vertretung", "wie"); await wahl("ablauf", "neue_baustelle"); await page.fill("[data-fregler-feld='anzahl']", "8"); await page.fill("[data-fregler-feld='last']", "2"); },
          (t) => t.includes("Mehr Arbeit") && t.includes("weiteren «Neue Baustelle»")],
      ];
      for (const [art, setzen, pruefen] of faelle) {
        await setzen();
        await page.click("[data-fregler-geste='rechnen']");
        await page.waitForSelector("[data-fregler-ergebnis]");
        await page.mouse.move(0, 0);
        await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
        const m = await page.evaluate(messen, KARTE);
        const name = `${name0} ${art}`;
        if (m.scroll > 0) fehler.push(`${name}: défilement horizontal ${m.scroll}`);
        if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${name}: déborde (${m.links}…${m.rechts})`);
        if (m.klein.length) fehler.push(`${name}: cibles < 44 px ${JSON.stringify(m.klein)}`);
        if (m.schwach.length) fehler.push(`${name}: contraste ${m.schwach.join(" | ")}`);
        if (m.gemessen < 8) fehler.push(`${name}: trop peu de textes mesurés (${m.gemessen})`);
        if (!pruefen(m.text)) fehler.push(`${name}: texte attendu absent`);
        const neu = m.rufe.slice(vorher);
        if (neu.some((n) => n !== "netz_zwilling_verlauf") || neu.length > 1) fehler.push(`${name}: appels au clic ${JSON.stringify(neu)}`);
      }
      // Übernehmen : un motif, 1 écriture fermée + 1 relecture
      await page.fill("[data-fregler-grund]", "Spitzen glätten");
      const vorU = await page.evaluate(() => window.__rufe.length);
      await page.click("[data-fregler-geste='uebernehmen']");
      await page.waitForSelector("[data-fregler-meldung='ok']");
      const nachU = await page.evaluate(() => window.__rufe.slice(0));
      const neuU = nachU.slice(vorU);
      if (JSON.stringify(neuU) !== JSON.stringify(["netz_funktion_last_anwenden", "netz_funktion_last_lesen"])) fehler.push(`${name0} Übernehmen: appels ${JSON.stringify(neuU)}`);
      const arg = await page.evaluate(() => window.__anwenden);
      if (JSON.stringify(arg.p_entwurf) !== JSON.stringify({ art: "funktion_last", funktion: "disposition_el", wert: 2 })) fehler.push(`${name0}: entwurf ${JSON.stringify(arg.p_entwurf)}`);
      if (arg.p_stand !== 2 || arg.p_grund !== "Spitzen glätten" || !arg.p_ergebnis || arg.p_ergebnis.mehr !== 8) fehler.push(`${name0}: arguments ${JSON.stringify(arg).slice(0, 200)}`);
      const m = await page.evaluate(messen, KARTE);
      if (m.scroll > 0 || m.klein.length || m.schwach.length) fehler.push(`${name0} après Übernehmen: ${JSON.stringify({ s: m.scroll, k: m.klein, c: m.schwach })}`);
      if (js.length) fehler.push(`${name0}: erreurs JS ${js.join(" | ")}`);
      if (await page.evaluate(() => window.__rufe.filter((n) => n === "netz_zwilling_verlauf").length) !== 1) fehler.push(`${name0}: verlauf lu plus d'une fois`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 900000);
});
