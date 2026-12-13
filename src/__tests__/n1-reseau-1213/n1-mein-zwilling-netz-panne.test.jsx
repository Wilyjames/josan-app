// ============================================================
//  N1 (13.12.2026, lot réseau) — « MEIN ZWILLING » (vue Fokus) : netz_schritt_ende_meine en panne (réseau) →
//  « Vom Netz gestartete Schritte: nicht gelesen » et « Nicht alles gelesen », jamais « Alles erledigt ».
//  Rendu sans DOM (mini-rendu mod-1111), pour attendre la lecture. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import MeinZwillingFokus, { MZF_RUHE_TITEL, MZF_NICHT_GELESEN_TITEL } from "../../modules/tagesbericht/components/MeinZwillingFokus.jsx";

const H = "2026-12-08";
const LEER = { heute: H, funktionen: [{ funktion_id: "buchhaltung", name: "Buchhaltung", als: "haupt" }], schritte: [], schritte_gelesen: true,
  auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
beforeEach(() => { zuruecksetzen(); schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "zwilling:schritt_ende_1204": "an", "zwilling:mein_zwilling_1205": "an" })); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); });

describe("N1 · Mein Zwilling : étapes du Netz illisibles", () => {
  for (const [name, lesen] of [["réseau coupé", async () => { throw new Error("Failed to fetch"); }], ["refus serveur hors droit", async () => ({ fehler: "x", code: "57014" })]]) {
    it(`${name} : « nicht gelesen », jamais « Alles erledigt »`, async () => {
      const el = createElement(MeinZwillingFokus, { daten: LEER, heute: H, titel: "Mein Zwilling", satz: "", leerText: "", netzLesen: vi.fn(lesen) });
      zeichnen(el); await ruhe();
      const t = zeichnen(el).allesText();
      expect(t).toContain("Vom Netz gestartete Schritte: nicht gelesen.");
      expect(t).toContain(MZF_NICHT_GELESEN_TITEL);
      expect(t).not.toContain(MZF_RUHE_TITEL);
      expect(t).not.toMatch(/Failed to fetch|57014/);
    });
  }
  it("42501 (pas de droit Netz) : vide lu, « Alles erledigt » reste juste", async () => {
    const el = createElement(MeinZwillingFokus, { daten: LEER, heute: H, titel: "Mein Zwilling", satz: "", leerText: "", netzLesen: vi.fn(async () => ({ fehler: "x", code: "42501" })) });
    zeichnen(el); await ruhe();
    expect(zeichnen(el).allesText()).toContain(MZF_RUHE_TITEL);
  });
});
