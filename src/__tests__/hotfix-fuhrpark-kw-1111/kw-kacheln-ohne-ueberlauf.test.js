// ROUGE VOULU (relevé dans l'app, vite + ?demo=…, Fuhrpark › Auto ↔ Mitarbeiter, carte « Fahrzeugbedarf aus
// dem Wochenplan », 412×915 clair et sombre) : les deux cases KW sont côte à côte ; dans la première,
// « 2/12 gedeckt · 10 offen » SORT de sa case et « 10 offen » passe SOUS « 0/0 gedeckt » (KW 47). Cause :
// `white-space:nowrap` sur le montant (.kf-lt-betraege>.kf-lt-b>b) alors que la tuile porte `min-width:0`
// — le texte ne pouvait plus passer à la ligne et débordait sur la tuile voisine.
// ============================================================
//  HOTFIX-FUHRPARK-KW (ordre du propriétaire, 11.11.2026 : « Hotfix corrige »).
//  Le banc MESURE l'écran rendu (vite + chromium, feuilles réelles) ; il ne lit pas le source. Pour
//  CHAQUE case .kf-lt-b de la page, à 320 / 360 / 390 / 412 (téléphone) et 1280 / 1440 (bureau), en
//  clair ET en sombre :
//   ① aucun texte ne sort de sa case (rectangle d'encre du texte ⊆ rectangle de la case) ;
//   ② aucun texte n'empiète sur une AUTRE case ni sur le texte d'une autre case ;
//   ③ le texte est posé en entier : scrollWidth ≤ clientWidth, et aucune ellipse (text-overflow)
//      sur un élément qui porte un chiffre — le nombre reste lisible et entier ;
//   ④ les cases elles-mêmes ne se chevauchent pas et restent dans leur conteneur ;
//   ⑤ aucun défilement horizontal de la page.
//  Trois usages de la même brique sont sur la scène : la synthèse KW (l'écran de la capture), le
//  Wochenrückblick (même motif, FahrzeugBedarf.jsx:167-172) et les deux montants du Leitstand
//  Kraftstoff (.rf-kraft) — la règle commune doit valoir pour les trois.
//  Données fictives (browser/kw.jsx : « Muster N », plaques et montants inventés).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-fuhrpark-kw-1111/browser/kw.html";
let server, browser, basis;

beforeAll(async () => {
  const { paieAttrappe } = await import(path.join(WURZEL, "scripts/paie-attrappe/vite-plugin.mjs"));   // C3 K-BANCS-ATTRAPE 19.12 : la paie servie par son NOM, jamais lue
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", plugins: [paieAttrappe()],
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const SCHIRME = [["Telefon 320×568", 320, 568, true], ["Telefon 360×800", 360, 800, true],
  ["Telefon 390×844", 390, 844, true], ["Telefon 412×915", 412, 915, true],
  ["Büro 1280×800", 1280, 800, false], ["Büro 1440×900", 1440, 900, false]];

/** Tout ce qui est mesuré dans la page, pour l'onglet affiché. */
const SONDE = `(() => {
  const ink = (el) => { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const box = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const texte = (kachel) => [...kachel.querySelectorAll("*")]
    .filter((e) => !e.firstElementChild && (e.textContent || "").trim().length)
    .map((e) => { const cs = getComputedStyle(e); return { tag: e.tagName.toLowerCase(), klasse: e.className || "", text: (e.textContent || "").trim(),
      ink: ink(e), kasten: box(e), scrollW: e.scrollWidth, clientW: e.clientWidth,
      textOverflow: cs.textOverflow, overflowX: cs.overflowX, whiteSpace: cs.whiteSpace }; });
  return [...document.querySelectorAll(".kf-lt-betraege")].map((g, gi) => ({
    gi, anker: (g.closest("[data-anker]") || {}).dataset ? g.closest("[data-anker]").dataset.anker : "",
    kasten: box(g), scrollW: g.scrollWidth, clientW: g.clientWidth,
    kacheln: [...g.querySelectorAll(":scope > .kf-lt-b")].map((k) => ({
      kw: k.dataset.kw || "", kasten: box(k), scrollW: k.scrollWidth, clientW: k.clientWidth, texte: texte(k) })),
  }));
})()`;

const DOK = `({ hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth })`;

async function messen(width, height, mobile, theme) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  const fehler = [];
  p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis + SEITE, { waitUntil: "networkidle" });
  await p.waitForSelector('[data-anker="fzbedarf-uebersicht"] .kf-lt-b');
  await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const bedarf = await p.evaluate(SONDE);
  // l'onglet « Wochenrückblick » : même brique, cinq tuiles (dont « 5.850,00 € »)
  await p.click('[role="tab"][aria-selected="false"]');
  await p.waitForSelector('[data-anker="fzbedarf-rueckblick"] .kf-lt-b');
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const rueckblick = await p.evaluate(SONDE);
  const dok = await p.evaluate(DOK);
  await ctx.close();
  return { bedarf, rueckblick, dok, fehler };
}

