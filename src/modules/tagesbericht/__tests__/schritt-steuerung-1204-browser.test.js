// ============================================================
//  NETZ · « SCHRITT STEUERN » dans Chromium (M10-A9, 04.12 ; lot t8, clé zwilling:schritt_steuerung_1204).
//  Le verlauf AU VOLUME RÉEL (monde PGlite des bancs du jumeau : 48 Abläufe, 28 jours, 300 dossiers, 900 étapes faites, 2 000
//  notifications), lu par netz_zwilling_verlauf(28) comme la Leitung ; servi à la scène browser/schritt-steuerung.jsx.
//   ① 390 / 1280 × clair / sombre : carte fermée puis ouverte, puis « Simulieren » (Reihenfolge sur l'Ablauf le plus chargé) —
//      aucun débordement, cibles ≥ 44 px, résultat affiché, aucune erreur JS ; « Simulieren » = pruefen seul (0 écriture) ;
//      clé absente : aucune carte
//   ② CPU ×4 (CDP Emulation.setCPUThrottlingRate 4) : le clic « Simulieren » — aucune tâche de la page ≥ 100 ms (longtask), la
//      même exigence que le lot R ; la durée du clic au résultat (mesure, rapportée)
//   ① vérifie aussi (relecture A15) : les puces « Was ändern? » sont plus petites que le titre de la carte
//   ③ porte visuelle (04.12) : sous la carte des clés de PROD, 390 / 1280 × clair / sombre, la carte (fermée, simulée, Einstufung
//      « frei ») a AU PLUS 2 graisses, la case à cocher est sur la ligne de son libellé, aucun débordement en 390
//  Mesures : console et, avec SCHRITT_BILDER=<dossier>, captures PNG + schritt-messung.txt. DONNÉES INVENTÉES.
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
const SEITE = "/src/modules/tagesbericht/__tests__/browser/schritt-steuerung.html";
const BILDER = process.env.SCHRITT_BILDER || "";
let server, browser, basis, verlaufJson;
const melden = (z) => { console.log(z); if (BILDER) fs.appendFileSync(path.join(BILDER, "schritt-messung.txt"), z + "\n"); };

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

