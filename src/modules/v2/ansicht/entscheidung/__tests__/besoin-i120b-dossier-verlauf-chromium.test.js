// BESOIN I120b n° 03 (compte 2, 19.12.2026) dans Chromium — l'écran A2 avec la clé concept:v2_audit_14_15_1219 AN : après
// « Quellen neu prüfen », le dossier ouvert montre ses versions (« Erinnern: Version 1 ») et « Konflikt: nicht gemessen »,
// lecture seule (aucun ordre posé). 390 et 1280 ; fuseau du banc ; réseau coupé : 0 requête, 0 erreur, pas de défilement en
// largeur, pas de <select>, aucun montant. Serveur simulé dans la page. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { VERNETZUNG_SCHALTER } from "src/lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "src/lib/vernetzung/leser.js";
import { gesteRegistrieren, gestenAlle } from "src/lib/vernetzung/gesten.js";
import { stufeHandeln, neinSagen } from "src/lib/vernetzung/ausfuehren.js";
import { EntscheidungAnlegen } from "src/modules/v2/ansicht/entscheidung/EntscheidungAnlegen.jsx";
const K = { "concept:v2_entscheidung_anlegen_1219": "an", "concept:v2_dossier_1218": "an", "v2audit:g7_vorpruefung_1218": "an", "fix:v2_dossier_zwei_tabs_1218": "an", "concept:v2_audit_14_15_1219": "an" };
_readFromFuerBank(K); schalterLeserSetzen(() => K);
const karte = (k) => K[k] === "an";
vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
gesteRegistrieren({ id: "e.erinnern", ablauf: "D9.e.zeuge", text: "Erinnerung an die Baustelle senden", entwurf: () => ({ tage: 3 }), ausfuehren: async () => ({}) });
const auftraege = []; const dossiers = new Map(); window.__auftraege = auftraege;
const porten = {
  anlegen: async (a) => { const z = { id: "auftrag-" + (auftraege.length + 1), schluessel: a.p_schluessel, geste: a.p_geste, stufe: a.p_stufe, status: "wartet_ja" }; auftraege.push(z); return z; },
  nein: async ({ p_id }) => ({ id: p_id, status: "abgelehnt" }),
};
const rpc = async (name, a) => {
  if (name === "zwilling_entscheidung_speichern") { if (!dossiers.has(a.p_id)) dossiers.set(a.p_id, { id: a.p_id, objekt: a.p_objekt, diagnose: a.p_diagnose, optionen: a.p_optionen, phase: "gespeichert" }); return dossiers.get(a.p_id); }
  if (name === "zwilling_entscheidungen_lesen") return [...dossiers.values()];
  const d = dossiers.get(a.p_id);
  if (name === "zwilling_entscheidung_vorpruefen") return { gueltig: true, geaendert: [], nicht_gelesen: [], ohne_quellen: false };
  if (name === "zwilling_entscheidung_reservieren") return d.phase === "gespeichert" ? { id: d.id } : { fehler: true, code: "40001" };
  if (name === "zwilling_entscheidung_entscheiden") { d.phase = "entschieden"; return d; }
  return { fehler: true, code: "42883" };
};
const dienste = { rpc, gesten: () => gestenAlle(), lesung: async () => ({ stand: [{ quelle: "Wochenplan", stand: "gelesen", version: "v1" }] }),
  handeln: (x) => stufeHandeln(x, { ablauf: { "D9.e.zeuge": 3 } }, porten), nein: (x, g) => neinSagen(x, g, porten), jetzt: () => Date.UTC(2026, 11, 19, 9, 30) };
createRoot(document.getElementById("wurzel")).render(h(EntscheidungAnlegen, { dienste, karte }));
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("I120b · A2 + Verlauf/Konflikt (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, timezoneId: process.env.TZ || "UTC" });
    const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    const A = '[data-anker="v2-entscheidung-anlegen"]';
    await page.locator(`${A} [data-feld="objekt"]`).waitFor();
    expect(await page.locator(`${A} select`).count()).toBe(0);
    await page.locator(`${A} [data-feld="objekt"]`).fill("Baustelle B-7: Fahrer fehlt am Montag");
    await page.locator(`${A} [data-feld="option-0"]`).fill("Erinnern");
    await page.locator(`${A} [data-option="0"] [data-geste-wahl="e.erinnern"]`).click();
    expect(await page.locator(`${A} [data-option="0"] [data-geste-wahl="e.erinnern"]`).getAttribute("aria-pressed")).toBe("true");
    await page.locator(`${A} [data-feld="option-1"]`).fill("Abwarten");
    await page.locator(`${A} [data-v2a="speichern"]`).click();
    await page.getByText("Dossier gespeichert.").waitFor();
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    await page.locator(`${A} [data-v2a="pruefen"]`).click();
    await page.getByText("Quellen unverändert.").waitFor();
    const V = page.locator(`${A} [data-v2a="verlauf"]`);
    expect(await V.count()).toBe(1);
    const t = await V.innerText();
    expect(t).toContain("Erinnern: Version 1"); expect(t).toContain("Abwarten: Version 1"); expect(t).toContain("Konflikt: nicht gemessen");
    expect(t).not.toMatch(/€|Kein Konflikt/);
    expect(await V.isVisible()).toBe(true);
    const box = await V.boundingBox(); expect(box.x + box.width).toBeLessThanOrEqual(breite);
    expect(await page.evaluate(() => window.__auftraege.length)).toBe(0);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 60000);
});
