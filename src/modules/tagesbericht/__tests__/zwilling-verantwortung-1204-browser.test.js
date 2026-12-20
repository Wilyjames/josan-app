// ============================================================
//  ZWILLING · LOT T17 « verantwortliche Funktion je Ablauf » DANS CHROMIUM (M10-A13, 04.12 ; clé zwilling:eskalation_verantwortung_1204).
//  PORTE VISUELLE (règle de la propriétaire, 04.12) : la carte « Eskalation: Kette und verantwortliche Funktion », clés AN, sous la
//  carte des clés d'en-tête de PROD, 390 et 1280 × clair et sombre :
//   · aucun débordement horizontal (page et carte), cibles ≥ 44 px, au plus 2 graisses dans la carte, aucun emoji dans la carte
//     hors de la partie du lot G2, case à cocher et libellé sur la même ligne (partie « Eskalationskette »), contraste AA du texte ;
//   · le parcours : ouvrir (1 lecture + 1 verlauf) → Ablauf protégé (liste blanche du serveur) → Simulieren (0 appel) →
//     Übernehmen (1 appel) → Zurücksetzen (1 appel) ; « Was ändern? » → « Eskalationskette » (la partie du lot G2).
//  Captures : $VERANTWORTUNG_BILDER (PNG). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/zwilling-verantwortung.html";
const BILDER = process.env.VERANTWORTUNG_BILDER || "";
const K = "[data-cockpit='eskalation-verantwortung']";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch({ args: ["--no-sandbox", "--disable-dev-shm-usage"] });   // comme les bancs Chromium de la maison
  if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
}, 120000);
// mise en route : la première page paie la transformation à froid de vite (sous une file chargée, le 1er test cassait à 390) ;
// on l'ouvre une fois, sans rien mesurer, avant les quatre tests
beforeAll(async () => { const p = await oeffnen(390, "0"); await p.close(); }, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const rufe = (page) => page.evaluate(() => window.__rufe.map((x) => (Array.isArray(x) ? x[0] : x)));
const oeffnen = async (breite, dark) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(BILDER ? { deviceScaleFactor: 2 } : {}) });
  page.on("pageerror", (e) => { page.__fehler = (page.__fehler || []).concat(e.message); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?dark=${dark}`, { timeout: 120000 });
  await page.waitForSelector(K, { timeout: 90000 });
  return page;
};
/** mesures de la porte visuelle sur la carte */
/** au repos : souris hors de la carte, transitions et animations finies (sinon on mesure une couleur en transition) */
const ruhig = async (page) => { await page.mouse.move(0, 0); await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running")); await page.waitForTimeout(250); };
const messen = async (page) => { await ruhig(page); return messenJetzt(page); };
const messenJetzt = (page) => page.$eval(K, (k) => {
  const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map((x) => { const v = Number(x) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const grund = (e) => { for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor; const a = c.match(/[\d.]+/g); if (a && (a.length < 4 || Number(a[3]) > 0.5)) return c; } return "rgb(255,255,255)"; };
  const gewichte = new Set(); const kontrast = []; const klein = []; const emoji = [];
  for (const e of k.querySelectorAll("*")) {
    const st = getComputedStyle(e); if (st.display === "none" || st.visibility === "hidden") continue;
    const eigenText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (eigenText) {
      gewichte.add(st.fontWeight);
      const a = lum(st.color); const b = lum(grund(e));
      if (a !== null && b !== null) { const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (r < 4.5) kontrast.push(`${e.tagName}:${r.toFixed(2)}:${e.textContent.trim().slice(0, 30)}`); }
      if (!e.closest("[data-kette]") && /\p{Extended_Pictographic}/u.test([...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(""))) emoji.push(e.textContent.trim().slice(0, 30));
    }
    // une case à cocher se touche par son libellé (le label entier est la cible) : on mesure le label
    const ziel = e.tagName === "INPUT" && (e.type === "checkbox" || e.type === "radio") && e.closest("label") ? e.closest("label") : e;
    if ((e.tagName === "BUTTON" || e.tagName === "SELECT" || e.tagName === "INPUT") && ziel.getBoundingClientRect().height > 0 && ziel.getBoundingClientRect().height < 44) klein.push(e.tagName);
  }
  const r = k.getBoundingClientRect();
  return { gewichte: [...gewichte].sort(), kontrast, klein, emoji, ueberKarte: k.scrollWidth - k.clientWidth, rechts: r.right,
    seite: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    haken: [...k.querySelectorAll("input[type=checkbox]")].map((c) => { const l = c.closest("label"); const t = l && [...l.querySelectorAll("span")].pop(); if (!t) return 0; const a = c.getBoundingClientRect(); const b = t.getBoundingClientRect(); return Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2); }) };
});
const pruefen = (m, wo) => {
  expect(m.seite, `${wo} page`).toBeLessThanOrEqual(0);
  expect(m.ueberKarte, `${wo} carte`).toBeLessThanOrEqual(0);
  expect(m.gewichte.length, `${wo} graisses ${m.gewichte}`).toBeLessThanOrEqual(2);
  expect(m.klein, `${wo} cibles`).toEqual([]);
  expect(m.kontrast, `${wo} contraste`).toEqual([]);
  expect(m.emoji, `${wo} emoji`).toEqual([]);
  for (const d of m.haken) expect(d, `${wo} case/libellé`).toBeLessThan(8);
};
/** la liste de la maison (JosanWahl, clause 459) : ouvrir, lire les valeurs, choisir */
const offen = (page, k) => page.click(`${K} [data-verantwortung-wahl='${k}']`).then(() => page.waitForSelector("[role=listbox] [role=option]"));
const werte = async (page, k) => { await offen(page, k); const w = await page.$$eval("[role=listbox] [role=option]", (o) => o.map((x) => x.dataset.wert)); await page.keyboard.press("Escape"); return w; };
const waehlen = async (page, k, wert) => { await offen(page, k); await page.click(`[role=listbox] [role=option][data-wert='${wert}']`); };
const bild = async (page, name) => { if (BILDER) await ruhig(page); if (BILDER) await page.locator(K).screenshot({ path: path.join(BILDER, `${name}.png`) }); };

describe("lot T17 — porte visuelle et parcours (clés AN)", () => {
  for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
    it(`${breite} px, ${dark === "1" ? "sombre" : "clair"}`, async () => {
      const page = await oeffnen(breite, dark);
      const tag = `${breite}-${dark === "1" ? "dunkel" : "hell"}`;
      await page.locator(K).scrollIntoViewIfNeeded();
      expect((await rufe(page)).filter((n) => n.startsWith("netz_verantwortung"))).toEqual([]);   // repliée : rien lu
      pruefen(await messen(page), `${tag} repliée`);
      await bild(page, `${tag}-1-zu`);
      await page.click(`${K} [data-verantwortung-geste='oeffnen']`);
      await page.waitForSelector(`${K} [data-verantwortung-wahl='funktion']`, { timeout: 60000 });
      expect((await rufe(page)).filter((n) => n === "netz_verantwortung_lesen").length).toBe(1);
      await waehlen(page, "ablauf", "monatsabschluss_lohn");
      const optionen = await werte(page, "funktion");
      expect(optionen).toEqual(["", "einsatzleitung", "personal_lohn"]);   // liste blanche du serveur : le cercle de l'Ablauf protégé
      pruefen(await messen(page), `${tag} ouverte`);
      await bild(page, `${tag}-2-offen`);
      await waehlen(page, "funktion", "personal_lohn");
      const vorher = (await rufe(page)).length;
      await page.click(`${K} [data-verantwortung-geste='simulieren']`);
      await page.waitForSelector(`${K} [data-verantwortung-ergebnis], ${K} [data-verantwortung-fehler]`, { timeout: 90000 });
      expect((await rufe(page)).length).toBe(vorher);   // Simulieren : 0 appel
      expect(await page.locator(`${K} [data-verantwortung-ergebnis]`).count()).toBe(1);
      pruefen(await messen(page), `${tag} simulée`);
      await bild(page, `${tag}-3-simuliert`);
      await page.fill(`${K} [data-verantwortung-grund]`, "Lohn bleibt beim Lohn");
      await page.click(`${K} [data-verantwortung-geste='uebernehmen']`);
      await page.waitForSelector(`${K} [data-verantwortung-version]`, { timeout: 60000 });
      expect((await rufe(page)).filter((n) => n === "netz_verantwortung_anwenden").length).toBe(1);
      pruefen(await messen(page), `${tag} übernommen`);
      await bild(page, `${tag}-4-uebernommen`);
      await page.click(`${K} [data-verantwortung-geste='zuruecksetzen']`);
      await page.waitForFunction(() => window.__rufe.some((x) => x[0] === "netz_verantwortung_zurueck"));
      await waehlen(page, "art", "kette");
      await page.waitForSelector(`${K} [data-kette='teil']`, { timeout: 60000 });
      await page.waitForTimeout(300);
      pruefen(await messen(page), `${tag} Eskalationskette`);
      await bild(page, `${tag}-5-kette`);
      expect(page.__fehler || []).toEqual([]);
      await page.close();
    }, 240000);
  }
});
