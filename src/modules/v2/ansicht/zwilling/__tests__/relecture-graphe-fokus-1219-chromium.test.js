// ============================================================
//  I24 C2-RELECTURE-C2-ECRANS (compte 2, 19.12.2026) — relecture indépendante du graphe (concept 10.3, l. 781 « l'utilisateur
//  développe les chemins utiles »). B-G2 ACCESSIBILITÉ : au CLAVIER, Entrée sur un bouton « voisin » du panneau le rend
//  central ; ce bouton disparaît alors de la liste des voisins (un nœud n'est pas son propre voisin) et le focus tombait
//  sur <body>. Corrigé dans GraphKarte.jsx (clé concept:v2_zwilling_graphe_1219) : le focus passe au nœud choisi dans le
//  graphe. Même scène que zwilling-graphe-1219-chromium (semaine INVENTÉE).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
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

const ZIEL = null;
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
describe("B-G2 · concept 10.3 · développer un chemin au clavier garde le focus", () => {
  for (const [breite, dunkel] of [[1280, false], [390, true]]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Entrée sur un voisin : le focus va au nœud choisi, jamais sur <body> · ${wo}`, async () => {
      expect(c.browser, c.grund).toBeTruthy();
      const page = await seite({ breite, dunkel });
      if (!(await page.locator("[data-graph-svg]").count())) await page.locator('[data-ansicht="graph"]').click();
      const nb = page.locator("[data-nachbar]").first();
      const id = await nb.getAttribute("data-nachbar");
      await nb.focus();
      await page.keyboard.press("Enter");
      expect(await page.locator("[data-graph]").getAttribute("data-fokus")).toBe(id);
      const wer = await page.evaluate(() => { const a = document.activeElement; return { tag: a && a.tagName, knoten: a && a.getAttribute("data-knoten") }; });
      expect(wer.tag, `${wo} : focus sur ${wer.tag}`).not.toBe("BODY");
      expect(wer.knoten).toBe(id);
      expect(page.fehler).toEqual([]); expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 120000);
  }
});
