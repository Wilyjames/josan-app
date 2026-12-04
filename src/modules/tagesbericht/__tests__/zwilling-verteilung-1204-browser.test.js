// ============================================================
//  ZWILLING · « Neue Verteilung der Aufgaben » MESURÉ DANS CHROMIUM (M10 04.12, lot T16 ; modèle : zwilling-rejeu-reglage-1203-browser.test.js).
//  Scène browser/verteilung.jsx : la vraie carte sous la vraie feuille, au volume du catalogue 1204, client simulé.
//  390 / 1280 px × clair / sombre × (repliée, lue + listes ouvertes, simulée, Bestätigen, übernommen) : aucun défilement horizontal,
//  rien hors de la fenêtre, chaque bouton ≥ 44 × 44 px, contraste AA (hors la question Bestätigen commune : fonds en dégradé). Appels : repliée 0 ; « Anzeigen » 1 lecture ; « Simulieren » 0 ;
//  « Übernehmen » 1 écriture + 1 relecture. Mesures (console MESSUNG T16) : clic « Simulieren » → résultat, clic « Ja » → « Übernommen. »,
//  clic « Anzeigen » → listes. Captures PNG : $VERTEILUNG_BILDER (sinon aucune).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/verteilung.html";
const BILDER = process.env.VERTEILUNG_BILDER || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = (sel = "[data-cockpit='verteilung']") => {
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
    if (e.closest(".modal-bg")) continue;   // la question Bestätigen (composant commun, inchangé) : fonds en dégradé (--navy, .btn-prim) que cette mesure ne lit pas ; ses bancs à elle (frage-gefahr-kontrast-1280 …)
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

describe("ZWILLING · Neue Verteilung — Chromium, 390/1280 × clair/sombre", () => {
  it("aucun débordement, cibles ≥ 44 px, contraste AA, appels comptés, gestes < 1 s", async () => {
    const fehler = []; const mess = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const name = `${breite}px-${dark === "1" ? "dunkel" : "hell"}`;
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}`, { timeout: 120000 });
      await page.waitForSelector("[data-cockpit='verteilung']", { timeout: 90000 });
      const pruefen = async (schritt) => {
        await page.mouse.move(0, 0);
        await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
        const m = await page.evaluate(messen);
        const n = `${name} ${schritt}`;
        if (m.scroll > 0) fehler.push(`${n}: défilement horizontal ${m.scroll}`);
        if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${n}: déborde (${m.links}…${m.rechts})`);
        if (m.klein.length) fehler.push(`${n}: cibles < 44 px ${JSON.stringify(m.klein)}`);
        if (m.schwach.length) fehler.push(`${n}: contraste ${m.schwach.join(" | ")}`);
        if (m.gemessen < 3) fehler.push(`${n}: rien mesuré`);
        if (BILDER) await (await page.$("[data-cockpit='verteilung']")).screenshot({ path: path.join(BILDER, `${name}-${schritt}.png`) });
        return m;
      };
      const zeit = async (klick, warten) => {
        const t = await page.evaluate(() => performance.now());
        await page.click(klick); await page.waitForSelector(warten);
        return Math.round((await page.evaluate(() => performance.now())) - t);
      };
      // ① repliée : aucun appel
      let m = await pruefen("zu");
      if (m.rufe.length) fehler.push(`${name}: appel avant « Anzeigen » ${JSON.stringify(m.rufe)}`);
      // ② Anzeigen : UNE lecture ; les quatre listes ouvertes
      const tLesen = await zeit("[data-verteilung-geste='anzeigen']", "[data-verteilung='daten']");
      await page.evaluate(() => document.querySelectorAll("[data-cockpit='verteilung'] details").forEach((d) => { d.open = true; }));
      m = await pruefen("listen");
      if (JSON.stringify(m.rufe) !== JSON.stringify(["netz_verteilung_lesen"])) fehler.push(`${name}: lecture ${JSON.stringify(m.rufe)}`);
      expect(await page.locator("[data-verteilung-eintrag]").count()).toBe(47);
      // ③ Simulieren : 0 appel, le résultat chiffré
      const tSim = await zeit("[data-verteilung-geste='simulieren']", "[data-verteilung='ergebnis']");
      m = await pruefen("simuliert");
      if (m.rufe.length !== 1) fehler.push(`${name}: appel au clic Simulieren ${JSON.stringify(m.rufe)}`);
      expect(await page.locator("[data-verteilung-funktion='einsatzleitung']").innerText()).toContain("38 → 27");
      expect(await page.locator("[data-verteilung-zahl='ausfall']").innerText()).toContain("63 → 44");
      expect(await page.locator("[data-verteilung-zahl='fenster']").innerText()).toContain("58 → 37");
      // ④ Übernehmen → Bestätigen → « Ja » : 1 écriture + 1 relecture
      await page.click("[data-verteilung-geste='uebernehmen']");
      await page.getByRole("button", { name: "Ja, übernehmen" }).waitFor();
      await pruefen("frage");
      const t0 = await page.evaluate(() => performance.now());
      await page.getByRole("button", { name: "Ja, übernehmen" }).click();
      await page.waitForSelector("[data-verteilung-geste='zuruecksetzen']");
      const tUeb = Math.round((await page.evaluate(() => performance.now())) - t0);
      m = await pruefen("uebernommen");
      if (JSON.stringify(m.rufe) !== JSON.stringify(["netz_verteilung_lesen", "netz_verteilung_uebernehmen", "netz_verteilung_lesen"])) fehler.push(`${name}: écriture ${JSON.stringify(m.rufe)}`);
      expect(m.text).toContain("Übernommen.");
      // ⑤ Zurücksetzen → « Ja »
      await page.click("[data-verteilung-geste='zuruecksetzen']");
      await page.getByRole("button", { name: "Ja, zurücksetzen" }).click();
      await page.waitForFunction(() => !document.querySelector("[data-verteilung-geste='zuruecksetzen']"));
      m = await page.evaluate(messen);
      if (m.rufe[m.rufe.length - 2] !== "netz_verteilung_zurueck") fehler.push(`${name}: zurück ${JSON.stringify(m.rufe)}`);
      mess.push({ name, lesen_ms: tLesen, simulieren_ms: tSim, uebernehmen_ms: tUeb });
      for (const [k, v] of [["lesen", tLesen], ["simulieren", tSim], ["uebernehmen", tUeb]]) if (v >= 1000) fehler.push(`${name}: ${k} ${v} ms ≥ 1 s`);
      await page.close();
    }
    console.log("MESSUNG T16", JSON.stringify(mess));
    expect(fehler).toEqual([]);
  }, 600000);
});
