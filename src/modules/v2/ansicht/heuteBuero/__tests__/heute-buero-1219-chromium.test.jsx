// ============================================================
//  K-HEUTE-BUERO (D9) — banc Chromium de concept:v2_heute_buero_1219 : sous AN (+ echte AN), l'accueil Lage gagne UNE ligne
//  (« Josan: … »). À 390 et 1280 : la ligne est visible, entière (rien de coupé), dans la largeur de l'écran, et la page ne
//  devient pas plus large qu'en AUS. AUS : aucune ligne. Rendu serveur (renderToStaticMarkup) + CSS de l'accueil ; réseau coupé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../../../../lib/rechteSpeicher.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import Lage from "../../../../smart/components/Lage.jsx";
import { lageFuer } from "../../../../../lib/smart/lage.js";
import { STARTSEITE_REAL_CSS } from "../../../../../styles/startseiteReal.js";
import { V2_HEUTE_BUERO } from "../schalter.js";
import { HEUTE_BUERO_PROFILE } from "../zaehlen.js";
import { JETZT, STAND, ERWARTET_SCHICHTEN, ERWARTET_ANTRAEGE } from "./_bank.js";

const AN = { [V2_HEUTE_BUERO]: "an", "concept:v2_echte_daten_1217": "an" };
const welt = { jetzt: "2026-12-16T10:00:00", problemSchichten: [], lnFehlt: [], schichtUnbestaetigt: [] };
const html = (drole) => {
  akteurLeserSetzen(() => ({ name: "Bank", drole }));
  const r = DROLE_ZU_ROLLE[drole];
  setRechteZeilen([{ rolle: r, permission: "ansicht.plan" }, { rolle: r, permission: "ansicht.antr" }]);
  return renderToStaticMarkup(createElement(Lage, { lage: lageFuer(drole, welt, { jetzt: "2026-12-16T10:00:00", erlaubt: ["lage", "plan"] }), drole, name: "Bank Muster", jetzt: "2026-12-16T10:00:00" }));
};
let browser = null;
beforeAll(async () => {
  const { chromium } = await import("playwright");
  browser = await chromium.launch({ args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });
afterEach(() => { _readFromFuerBank(null); _appStandLeeren(); akteurLeserSetzen(null); setRechteZeilen(null); vi.useRealTimers(); });

async function messen(inhalt, breite) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1 });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}${STARTSEITE_REAL_CSS}</style></head><body><main>${inhalt}</main></body></html>`);
  const m = await page.evaluate(() => {
    const p = document.querySelector('[data-anker="lage.heute.buero"]');
    const r = p ? p.getBoundingClientRect() : null;
    return { da: !!p, text: p ? p.innerText : null, links: r ? r.left : null, rechts: r ? r.right : null, hoch: r ? r.height : null, breitP: r ? r.width : null,
      geschnitten: p ? p.scrollWidth > p.clientWidth + 1 : null, seite: document.documentElement.scrollWidth, sicht: window.innerWidth };
  });
  await ctx.close();
  return m;
}

describe("Chromium 390 et 1280 : la ligne de Josan tient dans l'écran", () => {
  for (const breite of [390, 1280]) for (const p of HEUTE_BUERO_PROFILE) it(`${p} · ${breite}`, async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
    _readFromFuerBank({}); appStandMelden(STAND(), { an: () => true });
    const aus = await messen(html(p), breite);
    expect(aus.da).toBe(false);
    _readFromFuerBank(AN); appStandMelden(STAND(), { an: () => true });
    const an = await messen(html(p), breite);
    expect(an.da).toBe(true);
    expect(an.text.replace(/\s+/g, " ").trim()).toBe(`Josan: ${ERWARTET_SCHICHTEN} Schichten heute offen · ${ERWARTET_ANTRAEGE} Anträge warten`);
    expect(an.hoch).toBeGreaterThan(0); expect(an.breitP).toBeGreaterThan(0);
    expect(an.links).toBeGreaterThanOrEqual(0); expect(an.rechts).toBeLessThanOrEqual(an.sicht);
    expect(an.geschnitten).toBe(false);
    expect(an.seite).toBeLessThanOrEqual(Math.max(aus.seite, an.sicht));   // la page ne s'élargit pas
  }, 60000);
});
