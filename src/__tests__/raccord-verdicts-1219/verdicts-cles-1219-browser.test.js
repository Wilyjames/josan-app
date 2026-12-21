// ============================================================
//  V2-RACCORD · VERDICTS DES CLÉS (19.12, ordre COORD « toutes les clés allumées avec vérification préalable du CSS »).
//  Les deux clés de LIVRAISON-COMPLETE §B (hors planspiel/innen/concept:v2 et hors exclues) qui changent un ÉCRAN,
//  mesurées dans Chromium, clé AN contre clé AUS, sous la VRAIE feuille de l'app, sans réseau, données INVENTÉES :
//   · fix:planungspanel_1218 — PlanungsPanel, « Alle übernehmen » refusé à la 2e ligne ; 5 profils du bureau ;
//   · fix:zeit_berlin_ma_1218 — Heute du Mitarbeiter (vor / laeuft / frei), à l'heure de Berlin ET à celle de New York.
//  360/390/414/1280 × clair/sombre. Par page : défilement horizontal, textes tronqués, chevauchements de textes,
//  contraste < 4,5, cibles < 2,75rem, erreurs de page. Règle : AN n'est sur AUCUN point pire que AUS, et ce que la
//  clé ajoute passe seul (contraste, débord). VERDICTS_CAPTURES=<dossier> : captures AN/AUS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ORT = "/src/__tests__/raccord-verdicts-1219/browser/";
const CAPTURES = process.env.VERDICTS_CAPTURES || "";
const BREITEN = [360, 390, 414, 1280];
const THEMEN = ["hell", "dunkel"];
const BUERO = ["chefin", "master", "teamleiter", "einsatzleiter", "verwaltung"];
let server, browser, basis;

// La proposition de la semaine : la scène pose window.__bancVorschlag (trois lignes inventées) ; le reste du module est le vrai.
const vorschlagBanc = { name: "banc-vorschlag", transform(code, id) {
  if (!/src\/lib\/planung\/wochenVorschlag\.js$/.test(id.split("?")[0])) return null;
  const neu = code.replace("export function wochenVorschlag(", "function __echterWochenVorschlag(")
    .replace("export function vorschlagGruende(", "function __echteVorschlagGruende(");
  if (neu === code) throw new Error("banc : wochenVorschlag.js a changé de forme");
  return { code: neu + "\nexport function wochenVorschlag(o) { return globalThis.__bancVorschlag ? globalThis.__bancVorschlag(o) : __echterWochenVorschlag(o); }"
    + "\nexport function vorschlagGruende(f, t) { return globalThis.__bancVorschlag ? [] : __echteVorschlagGruende(f, t); }\n" };
} };

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", plugins: [vorschlagBanc],
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  if (CAPTURES) mkdirSync(CAPTURES, { recursive: true });
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen(datei, query, breite, { tz = "Europe/Berlin", uhr = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, timezoneId: tz });
  if (uhr) await ctx.clock.setFixedTime(new Date(uhr));
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + ORT + datei + "?" + query);
  await page.waitForFunction(() => window.__bereit === true, null, { timeout: 120000 });
  page.fehler = fehler;
  return page;
}

