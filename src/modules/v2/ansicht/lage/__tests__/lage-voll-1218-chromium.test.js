// ============================================================
//  V2 · LAGE COMPLÈTE dans Chromium (plan 1217, V2-TERRAIN LOT 3) — le vrai composant monté par V2LageKopf, clés AN,
//  390, 768, 1280, 1920 × clair, sombre, avec les vrais gestes :
//   ① trois modes (Prognose : 2 Einsätze ; Festgestellt : aucun ; Simulation : bandeau permanent, aucun bloqué) ;
//   ② choisir un Einsatz met à jour le volet SANS perdre la liste (grand écran : côte à côte) ;
//   ③ Umfang : une Baustelle, puis Unternehmen ; ④ 69 Std. : offene / überfällige Schichten, « Schichten prüfen » → onGehZu ;
//   ⑤ Varianten öffnen (Dossier 17.2) ; Experte ; ⑥ 0 requête, 0 erreur, pas de défilement en largeur, focus visible.
//  Captures : seulement si V2_CAPTURES=<dossier>. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
// (K-R3-B 20.12) scène sans src/data/backendFlag.js : il tire la paie (l.413), refusée par la garde native dd1995abb4 ; la clé passe par schalterLeserSetzen seule (aucun module de l'écran n'importe backendFlag)
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
const KARTE = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", "concept:v2_ecran_dossier_1217": "an" };
schalterLeserSetzen(() => KARTE);
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 96 }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
const EINS = [["a", "2026-12-14", 8, "A", false], ["b", "2026-12-14", 8, "B", true], ["c", "2026-12-15", 8, "A", false], ["d", "2026-12-16", 6, "B", false], ["e", "2026-12-17", 8, "A", true]]
  .map(([sid, iso, stunden, baustelle, ok]) => ({ sid, iso, stunden, baustelle, geplant: true, stufen: { 3: ok } }));
window.__geh = [];
window.__zeigen = () => { const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w);
  window.__root.render(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440, stand: KOPIE_STAND, kopf: null, quellen: {} },
    kette: KETTE, einsaetze: EINS, heute: "2026-12-16", onGehZu: (z) => window.__geh.push(z), dossierAn: true })); };
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}
const L = '[data-anker="v2.lage.voll"]';

describe("V2 · Lage complète dans Chromium (clés AN)", () => {
  for (const breite of [390, 768, 1280, 1920]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Lage · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen());
      await page.locator(`${L} [data-v2l-einsaetze]`).waitFor();
      expect(await page.locator(`${L} .v2e-satz`).innerText()).toBe("69 Std. noch zu klären");
      expect(await page.locator(`${L} [data-v2l-zaehler="blockiert"]`).innerText()).toBe("1");
      expect(await page.locator(`${L} [data-v2l-zaehler="fragil"]`).innerText()).toBe("1");
      expect(await page.locator(`${L} [data-glied]`).count()).toBe(7);
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `lage-voll-${wo}`);
      // ② volet : la sélection change le volet, la liste reste
      const ids = await page.locator(`${L} [data-geste="v2l-einsatz"]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt")));
      expect(ids.length).toBe(2);
      expect(await page.locator(`${L} [data-v2l-volet]`).getAttribute("data-v2l-volet")).toBe(ids[0]);
      await page.locator(`${L} [data-verdikt="${ids[1]}"]`).click();
      expect(await page.locator(`${L} [data-v2l-volet]`).getAttribute("data-v2l-volet")).toBe(ids[1]);
      expect(await page.locator(`${L} [data-geste="v2l-einsatz"]`).count(), `${wo} : la liste reste`).toBe(2);
      expect(await page.locator(`${L} [data-v2l-frist]`).innerText()).toBe("noch 4 Std. bis Schichtbeginn");
      if (breite >= 1280) {
        const [li, vo] = await Promise.all([page.locator(`${L} [data-v2l-einsaetze]`).boundingBox(), page.locator(`${L} [data-v2l-volet]`).boundingBox()]);
        expect(vo.x, `${wo} : volet à côté de la liste`).toBeGreaterThan(li.x + li.width - 1);
      }
      // ① modes
      await page.locator(`${L} [data-modus="festgestellt"][data-geste]`).click();
      expect(await page.locator(`${L} [data-geste="v2l-einsatz"]`).count()).toBe(0);
      await page.locator(`${L} [data-modus="simulation"][data-geste]`).click();
      await page.locator(`${L} [data-v2l-simulation]`).waitFor();
      expect(await page.locator(`${L} [data-v2l-zaehler="blockiert"]`).innerText()).toBe("0");
      await knipsen(page, `lage-voll-simulation-${wo}`);
      await page.locator(`${L} [data-modus="prognose"][data-geste]`).click();
      expect(await page.locator(`${L} [data-v2l-simulation]`).count()).toBe(0);
      // ③ Umfang
      await page.locator(`${L} .v2l-umfang summary`).click();
      await page.locator(`${L} [data-geste="v2l-umfang"]`, { hasText: "Baustelle B" }).click();
      expect(await page.locator(`${L} [data-geste="v2l-einsatz"]`).count()).toBe(1);
      await page.locator(`${L} .v2l-chip`, { hasText: "Unternehmen" }).click();
      expect(await page.locator(`${L} [data-geste="v2l-einsatz"]`).count()).toBe(2);
      // ④ 69 Std.
      expect(await page.locator(`${L} [data-v2l-faellig]`).innerText()).toBe("33,3 %");
      await page.locator(`${L} [data-geste="v2l-ueberfaellig"]`).click();
      expect(await page.locator(`${L} [data-v2l-liste69="ueberfaellig"] li`).count()).toBe(2);
      await page.locator(`${L} [data-geste="v2l-offen"]`).click();
      expect(await page.locator(`${L} [data-v2l-liste69="alle"] li`).count()).toBe(3);
      await page.locator(`${L} [data-geste="v2-schichten-pruefen"]`).click();
      expect(await page.evaluate(() => window.__geh)).toEqual([{ view: "unbest", anker: null }]);
      // ⑤ Varianten, Experte
      await page.locator(`${L} [data-geste="v2l-varianten"]`).click();
      await page.locator('[data-anker="v2.dossier.172"]').first().waitFor();
      await page.locator(`${L} [data-v2l-experte] summary`).click();
      expect(await page.locator(`${L} [data-v2l-experte]`).innerText()).toContain("Lohn wird nicht gelesen");
      await knipsen(page, `lage-voll-details-${wo}`);
      // ⑥ focus, largeur, réseau, erreurs
      await page.locator(`${L} [data-modus="prognose"][data-geste]`).focus();
      await page.keyboard.press("Tab");
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none"; });
      expect(ring, `${wo} : focus visible`).toBe(true);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
