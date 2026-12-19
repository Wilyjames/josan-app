// ============================================================
//  BODEN 1219 — fix:planspiel_boden_1219 dans Chromium (scène browser/planspiel.jsx ?p=chefin&an=1&prod=1[&boden=1], ville générée).
//  Relevé PLANSPIEL 19.12. (sonde boden-sonde-1219) : les 4 textes du sol (text.t-boden, couche gLinie, p3-karte.js linienMalen) sont
//  peints PAR-DESSUS les maisons du canvas : DER WEG DER STUNDE 77,6 %, 8 BEDINGUNGEN ouest 69,7 %, DRAUSSEN 53,6 %, DAS FUNDAMENT
//  75,4 % de leur surface sur des maisons. Option A (COORD 09:29Z) : chaque texte sur une rue libre, même angle, sans masque.
//   ① clé AUS (sans ?boden) : les 5 textes du sol exactement à la place d'hier (transform / y à l'octet) ;
//   ② clé AN, 360 / 390 / 414 / 1280 : chacun des 4 textes traverse moins de 25 % de maisons ; même angle qu'hier ; 8 BEDINGUNGEN
//      est inchangé ; le texte des 5 est inchangé ;
//   ③ AN contre AUS : toutes les autres étiquettes de la ville (text hors t-boden : noms, puces, Teamleiter…) identiques ;
//   ④ 0 erreur de page ou de console, 0 requête vers un hôte autre que la scène (127.0.0.1).
//  La part traversée : même mesure que la sonde (silhouette de chaque maison de PL.karte.haeuser(), 121 × 7 points du texte).
//  DONNÉES INVENTÉES (l'Übungswelt de la scène) ; seule la place des textes est vérifiée.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";   import { paieAttrappe } from "../../../../../scripts/paie-attrappe/vite-plugin.mjs";   // PLANSPIEL-2 (COORD2 10:53Z) : modules de paie servis générés, jamais lus (la wache reste)
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false }, plugins: [paieAttrappe()] });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

// la place d'hier (prod e975655dc8, p3-karte.js linienMalen) : ancres [i, j] → pt(i, j) = [1300 + (i − j)·26, 130 + (i + j)·13], f1
const f1 = (v) => Math.round(v * 10) / 10, pt = (i, j) => [1300 + (i - j) * 26, 130 + (i + j) * 13];
const tr = (g, grad) => { const [x, y] = pt(g[0], g[1]); return `translate(${f1(x)} ${f1(y)}) rotate(${grad})`; };
const AUS = [
  { s: "DER WEG DER STUNDE", t: tr([4.2, 43.75], 26.57) },
  { s: "8 BEDINGUNGEN", t: tr([21.95, 47.9], -26.57) },
  { s: "8 BEDINGUNGEN", t: tr([43.3, 21.95], 26.57) },
  { s: "DRAUSSEN: MITARBEITER UND BAUSTELLEN", t: tr([23.95, 41.6], -26.57) },
  { s: "DAS FUNDAMENT · WORAUF ALLES LÄUFT", y: "1674" },
];
const AN = [
  { s: "DER WEG DER STUNDE", t: tr([4.2, 42.45], 26.57) },
  { s: "8 BEDINGUNGEN", t: tr([21.15, 47.9], -26.57) },
  { s: "8 BEDINGUNGEN", t: tr([43.3, 21.95], 26.57) },
  { s: "DRAUSSEN: MITARBEITER UND BAUSTELLEN", t: tr([24.45, 41.6], -26.57) },
  { s: "DAS FUNDAMENT · WORAUF ALLES LÄUFT", y: "1694" },
];

const SCENE_OHNE_REALTIME = [
  /^WebSocket connection to 'ws:\/\/127\.0\.0\.1:9\/realtime\/v1\/websocket\?[^']*' failed: Error in connection establishment: net::ERR_UNSAFE_PORT$/,
  /^\[realtime\] [a-z_]+ : Kanal abgewiesen \(CHANNEL_ERROR\) — Echtzeit tot, Daten laufen nur noch über das 15-s-Netz channel error: transport failure$/,
];