async function seite({ breite = 1280, dark = false, drossel = 1, schritt = "an" } = {}) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === "/__schritt/verlauf.json") return r.fulfill({ status: 200, contentType: "application/json", body: verlaufJson });
    return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort();
  });
  await page.goto(`${basis}${SEITE}?schritt=${schritt}&dark=${dark ? 1 : 0}`, { timeout: 180000 });
  await page.waitForSelector("[data-anker='tagesbericht.netz.steuerung']", { timeout: 180000 });
  if (drossel > 1) { const cdp = await page.context().newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: drossel }); }
  return { page, fehler };
}
const waehle = async (page, name, wert) => {
  await page.click(`[data-anker='tagesbericht.netz.steuerung.schritt'] [name='${name}']`);
  await page.click(`[role='option'][data-wert='${wert}']`);
};
/** La carte ouverte, un brouillon « Reihenfolge 1 ↔ 2 » sur l'Ablauf le plus chargé, un motif. */
async function entwurf(page) {
  await page.click("[data-anker='tagesbericht.netz.steuerung.schritt'] > .tb-ablauf-aktion button");
  await page.waitForSelector("[data-schritt-feld='grund']");
  const ablauf = await page.evaluate(() => window.__ablauf);
  await waehle(page, "schritt-ablauf", ablauf);
  await waehle(page, "schritt-nr", "1");
  await waehle(page, "schritt-platz", "2");
  await page.fill("[data-schritt-feld='grund']", "Reihenfolge testen");
  await page.waitForFunction(() => !document.querySelector("[data-schritt-geste='simulieren']").disabled);
}
const messen = (page) => page.evaluate(() => {
  const d = document.documentElement; const klein = [];
  for (const b of document.querySelectorAll("[data-anker='tagesbericht.netz.steuerung.schritt'] button")) {
    const r = b.getBoundingClientRect(); if (r.width && (r.height < 44 || r.width < 44)) klein.push(`${b.textContent.trim().slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  return { scroll: d.scrollWidth - d.clientWidth, klein };
});

/** Les graisses CALCULÉES des éléments de la carte qui portent du texte (porte visuelle : au plus 2). */
const graisses = (page) => page.evaluate(() => {
  const g = new Set();
  for (const el of document.querySelectorAll("[data-anker='tagesbericht.netz.steuerung.schritt'], [data-anker='tagesbericht.netz.steuerung.schritt'] *")) {
    if (!el.getClientRects().length) continue;
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) g.add(getComputedStyle(el).fontWeight);
  }
  return [...g].sort();
});
const karte = (page, datei) => (BILDER ? page.locator("[data-anker='tagesbericht.netz.steuerung.schritt']").screenshot({ path: path.join(BILDER, datei) }) : null);

describe("NETZ · Schritt steuern — Chromium, volume réel", () => {
  it("① 390 / 1280 × clair / sombre : fermée, ouverte, simulée — sans débordement, cibles ≥ 44 px, 0 écriture ; AUS : pas de carte", async () => {
    const probleme = [];
    for (const breite of [390, 1280]) for (const dark of [false, true]) {
      const name = `${breite}px ${dark ? "dunkel" : "hell"}`;
      const { page, fehler } = await seite({ breite, dark });
      const zu = await messen(page);
      if (zu.scroll > 0 || zu.klein.length) probleme.push(`${name} fermée : ${J(zu)}`);
      await karte(page, `karte-${breite}-${dark ? "dunkel" : "hell"}-zu.png`);
      if (BILDER) await page.screenshot({ path: path.join(BILDER, `schritt-${breite}-${dark ? "dunkel" : "hell"}-zu.png`), fullPage: true });
      await entwurf(page);
      const auf = await messen(page);
      if (auf.scroll > 0 || auf.klein.length) probleme.push(`${name} ouverte : ${J(auf)}`);
      await page.click("[data-schritt-geste='simulieren']");
      await page.waitForSelector("[data-anker='tagesbericht.netz.steuerung.schritt.ergebnis']", { timeout: 300000 });
      const erg = await messen(page);
      if (erg.scroll > 0 || erg.klein.length) probleme.push(`${name} résultat : ${J(erg)}`);
      const gw = await graisses(page);
      if (gw.length > 2) probleme.push(`${name} graisses : ${J(gw)}`);
      const groesse = await page.evaluate(() => {   // relecture A15 : les puces ne dépassent pas le titre de la carte
        const px = (el) => parseFloat(getComputedStyle(el).fontSize);
        const k = document.querySelector("[data-anker='tagesbericht.netz.steuerung.schritt']");
        return { titel: px(k.querySelector(".sst-schritt-auf")), puces: [...k.querySelectorAll("[data-schritt-art]")].map(px) };
      });
      if (!groesse.puces.length || groesse.puces.some((g) => g >= groesse.titel)) probleme.push(`${name} puces ≥ titre : ${J(groesse)}`);
      await karte(page, `karte-${breite}-${dark ? "dunkel" : "hell"}-ergebnis.png`);
      const rufe = await page.evaluate(() => window.__rufe.map((r) => r[0]));
      expect(rufe.filter((r) => r !== "netz_schritt_steuerung_lesen"), name).toEqual(["netz_schritt_steuerung_pruefen"]);
      expect(await page.isEnabled("[data-schritt-geste='uebernehmen']"), name).toBe(true);
      if (BILDER) await page.screenshot({ path: path.join(BILDER, `schritt-${breite}-${dark ? "dunkel" : "hell"}-ergebnis.png`), fullPage: true });
      expect(fehler, name).toEqual([]);
      await page.close();
    }
    expect(probleme).toEqual([]);
    const { page } = await seite({ schritt: "aus" });
    expect(await page.$("[data-schritt-steuerung]")).toBeNull();
    await page.close();
  }, 900000);

  it("② CPU ×4 : le clic « Simulieren » — aucune tâche ≥ 100 ms ; durée rapportée", async () => {
    const { page } = await seite({ breite: 390, drossel: 4 });
    await entwurf(page);
    const vorher = await page.evaluate(() => window.__lang.length);
    await page.click("[data-schritt-geste='simulieren']");
    await page.waitForSelector("[data-anker='tagesbericht.netz.steuerung.schritt.ergebnis']", { timeout: 600000 });
    await page.waitForTimeout(300);
    const m = await page.evaluate((n) => ({ lang: window.__lang.slice(n), klick: window.__klicks[window.__klicks.length - 1] }), vorher);
    const dauer = await page.evaluate(() => { const e = document.querySelector("[data-anker='tagesbericht.netz.steuerung.schritt.ergebnis']"); return e ? Math.round(performance.now()) : null; });
    const maxLang = m.lang.reduce((x, e) => Math.max(x, e.dauer), 0);
    melden(`[schritt] CPU×4, 390 px : Simulieren (Reihenfolge, Ablauf le plus chargé) — tâches longues ${m.lang.length}, max ${maxLang.toFixed(0)} ms `
      + `(${m.lang.map((e) => e.dauer.toFixed(0)).join(", ") || "aucune"}) ; ≈ ${dauer - Math.round(m.klick)} ms du clic au résultat (borne haute, attente comprise)`);
    expect(maxLang).toBeLessThan(100);
    await page.close();
  }, 900000);
});

describe("NETZ · Schritt steuern — porte visuelle (clés de prod)", () => {
  it("③ Einstufung « frei » : case et libellé sur une ligne, ≤ 2 graisses, aucun débordement en 390", async () => {
    const probleme = [];
    for (const breite of [390, 1280]) for (const dark of [false, true]) {
      const name = `${breite}px ${dark ? "dunkel" : "hell"}`;
      const { page, fehler } = await seite({ breite, dark });
      await page.click("[data-anker='tagesbericht.netz.steuerung.schritt'] > .tb-ablauf-aktion button");
      await page.waitForSelector("[data-schritt-feld='grund']");
      await waehle(page, "schritt-ablauf", await page.evaluate(() => window.__ablauf));
      await page.click("[data-schritt-art='einstufung']");
      await waehle(page, "schritt-nr", "1");
      await waehle(page, "schritt-kategorie", "frei");
      await page.waitForSelector("[data-schritt-feld='bestaetigt']");
      const linie = await page.evaluate(() => {
        const c = document.querySelector("[data-schritt-feld='bestaetigt']").getBoundingClientRect();
        const t = document.querySelector("[data-schritt-feld='bestaetigt']").closest("label").querySelector("span").getBoundingClientRect();
        const m = c.top + c.height / 2;
        return { gleich: m >= t.top && m <= t.bottom, links: c.right <= t.left };
      });
      if (!linie.gleich || !linie.links) probleme.push(`${name} case : ${J(linie)}`);
      const m = await messen(page);
      if (m.scroll > 0) probleme.push(`${name} débordement : ${m.scroll}`);
      const gw = await graisses(page);
      if (gw.length > 2) probleme.push(`${name} graisses : ${J(gw)}`);
      await karte(page, `karte-${breite}-${dark ? "dunkel" : "hell"}-einstufung.png`);
      expect(fehler, name).toEqual([]);
      await page.close();
    }
    expect(probleme).toEqual([]);
  }, 900000);
});
const J = (x) => JSON.stringify(x);
