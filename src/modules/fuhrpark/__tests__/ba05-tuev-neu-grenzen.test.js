// ============================================================
//  BA-05 F-02 (audit métier 11.11.2026, NON COUVERT n°6 de M2.audit-flotte) —
//  LE NOUVEAU TÜV DE LA BOÎTE « TÜV & WARTUNG » A DES BORNES.
//  `tuevNeuEintragen` acceptait toute date lisible : « 15.03.2017 » pour
//  2027 posait un TÜV déjà échu, et `fahrzeugNutzungssperre` interdisait
//  aussitôt le véhicule (Zuordnung, Kraftstoff-Anfrage refusées). Un NOUVEAU
//  TÜV ne peut pas être dans le passé, ni au-delà de 3 ans (36 mois, la plus
//  longue échéance d'un véhicule neuf) : refus nommé, rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
import { tuevNeuEintragen, FZ04_TUEV_GRENZEN_SCHALTER } from "../tuevNeu.js";
beforeEach(() => { karte[FZ04_TUEV_GRENZEN_SCHALTER] = "an"; });   // FZ-04 : les bornes vivent sous la clé EIN

const JETZT = new Date("2026-11-11T10:00:00Z");
const fpDouble = () => { const calls = []; return { calls, speichern: async (x) => { calls.push(["speichern", x.tuevBis]); return x; },
  ereignisSpeichern: async (e) => { calls.push(["ereignis", e.typ]); return e; } }; };

describe("BA-05 F-02 · nouveau TÜV : bornes", () => {
  it("une date passée est refusée, rien n'est écrit", async () => {
    const fp = fpDouble(); const t = [];
    expect(await tuevNeuEintragen(fp, { id: "f1" }, "15.03.2017", (m, k) => t.push([m, k]), JETZT)).toBeNull();
    expect(fp.calls).toEqual([]);
    expect(t[0][1]).toBe("err");
    expect(t[0][0]).toMatch(/Vergangenheit/);
  });
  it("au-delà de 3 ans : refusé", async () => {
    const fp = fpDouble(); const t = [];
    expect(await tuevNeuEintragen(fp, { id: "f1" }, "15.03.2032", (m, k) => t.push([m, k]), JETZT)).toBeNull();
    expect(fp.calls).toEqual([]);
    expect(t[0][0]).toMatch(/3 Jahre/);
  });
  it("aujourd'hui et dans 2 ans : écrit (garde de l'existant)", async () => {
    for (const d of ["11.11.2026", "15.11.2028"]) {
      const fp = fpDouble();
      expect(await tuevNeuEintragen(fp, { id: "f1" }, d, () => {}, JETZT)).toBeTruthy();
      expect(fp.calls.map((c) => c[0])).toEqual(["speichern", "ereignis"]);
    }
  });
});

describe("FZ-04 · clé fuhrpark:fz04_tuev_grenzen AUS = comme avant", () => {
  it("AUS : 2017 et 2032 s'écrivent, comme aujourd'hui", async () => {
    delete karte[FZ04_TUEV_GRENZEN_SCHALTER];
    for (const d of ["15.03.2017", "15.03.2032"]) {
      const fp = fpDouble();
      expect(await tuevNeuEintragen(fp, { id: "f1" }, d, () => {}, JETZT)).toBeTruthy();
      expect(fp.calls.map((c) => c[0])).toEqual(["speichern", "ereignis"]);
    }
  });
});