const messen = (page, neu = null) => page.evaluate((neuSel) => {
  const lum = (c) => { const m = String(c).match(/[\d.]+/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map((x) => { const v = +x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const grund = (el) => { let e = el; while (e) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; e = e.parentElement; } return document.documentElement.dataset.theme === "dark" ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)"; };
  const kontrast = (el) => { const a = lum(getComputedStyle(el).color), b = lum(grund(el)); if (a == null || b == null) return 21; const [h, d] = a > b ? [a, b] : [b, a]; return (h + 0.05) / (d + 0.05); };
  const sichtbar = (e) => { const s = getComputedStyle(e); return e.getClientRects().length && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0; };
  const texte = (w) => [...w.querySelectorAll("*")].filter((e) => sichtbar(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const n = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : ""}「${e.textContent.trim().slice(0, 30)}」`;
  const alle = texte(document.body);
  const tronque = alle.filter((e) => { const s = getComputedStyle(e); return (s.overflowX !== "visible" || s.textOverflow === "ellipsis") && e.scrollWidth > e.clientWidth + 1; }).map(n);
  // la boîte VISIBLE d'un texte : coupée par chaque ancêtre qui rogne (tiroir qui défile, en-tête collant), et un texte recouvert
  // (sous le fond du tiroir, sous un en-tête collant) ne compte pas : seul ce que l'œil voit peut se chevaucher.
  const rogne = (e, r) => { let x = { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; for (let a = e.parentElement; a; a = a.parentElement) {
    const s = getComputedStyle(a); if (s.overflowX === "visible" && s.overflowY === "visible") continue; const b = a.getBoundingClientRect();
    x = { left: Math.max(x.left, b.left), right: Math.min(x.right, b.right), top: Math.max(x.top, b.top), bottom: Math.min(x.bottom, b.bottom) }; } return x; };
  const oben = (e, r) => { const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; if (cy < 0 || cy > innerHeight || cx < 0 || cx > innerWidth) return true;
    const t = document.elementFromPoint(cx, cy); return !!t && (t === e || e.contains(t) || t.contains(e)); };
  const kasten = alle.map((e) => { const rg = document.createRange(); const rs = [...e.childNodes].filter((x) => x.nodeType === 3 && x.textContent.trim()).flatMap((x) => { rg.selectNodeContents(x); return [...rg.getClientRects()]; })
    .map((r) => rogne(e, r)).filter((r) => r.right - r.left > 1 && r.bottom - r.top > 1 && oben(e, r)); return [e, rs]; });
  let ueberlapp = [];
  for (let i = 0; i < kasten.length; i++) for (let j = i + 1; j < kasten.length; j++) {
    const [a, ra] = kasten[i], [b, rb] = kasten[j]; if (a.contains(b) || b.contains(a)) continue;
    if (ra.some((x) => rb.some((y) => Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2))) ueberlapp.push(n(a) + " ∩ " + n(b));
  }
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const ziele = [...document.querySelectorAll("button, a[href], [role=button], input, summary")].filter(sichtbar)
    .filter((e) => { const r = e.getBoundingClientRect(); return Math.max(r.width, r.height) < 2.75 * rem - 0.5 || Math.min(r.width, r.height) < 2.75 * rem - 0.5; }).map(n);
  const schwach = alle.map((e) => [kontrast(e), e]).filter(([k]) => k < 4.5).map(([k, e]) => `${k.toFixed(2)} ${n(e)}`);
  const neuEl = neuSel ? document.querySelector(neuSel) : null;
  const vb = document.documentElement.clientWidth;
  return {
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    tronque, ueberlapp, ziele, schwach,
    text: document.body.innerText.replace(/\s+/g, " ").trim(),
    neu: neuEl ? { kontrast: Math.min(21, ...texte(neuEl).concat(neuEl).map(kontrast)), rechts: neuEl.getBoundingClientRect().right, vb,
      tronque: neuEl.scrollWidth > neuEl.clientWidth + 1, text: neuEl.innerText.trim() } : null,
  };
}, neu);

const schlimmer = (an, aus) => {
  // même élément, autre heure (la clé change l'heure affichée hors de Berlin) : on compare sans les chiffres
  const ohneZiffern = (x) => String(x).replace(/^\d+\.\d+ /, "").replace(/\d/g, "#");
  const neuDazu = (k) => an[k].filter((x) => !aus[k].map(ohneZiffern).includes(ohneZiffern(x)));
  return { scroll: an.scroll > aus.scroll, tronque: neuDazu("tronque"), ueberlapp: neuDazu("ueberlapp"), ziele: neuDazu("ziele"), schwach: neuDazu("schwach") };
};
const sauber = (s) => !s.scroll && !s.tronque.length && !s.ueberlapp.length && !s.ziele.length && !s.schwach.length;
const BERICHT = [];
const bild = async (page, name) => { if (CAPTURES) await page.screenshot({ path: path.join(CAPTURES, name + ".png"), fullPage: true }); };

describe("fix:planungspanel_1218 — PlanungsPanel, AN contre AUS, 5 profils × 4 largeurs × clair/sombre", () => {
  for (const profil of BUERO) for (const thema of THEMEN) {
    it(`${profil} · ${thema}`, async () => {
      for (const breite of BREITEN) {
        const m = {};
        for (const an of [false, true]) {
          const page = await oeffnen("planung.html", `profil=${profil}${an ? "&an=1" : ""}${thema === "dunkel" ? "&dark=1" : ""}`, breite);
          await page.click("[data-anker='planung.woche-vorschlagen']");
          await page.waitForSelector("[data-anker='planung.alle-uebernehmen']", { timeout: 30000 });
          await page.click("[data-anker='planung.alle-uebernehmen']");
          await page.waitForTimeout(500);
          m[an ? "an" : "aus"] = await messen(page, an ? "[data-anker='planung.alle-gestoppt']" : null);
          m[an ? "an" : "aus"].fehler = page.fehler;
          await bild(page, `planung-${profil}-${thema}-${breite}-${an ? "an" : "aus"}`);
          await page.context().close();
        }
        const s = schlimmer(m.an, m.aus);
        BERICHT.push({ cle: "fix:planungspanel_1218", profil, thema, breite, s, neu: m.an.neu, fehler: [...m.an.fehler, ...m.aus.fehler] });
        expect(m.an.fehler, "erreurs de page AN").toEqual([]);
        expect(m.aus.fehler, "erreurs de page AUS").toEqual([]);
        expect(s, `AN pire que AUS (${profil} ${thema} ${breite})`).toSatisfy(sauber);
        expect(m.an.neu, "la ligne « Angehalten » est là sous AN").toBeTruthy();
        expect(m.an.neu.text).toMatch(/^Angehalten: 1 \/ 3 übernommen\. Nicht eingetragen: .*150 SA → Person B/);
        expect(m.an.neu.kontrast).toBeGreaterThanOrEqual(4.5);
        expect(m.an.neu.rechts).toBeLessThanOrEqual(m.an.neu.vb + 0.5);
        expect(m.an.neu.tronque).toBe(false);
        expect(m.aus.text).not.toContain("Angehalten");
        expect(m.an.scroll).toBe(0);
      }
    }, 600000);
  }
});

const UHR = { vor: "2026-11-09T06:40:00+01:00", laeuft: "2026-11-09T11:30:00+01:00", frei: "2026-11-08T09:00:00+01:00" };
describe("fix:zeit_berlin_ma_1218 — Heute du Mitarbeiter, AN contre AUS, 3 moments × 4 largeurs × clair/sombre", () => {
  for (const moment of Object.keys(UHR)) for (const thema of THEMEN) {
    it(`${moment} · ${thema}`, async () => {
      for (const breite of BREITEN) for (const tz of ["Europe/Berlin", "America/New_York"]) {
        const m = {};
        for (const an of [false, true]) {
          const page = await oeffnen("heute.html", `m=${moment}${an ? "&an=1" : ""}${thema === "dunkel" ? "&dark=1" : ""}`, breite, { tz, uhr: UHR[moment] });
          await page.waitForSelector("[data-anker='ma-heute']", { timeout: 60000 });
          m[an ? "an" : "aus"] = await messen(page);
          m[an ? "an" : "aus"].fehler = page.fehler;
          if (tz === "Europe/Berlin") await bild(page, `heute-${moment}-${thema}-${breite}-${an ? "an" : "aus"}`);
          await page.context().close();
        }
        const s = schlimmer(m.an, m.aus);
        BERICHT.push({ cle: "fix:zeit_berlin_ma_1218", profil: "mitarbeiter", moment, thema, breite, tz, s, gleich: m.an.text === m.aus.text, fehler: [...m.an.fehler, ...m.aus.fehler] });
        expect(m.an.fehler, "erreurs de page AN").toEqual([]);
        expect(m.aus.fehler, "erreurs de page AUS").toEqual([]);
        expect(s, `AN pire que AUS (${moment} ${thema} ${breite} ${tz})`).toSatisfy(sauber);
        expect(m.an.scroll).toBe(0);
        // à Berlin (les appareils de la maison) : AN = AUS, mot pour mot
        if (tz === "Europe/Berlin") expect(m.an.text).toBe(m.aus.text);
        // le MA : « Du », jamais un Planspiel
        expect(m.an.text).not.toMatch(/Planspiel/);
      }
    }, 600000);
  }
  afterAll(() => { if (process.env.VERDICTS_BERICHT) import("node:fs").then((fs) => fs.writeFileSync(process.env.VERDICTS_BERICHT, JSON.stringify(BERICHT, null, 1))); });
});
