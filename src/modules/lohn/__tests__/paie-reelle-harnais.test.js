// ============================================================
//  06.11.2026 · PAIE-RÉELLE — LE HARNAIS REND LES RÈGLES DÉJÀ ALIGNÉES (LN-KONFORMITÄT).
//
//  Avant d'y poser les écarts du rapport anonyme, le harnais doit retrouver ce que
//  docs/LN-ABGLEICH/KONFORMITAET.md donne pour « bereits übereinstimmend ».
//  MONDE INVENTÉ : « PR-Erfunden », 16 €/h, Zusatz inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { rejoueFall } from "./paie-reelle/fall.js";

const VOLL = { name: "PR-Erfunden", vertrag: "vollzeit_168", grundlohn: 16, monat: "2026-09" };

describe("PAIE-RÉELLE · harnais d'un cas synthétique", () => {
  it("jour de semaine 07:00–17:00 : 10 h brut − 60 min = 9 h ; ÜZ 1 h à 25 % ; VMA 8 €", () => {
    const r = rejoueFall({ ...VOLL, schichten: [{ datum: "2026-09-15", von: "07:00", bis: "17:00" }] });
    expect(r.grundlohn.stunden).toBe(9);
    expect(r.grundlohn.summe).toBe(144);
    expect(r.uez).toMatchObject({ stunden: 1, summe: 4 });
    expect(r.vma).toMatchObject({ tage: 1, summe: 8 });
  });
  it("nuit 22:00–06:00 (mardi) : NZ 23–06 = 7 h − 0,5 h de pause (8 h brut) = 6,5 h", () => {
    const r = rejoueFall({ ...VOLL, schichten: [{ datum: "2026-09-15", von: "22:00", bis: "06:00" }] });
    expect(r.nz.stunden).toBe(6.5);
    expect(r.nz.summe).toBe(26);
  });
  it("dimanche 20:00–05:45 (45 min) : SZ 4 h, NZ 6 h (pause après minuit)", () => {
    const r = rejoueFall({ ...VOLL, schichten: [{ datum: "2026-09-13", von: "20:00", bis: "05:45" }] });
    expect(r.sz.stunden).toBe(4);
    expect(r.nz.stunden).toBe(6);
  });
  it("jour férié (03.10.2026, samedi) 08:00–16:30 : FZ 100 % sur 8 h", () => {
    const r = rejoueFall({ ...VOLL, monat: "2026-10", schichten: [{ datum: "2026-10-03", von: "08:00", bis: "16:30" }] });
    expect(r.fz).toMatchObject({ stunden: 8, summe: 128, prozent: 100 });
  });
  it("Zusatz par code : payé sur les heures du code, jamais base des %", () => {
    const r = rejoueFall({ ...VOLL, zusaetze: { "150": 2 }, schichten: [{ datum: "2026-09-13", von: "08:00", bis: "16:30", fn: "150 Sakra" }] });
    expect(r.jeSchicht[0].rate).toBe(18);
    expect(r.sz.summe).toBe(64);   // 8 h × 16 € × 50 %, pas 18 €
  });
  it("Minijob : ni Zuschlag ni VMA", () => {
    const r = rejoueFall({ ...VOLL, vertrag: "geringfuegig_40", schichten: [{ datum: "2026-09-13", von: "22:00", bis: "06:30" }] });
    expect(r.nz.summe + r.sz.summe).toBe(0);
    expect(r.vma.summe).toBe(0);
  });
});
