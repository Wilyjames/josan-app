// ============================================================
//  AUTO-RES (15.12.2026) · hotfix:kette_kopf_1215 — dans Chromium (scène browser/kette-kopf.jsx), en Inter.
//  La chaîne en tête = la frise ZpKette du Leitstand premium D1, avec des flèches.
//   ① AUS : la colonne d'aujourd'hui (.zls-kette-karte), rien de la chaîne en tête ;
//   ② AN, 390 / 1440 / 1920 : les 7 pastilles sur UNE ligne, au-dessus des quatre tuiles ; 390 : pastilles seules et légende ;
//   ③ AN : un clic sur une pastille ouvre le détail d'aujourd'hui en pleine largeur SOUS la frise (390 : le chiffre du
//      maillon ouvert sous la frise) ; un second clic le referme ;
//   ④ 390 / 768 / 1100 / 1440 / 1920, clair / sombre : aucun défilement horizontal, aucun nom coupé ; captures, et la
//      frise D1 d'hier (vergleich/zp-d1-1440.png) ;
//   ⑤ les flèches : au bout de chaque trait une pointe →, qui touche la pastille d'arrivée, à la hauteur du trait ; rouge
//      (la couleur --st-gefahr) pour celle qui entre dans le goulot et pour elle seule ; la perte écrite au-dessus, entre
//      les deux pastilles (sauf ≤ 560 : la légende).
//  RELEVES=<dossier> : écrit les captures (commit de relevés à part).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/zwillingRegler/__tests__/browser/kette-kopf.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ an = false, breite = 1440, dark = false, offen = null, v = "premium" }) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 1000 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?v=${v}${an ? "&an=1" : ""}${dark ? "&dark=1" : ""}${offen ? `&offen=${offen}` : ""}`, { timeout: 120000 });
  await page.waitForSelector(v === "d1" ? ".zp-kette" : '[data-anker="zwilling.leitstand.kette"]', { timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  return page;
};
const kopfe = (page) => page.$$eval(".zkk .zp-knoten", (b) => b.map((x) => { const r = x.getBoundingClientRect(); return Math.round((r.top + r.bottom) / 2); }));   // le centre : le losange, tourné, est plus haut que les ronds

describe("Kette der Stunde en tête · Chromium", () => {
  it("① AUS : la colonne d'aujourd'hui", async () => {
    const page = await oeffnen({});
    expect(await page.locator(".zkk").count()).toBe(0);
    expect(await page.locator(".zls-kette-karte .zls-glied").count()).toBe(7);
    await page.close();
  }, 300000);

  it("② AN : une ligne à 390, 1440 et 1920, au-dessus des tuiles, en Inter ; 390 : pastilles seules et légende", async () => {
    for (const breite of [1440, 1920, 390]) {
      const page = await oeffnen({ an: true, breite });
      const t = await kopfe(page);
      expect(t).toHaveLength(7);
      expect(new Set(t).size, `${breite} : une seule ligne`).toBe(1);
      const kette = await page.locator(".zkk").boundingBox(), kacheln = await page.locator(".zls-kacheln").boundingBox();
      expect(kette.y + kette.height).toBeLessThanOrEqual(kacheln.y);
      expect(await page.locator(".zls-kette-karte").count()).toBe(0);
      expect(await page.$eval(".zkk .zp-glied", (e) => getComputedStyle(e).fontFamily)).toMatch(/Inter/);
      const namen = await page.locator(".zkk .zp-glied-name").first().isVisible(), legende = await page.locator(".zkk .zp-kette-legende").isVisible();
      expect([namen, legende], String(breite)).toEqual(breite === 390 ? [false, true] : [true, false]);
      await page.close();
    }
  }, 300000);

  it("③ AN : le détail d'aujourd'hui en pleine largeur sous la frise ; 390 : le chiffre ; second clic : fermé", async () => {
    for (const breite of [1440, 390]) {
      const page = await oeffnen({ an: true, breite });
      const knopf = page.locator('.zkk .zp-glied[data-glied="bestaetigt"] > button');
      await knopf.click();
      await page.waitForSelector('.zkk-detail [data-anker="zwilling.leitstand.detail"]', { timeout: 10000 });
      const d = await page.locator(".zkk-detail").boundingBox(), ol = await page.locator(".zkk .zp-kette").boundingBox();
      expect(d.y).toBeGreaterThanOrEqual(ol.y + ol.height);
      expect(d.width).toBeGreaterThan(ol.width * 0.95);
      expect(await knopf.getAttribute("aria-pressed")).toBe("true");
      const zahl = page.locator(".zkk-offen-zahl");
      expect(await zahl.isVisible(), String(breite)).toBe(breite === 390);
      if (breite === 390) { expect(await zahl.textContent()).toMatch(/^3\. Bestätigt · 496 Std\./); const z = await zahl.boundingBox(); expect(z.y).toBeGreaterThanOrEqual(ol.y + ol.height); }
      await knopf.click();
      expect(await page.locator(".zkk-detail").count()).toBe(0);
      await page.close();
    }
  }, 300000);

  it("④ 390 / 768 / 1100 / 1440 / 1920, clair / sombre : ni défilement horizontal ni nom coupé ; captures", async () => {
    const aus = process.env.RELEVES || null;
    if (aus) fs.mkdirSync(path.join(aus, "vergleich"), { recursive: true });
    const faelle = [];
    for (const breite of [390, 1440, 1920]) for (const dark of [false, true]) faelle.push({ breite, dark, an: true }, { breite, dark, an: true, offen: 3 });
    for (const dark of [false, true]) faelle.push({ breite: 768, dark, an: true });
    faelle.push({ breite: 1100, dark: false, an: true });
    faelle.push({ breite: 1440, dark: false, an: false });
    for (const f of faelle) {
      const page = await oeffnen(f);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, t: document.body.innerText,
        kette: (() => { const k = document.querySelector(".zkk .zp-kette"); return k ? { sw: k.scrollWidth, cw: k.clientWidth } : null; })(),
        namen: [...document.querySelectorAll(".zkk .zp-glied-name, .zkk-pfeil")].filter((e) => e.offsetParent).map((e) => ({ n: e.textContent, sw: e.scrollWidth, cw: e.clientWidth })) }));
      expect(m.sw, JSON.stringify(f)).toBeLessThanOrEqual(m.cw);
      if (m.kette) expect(m.kette.sw, `${JSON.stringify(f)} frise sans défilement`).toBeLessThanOrEqual(m.kette.cw);
      expect(m.t).not.toMatch(/undefined|NaN|\[object/);
      for (const n of m.namen) expect(n.sw, `${JSON.stringify(f)} texte entier : ${n.n}`).toBeLessThanOrEqual(n.cw + 1);
      if (aus) await page.screenshot({ path: path.join(aus, `kette-kopf-${f.an ? "an" : "aus"}${f.offen ? `-offen${f.offen}` : ""}-${f.breite}-${f.dark ? "dunkel" : "hell"}.png`), fullPage: true });
      await page.close();
    }
    if (aus) { const page = await oeffnen({ v: "d1", breite: 1440 }); await page.screenshot({ path: path.join(aus, "vergleich", "zp-d1-1440.png"), fullPage: true }); await page.close(); }
  }, 600000);

  it("⑤ les flèches : une pointe au bout de chaque trait, contre la pastille d'arrivée ; rouge au goulot ; la perte au-dessus", async () => {
    for (const breite of [1920, 1440, 1100, 768, 390]) for (const dark of [false, true]) {
      const page = await oeffnen({ an: true, breite, dark });
      const m = await page.evaluate(() => {
        const px = (v) => parseFloat(v) || 0;
        const glieder = [...document.querySelectorAll(".zkk .zp-glied")];
        const knoten = glieder.map((li) => { const r = li.querySelector(".zp-knoten").getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, cy: (r.top + r.bottom) / 2 }; });
        const spitzen = glieder.map((li) => {
          const a = getComputedStyle(li, "::after"), r = li.getBoundingClientRect();
          if (a.content === "none" || a.display === "none") return null;
          const w = px(a.width), hh = px(a.height), rechts = r.right - px(a.right), oben = r.top + px(a.top);
          return { stand: li.dataset.stand, w, h: hh, spitze: rechts, links: rechts - w, cy: oben + hh / 2, farbe: a.backgroundColor };
        });
        const pfeile = [...document.querySelectorAll(".zkk-pfeil")].map((p) => { const r = p.getBoundingClientRect(); return { von: +p.dataset.von, nach: +p.dataset.nach, sichtbar: !!p.offsetParent, cx: (r.left + r.right) / 2, b: r.bottom, text: p.textContent }; });
        const probe = document.createElement("span"); probe.style.color = "var(--st-gefahr)"; document.querySelector(".zkk .zp").appendChild(probe);
        const rot = getComputedStyle(probe).color; probe.remove();
        return { knoten, spitzen, pfeile, rot };
      });
      const f = `${breite}${dark ? " dunkel" : ""}`;
      expect(m.spitzen[0], `${f} : pas de pointe avant la première pastille`).toBeNull();
      expect(m.spitzen.slice(1).every(Boolean), f).toBe(true);
      for (let n = 2; n <= 7; n++) {
        const s = m.spitzen[n - 1], a = m.knoten[n - 2], b = m.knoten[n - 1], g = `${f} ${n - 1}→${n}`;
        expect(s.w, `${g} visible`).toBeGreaterThan(5);
        expect(s.links, g).toBeGreaterThanOrEqual(a.r);   // après la pastille d'avant
        expect(s.spitze, g).toBeLessThanOrEqual(b.l + 1);   // la pointe touche la pastille d'arrivée…
        expect(b.l - s.spitze, g).toBeLessThan(4);          // …sans s'en éloigner
        expect(Math.abs(s.cy - b.cy), `${g} à la hauteur du trait`).toBeLessThan(3);
        if (s.stand === "gefahr") expect(s.farbe, g).toBe(m.rot); else expect(s.farbe, g).not.toBe(m.rot);
      }
      expect(m.spitzen.filter((s) => s && s.stand === "gefahr")).toHaveLength(1);
      expect(m.pfeile.map((p) => `${p.von}→${p.nach}`), f).toEqual(["1→2", "2→3", "3→4", "4→5", "5→6", "6→7"]);
      for (const p of m.pfeile) {
        expect(p.sichtbar, f).toBe(breite !== 390);   // 390 : la frise de ZpKette ≤ 560, la légende dit le goulot
        if (!p.sichtbar || !p.text) continue;
        const a = m.knoten[p.von - 1], b = m.knoten[p.nach - 1];
        expect(p.cx, `${f} ${p.von}→${p.nach} entre les deux pastilles`).toBeGreaterThan((a.l + a.r) / 2);
        expect(p.cx, f).toBeLessThan((b.l + b.r) / 2);
        expect(p.b, `${f} ${p.von}→${p.nach} au-dessus du trait`).toBeLessThanOrEqual(b.t + 1);
      }
      await page.close();
    }
  }, 600000);
});
