// ============================================================
//  I13 C2-ZWILLING-GRAPHE dans Chromium (compte 2, 19.12.2026) — concept 10.3 (l. 781), clé concept:v2_zwilling_graphe_1219 AN,
//  390 (téléphone) et 1280 (bureau) × clair et sombre, gestes réels :
//   ① bureau : le graphe s'ouvre seul ; Tab atteint CHAQUE nœud dans l'ordre du dessin ; Entrée choisit un nœud → aria-pressed,
//      le panneau aria-live annonce sa prochaine conséquence ; un voisin choisi développe le chemin ; Graph | Liste bascule ;
//   ② téléphone : semaine trop chargée (> 10 nœuds) → la LISTE d'abord ; bascule vers le graphe ; nœuds et boutons ≥ 2,75rem ;
//   ③ contrastes AA (texte des nœuds sur leur fond ≥ 4,5:1, bascule pressée ≥ 4,5:1) ; pas de défilement de la page en
//      largeur ; 0 requête, 0 erreur ; même SVG d'un chargement à l'autre (déterministe).
//  Captures : seulement si V2_CAPTURES=<dossier>. Semaine INVENTÉE (anschluss/__tests__/_echtWelt.js).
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
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { _readFromFuerBank } from "src/data/backendFlag.js";   // d'abord, comme le banc d2 : l'ordre d'initialisation de lib/storage.js
import "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
import { KarteEcht } from "src/modules/v2/ansicht/zwilling/ReelModi.jsx";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
const KARTE = { "concept:v2_zwilling_reel_1219": "an", "concept:v2_zwilling_graphe_1219": "an" };
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
const L = { profil: "chefin", gelesen: true, darf: { plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true } };
const s = echtStand();
s.sd = { ...s.sd, mitarbeiter: s.sd.mitarbeiter.map((m) => ({ ...m, wohnort: "Geheimstadt", adresse: "Ringweg 3, 99999 Geheimstadt" })), baustellenAdr: { Nord: "Hauptstr. 1, 12345 Nordstadt" } };
s.unterkuenfte = [
  { id: "H1", name: "Haus Ost", baustelle: "Ost", adresse: "Am Hang 2, 12345 Nordstadt", entfernungKm: 12.5, status: "Aktiv", belegungen: [] },
  { id: "H2", name: "Haus West", baustelle: "West", adresse: "", status: "Aktiv", belegungen: [] } ];
