// ============================================================
//  MOBIL-A (30.11.2026) · P3 — le « ☺ » des réactions (.rk-plus) au doigt.
//  L'ordre de la propriétaire : « toute l'app doit pouvoir être utilisable sur un iPhone et Android ».
//  ROUGE sur la base : .rk-plus n'apparaissait qu'au survol (@media (hover:hover), styles/baustellenChat.js) — au doigt,
//  aucune façon de réagir à un message. VERT avec styles/mobilA.js : visible sans survol, zone touchée de 44 px.
//  Au bureau (souris), rien ne change : il reste caché hors survol.
//  La feuille VRAIE de l'app (styles.js, css) ; la rangée telle que Reaktionen.jsx la rend.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { TREFFER } from "./_app.js";

const DOM = `<div class="shell"><main class="main"><div class="content"><div class="bub" style="margin:40px 20px;padding:12px">Nachricht
  <div class="rk-zeile"><button type="button" class="rk-plus no-print" aria-label="Reagieren" data-anker="chat.reaktion.plus">☺</button></div></div></div></main></div>`;
let c;
beforeAll(async () => { c = await chromiumOeffnen(); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function messen(doigt) {
  const ctx = await c.browser.newContext({ viewport: { width: 390, height: 700 }, hasTouch: doigt, isMobile: doigt });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${DOM}</body></html>`);
  const m = await page.evaluate((T) => { const TREFFER = eval(T); const b = document.querySelector(".rk-plus");
    return { hoverNone: matchMedia("(hover:none)").matches, display: getComputedStyle(b).display, ziel: b.checkVisibility() ? TREFFER(b, 44).seite : 0 }; }, `(${TREFFER.toString()})`);
  await ctx.close();
  return m;
}

describe("MOBIL-A · P3 · « ☺ » des réactions", () => {
  it("au doigt : visible, et touchable sur 44 px", async () => {
    if (!c.browser) return;
    const m = await messen(true);
    expect(m.hoverNone, "témoin : l'appareil n'a pas de survol").toBe(true);
    expect(m.display, "« ☺ » caché au doigt").not.toBe("none");
    expect(m.ziel).toBeGreaterThanOrEqual(44);
  }, 120000);
  it("à la souris : caché hors survol, comme avant", async () => {
    if (!c.browser) return;
    const m = await messen(false);
    expect(m.hoverNone).toBe(false);
    expect(m.display).toBe("none");
  }, 120000);
});