const E = 0.6;                                              // tolérance de sous-pixel
const kreuzt = (a, b) => a.l < b.r - E && b.l < a.r - E && a.t < b.b - E && b.t < a.b - E;
const drin = (innen, aussen) => innen.l >= aussen.l - E && innen.r <= aussen.r + E && innen.t >= aussen.t - E && innen.b <= aussen.b + E;
const ZIFFER = /\d/;

/** Les cinq lois, appliquées à un relevé (un onglet d'un écran). */
function pruefen(gruppen, wo) {
  expect(gruppen.length, `${wo} : au moins une bande .kf-lt-betraege est rendue`).toBeGreaterThan(0);
  for (const g of gruppen) {
    const ort = `${wo} · bande ${g.gi}${g.anker ? ` (${g.anker})` : ""}`;
    expect(g.kacheln.length, `${ort} : des cases`).toBeGreaterThan(0);
    for (const k of g.kacheln) {
      const kOrt = `${ort} · case ${k.kw ? "KW " + k.kw : (k.texte[0] || {}).text || "?"}`;
      // ④ la case reste dans sa bande, et ne déborde pas d'elle-même
      expect(drin(k.kasten, g.kasten), `${kOrt} : la case ${JSON.stringify(k.kasten)} reste dans sa bande ${JSON.stringify(g.kasten)}`).toBe(true);
      expect(k.scrollW, `${kOrt} : la case ne déborde pas d'elle-même (scrollWidth ${k.scrollW} > clientWidth ${k.clientW})`).toBeLessThanOrEqual(k.clientW + 1);
      expect(k.texte.length, `${kOrt} : du texte`).toBeGreaterThan(0);
      for (const t of k.texte) {
        const tOrt = `${kOrt} · « ${t.text} »`;
        // ① aucun texte ne sort de sa case
        expect(drin(t.ink, k.kasten), `${tOrt} : l'encre ${JSON.stringify(t.ink)} sort de la case ${JSON.stringify(k.kasten)}`).toBe(true);
        // ③ le texte est posé en entier, sans ellipse sur un chiffre
        expect(t.scrollW, `${tOrt} : texte coupé (scrollWidth ${t.scrollW} > clientWidth ${t.clientW})`).toBeLessThanOrEqual(t.clientW + 1);
        if (ZIFFER.test(t.text)) {
          expect(t.textOverflow === "ellipsis" && t.overflowX !== "visible",
            `${tOrt} : ellipse sur un chiffre (text-overflow ${t.textOverflow} / overflow-x ${t.overflowX})`).toBe(false);
        }
      }
    }
    // ② ④ rien ne se superpose : ni les cases, ni le texte d'une case sur une autre case
    for (let i = 0; i < g.kacheln.length; i++) for (let j = 0; j < g.kacheln.length; j++) {
      if (i === j) continue;
      const a = g.kacheln[i], b = g.kacheln[j];
      if (i < j) expect(kreuzt(a.kasten, b.kasten), `${ort} : les cases ${i} et ${j} se chevauchent`).toBe(false);
      for (const t of a.texte) {
        expect(kreuzt(t.ink, b.kasten), `${ort} : « ${t.text} » (case ${i}) recouvre la case ${j}`).toBe(false);
        for (const u of b.texte) expect(kreuzt(t.ink, u.ink), `${ort} : « ${t.text} » et « ${u.text} » se superposent`).toBe(false);
      }
    }
  }
}

describe("HOTFIX-FUHRPARK-KW · les cases chiffrées (.kf-lt-b) ne débordent ni ne se superposent", () => {
  for (const [nom, w, h, mob] of SCHIRME) for (const theme of ["light", "dark"]) {
    it(`${nom} · ${theme} — Bedarf et Wochenrückblick : rien ne déborde, rien ne se superpose, aucun chiffre rogné`, async () => {
      const r = await messen(w, h, mob, theme);
      expect(r.fehler, `${nom} ${theme} : erreurs de page`).toEqual([]);
      // la scène porte bien le cas de la capture : « 2/12 gedeckt · 10 offen » et « 0/0 gedeckt »
      const uebersicht = r.bedarf.find((g) => g.anker === "fzbedarf-uebersicht");
      expect(uebersicht, `${nom} ${theme} : la bande de synthèse est rendue`).toBeTruthy();
      const alle = uebersicht.kacheln.flatMap((k) => k.texte.map((t) => t.text));
      expect(alle, `${nom} ${theme} : le texte de la capture`).toContain("2/12 gedeckt · 10 offen");
      expect(alle, `${nom} ${theme} : la case voisine (KW 47)`).toContain("0/0 gedeckt");
      pruefen(r.bedarf, `${nom} ${theme} · Bedarf`);
      pruefen(r.rueckblick, `${nom} ${theme} · Wochenrückblick`);
      // ⑤ aucun défilement horizontal
      expect(r.dok.hScroll, `${nom} ${theme} : défilement horizontal`).toBeLessThanOrEqual(0);
    }, 180000);
  }
});
