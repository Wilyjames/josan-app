// ============================================================
//  V2-TERRAIN dans Chromium (plan 1217, fenêtre V2-TERRAIN, 18.12) — les VRAIS composants, clé concept:v2_ecran_terrain_1217 AN,
//  390 et 768, clair et sombre, avec les vrais gestes :
//   ① Mitarbeiter (copie) : trois Meldungen, une phrase et un bouton chacune, pas de motif d'autrui ; le bouton de la copie dit
//     ce qu'il ferait (aucune navigation, aucune écriture) ;
//   ② hors ligne simulé (context.setOffline) : « Offline » en texte, la liste reste ; retour en ligne : le bandeau part ;
//   ③ états 10.7 : source non lue → « Erneut prüfen » appelle la relecture ; réponse locale → « Wartet auf Senden » en tête ;
//   ④ Leitung : cartes du jour sous 48rem (le plus grave d'abord, même id que la Lage), cachées à 768 ; « Schichten prüfen »
//     → onGehZu({ view: "unbest" }) ; « In der Lage » déplie le bloc du même id ;
//   ⑤ cibles ≥ 2.75rem (une main), aucune requête réseau, aucune erreur, pas de défilement en largeur, focus visible.
//  Captures : seulement si V2_CAPTURES=<dossier>. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h, Fragment } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2TerrainMa, TerrainMaKarte } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { v2TerrainLeitungDazu } from "src/modules/v2/ansicht/terrain/V2TerrainLeitung.jsx";
import { maSicht } from "src/modules/v2/ansicht/terrain/maModell.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
const KARTE = { "concept:v2_ecran_terrain_1217": "an", "concept:v2_ecran_lage_1217": "an" };
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
const mount = (el) => { const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w); window.__root.render(el); };
window.__ma = () => mount(h(V2TerrainMa, { q: null, name: "MA-T", zeit: new Date() }));
window.__erneut = 0;
window.__zustand = (art) => mount(h(TerrainMaKarte, { sicht: art === "ungelesen" ? maSicht({ gelesen: false, standMs: Date.now() })
  : maSicht({ lokal: true, schichten: [{ id: "x", datum: "2026-12-30", uhrzeit: "07:00", baustelle: "Baustelle A", status: "offen", beginnMs: Date.now() + 864e5, ziel: { weekTag: "w52", block: 2, tag: 1 } }] }),
  onErneut: () => { window.__erneut += 1; }, onZiel: (z) => { window.__ziel = z; } }));
window.__geh = [];
window.__leitung = () => mount(h(Fragment, null, v2TerrainLeitungDazu(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: (z) => window.__geh.push(z) }), { onGehZu: (z) => window.__geh.push(z), ort: "lage" })));
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen; page.ctx = ctx;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
const zielHoehe = () => [...document.querySelectorAll(".v2t button")].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect().height / parseFloat(getComputedStyle(document.documentElement).fontSize));
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}

