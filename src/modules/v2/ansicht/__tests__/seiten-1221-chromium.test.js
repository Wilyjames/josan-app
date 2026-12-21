// ============================================================
//  css:v2_<pages>_1221 (C2-CSS-PAGES-V2, compte 2, 21.12.2026) — les pages V2 de chaque paquet MESURÉES dans Chromium.
//  Scène : _seiten1221Buehne.js (les vrais hôtes V2 sur la copie, données inventées, profil chefin).
//  Pour chaque paquet de seiten1221.js, chaque page, 390 et 1280 × clair et sombre :
//   ① clé AN : aucun défilement en largeur, aucun texte écrasé (un mot par ligne), aucun mot coupé, aucune colonne étroite
//      (< 110 px sur 4 lignes et plus), aucune erreur de page, aucune requête réseau ; hiérarchie : dans chaque carte du
//      paquet, le titre (h3) est plus grand que le texte et les listes ; les listes ont la taille du texte de la carte ;
//      identifiant technique du dossier invisible ; au téléphone, les lignes à bouton du Verlauf sont empilées ;
//   ② CONTRE-ÉPREUVE : clé AUS, la même scène reproduit les défauts (listes plus grandes que le titre, colonnes étroites,
//      identifiant visible).
//  Captures (avant = AUS, après = AN) : seulement si SV_CAPTURES=<dossier> (docs/captures/css-v2-1221/).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { BUEHNE, MESSEN, karteFuer } from "./_seiten1221Buehne.js";
import { PAKETE } from "../seiten1221.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const ZIEL = process.env.SV_CAPTURES ? path.resolve(process.env.SV_CAPTURES) : null;
/** page du paquet → scène */
const SZENE = { Szenarien: "szenarien", Krise: "szenarien", Dossier: "dossier", Ziele: "ziele", Vergleich: "vergleich", Selbst: "selbst", Pilot: "pilot",
  Wochenplan: "wochenplan", "Terrain · MA": "terrainMa", Ergebnis: "ergebnis", Stadt: "stadt" };
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function zeigen({ szene, breite, dunkel, karte, anker }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 800 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
  const anfragen = [];
  await ctx.route(/^(https?|wss?):\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 200)));
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(([s, k]) => window.__zeigen(s, "chefin", k), [szene, karte]);
  await page.waitForTimeout(600);
  const m = await page.evaluate(MESSEN);
  const h = await page.evaluate((anker) => {
    const S = anker.map((a) => `.v2e[data-anker^="${a}"]`).join(",");
    const px = (e) => parseFloat(getComputedStyle(e).fontSize);
    const sicht = (e) => e.getClientRects().length > 0;
    const out = { titelKlein: [], listeAnders: [], idSichtbar: 0, knopfNeben: 0, karten: 0 };
    for (const sec of document.querySelectorAll(S)) for (const k of sec.querySelectorAll(".v2e-karte")) {
      if (!sicht(k)) continue; out.karten++;
      const kp = px(k);
      for (const t of k.querySelectorAll(":scope>h3")) if (sicht(t) && px(t) <= kp) out.titelKlein.push(`${t.textContent.trim().slice(0, 40)} ${px(t)} ≤ ${kp}`);
      for (const t of k.querySelectorAll(":scope>h3")) for (const li of k.querySelectorAll("ul:not([class])>li,ol:not([class])>li")) if (sicht(li) && px(li) > px(t)) out.listeAnders.push(`${li.textContent.trim().slice(0, 40)} ${px(li)} > ${px(t)}`);
    }
    for (const e of document.querySelectorAll('[data-anker="v2.krise.chronik"] .v2e-id')) if (sicht(e)) out.idSichtbar++;
    for (const z of document.querySelectorAll(".v2e-vgl-zeile")) { const b = z.querySelector(":scope>button"), s = z.querySelector(":scope>span"); if (b && s && sicht(b) && b.getBoundingClientRect().top < s.getBoundingClientRect().bottom - 1) out.knopfNeben++; }
    return out;
  }, anker);
  return { page, m, h, fehler, anfragen, ctx };
}

for (const p of PAKETE) {
  const szenen = [...new Set(p.seiten.map((s) => SZENE[s]))];
  const AN = karteFuer({ [p.schluessel]: "an" }), AUS = karteFuer();
  describe(`${p.schluessel} · ${p.seiten.join(", ")} · Chromium`, () => {
    for (const szene of szenen) for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
      it(`① AN · ${szene} · ${breite} · ${dunkel ? "sombre" : "clair"}`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const { page, m, h, fehler, anfragen } = await zeigen({ szene, breite, dunkel, karte: AN, anker: p.anker });
        expect(m.text, "scène rendue").toBeGreaterThan(300);
        expect(h.karten, "cartes du paquet").toBeGreaterThan(0);
        expect(m.hScroll).toBe(null);
        expect(m.zerdrueckt).toEqual([]);
        expect(m.gebrochen.filter((w) => !/[-/]/.test(w)), "mot coupé (hors coupure au trait d'union)").toEqual([]);
        expect(m.eng).toEqual([]);
        expect(h.titelKlein).toEqual([]);
        expect(h.listeAnders).toEqual([]);
        expect(h.idSichtbar).toBe(0);
        if (breite < 600) expect(h.knopfNeben).toBe(0);
        expect(fehler).toEqual([]);
        expect(anfragen).toEqual([]);
        if (ZIEL) { fs.mkdirSync(ZIEL, { recursive: true }); await page.screenshot({ path: path.join(ZIEL, `${szene}-nachher-${breite}-${dunkel ? "dunkel" : "hell"}.png`), fullPage: true }); }
        await page.context().close();
      }, 120000);
    }
    it(`② contre-épreuve : clé AUS, les défauts reviennent`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      let defekte = 0;
      for (const szene of szenen) for (const breite of [390, 1280]) {
        const { page, m, h } = await zeigen({ szene, breite, dunkel: false, karte: AUS, anker: p.anker });
        defekte += h.titelKlein.length + h.listeAnders.length + h.idSichtbar + m.eng.length;
        if (ZIEL) await page.screenshot({ path: path.join(ZIEL, `${szene}-vorher-${breite}-hell.png`), fullPage: true });
        await page.context().close();
      }
      expect(defekte).toBeGreaterThan(0);
    }, 240000);
  });
}
