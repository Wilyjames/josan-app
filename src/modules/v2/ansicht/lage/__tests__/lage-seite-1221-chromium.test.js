// ============================================================
//  css:v2_lage_seite_1221 (K-LAGE-CSS, compte 3, 21.12.2026) — la page Lage V2 MESURÉE dans Chromium.
//  Scène : _lageSeite1221Buehne.js (le vrai LageVollAnsicht, toutes les clés V2 de l'écran AN, 30 Einsätze INVENTÉS).
//  390 et 1280 × clair et sombre :
//   ① AN : aucun mot coupé, aucun texte écrasé (un mot par ligne), aucun débordement hors de sa carte, aucun défilement
//      en largeur ; tête de la carte Einsätze alignée ; lignes d'Einsatz régulières (même écart, pastille de la taille du
//      texte) ; titres de section du volet détachés de leur contenu ; lignes de la Kette de même hauteur ; sources repliées
//      en « Quellen: N gelesen » (ce qui n'est PAS lu reste visible) ; essentiel seul par ligne (statut, Baustelle, jour et
//      heure, Team ; le détail dans le volet, en un clic) ; barres de défilement : liste et volet défilables à 1280 avec
//      30 Einsätze, volet visible pendant qu'on fait défiler la liste ; à 390 aucun double défilement ;
//   ② CONTRE-ÉPREUVE : clé AUS, la même scène reproduit les défauts (sources étalées, ligne lourde, Kette inégale,
//      titres collés, page sans fin) ;
//   ③ 0 requête réseau, 0 erreur de page.
//  Captures (avant = AUS, après = AN) : seulement si LS_CAPTURES=<dossier>. LS_MESSEN=<fichier> écrit les mesures.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { BUEHNE } from "./_lageSeite1221Buehne.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const ZIEL = process.env.LS_CAPTURES ? path.resolve(process.env.LS_CAPTURES) : null;
const MESS = process.env.LS_MESSEN ? path.resolve(process.env.LS_MESSEN) : null;
const L = '[data-anker="v2.lage.voll"]';
let c, skript;
const alleMasse = {};
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); if (MESS) fs.writeFileSync(MESS, JSON.stringify(alleMasse, null, 1) + "\n"); });

async function seite({ breite, dunkel, an, n = 30 }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 800 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1, reducedMotion: "reduce" });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate((o) => window.__zeigen(o), { seite: an, doppelt: an, n });
  try { await page.locator(`${L} [data-v2l-einsaetze]`).waitFor({ timeout: 20000 }); } catch (e) { throw new Error(`scène non rendue : ${fehler.join(" | ")} ${await page.evaluate(() => String(window.__buendelFehler || ""))}`); }
  await page.waitForTimeout(150);
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}