describe("V2-TERRAIN dans Chromium (clé AN)", () => {
  for (const breite of [390, 768]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Terrain · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // ① Mitarbeiter, copie
      await page.evaluate(() => window.__ma());
      const M = '[data-anker="v2.terrain.ma"]';
      await page.locator(`${M} [data-meldung]`).first().waitFor();
      const arten = await page.locator(`${M} [data-meldung]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-art")));
      expect(arten, wo).toEqual(["geaendert", "offen", "uhrzeit"]);
      for (const li of await page.locator(`${M} [data-meldung]`).all()) expect(await li.locator("button").count(), wo).toBe(1);
      const text = await page.locator(M).innerText();
      expect(text).toContain("Was sich für dich geändert hat");
      expect(text).toContain("Treffpunkt Tor 2 → Tor 5");
      expect(text).toMatch(/alle Daten erfunden/);
      expect(text).not.toMatch(/krank|Urlaub|€|\d\s?h\b/);
      expect(await page.evaluate(zielHoehe), `${wo} : cibles ≥ 2.75rem`).toSatisfy((l) => l.length > 0 && l.every((x) => x >= 2.74));
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `terrain-ma-${wo}`);
      await page.locator(`${M} [data-meldung="k-1"] button`).click();
      await page.locator(`${M} [data-meldung="k-1"] [role=note]`).waitFor();
      // ② hors ligne simulé
      await page.ctx.setOffline(true);
      await page.locator(`${M} [data-v2t-offline]`).waitFor();
      expect(await page.locator(`${M}[data-online="nein"] [data-meldung]`).count(), `${wo} : la liste reste hors ligne`).toBe(3);
      expect(await page.locator(`${M} [data-v2t-offline]`).innerText()).toMatch(/Offline/);
      await knipsen(page, `terrain-ma-offline-${wo}`);
      await page.ctx.setOffline(false);
      await page.locator(`${M}[data-online="ja"]`).waitFor();
      expect(await page.locator(`${M} [data-v2t-offline]`).count()).toBe(0);
      // ③ états 10.7
      await page.evaluate(() => window.__zustand("ungelesen"));
      await page.locator(`${M}[data-zustand="nicht_gelesen"]`).waitFor();
      expect(await page.locator(M).innerText()).toContain("noch nicht vollständig geprüft");
      expect(await page.locator(M).innerText()).not.toContain("Keine Änderung");
      await page.locator('[data-geste="v2t-erneut"]').click();
      expect(await page.evaluate(() => window.__erneut)).toBe(1);
      await knipsen(page, `terrain-ma-ungelesen-${wo}`);
      await page.evaluate(() => window.__zustand("lokal"));
      await page.locator(`${M} [data-meldung="lokal"]`).waitFor();
      expect(await page.locator(`${M} [data-meldung]`).first().getAttribute("data-art")).toBe("lokal");
      expect(await page.locator(`${M} [data-meldung="lokal"]`).innerText()).toMatch(/Wartet auf Senden/i);
      expect(await page.locator(`${M} [data-meldung="lokal"] button`).count()).toBe(0);
      await page.locator(`${M} [data-meldung="x"] button`).click();
      expect(await page.evaluate(() => window.__ziel)).toEqual({ weekTag: "w52", block: 2, tag: 1 });
      await knipsen(page, `terrain-ma-lokal-${wo}`);
      // ④ Leitung
      await page.evaluate(() => window.__leitung());
      const L = '[data-anker="v2.terrain.leitung"]';
      await page.locator(L).waitFor({ state: "attached" });
      const sichtbar = await page.locator(L).isVisible();
      expect(sichtbar, `${wo} : cartes au téléphone seulement`).toBe(breite < 768);
      if (sichtbar) {
        const zustaende = await page.locator(`${L} [data-verdikt-karte]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-zustand")));
        expect(zustaende).toEqual(["nicht_moeglich", "zu_bestaetigen"]);
        const ids = await page.locator(`${L} [data-verdikt-karte]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt-karte")));
        const lageIds = await page.locator('[data-anker="v2.lage.kopf"] [data-verdikt]').evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt")));
        expect(ids.slice().sort(), `${wo} : même id que la Lage`).toEqual(lageIds.slice().sort());
        expect(await page.evaluate(zielHoehe)).toSatisfy((l) => l.every((x) => x >= 2.74));
        expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
        await knipsen(page, `terrain-leitung-${wo}`);
        await page.locator(`${L} [data-verdikt-karte="${ids[0]}"] [data-geste="v2-schichten-pruefen"]`).click();
        expect(await page.evaluate(() => window.__geh)).toEqual([{ view: "unbest", anker: null }]);
        expect(await page.locator('[data-anker="v2.lage.kopf"] details[data-v2-verdikte]').evaluate((d) => d.open)).toBe(false);
        await page.locator(`${L} [data-verdikt-karte="${ids[0]}"] [data-geste="v2t-zum-verdikt"]`).click();
        expect(await page.locator('[data-anker="v2.lage.kopf"] details[data-v2-verdikte]').evaluate((d) => d.open), `${wo} : « In der Lage » déplie`).toBe(true);
        // ⑤ focus visible
        await page.locator(`${L} [data-geste="v2-schichten-pruefen"]`).first().focus();
        await page.keyboard.press("Tab");
        const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none"; });
        expect(ring, `${wo} : focus visible`).toBe(true);
      } else await knipsen(page, `terrain-leitung-${wo}`);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.ctx.close();
    }, 240000);
  }
});
