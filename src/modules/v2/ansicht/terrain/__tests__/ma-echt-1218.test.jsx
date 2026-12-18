// ============================================================
//  V2-TERRAIN · MaEcht (18.12, V2 RECETTE-AN + QUELLEN) — concept:v2_ecran_terrain_1217 ET concept:v2_echte_daten_1217
//  AN ensemble faisaient planter « Heute » du Mitarbeiter : MaEcht passait à la carte l'enveloppe de datenWahl
//  ({ daten, echt, grund }) au lieu de `.daten` → `sicht.meldungen` indéfini → TypeError « reading 'length' ».
//  ① les deux clés AN, profil Mitarbeiter : le rendu ne jette pas ; source pas encore lue → « Noch nicht geprüft ».
//  ② garde de la carte : une `sicht` sans `meldungen` se dit « nicht gelesen », jamais un plantage.
//  ③ AUS (les deux absentes, ou une seule) : l'élément de l'hôte, le MÊME objet / la copie d'avant.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_TERRAIN } from "../schalter.js";
import { V2_ECHTE_DATEN } from "../../../anschluss/schalter.js";
import { TerrainMaKarte, v2TerrainHeld } from "../V2TerrainMa.jsx";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const HOST = h("div", { "data-host": "" }, "Heute");
const P = { q: { data: { weeks: [] } }, name: "Testperson A", meId: "ma-test-a", zeit: new Date("2026-12-18T08:00:00Z"), profil: "mitarbeiter" };
const mitQuery = (el) => h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, el);

describe("① les deux clés AN, profil Mitarbeiter", () => {
  it("le rendu de Heute ne jette pas ; source pas lue → « Noch nicht geprüft », pas de copie inventée", () => {
    karte({ [V2_ECRAN_TERRAIN]: "an", [V2_ECHTE_DATEN]: "an" });
    let html = null; let fehler = null;
    try { html = r(mitQuery(v2TerrainHeld(HOST, P))); } catch (e) { fehler = e; }
    expect(fehler && String(fehler.message), "Heute plante").toBe(null);
    expect(html).toContain('data-host=""');
    expect(html).toContain('data-anker="v2.terrain.ma"');
    expect(html).toContain("Noch nicht geprüft");
    expect(html).not.toContain("Testdaten");
  });
});

describe("② la carte : une sicht sans meldungen ne plante pas", () => {
  it("sans `meldungen` → « Noch nicht geprüft » (nicht gelesen), aucun « 0 »", () => {
    for (const sicht of [{ online: true }, { online: true, zustand: "ok", meldungen: null }, { online: true, daten: {}, echt: true, grund: null }]) {
      const html = r(h(TerrainMaKarte, { sicht }));
      expect(html).toContain('data-zustand="nicht_gelesen"');
      expect(html).toContain("Noch nicht geprüft");
    }
  });
});

describe("③ AUS", () => {
  it("les deux absentes, ou terrain seul absent : l'élément de l'hôte, le même objet", () => {
    for (const k of [{}, { [V2_ECHTE_DATEN]: "an" }]) { karte(k); expect(v2TerrainHeld(HOST, P)).toBe(HOST); }
  });
  it("terrain AN, données réelles AUS : la copie d'avant, rendu sans erreur", () => {
    karte({ [V2_ECRAN_TERRAIN]: "an" });
    const html = r(mitQuery(v2TerrainHeld(HOST, P)));
    expect(html).toContain('data-anker="v2.terrain.ma"');
  });
});
