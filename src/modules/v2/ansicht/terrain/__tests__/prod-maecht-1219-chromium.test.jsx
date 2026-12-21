// ============================================================
//  C2-PROD-MAECHT (I150b, compte 2, 19.12.2026) — le plantage de « Heute » (Terrain MA) dans Chromium, sur le code de la PROD.
//  concept:v2_ecran_terrain_1217 ET concept:v2_echte_daten_1217 AN, profil Mitarbeiter (personne inventée), le VRAI montage
//  v2TerrainHeld(élément de l'hôte « Heute »). Attendu : aucune erreur de page, l'hôte et la carte V2 visibles.
//  Sans 37181e7807, MaEcht passe l'enveloppe de datenWahl ({ daten, echt, grund }) à la carte → « reading 'length' » →
//  React démonte tout : écran blanc. Contrôle : clés AUS, ou terrain seul → l'hôte tel quel, sans erreur.
//  Aucune requête réseau (toutes interrompues), aucune base, aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { v2TerrainHeld } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
window.__zeigen = (karte) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const host = h("div", { "data-host": "" }, "Heute");
  const p = { q: { data: { weeks: [] } }, name: "Testperson A", meId: "ma-test-a", zeit: new Date("2026-12-18T08:00:00Z"), profil: "mitarbeiter" };
  window.__root.render(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, v2TerrainHeld(host, p)));
};
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function zeige(karte) {
  const page = await c.seite(skript, { breite: 390, touch: true });
  await page.evaluate((k) => window.__zeigen(k), karte);
  await page.waitForTimeout(300);
  return { page, fehler: page.fehler, host: await page.locator("[data-host]").count(), karte: await page.locator('[data-anker="v2.terrain.ma"]').count(), html: await page.locator("#wurzel").innerHTML() };
}

describe("PROD-MAECHT · Heute du Mitarbeiter, Chromium, 390", () => {
  it("terrain + echte_daten AN : aucune erreur de page, l'hôte et la carte V2 restent à l'écran", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const r = await zeige({ "concept:v2_ecran_terrain_1217": "an", "concept:v2_echte_daten_1217": "an" });
    expect(r.fehler, "erreurs de page").toEqual([]);
    expect(r.html.length, "écran blanc").toBeGreaterThan(0);
    expect(r.host).toBe(1);
    expect(r.karte).toBe(1);
  });
  it("contrôle : clés AUS, ou terrain seul AN → l'hôte, aucune erreur", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    for (const k of [{}, { "concept:v2_echte_daten_1217": "an" }, { "concept:v2_ecran_terrain_1217": "an" }]) {
      const r = await zeige(k);
      expect(r.fehler, JSON.stringify(k)).toEqual([]);
      expect(r.host, JSON.stringify(k)).toBe(1);
    }
  });
});
