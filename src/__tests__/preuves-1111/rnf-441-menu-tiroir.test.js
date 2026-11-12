// 441 — « Nach Nutzung ordnen » dans le tiroir ☰ au téléphone (demande M2.reste-non-fait, 12.11).
// L'app GEBAUTE dans Chromium (p057-_welt.mjs), toucher (hasTouch + isMobile), police posée par le VRAI bouton
// « Schrift größer » (pas de zoom). Tiroir ouvert par le vrai ☰ (.burger). Cible : .side-nav>.side-ordnung
// .side-ordnung-b>span:last-child. Rouge attendu sur la base ed7fbec01e (320 à 160 et 200, 375 à 200),
// vert sur m2/menu-441-1112 @04f7d7c5e2. Couché : 844×390 au cran 200 (rouge attendu sur la base). Témoin bureau : 1440×900 à 200, taille calculée du bouton = 24px.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

let W;
beforeAll(async () => { W = await weltStarten(); }, 600000);
afterAll(async () => { if (W) await W.stoppen(); });
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

async function schrift(page, ziel) {
  for (let n = 0; n < 10; n++) {
    const fs = Number(await page.evaluate(() => document.documentElement.dataset.fsProzent || 100));
    if (fs >= ziel) return fs;
    const ok = await page.evaluate(() => { const b = [...document.querySelectorAll('button[aria-label="Schrift größer"]')].find((x) => !x.disabled && x.getBoundingClientRect().width > 0) || [...document.querySelectorAll('button[aria-label="Schrift größer"]')].find((x) => !x.disabled); if (b) b.click(); return !!b; });
    if (!ok) return fs;
    await warten(600);
  }
  return Number(await page.evaluate(() => document.documentElement.dataset.fsProzent || 100));
}

async function tiroirAuf(page) {
  await page.evaluate(() => { const b = document.querySelector("button.burger"); if (b) b.click(); });
  await warten(800);
}
async function tiroirZu(page) {
  await page.evaluate(() => { const b = document.querySelector(".side-close"); if (b && b.getBoundingClientRect().width > 0) b.click(); });
  await warten(500);
}

function messen() {
  const nav = document.querySelector(".side-nav"); const side = document.querySelector(".side.no-print") || document.querySelector(".side");
  const sp = document.querySelector(".side-nav>.side-ordnung .side-ordnung-b>span:last-child") || document.querySelector(".side-ordnung .side-ordnung-b>span:last-child");
  if (!sp) return { fehler: "cible absente" };
  const b = sp.closest(".side-ordnung-b"); const cs = getComputedStyle(b); const scs = getComputedStyle(sp);
  const rg = document.createRange(); rg.selectNodeContents(sp); const tr = rg.getBoundingClientRect();
  const sr = side ? side.getBoundingClientRect() : null; const br = b.getBoundingClientRect();
  const fsPx = parseFloat(cs.fontSize); const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  return {
    text: sp.textContent.trim(), tiroirOuvert: !!(sr && sr.right > 0 && sr.width > 0),
    spanScrollWidth: sp.scrollWidth, spanClientWidth: sp.clientWidth, spanFontSize: scs.fontSize, knopfFontSize: cs.fontSize, knopfHoehe: Math.round(br.height),
    textRight: Math.round(tr.right * 10) / 10, sideRight: sr ? Math.round(sr.right * 10) / 10 : null,
    // 12.11 15:1x : « une ligne » se lit au nombre de lignes du TEXTE (rectangles du Range), pas à la hauteur du bouton :
    // le bouton a un min-height (pouce : 36 px, 44 px couché) qui dépasse 1,6 × font-size + padding sans 2e ligne.
    zeilen: new Set([...rg.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size,
    minHeight: cs.minHeight, hoeheMax: Math.round((1.6 * fsPx + pad) * 10) / 10,
    navScrollWidth: nav ? nav.scrollWidth : null, navClientWidth: nav ? nav.clientWidth : null,
  };
}

const fehlerVon = (m) => {
  if (m.fehler) return [m.fehler];
  const f = [];
  if (!m.tiroirOuvert) f.push("tiroir fermé");
  if (m.spanScrollWidth > m.spanClientWidth) f.push(`scrollWidth ${m.spanScrollWidth} > clientWidth ${m.spanClientWidth}`);
  if (m.sideRight != null && m.textRight > m.sideRight + 0.5) f.push(`texte right ${m.textRight} > .side ${m.sideRight}`);
  if (m.zeilen > 1) f.push(`${m.zeilen} lignes de texte (hauteur ${m.knopfHoehe}, min-height ${m.minHeight})`);
  if (m.navScrollWidth > m.navClientWidth + 1) f.push(`.side-nav déborde : ${m.navScrollWidth} > ${m.navClientWidth}`);
  return f;
};

describe("441 · « Nach Nutzung ordnen » tient dans le tiroir ☰ (téléphone, crans 160 et 200)", () => {
  for (const drole of ["chefin", "unterkunft"]) {
    it(`profil ${drole}`, async () => {
      const page = await W.anmelden(drole, { width: 375, height: 812 }, { hasTouch: true, isMobile: true });
      await warten(3000);
      expect(await page.evaluate(() => matchMedia("(pointer:coarse)").matches), "témoin : pointeur tactile").toBe(true);
      const zeilen = []; const fautes = [];
      for (const cran of [160, 200]) {
        await page.setViewportSize({ width: 375, height: 812 }); await warten(500);
        expect(await schrift(page, cran), `témoin : le vrai bouton pose ${cran} %`).toBe(cran);
        // 12.11 (M2 via reste-non-fait) : le cas couché 844×390 au cran 200 (TELEFON_MEDIA : coarse et ≤ 500 px de haut)
        for (const [w, h] of cran === 200 ? [[320, 640], [375, 812], [844, 390]] : [[320, 640], [375, 812]]) {
          await page.setViewportSize({ width: w, height: h }); await warten(800);
          await tiroirAuf(page);
          const m = await page.evaluate(messen);
          const f = fehlerVon(m); zeilen.push({ breite: w, cran, ...m, fautes: f });
          if (f.length) fautes.push(`${w}px ${cran}% : ${f.join(" ; ")}`);
          await tiroirZu(page);
        }
      }
      console.log(`RNF-441 ${drole} ${JSON.stringify(zeilen)}`);
      expect(W.fremd, "aucune requête hors de la machine").toEqual([]);
      expect(fautes, `441 ${drole}`).toEqual([]);
    }, 600000);
  }
  it("témoin bureau : 1440×900 au cran 200, taille du bouton = var(--fs-sm)", async () => {
    const page = await W.anmelden("chefin", { width: 1440, height: 900 });
    await warten(3000);
    expect(await schrift(page, 200), "témoin : cran 200").toBe(200);
    const m = await page.evaluate(() => { const b = document.querySelector(".side-ordnung .side-ordnung-b"); if (!b) return null;
      const t = document.createElement("span"); t.style.fontSize = "var(--fs-sm)"; b.parentElement.appendChild(t); const ref = getComputedStyle(t).fontSize; t.remove();
      return { knopf: getComputedStyle(b).fontSize, fsSm: ref }; });
    console.log(`RNF-441 bureau ${JSON.stringify(m)}`);
    expect(m, "bouton présent au bureau").not.toBeNull();
    expect(m.knopf, "bureau : taille du bouton = var(--fs-sm)").toBe(m.fsSm);
    expect(m.knopf, "bureau : 24px (relevé de reste-non-fait)").toBe("24px");
    expect(W.fremd, "aucune requête hors de la machine").toEqual([]);
  }, 600000);
});
