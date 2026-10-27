// ============================================================
//  R33 · UNTERKUNFT — « 6 TAGE IN FOLGE » BEI MO/MI/FR.
//
//  Rolle Unterkunft, Ansicht Entscheidung, und der Hintergrund-Wächter
//  (pruefungLauf). `signalFuerFall` gab ALLE Plantage des Dossiers als
//  « Tage in Folge » an planSignal : Mo/Mi/Fr über zwei Wochen wurden
//  « 6 Tage in Folge täglich hin und zurück: Ruhe prüfen », Stufe hoch, und
//  « Fahrt » verlangte einen Grund. Der Wochenplan (wochenplanSignal) zählt
//  den Block — hier jetzt auch.
// ============================================================
import { describe, it, expect } from "vitest";
import { signalFuerFall } from "../pruefung.js";

const basis = { routeKm: 60, nachtSchicht: false, vorhandeneUnterkunft: null };

describe("R33 — Tage in Folge sind aufeinanderfolgende Tage", () => {
  it("Mo/Mi/Fr über zwei Wochen : keine Ruhe-Familie", () => {
    const tage = ["2026-10-05", "2026-10-07", "2026-10-09", "2026-10-12", "2026-10-14", "2026-10-16"];
    const { signal } = signalFuerFall({ fall: { ...basis, tage } });
    expect(signal.familien || []).not.toContain("ruhe");
    expect((signal.gruende || []).join(" ")).not.toMatch(/Tage in Folge/);
  });
  it("sieben Tage am Stück bleiben « von Montag bis Sonntag »", () => {
    const tage = ["2026-10-05", "2026-10-06", "2026-10-07", "2026-10-08", "2026-10-09", "2026-10-10", "2026-10-11"];
    const { signal } = signalFuerFall({ fall: { ...basis, tage } });
    expect(signal.familien).toContain("ruhe");
    expect(signal.gruende.join(" ")).toMatch(/7 Tage in Folge .*von Montag bis Sonntag/);
  });
});
