// REVUE navigation 1111 · 3 — mod-navigation 4 a mis la liste des raccourcis
// dans `.modal-b` ; son banc lisait le balisage et une regex de la feuille.
// Celui-ci MESURE dans Chromium, avec la feuille de la maison, à 360 px :
// touches et phrase du bas à au moins 12 px des bords du dialogue, rien de
// rogné, pas de défilement latéral. Rouge avant 034aa73a48 (0 px), vert après.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import Tastenblatt from "../../modules/navigation/Tastenblatt.jsx";
import { css } from "../../styles.js";

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

describe("la feuille des raccourcis, mesurée", () => {
  for (const breite of [360, 1280]) {
    it(`à ${breite} px : le contenu garde son air dans le dialogue`, async () => {
      const allow = ["lage", "plan", "assistent", "entscheidungen", "datencenter", "material"];
      const html = renderToStaticMarkup(h(Tastenblatt, { allow, onClose() {} }));
      const p = await browser.newPage({ viewport: { width: breite, height: 640 } });
      try {
        await p.setContent(`<!doctype html><html><head><style>${css}</style></head><body><div class="shell">${html}</div></body></html>`);
        const m = await p.evaluate(() => {
          const r = (s) => document.querySelector(s).getBoundingClientRect();
          const d = r(".tasten-blatt"), l = r(".tasten-liste"), t = r(".tasten-hinweis");
          return { links: Math.min(l.left, t.left) - d.left, rechts: d.right - Math.max(l.right, t.right), sw: document.documentElement.scrollWidth };
        });
        expect(m.links).toBeGreaterThanOrEqual(12);
        expect(m.rechts).toBeGreaterThanOrEqual(12);
        expect(m.sw).toBeLessThanOrEqual(breite);
      } finally { await p.close(); }
    }, 30000);
  }
});