const messen = async ({ breite, boden }) => {
  const context = await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 } });
  const page = await context.newPage();
  const fehler = [], fremd = [];
  page.on("pageerror", (e) => fehler.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !SCENE_OHNE_REALTIME.some((r) => r.test(m.text()))) fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname !== "127.0.0.1") { fremd.push(u.hostname); return r.abort(); } return r.continue(); });
  try {
    await page.goto(`${basis}${SEITE}?p=chefin&an=1&prod=1${boden ? "&boden=1" : ""}`, { timeout: 120000 });
    await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
    await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.lesen), null, { timeout: 90000 });
    await page.waitForTimeout(1500);
    const R = await page.evaluate(() => {
      const K = window.PL.karte, A = 26, W = K.W, H = K.H;
      const hash = (i, j, s = 0) => { let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return ((h >>> 0) % 100000) / 100000; };
      const SIL = K.haeuser().map((z) => { const fa = A * (0.7 + hash(z.i, z.j, 2) * 0.12), fb = fa / 2, { x, y, h } = z; return { bb: [x - fa, y - fb - h, x + fa, y + fb], p: [[x - fa, y], [x, y + fb], [x + fa, y], [x + fa, y - h], [x, y - fb - h], [x - fa, y - h]] }; });
      const inPoly = (P, x, y) => { let s = 0; for (let k = 0; k < P.length; k++) { const [x1, y1] = P[k], [x2, y2] = P[(k + 1) % P.length], c = (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1); if (c !== 0) { if (s === 0) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } } return true; };
      const bedeckt = (x, y) => SIL.some((s) => x >= s.bb[0] && x <= s.bb[2] && y >= s.bb[1] && y <= s.bb[3] && inPoly(s.p, x, y));
      const anteil = (bb, M) => { let n = 0, d = 0; for (let u = 0; u <= 120; u++) for (let v = 0; v <= 6; v++) { const lx = bb.x + (bb.width * u) / 120, ly = bb.y + bb.height * (0.2 + (0.6 * v) / 6); const x = M.a * lx + M.c * ly + M.e, y = M.b * lx + M.d * ly + M.f; if (x < 0 || x > W || y < 0 || y > H) return 999; n++; if (bedeckt(x, y)) d++; } return Math.round((d / n) * 1000) / 10; };
      const boden = [...document.querySelectorAll(".ps1215 svg text.t-boden")].map((t) => {
        const T = t.getAttribute("transform"), m = T && /translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/.exec(T), bb = t.getBBox();
        let M; if (m) { const r = (+m[3] * Math.PI) / 180; M = new DOMMatrix([Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), +m[1], +m[2]]); } else M = new DOMMatrix([1, 0, 0, 1, 0, 0]);
        return { s: t.textContent, t: T, y: m ? null : t.getAttribute("y"), cls: t.getAttribute("class"), teil: anteil({ x: bb.x, y: bb.y, width: bb.width, height: bb.height }, M) };
      });
      const andere = [...document.querySelectorAll(".ps1215 svg text:not(.t-boden)")].map((t) => [t.textContent, t.getAttribute("x"), t.getAttribute("y"), t.getAttribute("transform"), t.closest("[transform]") && t.closest("[transform]").getAttribute("transform")].join("|")).sort();
      return { boden, andere, haeuser: SIL.length, an: !!(window.PL.bodenFix && window.PL.bodenFix()) };
    });
    return { ...R, fehler, fremd };
  } finally { await context.close(); }
};

const BREITEN = [360, 390, 414, 1280];
describe("BODEN 1219 · fix:planspiel_boden_1219 — les textes du sol sur une rue libre (Chromium)", () => {
  for (const breite of BREITEN) {
    it(`${breite} : AUS = la place d'hier ; AN = < 25 % de maisons, même angle, le reste identique ; 0 erreur, 0 hôte`, async () => {
      const aus = await messen({ breite, boden: false }), an = await messen({ breite, boden: true });
      // ① AUS : la place d'hier, à l'octet
      expect(aus.an).toBe(false);
      expect(aus.boden.map((b) => ({ s: b.s, ...(b.t ? { t: b.t } : { y: b.y }) }))).toEqual(AUS);
      // ② AN : la rue libre
      expect(an.an).toBe(true);
      expect(an.boden.map((b) => ({ s: b.s, ...(b.t ? { t: b.t } : { y: b.y }) }))).toEqual(AN);
      expect(an.boden.map((b) => b.cls)).toEqual(aus.boden.map((b) => b.cls));
      expect(aus.haeuser).toBeGreaterThan(50); expect(an.haeuser).toBe(aus.haeuser);
      const teilAus = aus.boden.map((b) => b.teil), teilAn = an.boden.map((b) => b.teil);
      // la mesure d'hier : les 4 textes traversaient plus de 50 % de maisons (contre-épreuve : la mesure voit bien les maisons)
      for (const k of [0, 1, 3, 4]) expect(teilAus[k], `AUS ${aus.boden[k].s}`).toBeGreaterThan(50);
      for (const k of [0, 1, 2, 3, 4]) expect(teilAn[k], `AN ${an.boden[k].s}`).toBeLessThan(25);
      expect(teilAn[2]).toBe(teilAus[2]);
      // ③ toutes les autres étiquettes : identiques
      expect(an.andere.length).toBeGreaterThan(20);
      expect(an.andere).toEqual(aus.andere);
      // ④
      expect(aus.fehler).toEqual([]); expect(an.fehler).toEqual([]);
      expect(aus.fremd).toEqual([]); expect(an.fremd).toEqual([]);
      console.log(`BODEN ${breite} AUS ${teilAus.join("/")} % · AN ${teilAn.join("/")} % · maisons ${an.haeuser} · étiquettes ${an.andere.length}`);
    }, 600000);
  }
});
