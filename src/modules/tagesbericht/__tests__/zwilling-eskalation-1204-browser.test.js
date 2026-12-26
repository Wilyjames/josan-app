// ============================================================
//  ZWILLING · LOT G2 « paliers d'escalade réels » MESURÉ DANS CHROMIUM (M10, 04.12 ; clé zwilling:eskalation_1204).
//  ① AUS (scène zwilling-eskalation-aus : la scène de bout en bout L + R + QV-2, clé G2 absente / « aus » / « AN ») : md5 du DOM
//     de <main> et liste des appels = l'empreinte prise sur la BASE 3ae450df14 avant le lot — au chargement, après « Als Entwurf
//     öffnen » de l'escalade du lot L (carte R en chaîne), après « Simulieren », après « Verwerfen ». 0 appel neuf.
//  ② AN (scène zwilling-eskalation, Leitung) : la chaîne du lot L (jours ouvrés mesurés) → carte R → Simulieren (0 appel) →
//     diff → Verwerfen (0 écriture) → refaire → Übernehmen (1 × netz_eskalation_anwenden, le bon brouillon) ; Zurücksetzen (1) ;
//     390 / 1280 × clair / sombre : 0 débordement, cibles ≥ 44 px, contraste AA. Captures : $ESKALATION_BILDER (PNG).
//  Écrire l'empreinte AUS (UNE fois, sur la base) : ESKALATION_FIXTURE_SCHREIBEN=1. DONNÉES INVENTÉES.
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
const SEITE_AUS = "/src/modules/tagesbericht/__tests__/browser/zwilling-eskalation-aus.html";
const SEITE = "/src/modules/tagesbericht/__tests__/browser/zwilling-eskalation.html";
const DATEI = path.join(WURZEL, "src/modules/tagesbericht/__tests__/fixtures/zwilling-eskalation-1204-browser-aus.json");
const SCHREIBEN_FIX = process.env.ESKALATION_FIXTURE_SCHREIBEN === "1";
const BILDER = process.env.ESKALATION_BILDER || "";
const SCHREIBEN = ["netz_reglage_anwenden", "netz_reglage_zurueck", "netz_steuerung_anwenden", "netz_steuerung_simulation_melden", "netz_steuerung_zurueck",
  "netz_eskalation_anwenden", "netz_eskalation_zurueck"];
