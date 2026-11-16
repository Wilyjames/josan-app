// HOTFIX-TEAM-CSS-E (M1.t-dispoteam, 11.11.2026) — Team › Anträge : la pastille de type (.an-t, 24×24 à
// right/bottom -4 px) couvre le quart bas-droit de l'avatar et cache la 2ᵉ lettre des initiales.
// Correction : src/styles/team.js:1050-1051 REMPLACÉES (pastille 18×18 en débord, icône 11 px).
// BANC : vraies feuilles (css de styles.js + TEAM_CSS) dans Chromium, ligne relevée sur KommRubriken.jsx:123,
// aux trois tailles : la pastille ne recouvre aucun pixel du texte des initiales.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import { css } from "../../styles.js";
import { TEAM_CSS } from "../../styles/team.js";

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const zeile = (ini) => `<button class="row"><span class="an-av"><span class="av" data-av>${ini}</span><span class="an-t" style="--c:#b33"><svg viewBox="0 0 24 24"></svg></span></span><span class="body"><span class="nm">Urlaub</span></span></button>`;
const GROESSEN = [
  { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true },
  { viewport: { width: 1440, height: 900 } },
];

describe("HOTFIX-TEAM-CSS-E · Anträge : les initiales restent lisibles sous la pastille de type", () => {
  for (const g of GROESSEN) {
    it(`${g.viewport.width} : la pastille ne touche pas le texte des initiales`, async () => {
      const p = await browser.newPage(g);
      try {
        await p.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}${TEAM_CSS}</style></head><body><div class="teamapp"><div class="list">${zeile("MA")}${zeile("FN")}${zeile("DH")}</div></div></body></html>`);
        const ueber = await p.evaluate(() => [...document.querySelectorAll("[data-av]")].map((av) => {
          const r = document.createRange(); r.selectNodeContents(av); const t = r.getBoundingClientRect();
          const a = av.parentElement.querySelector(".an-t").getBoundingClientRect();
          const w = Math.max(0, Math.min(t.right, a.right) - Math.max(t.left, a.left));
          const h = Math.max(0, Math.min(t.bottom, a.bottom) - Math.max(t.top, a.top));
          return Math.round(w * h);
        }));
        expect(ueber.length).toBe(3);
        expect(Math.max(...ueber)).toBe(0);
      } finally { await p.close(); }
    }, 30000);
  }
});