/** Les mesures, dans la page. Pixels CSS (mesure seulement). */
const MESSEN = (L) => {
  const W = document.querySelector(L);
  const sicht = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const kurz = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 48);
  // ① mots coupés, textes écrasés (≥ 3 mots, une ligne par mot)
  const gebrochen = [], zerdrueckt = [];
  const tw = document.createTreeWalker(W, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (!n.textContent.trim() || !n.parentElement || !sicht(n.parentElement) || n.parentElement.closest("details:not([open])>:not(summary)")) continue;
    const re = /\S+/g; let m, worte = 0; const zeilen = new Set();
    while ((m = re.exec(n.textContent))) {
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const rs = [...r.getClientRects()].filter((x) => x.width > 0);
      if (!rs.length) continue;
      worte++;
      const tops = new Set(rs.map((x) => Math.round(x.top)));
      if (tops.size > 1 && m[0].length > 2) gebrochen.push(m[0]);
      tops.forEach((t) => zeilen.add(t));
    }
    if (worte >= 3 && zeilen.size >= worte) zerdrueckt.push(kurz(n.textContent));
  }
  // ② débordements : hors de la carte / du volet qui le porte, et défilement en largeur
  const raus = [];
  for (const e of W.querySelectorAll("*")) {
    if (!sicht(e) || e.closest("details:not([open])>:not(summary)")) continue;
    const box = e.parentElement && e.parentElement.closest(".v2e-karte,.v2l-volet");
    if (!box) continue;
    const a = e.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.width && (a.right > b.right + 0.5 || a.left < b.left - 0.5)) raus.push(kurz(e.className || e.tagName));
  }
  // ③ tête de la carte Einsätze : éléments sur la même ligne, centres alignés
  const kopf = W.querySelector("[data-v2l-einsaetze] > .v2l-kopf");
  const kinder = kopf ? [...kopf.children].filter(sicht).map((e) => e.getBoundingClientRect()) : [];
  const zeilenKopf = []; for (const r of kinder) { const z = zeilenKopf.find((x) => r.top < x.bottom && r.bottom > x.top); if (z) { z.mitten.push(r.top + r.height / 2); z.top = Math.min(z.top, r.top); z.bottom = Math.max(z.bottom, r.bottom); } else zeilenKopf.push({ top: r.top, bottom: r.bottom, mitten: [r.top + r.height / 2] }); }
  const kopfVersatz = Math.max(0, ...zeilenKopf.map((z) => Math.max(...z.mitten) - Math.min(...z.mitten)));
  // ④ lignes d'Einsatz : écarts, hauteur, pastille
  const zeilenE = [...W.querySelectorAll("[data-v2l-einsaetze] .v2l-gruppe")].map((g) => [...g.querySelectorAll(".v2l-zeile")].filter(sicht).map((e) => e.getBoundingClientRect()));
  const abstaende = zeilenE.flatMap((l) => l.slice(1).map((r, i) => Math.round(r.top - l[i].bottom)));
  const hoehen = zeilenE.flat().map((r) => Math.round(r.height));
  const chip = W.querySelector("[data-v2l-einsaetze] .v2l-zeile .v2e-vd");
  const chipH = chip ? Math.round(chip.getBoundingClientRect().height) : null;
  const zeileB = W.querySelector("[data-v2l-einsaetze] .v2l-zeile b");
  const zeilenText = [...W.querySelectorAll("[data-v2l-einsaetze] .v2l-zeile")].slice(0, 3).map((e) => e.innerText.replace(/\s+/g, " ").trim());
  const metaMehrzeilig = [...W.querySelectorAll("[data-v2l-einsaetze] .v2l-zeile small:not(.v2lk-zeile)")].filter(sicht).filter((e) => e.getClientRects().length > 1 || e.getBoundingClientRect().height > parseFloat(getComputedStyle(e).fontSize) * 1.9).length;
  const zeileDetail = [...W.querySelectorAll("[data-v2l-einsaetze] .v2l-zeile .v2lk-zeile")].filter(sicht).length;
  // ⑤ volet : sources, titres de section, Kette
  const volet = W.querySelector(".v2l-volet");
  const pillen = volet ? [...volet.querySelectorAll(".v2e-quellen > .v2e-chip")].filter((e) => sicht(e) && !e.closest("details:not([open])>:not(summary)")) : [];
  const pillenUngelesen = volet ? [...volet.querySelectorAll('.v2e-quellen > .v2e-chip[data-gelesen="nein"]')].filter((e) => sicht(e) && !e.closest("details:not([open])>:not(summary)")).length : 0;
  const pillenText = pillen.map((e) => e.textContent);
  const zusammen = volet ? volet.querySelector("[data-v2l-quellen-zusammen]") : null;
  const stempel = volet ? [...volet.querySelectorAll("[data-v2-stempel],[data-v2-quellstempel],.v2q-stempel")].filter((e) => sicht(e) && !e.closest("details:not([open])>:not(summary)")).length : 0;
  const titel = volet ? [...volet.querySelectorAll("[data-v2lk-volet] > .v2e-ueber")].map((t) => { const v = t.previousElementSibling, n2 = t.nextElementSibling;
    return { t: t.textContent, vor: v ? Math.round(t.getBoundingClientRect().top - v.getBoundingClientRect().bottom) : null, nach: n2 ? Math.round(n2.getBoundingClientRect().top - t.getBoundingClientRect().bottom) : null }; }) : [];
  const kette = volet ? [...volet.querySelectorAll(".v2lk-kette > li")].filter(sicht).map((e) => Math.round(e.getBoundingClientRect().height)) : [];
  // ⑥ défilement
  const liste = W.querySelector("[data-v2l-einsaetze]");
  const rollbar = (e) => { if (!e) return false; const s = getComputedStyle(e); return /auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1; };
  const innenRoll = [...W.querySelectorAll("*")].filter((e) => sicht(e) && rollbar(e)).map((e) => kurz(e.className || e.tagName));
  const satz = W.querySelector(".v2e-satz"), top = W.querySelector(".v2e-top");
  return {
    gebrochen: [...new Set(gebrochen)].slice(0, 12), zerdrueckt: zerdrueckt.slice(0, 8), raus: [...new Set(raus)].slice(0, 8),
    breite: [document.documentElement.scrollWidth, window.innerWidth], seiteHoehe: document.documentElement.scrollHeight,
    kopfVersatz: Math.round(kopfVersatz), kopfZeilen: zeilenKopf.length,
    abstaende: [Math.min(...abstaende), Math.max(...abstaende)], hoehen: [Math.min(...hoehen), Math.max(...hoehen)], chipH, zeileFs: zeileB ? parseFloat(getComputedStyle(zeileB).fontSize) : null,
    zeilenText, zeileDetail, metaMehrzeilig,
    pillen: pillen.length, pillenUngelesen, pillenText, zusammen: zusammen ? kurz(zusammen.textContent) : null, stempel,
    titel, kette: kette.length ? [Math.min(...kette), Math.max(...kette)] : [],
    listeRoll: rollbar(liste), voletRoll: rollbar(volet), voletStil: volet ? { overflowY: getComputedStyle(volet).overflowY, begrenzt: getComputedStyle(volet).maxHeight !== "none" && volet.getBoundingClientRect().height <= innerHeight } : null, innenRoll, karteH: Math.round(liste.getBoundingClientRect().height), vh: innerHeight,
    satzBreite: satz && top ? Math.round(satz.getBoundingClientRect().width / top.getBoundingClientRect().width * 100) : null,
  };
};