const R = "[data-cockpit='regel-test']";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const rufe = (page) => page.evaluate(() => window.__rufe.map((x) => (Array.isArray(x) ? x[0] : x)));
const schreibRufe = async (page) => (await page.evaluate(() => window.__rufe)).filter((x) => SCHREIBEN.includes(Array.isArray(x) ? x[0] : x));
const ruhig = async (page) => { await page.mouse.move(0, 0); await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running")); };
const stillAbwarten = async (page) => {
  let n = -1;
  for (let i = 0; i < 40; i += 1) { const m = await page.evaluate(() => window.__rufe.length); if (m === n) return; n = m; await page.waitForTimeout(1500); }
};
const oeffnen = async (seite, breite, dark, extra = "") => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(BILDER ? { deviceScaleFactor: 2 } : {}) });
  page.on("pageerror", (e) => { page.__fehler = (page.__fehler || []).concat(e.message); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${seite}?dark=${dark}${extra}`, { timeout: 120000 });
  return page;
};
const abdruck = async (page) => {
  await ruhig(page);
  const html = await page.$eval("main", (e) => e.outerHTML);
  return { md5: createHash("md5").update(html).digest("hex"), laenge: html.length, rufe: (await rufe(page)).slice().sort() };
};

/** Le parcours AUS : chargement → escalade L ouverte dans R → Simulieren → Verwerfen ; une empreinte par état. */
async function ausParcours(extra) {
  const page = await oeffnen(SEITE_AUS, 1280, "0", extra);
  await page.waitForSelector("[data-cockpit='lernen'] [data-lern-geste]", { timeout: 90000 });
  await page.waitForSelector(R);
  await stillAbwarten(page);
  const z = {};
  z.geladen = await abdruck(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("[data-lern-zeile='eskalation']", { hasText: "Baustelle vorbereiten · 1." }).locator("[data-lern-geste='eskalation']").click();
  await page.waitForSelector(`${R} [data-regel-kette]`);
  await page.waitForTimeout(800);
  z.entwurf = await abdruck(page);
  await page.click(`${R} [data-regel-geste='simulieren']`);
  await page.waitForSelector(`${R} [data-regel-ergebnis], ${R} [data-regel-fehler]`, { timeout: 90000 });
  await page.waitForTimeout(300);
  z.simuliert = await abdruck(page);
  await page.click(`${R} [data-regel-geste='verwerfen']`);
  await page.waitForTimeout(500);
  z.verworfen = await abdruck(page);
  z.schreiben = (await schreibRufe(page)).length;
  z.fehler = page.__fehler || [];
  await page.close();
  return z;
}

describe("lot G2 — ① AUS = la base 3ae450df14 dans Chromium (md5 du DOM de <main>, appels)", () => {
  if (SCHREIBEN_FIX) {
    it("ÉCRIT l'empreinte de la base (une fois, avant tout changement)", async () => {
      const z = await ausParcours("");
      expect(z.fehler).toEqual([]);
      fs.writeFileSync(DATEI, `${JSON.stringify({ _quelle: "scène zwilling-eskalation-aus (lots L + R + QV-2 AN, clé G2 absente) prise le 04.12 sur la base prod 3ae450df14 (m3/train5-1204), avant tout changement du lot G2, 1280 px clair, Leitung ; md5 = outerHTML de <main> ; rufe = noms des appels triés", basis: "3ae450df14", zustaende: z }, null, 1)}\n`);
    }, 600000);
    return;
  }
  it("clé absente / « aus » / « AN » : chaque état = la base ; 0 écriture ; 0 appel neuf", async () => {
    const BASIS = JSON.parse(fs.readFileSync(DATEI, "utf8"));
    expect(BASIS.basis).toBe("3ae450df14");
    for (const w of [null, "aus", "AN"]) {
      const z = await ausParcours(w === null ? "" : `&g2=${w}`);
      expect(z, String(w)).toEqual(BASIS.zustaende);
    }
  }, 900000);
});

// ---- ② AN ----
const messen = (sel) => {
  const d = document.documentElement;
  const c = document.querySelector(sel);
  const alle = c ? [c, ...c.querySelectorAll("*")] : [];
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const rechts = Math.max(...alle.map((e) => e.getBoundingClientRect().right));
  const links = Math.min(...alle.map((e) => e.getBoundingClientRect().left));
  // les cibles : boutons, listes, champs, et les cases à cocher par leur étiquette (la ligne entière est cliquable)
  const ziele = c ? [...c.querySelectorAll("button, select, input:not([type=checkbox]), [data-kette] label:has(input[type=checkbox])")].filter(sichtbar) : [];
  const klein = ziele.map((b) => { const r = b.getBoundingClientRect(); return { t: (b.innerText || b.name || b.tagName).slice(0, 30), w: r.width, h: r.height }; })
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
    const k = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
    const px = parseFloat(st.fontSize); const fett = Number(st.fontWeight) >= 700;
    const soll = px >= 24 || (fett && px >= 18.66) ? 3 : 4.5;
    const aus = e.closest("button:disabled, fieldset:disabled, input:disabled, label:has(input:disabled)");
    if (k < soll && !aus) schwach.push(`${e.textContent.trim().slice(0, 40)} ${k.toFixed(2)}<${soll}`);
  }
  return { scroll: d.scrollWidth - d.clientWidth, rechts, links, klein, schwach, text: c ? c.innerText : "" };
};

describe("lot G2 — ② AN : L → R → Simulieren → diff → Verwerfen / Übernehmen → Zurücksetzen (Chromium, 390/1280 × clair/sombre)", () => {
  it("la chaîne du lot L (jours mesurés) ; Simulieren 0 appel ; Verwerfen 0 écriture ; Übernehmen 1 appel ; Zurücksetzen 1 appel ; 0 débordement, cibles ≥ 44 px, contraste AA", async () => {
    const fehler = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const name = `${breite}px-${dark === "1" ? "dunkel" : "hell"}`;
      const page = await oeffnen(SEITE, breite, dark);
      await page.waitForSelector("[data-cockpit='lernen'] [data-lern-geste]", { timeout: 90000 });
      await page.waitForSelector(R);
      await stillAbwarten(page);
      const pruefen = async (schritt) => {
        await ruhig(page);
        const m = await page.evaluate(messen, R);
        const n = `${name} ${schritt}`;
        if (m.scroll > 0) fehler.push(`${n}: défilement horizontal ${m.scroll}`);
        if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${n}: déborde (${m.links}…${m.rechts})`);
        if (m.klein.length) fehler.push(`${n}: cibles < 44 px ${JSON.stringify(m.klein)}`);
        if (m.schwach.length) fehler.push(`${n}: contraste ${m.schwach.join(" | ")}`);
        if (BILDER) await (await page.$(R)).screenshot({ path: path.join(BILDER, `${name}-${schritt}.png`) });
        return m;
      };
      const lAuf = async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        const z = page.locator("[data-lern-zeile='eskalation']", { hasText: "Baustelle vorbereiten · 1." });
        expect(await z.innerText()).toContain("Entwurf (Werktage nach der Frist): Erinnerung 1 → Vertretung 2 → Leitung 4");
        await z.locator("[data-lern-geste='eskalation']").click();
        await page.waitForSelector(`${R} [data-kette-gilt]`, { timeout: 30000 });
      };
      // ① le brouillon du lot L : la chaîne réelle, remplie (jours mesurés) ; les chaînes lues une fois
      await lAuf();
      let m = await pruefen("entwurf");
      const lesen = (await rufe(page)).filter((x) => x === "netz_eskalation_lesen").length;
      if (lesen !== 1) fehler.push(`${name}: chaînes lues ${lesen} fois`);
      const stufen = await page.$$eval(`${R} [data-kette-stufe]`, (l) => l.map((e) => `${e.dataset.ketteStufe}:${e.querySelector("input[type=checkbox]").checked ? e.querySelector("input[type=number]").value : "-"}`));
      expect(stufen, name).toEqual(["erinnerung:1", "vertretung:2", "leitung:4", "gf:-"]);
      expect(m.text).toContain("Gilt jetzt: Standard (ohne eigene Kette)");
      // ② Simulieren : aucun appel ; la différence
      const vorher = (await rufe(page)).length;
      await page.click(`${R} [data-kette-geste='simulieren']`);
      await page.waitForSelector(`${R} [data-kette-ergebnis], ${R} [data-kette-fehler]`, { timeout: 90000 });
      m = await pruefen("simuliert");
      if ((await rufe(page)).length !== vorher) fehler.push(`${name}: appel au clic Simulieren`);
      expect(m.text).toContain("Eskalation · Schritt 1 (Baustelle vorbereiten): Standard (ohne eigene Kette) ⇒ Erinnerung nach 1 Werktag → Vertretung nach 2 Werktagen → Leitung nach 4 Werktagen");
      // ③ Verwerfen : rien d'écrit
      await page.click(`${R} [data-kette-ergebnis] [data-kette-geste='verwerfen']`);
      await page.waitForTimeout(300);
      if ((await schreibRufe(page)).length) fehler.push(`${name}: Verwerfen a écrit`);
      if (await page.$(`${R} [data-kette]`)) fehler.push(`${name}: la chaîne reste après Verwerfen`);
      // ④ refaire → Übernehmen : 1 appel, le bon brouillon
      await lAuf();
      await page.click(`${R} [data-kette-geste='simulieren']`);
      await page.waitForSelector(`${R} [data-kette-ergebnis]`, { timeout: 90000 });
      expect(await page.inputValue(`${R} [data-kette-grund]`)).toMatch(/^Vorschlag aus der Messung/);
      await page.click(`${R} [data-kette-geste='uebernehmen']`);
      await page.waitForSelector(`${R} [data-kette-version]`);
      m = await pruefen("uebernommen");
      const w = await schreibRufe(page);
      if (w.length !== 1 || w[0][0] !== "netz_eskalation_anwenden") fehler.push(`${name}: Übernehmen ${JSON.stringify(w.map((x) => x[0]))}`);
      else {
        expect(w[0][1].p_entwurf).toEqual({ art: "eskalation", ablauf_id: "baustelle_vorbereiten", nr: 1, quelle: "lernen",
          wert: [{ palier: "erinnerung", nach_werktagen: 1 }, { palier: "vertretung", nach_werktagen: 2 }, { palier: "leitung", nach_werktagen: 4 }] });
        expect(w[0][1].p_stand).toBe(0);
        expect(w[0][1].p_ergebnis).toMatchObject({ art: "eskalation", ablauf_id: "baustelle_vorbereiten", nr: 1 });
      }
      expect(m.text).toContain("Versionen der Eskalationsketten");
      // ⑤ Zurücksetzen : 1 appel, version neuve, la chaîne d'avant (Standard) revient
      await page.click(`${R} [data-kette-geste='zuruecksetzen']`);
      await page.waitForFunction((sel) => [...document.querySelectorAll(`${sel} [data-kette-version]`)].length >= 2, R);
      m = await pruefen("zurueck");
      const w2 = await schreibRufe(page);
      if (w2.length !== 2 || w2[1][0] !== "netz_eskalation_zurueck" || w2[1][1].p_version !== 1) fehler.push(`${name}: Zurücksetzen ${JSON.stringify(w2.map((x) => x[0]))}`);
      if (w2.some((x) => /netz_reglage_|netz_steuerung_/.test(x[0]))) fehler.push(`${name}: écrit par le chemin du lot R`);
      expect(m.text).toContain("Gilt jetzt: Standard (ohne eigene Kette)");
      if (page.__fehler) fehler.push(`${name}: ${page.__fehler.join(" | ")}`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 900000);
});
