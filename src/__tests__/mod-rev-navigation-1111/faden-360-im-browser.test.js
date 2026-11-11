// REVUE navigation 1111 · 2 — le banc de l'audit (mod-navigation 5) lisait le
// BALISAGE (styles en ligne présents) ; celui-ci MESURE au vrai navigateur, avec
// la vraie feuille de la maison, qu'à 360 px l'étoile et « Link kopieren »
// restent entiers dans l'écran et que la page ne défile pas de côté.
// Rouge avant 4b2283d362 (🔗 finissait à 361 px pour « LN 4711 »), vert après.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import NavFaden from "../../modules/navigation/NavFaden.jsx";
import { css } from "../../styles.js";
import { fadenBauen } from "../../lib/navigation/faden.js";

const NAV = [["PLANUNG", [["plan", "Wochenplan", null], ["ln", "Leistungsnachweise", null]]],
  ["VERWALTUNG", [["stamm", "Stammdaten-Mitarbeiterverwaltung-und-Qualifikationsnachweise", null]]]];
const FAELLE = [
  { view: "ln", sache: { art: "ln", text: "LN 4711" } },
  { view: "plan", woche: "KW 43", sache: { art: "ma", text: "Anna-Katharina Beispielhafte-Langname" } },
  { view: "stamm", sache: { art: "ma", text: "Zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz" } },
];
let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function messen(o, breite) {
  const html = renderToStaticMarkup(h(NavFaden, { teile: fadenBauen({ navg: NAV, ...o }), onTeil() {}, onLink() {}, onFavorit() {} }));
  const p = await browser.newPage({ viewport: { width: breite, height: 700 } });
  try {
    await p.setContent(`<!doctype html><html><head><style>${css}</style></head><body><div class="shell"><div class="main">${html}</div></div></body></html>`);
    return await p.evaluate(() => {
      const box = (s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, b: r.width }; };
      return { stern: box('[data-anker="nav.favorit"]'), link: box('[data-anker="nav.link-kopieren"]'), sw: document.documentElement.scrollWidth };
    });
  } finally { await p.close(); }
}

describe("le fil d'Ariane à 360 px, mesuré", () => {
  for (const o of FAELLE) {
    it(`${o.view} / ${o.sache.text.slice(0, 12)} : ★ et 🔗 entiers dans l'écran, sans défilement latéral`, async () => {
      const m = await messen(o, 360);
      expect(m.sw).toBeLessThanOrEqual(360);
      for (const k of [m.stern, m.link]) { expect(k.l).toBeGreaterThanOrEqual(0); expect(k.r).toBeLessThanOrEqual(360); expect(k.b).toBeGreaterThanOrEqual(44); }
    }, 30000);
  }
  it("au bureau (1280 px) rien ne déborde non plus", async () => {
    for (const o of FAELLE) { const m = await messen(o, 1280); expect(m.sw).toBeLessThanOrEqual(1280); expect(m.link.r).toBeLessThanOrEqual(1280); }
  }, 30000);
});