async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}

describe("css:v2_lage_seite_1221 — la page Lage V2 dans Chromium (données inventées)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;

    it(`AN · ${wo} : aucun mot coupé, aucun débordement, espacements réguliers, défilement`, async () => {
      expect(c.browser, c.grund).toBeTruthy();
      const page = await seite({ breite, dunkel, an: true });
      const m = await page.evaluate(MESSEN, L);
      alleMasse[`an-${wo}`] = m;
      await knipsen(page, `nachher-${wo}`);
      expect(m.gebrochen, `${wo} : mots coupés`).toEqual([]);
      expect(m.zerdrueckt, `${wo} : textes écrasés`).toEqual([]);
      expect(m.raus, `${wo} : débordements`).toEqual([]);
      expect(m.breite[0], `${wo} : défilement en largeur`).toBeLessThanOrEqual(m.breite[1]);
      expect(m.kopfVersatz, `${wo} : tête Einsätze alignée`).toBeLessThanOrEqual(2);
      if (breite >= 1280) expect(m.satzBreite, `${wo} : « Bestätigung nicht gemessen » n'est plus écrasée (fix:v2_lage_kopf_raster_1221, fusionnée)`).toBeGreaterThanOrEqual(40);
      expect(m.abstaende[1] - m.abstaende[0], `${wo} : écarts réguliers entre les lignes`).toBeLessThanOrEqual(1);
      if (breite >= 1280) expect(m.hoehen[1] - m.hoehen[0], `${wo} : lignes de même hauteur`).toBeLessThanOrEqual(1);
      expect(m.chipH, `${wo} : pastille à la mesure du texte`).toBeLessThanOrEqual(Math.ceil(m.zeileFs * 1.75));
      expect(m.zeileDetail, `${wo} : le détail quitte la ligne`).toBe(0);
      expect(m.metaMehrzeilig, `${wo} : jour, heure et Team sur une ligne`).toBe(0);
      expect(m.zeilenText[0]).toMatch(/Baustelle .+\(erfunden\)/);
      expect(m.zeilenText[0]).toMatch(/\d\d:\d\d/);
      expect(m.zeilenText[0]).toMatch(/Team [A-D]/);
      expect(m.zusammen, `${wo} : sources repliées`).toMatch(/^Quellen: \d+ gelesen/);
      expect(m.pillenText.every((t) => /nicht gelesen/.test(t)), `${wo} : seules les sources NON lues restent visibles`).toBe(true);
      expect(m.stempel, `${wo} : le bloc « Stand … » est replié`).toBe(0);
      for (const t of m.titel.filter((x) => x.vor != null)) expect(t.vor, `${wo} : « ${t.t} » détaché de la section précédente`).toBeGreaterThanOrEqual(Math.max(18, 2 * t.nach));
      expect(m.kette[1] - m.kette[0], `${wo} : lignes de Kette de même hauteur`).toBeLessThanOrEqual(1);
      if (breite >= 1280) {
        expect(m.listeRoll, `${wo} : la liste défile (30 Einsätze)`).toBe(true);
        expect(m.karteH, `${wo} : la liste tient dans l'écran (la page ne s'allonge plus sans fin)`).toBeLessThanOrEqual(m.vh);
        expect(m.voletStil, `${wo} : volet borné (max-height en dvh) et défilable`).toEqual({ overflowY: "auto", begrenzt: true });
        // le volet reste visible pendant qu'on fait défiler la liste
        await page.locator(`${L} [data-v2l-einsaetze]`).scrollIntoViewIfNeeded();
        await page.locator(`${L} [data-v2l-einsaetze]`).evaluate((e) => { e.scrollTop = e.scrollHeight; });
        await page.locator(`${L} .v2l-zeile`).last().scrollIntoViewIfNeeded();
        const [vo, vh] = await page.evaluate(() => { const r = document.querySelector(".v2l-volet").getBoundingClientRect(); return [r.top, innerHeight]; });
        expect(vo, `${wo} : volet visible`).toBeLessThan(vh);
        expect(vo + 40, `${wo} : volet visible`).toBeGreaterThan(0);
      } else {
        expect(m.innenRoll, `${wo} : aucun double défilement`).toEqual([]);
      }
      // un clic : le détail des sources s'ouvre, toutes y sont, et le doublon a disparu
      await page.locator(`${L} [data-v2l-quellen-zusammen] > summary`).click();
      const alle = await page.locator(`${L} .v2l-volet [data-v2l-quellen-zusammen] > .v2e-quellen > .v2e-chip`).allInnerTexts();
      expect(alle.length, `${wo} : toutes les sources en un clic`).toBe(11);
      expect(alle.filter((t) => /^fahrzeuge/i.test(t)).length, `${wo} : « Fahrzeuge » une seule fois`).toBe(1);
      const n2 = await page.evaluate(MESSEN, L);
      expect(n2.gebrochen, `${wo} : sources ouvertes, mots coupés`).toEqual([]);
      expect(n2.raus, `${wo} : sources ouvertes, débordements`).toEqual([]);
      if (breite >= 1280) expect(n2.voletRoll, `${wo} : sources ouvertes, le volet défile`).toBe(true);
      // un clic : choisir une ligne montre son détail (Einordnung, Kette) dans le volet
      await page.locator(`${L} [data-geste="v2l-einsatz"]`).nth(2).click();
      expect(await page.locator(`${L} [data-v2lk-volet]`).innerText()).toMatch(/Kette dieses Einsatzes/i);
      await knipsen(page, `nachher-${wo}-quellen-offen`);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);

    it(`CONTRE-ÉPREUVE AUS · ${wo} : la même scène reproduit les défauts`, async () => {
      expect(c.browser, c.grund).toBeTruthy();
      const page = await seite({ breite, dunkel, an: false });
      const m = await page.evaluate(MESSEN, L);
      alleMasse[`aus-${wo}`] = m;
      await knipsen(page, `vorher-${wo}`);
      expect(m.zusammen, `${wo} : AUS, pas de repli`).toBe(null);
      expect(m.pillen, `${wo} : AUS, sources étalées (doublon compris)`).toBe(12);
      expect(m.pillenText.filter((t) => /^fahrzeuge/i.test(t)).length, `${wo} : AUS, le doublon`).toBe(2);
      expect(m.stempel, `${wo} : AUS, le bloc « Stand … »`).toBeGreaterThan(0);
      expect(m.zeileDetail, `${wo} : AUS, ligne lourde`).toBeGreaterThan(0);
      expect(m.listeRoll, `${wo} : AUS, la liste ne défile pas`).toBe(false);
      expect(m.titel.filter((x) => x.vor != null).some((t) => t.vor < Math.max(18, 2 * t.nach)), `${wo} : AUS, titres collés`).toBe(true);
      expect(m.kette[1] - m.kette[0], `${wo} : AUS, Kette inégale`).toBeGreaterThan(1);
      if (breite >= 1280) expect(m.karteH, `${wo} : AUS, page sans fin`).toBeGreaterThan(m.vh);
      if (breite >= 1280) expect(m.voletStil.overflowY, `${wo} : AUS, volet sans barre de défilement`).not.toBe("auto");
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
