// ============================================================
//  N1 (13.12.2026, lot réseau) — « OFFENE PUNKTE » (Braucht GF) : une lecture en panne n'affiche ni « 0 » ni
//  « Keine offenen Punkte » ; la tuile dit « – » et le message de panne reste. Lu et vide : « 0 », comme avant.
//  Les deux formes (clé tagesbericht:design AUS et AN). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const H = vi.hoisted(() => ({ zustand: { offen: null, laedt: false, fehler: null }, design: false }));
vi.mock("../../modules/tagesbericht/hooks.js", () => ({ usePunkteOffen: () => H.zustand, useDialogAktion: () => ({ ausfuehren: async () => ({}) }) }));
vi.mock("../../modules/tagesbericht/schalter.js", async (orig) => ({ ...(await orig()), tagesberichtDesignAn: () => H.design }));
import OffenePunkte from "../../modules/tagesbericht/components/OffenePunkte.jsx";

afterEach(() => { H.zustand = { offen: null, laedt: false, fehler: null }; H.design = false; });

describe("N1 · Offene Punkte : non lu ≠ 0", () => {
  for (const design of [false, true]) {
    it(`panne (design ${design ? "AN" : "AUS"}) : « – », le message, jamais « Keine offenen Punkte » ni « 0 »`, () => {
      H.design = design;
      H.zustand = { offen: null, laedt: false, fehler: { fehler: "Offene Punkte konnten nicht gelesen werden." } };
      const h = renderToStaticMarkup(<OffenePunkte />);
      expect(h).toContain("Offene Punkte konnten nicht gelesen werden.");
      expect(h).toContain("–");
      expect(h).not.toContain("Keine offenen Punkte");
      expect(h).not.toMatch(/>0</);
      expect(h).not.toContain("Braucht GF · 0");
    });
  }
  it("lu et vide (design AUS) : « 0 » et « Keine offenen Punkte », comme avant", () => {
    H.zustand = { offen: { punkte: [] }, laedt: false, fehler: null };
    const h = renderToStaticMarkup(<OffenePunkte />);
    expect(h).toContain(">0<");
    expect(h).toContain("Keine offenen Punkte");
  });
});
