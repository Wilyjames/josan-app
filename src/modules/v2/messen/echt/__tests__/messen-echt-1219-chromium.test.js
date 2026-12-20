// K-MESSEN-ECHT dans Chromium — 390 / 1280 : la Geschäftsführung voit les indicateurs réels (Autopilot, Wirtschaft) après
// lecture, « Live gelesen » et ce qui manque ; lecture refusée → « nicht gelesen » ; 0 requête, 0 erreur, pas de défilement
// en largeur. DONNÉES INVENTÉES (réponse du serveur simulée, rpc injecté).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { NutzenAnsicht } from "src/modules/v2/ansicht/nutzen/V2Nutzen.jsx";
import { messenEchtDazu } from "src/modules/v2/messen/echt/MessenEcht.jsx";
import { messenLesen } from "src/modules/v2/messen/echt/lesen.js";
const K = { "concept:v2_ecran_nutzen_1219": "an", "concept:v2_messen_1219": "an", "concept:v2_messen_echt_1219": "an" };
schalterLeserSetzen(() => K);   // ALLUMAGE n°116 (20.12) : plus de backendFlag.js dans la scène — il tire lohnEntscheide1111.js (paie) dans le paquet, refusé par bank-wache ; la chaîne de l'écran lit la carte par schalterKarte seule
const A = { spur: [{ id: 1, am: "2026-12-14T08:00:00Z", art: "tausch_umgesetzt", profil: "dispo:einsatzleiter", anzahl: 1 }],
  register: [{ id: "e1", bereich: "fuhrpark", status: "Wirkung bestätigt", verantwortlich_profil: "fuhrpark", potenzial_kosten: 100, potenzial_erloes: 0, erreicht: 80, created_at: "2026-12-01T10:00:00Z" }],
  verlauf: [{ entscheidung_id: "e1", status: "Gemeldet", ts: "2026-12-10T10:00:00Z", mit_grund: false }] };
const ok = new URLSearchParams(location.hash.slice(1)).get("ok") === "1";
const lesen = () => messenLesen({ rpc: async () => (ok ? A : { fehler: true }) });
createRoot(document.getElementById("wurzel")).render(messenEchtDazu(h(NutzenAnsicht, {}), { lesen }));
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("K-MESSEN-ECHT · écran Nutzen (Chromium)", () => {
  for (const breite of [390, 1280]) for (const ok of [true, false]) it(`${breite} · ${ok ? "lu" : "non lu"}`, async () => {
    expect(c.browser, `Chromium absent : ${c.grund}`).toBeTruthy();
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600 });
    const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
    await page.evaluate((h) => { location.hash = h; }, ok ? "ok=1" : "ok=0");
    await page.addScriptTag({ content: skript });
    await page.locator(`[data-v2-messen-echt="${ok ? "gelesen" : "nicht-gelesen"}"]`).waitFor();
    const stand = (k) => page.locator(`[data-indikator="${k}"][data-stand]`).first().getAttribute("data-stand");
    expect(await stand("autopilot")).toBe(ok ? "teilweise" : "nicht gemessen");
    expect(await stand("wirtschaft")).toBe(ok ? "teilweise" : "nicht gemessen");
    expect(await stand("planstabilitaet")).toBe("nicht gemessen");
    const text = await page.locator("body").innerText();
    expect(text).toContain(ok ? "Autopilot-Spur: 1 automatische Einträge gelesen" : "Autopilot-Spur: nicht gelesen");
    await page.locator("[data-v2-messen-fehlt] summary").click();
    expect(await page.locator("[data-v2-messen-fehlt] li").count()).toBe(8);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 90000);
});
