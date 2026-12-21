// N4 · 13.12.2026 — ligne 130 (§ 6 « leçons rappelées quand la situation revient »), part Material
// (clé zwilling:material_lehren_1213). AUS : le formulaire « Ausgabe auf … » d'hier. AN : la carte « Aus der Erfahrung »
// de r36, même juge, pour le client du chantier lu dans le plan.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
vi.mock("react", async (orig) => { const r = await orig();
  return { ...r, useState: (i) => {
    if (i === null) { globalThis.__nul = (globalThis.__nul || 0) + 1; if (globalThis.__nul === 2 && globalThis.__modus) return [globalThis.__modus, () => {}]; }
    return [typeof i === "function" ? i() : i, () => {}];
  }, useEffect: () => {}, useLayoutEffect: () => {} }; });
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: () => ({ isSuccess: true, isError: false, data: globalThis.__lehren }),
  useQueryClient: () => ({ invalidateQueries: () => {}, setQueryData: () => {} }) }));
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { MATERIAL_LEHREN_SCHALTER, materialLehrenAn } = await import("../../modules/material/lehrenAmOrt.js");
const { default: MaterialBaustellen } = await import("../../modules/material/components/MaterialBaustellen.jsx");
const { kundeAusWochen } = await import("../../modules/zwillingRegler/r36/gedaechtnis.js");

const an = (x) => _readFromFuerBank(x ? { [MATERIAL_LEHREN_SCHALTER]: "an" } : {});
const LEHREN = [
  { id: "l1", bereich: "material", text: "Beim Kunden A immer zwei Reserveleuchten mitgeben.", geltung: { kunde: "Kunde A" }, stand: "offen", am: "2026-11-02", quelle: { verlaufIds: ["v1"] } },
  { id: "l2", bereich: "ln", text: "Beim Kunden B unterschreibt nur die Bauleitung.", geltung: { kunde: "Kunde B" }, stand: "offen", am: "2026-11-03", quelle: { verlaufIds: ["v2"] } },
];
const WEEKS = [{ monday: "2026-12-14", blocks: [{ titles: ["Bahnhof Nord"], days: [{ kunde: "Kunde A", uhrzeit: "07:00" }], pers: [] }] }];
const bau = () => { globalThis.__nul = 0; return renderToStaticMarkup(createElement(MaterialBaustellen, {
  mat: { inventar: [], bewegungen: [], rueckgaben: [], laedt: false }, inventar: [], bewegungen: [], rueckgaben: [], weeks: WEEKS,
  mitarbeiter: [], wer: "Probe", toast: () => {}, darfSchreiben: true, baustellen: ["Bahnhof Nord"], geplanteAuf: () => [] })); };
const ohneTags = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("130 · leçons rappelées à l'Ausgabe d'un chantier (Material)", () => {
  beforeEach(() => { an(false); globalThis.__modus = { bs: "Bahnhof Nord", art: "ausgabe" }; globalThis.__lehren = LEHREN; });
  it("clé : nom exact, AUS par défaut", () => {
    expect(MATERIAL_LEHREN_SCHALTER).toBe("zwilling:material_lehren_1213");
    expect(materialLehrenAn()).toBe(false);
    an(true); expect(materialLehrenAn()).toBe(true);
  });
  it("le client du chantier est lu dans le plan (pas d'invention)", () => {
    expect(kundeAusWochen(WEEKS, "Bahnhof Nord")).toBe("Kunde A");
  });
  it("AUS : le formulaire d'Ausgabe d'hier, aucune carte d'Erfahrung", () => {
    const h = bau();
    expect(h).toContain('data-anker="material-sammel-ausgabe-formular"');
    expect(h).not.toContain("zwilling.lehren");
  });
  it("AN : la leçon du client revient au moment de l'Ausgabe ; celle d'un autre client non", () => {
    an(true);
    const h = bau();
    expect(h).toContain('data-anker="material-sammel-ausgabe-formular"');
    expect(h).toContain('data-ort="material-ausgabe"');
    expect(ohneTags(h)).toContain("Reserveleuchten");
    expect(h).not.toContain("Bauleitung");
  });
  it("AN, magasin muet : on le dit, rien n'est supposé", () => {
    an(true); globalThis.__lehren = undefined;
    expect(bau()).toContain("Lektionen werden gelesen");
  });
  it("AN, sans formulaire ouvert : aucune carte (pas de situation)", () => {
    an(true); globalThis.__modus = null;
    expect(bau()).not.toContain("zwilling.lehren");
  });
  it("aucun second juge : l'hôte n'importe que la carte de r36 et sa clé", () => {
    const q = readFileSync(new URL("../../modules/material/components/MaterialBaustellen.jsx", import.meta.url), "utf8");
    expect(q).not.toMatch(/lib\/erfahrung|lehrenFuer|lehrenRepository/);
    expect(q).toContain('import LehrenNebenan from "../../zwillingRegler/r36/LehrenNebenan.jsx"');
  });
});