window.__zeigen = () => { const el = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(el);
  window.__root.render(h("section", { className: "v2e" }, h(KarteEcht, { stand: s, heute: "2026-12-15", leser: L }))); };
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
  await page.addStyleTag({ content: (await import("../stil.js")).V2Z_CSS + (await import("../../stil.js")).V2E_CSS });
  page.fehler = fehler; page.anfragen = anfragen;
  await page.evaluate(() => window.__zeigen());
  await page.locator("[data-graph-schalter]").waitFor();
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}
/** Contraste WCAG entre la couleur de `vorne` (propriété) et celle de `hinten` (propriété), toutes deux calculées. */
function kontrast([sel1, prop1, sel2, prop2]) {
  const lum = (t) => {
    const m = String(t).match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/);
    if (!m) return null;
    const [r, g, b] = m.slice(1, 4).map((x) => { const v = +x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const a = lum(getComputedStyle(document.querySelector(sel1))[prop1]), b = lum(getComputedStyle(document.querySelector(sel2))[prop2]);
  if (a == null || b == null) return [getComputedStyle(document.querySelector(sel1))[prop1], getComputedStyle(document.querySelector(sel2))[prop2]];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe("I13 · le graphe de la Karte dans Chromium (concept 10.3)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`graphe et liste · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      const telefon = breite < 600;
      // ② au téléphone, la semaine d'essai (> 10 nœuds) s'ouvre en liste ; au bureau en graphe
      expect(await page.locator('[data-ansicht="liste"]').getAttribute("aria-pressed")).toBe(telefon ? "true" : "false");
      expect(await page.locator("[data-graph-svg]").count()).toBe(telefon ? 0 : 1);
      if (telefon) {
        expect(await page.locator("[data-ort]").count()).toBe(4);
        await knipsen(page, `graphe-liste-${wo}`);
        await page.locator('[data-ansicht="graph"]').click();
      }
      await page.locator("[data-graph-svg]").waitFor();
      expect(await page.locator('[data-ansicht="graph"]').getAttribute("aria-pressed")).toBe("true");
      const svg1 = await page.locator("[data-graph-svg]").evaluate((e) => e.outerHTML);
      // ① Tab atteint chaque nœud, dans l'ordre du dessin
      const ids = await page.locator("[data-knoten]").evaluateAll((els) => els.map((e) => e.getAttribute("data-knoten")));
      expect(ids.length).toBeGreaterThan(10);
      await page.locator('[data-ansicht="liste"]').focus();
      const besucht = [];
      for (let i = 0; i < ids.length + 1 && besucht.length < ids.length; i++) {
        await page.keyboard.press("Tab");
        const id = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-knoten"));
        if (id) besucht.push(id);
      }
      expect(besucht).toEqual(ids);
      // Entrée sur le dernier nœud visité (une ressource) : choisi, annonce de sa conséquence dans le panneau aria-live
      await page.keyboard.press("Enter");
      const gewaehlt = ids[ids.length - 1];
      expect(await page.locator(`[data-knoten="${gewaehlt}"]`).getAttribute("aria-pressed")).toBe("true");
      expect(await page.locator("[data-graph-fokus]").getAttribute("aria-live")).toBe("polite");
      expect(await page.locator("[data-graph-fokus]").getAttribute("data-graph-fokus")).toBe(gewaehlt);
      expect(await page.locator("[data-graph-fokus] [data-folge]").innerText()).toMatch(/^Nächste Folge: \S/);
      expect(await page.locator(`[data-knoten="${gewaehlt}"]`).getAttribute("aria-label")).toContain("Nächste Folge:");
      // un voisin choisi développe le chemin
      const nachbar = await page.locator("[data-nachbar]").first().getAttribute("data-nachbar");
      await page.locator("[data-nachbar]").first().click();
      expect(await page.locator("[data-graph-fokus]").getAttribute("data-graph-fokus")).toBe(nachbar);
      // ② cibles ≥ 2,75rem (44 css) au téléphone comme au bureau
      const hoehen = await page.locator("[data-knoten] rect").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
      expect(Math.min(...hoehen), `${wo} : nœud`).toBeGreaterThanOrEqual(44);
      const knoepfe = await page.locator("[data-graph-schalter] button, [data-nachbar]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
      expect(Math.min(...knoepfe), `${wo} : boutons`).toBeGreaterThanOrEqual(44);
      // ③ contrastes AA
      const k1 = await page.evaluate(kontrast, ["[data-knoten] .v2g-name", "fill", "[data-knoten] rect", "fill"]);
      const k2 = await page.evaluate(kontrast, ["[data-knoten] .v2g-unter", "fill", "[data-knoten] rect", "fill"]);
      const k3 = await page.evaluate(kontrast, ['[data-ansicht="graph"]', "color", '[data-ansicht="graph"]', "backgroundColor"]);
      for (const [n, k] of [["nom", k1], ["état", k2], ["bascule", k3]]) expect(k, `${wo} : contraste ${n}`).toBeGreaterThanOrEqual(4.5);
      expect(await page.evaluate(breitOk), `${wo} : page en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `graphe-${wo}`);
      // aucune ville de Mitarbeiter
      expect(await page.locator("#wurzel").innerHTML()).not.toMatch(/Geheimstadt|Ringweg|99999/);
      // bascule vers la liste puis retour : même dessin (déterministe)
      await page.locator('[data-ansicht="liste"]').click();
      expect(await page.locator("[data-graph-svg]").count()).toBe(0);
      expect(await page.locator("[data-ort]").count()).toBe(4);
      await page.evaluate(() => window.__zeigen());
      if (telefon) await page.locator('[data-ansicht="graph"]').click();
      await page.locator("[data-graph-svg]").waitFor();
      expect(await page.locator("[data-graph-svg]").evaluate((e) => e.outerHTML)).toBe(svg1);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
