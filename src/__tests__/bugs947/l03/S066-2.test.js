// BUGS-947 / L03 — S066-2 : UNE FAHRGEMEINSCHAFT PAS ENCORE CONFIRMEE EST
// QUAND MEME UNE FAHRGEMEINSCHAFT.
//
// `abwesenheitsImpakt` ne gardait que les trajets « Bestätigt ». Un trajet
// planifie ou encore ouvert dont le CONDUCTEUR se declare malade ne se
// signalait pas du tout : les passagers restaient a pied, et le panneau d
// impact disait qu il n y avait aucune Fahrgemeinschaft touchee. Seule l
// annulation retire un trajet — la meme regle que pour les Schichten.
import { describe, it, expect } from "vitest";
import { abwesenheitsImpakt } from "../../../lib/impakt.js";

const ABW = { name: "Bashar", von: "2026-08-12", bis: "2026-08-14", art: "Krank" };
const fg = (status) => ({
  id: "fg1", datum: "2026-08-13", baustelle: "P-Speyer Bf", status,
  fahrer: { name: "Bashar" }, mitfahrer: [{ name: "Anna" }],
});
const impakt = (status) => abwesenheitsImpakt({ abwesenheit: ABW, fahrgemeinschaften: [fg(status)] });
const fahrt = (r) => r.betroffen.find((b) => b.bereich === "fahrgemeinschaft");

describe("S066-2 — le statut d un trajet ne cache plus le conducteur absent", () => {
  it("un trajet encore GEPLANT se signale", () => {
    const b = fahrt(impakt("Geplant"));
    expect(b).toBeTruthy();
    expect(b.anzahl).toBe(1);
    expect(b.text).toContain("FAHRER");
  });

  it("un trajet sans statut du tout se signale", () => {
    expect(fahrt(impakt(""))).toBeTruthy();
    expect(fahrt(impakt(undefined))).toBeTruthy();
  });

  it("un trajet BESTAETIGT se signale toujours, comme avant", () => {
    expect(fahrt(impakt("Bestätigt"))).toBeTruthy();
  });

  it("un trajet STORNIERT ne se signale pas : il n existe plus", () => {
    expect(fahrt(impakt("Storniert"))).toBeFalsy();
  });

  it("et la proposition nomme le vrai risque", () => {
    const r = impakt("Geplant");
    expect(r.vorschlaege.some((v) => v.bereich === "fahrgemeinschaft"
      && /Fahrer/.test(v.text))).toBe(true);
  });
});
