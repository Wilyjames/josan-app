// ============================================================
//  QCM LOS-A2 · 30.10.2026 (K1-QCM-LOS-B) — die Antworten des Inhabers
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md) als Bank, Client-Seite.
//   A5   b) Löschen gesperrt, solange genehmigte Nachträge da sind
//           (der Server prüft dasselbe: los-a2-nachtrag-wache-pglite).
//   A5.b a) Stornieren mit Grund statt Löschen.
//   A6   a) Miete taggenau anteilig, überall dieselbe Regel.
//   K17.8 a) Wöchentlich / pro Nacht → Monatskosten nach Zyklus.
//  ROT OHNE DEN FIX: ① ② ③ ④ ⑤ ⑥. ⑦ hält das Alte: Vor MIETE_ANTEILIG_AB
//  bleibt jeder Monat auf den Cent wie heute. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { projekteRepository } from "../../modules/projekte/repository.js";
import { PROJEKTE_KEY, NACHTRAG_KEY } from "../../modules/projekte/logic.js";
import * as nt from "../../modules/projekte/nachtrag.js";
import * as ul from "../../modules/unterkunft/logic.js";

const ab = ul.MIETE_ANTEILIG_AB || "2026-11";

describe("QCM A5 / A5.b · Nachträge", () => {
  beforeEach(() => {
    setDemo(true);
    MEM[PROJEKTE_KEY] = [{ id: "p-a", titel: "TEST-P-A" }, { id: "p-b", titel: "TEST-P-B" }];
    MEM[NACHTRAG_KEY] = [
      { id: "n1", nr: "N-001", projektId: "p-a", status: "genehmigt", betrag: 950, verlauf: [] },
      { id: "n2", nr: "N-002", projektId: "p-a", status: "erfasst", betrag: 100, verlauf: [] },
      { id: "n3", nr: "N-003", projektId: "p-b", status: "erfasst", betrag: 50, verlauf: [] },
    ];
  });

  it("① A5: ein Projekt mit genehmigtem Nachtrag lässt sich nicht löschen, nichts bewegt sich", async () => {
    await expect(projekteRepository.loeschen("p-a", "Test", "Testdaten")).rejects.toThrow(/stornieren/);
    expect(MEM[PROJEKTE_KEY].map((p) => p.id)).toEqual(["p-a", "p-b"]);
    expect(MEM[NACHTRAG_KEY].length).toBe(3);
  });

  it("② A5.b: genehmigt → storniert ist ein Schritt, nur mit Grund, und zählt nicht mehr", async () => {
    expect(nt.nachtragUebergangFehler("genehmigt", "storniert")).toBeNull();
    await expect(projekteRepository.nachtragStatus("n1", "storniert", "Test", "")).rejects.toThrow(/Grund/);
    const n = await projekteRepository.nachtragStatus("n1", "storniert", "Test", "Kunde hat zurückgezogen");
    expect(n.status).toBe("storniert");
    expect(n.verlauf.at(-1)).toMatchObject({ von: "genehmigt", nach: "storniert", notiz: "Kunde hat zurückgezogen" });
    expect(nt.nachtragErloesCt(n)).toBe(0);
    expect(nt.forecast({ nachtraege: [n] }).nachtragOffenCt || 0).toBe(0);
  });

  it("③ A5: nach dem Stornieren geht das Projekt, mit seinen Nachträgen, und nur seine", async () => {
    await projekteRepository.nachtragStatus("n1", "storniert", "Test", "Kunde hat zurückgezogen");
    await projekteRepository.loeschen("p-a", "Test", "Testdaten");
    expect(MEM[PROJEKTE_KEY].map((p) => p.id)).toEqual(["p-b"]);
    expect(MEM[NACHTRAG_KEY].map((n) => n.id)).toEqual(["n3"]);
  });
});

describe("QCM A6 / K17.8 · Miete", () => {
  const haus = { id: "u1", kostenMonat: 0 };
  const vertrag = (patch) => [{ id: "v1", unterkunftId: "u1", von: `${ab}-20`, bis: "", betrag: 900, nebenkosten: 0, zyklus: "monatlich", status: "Aktiv", ...patch }];
  const tage = new Date(+ab.slice(0, 4), +ab.slice(5, 7), 0).getDate();

  it("④ A6: Vertrag ab dem 20. → der erste Monat zählt taggenau", () => {
    const tageGedeckt = tage - 19;
    expect(ul.sollKostenMonat(haus, vertrag(), ab)).toBe(Math.round(900 * tageGedeckt / tage * 100) / 100);
  });

  it("⑤ A6: Vertragsende am 10. → der letzte Monat zählt 10 Tage; ein voller Monat bleibt auf den Cent", () => {
    const v = vertrag({ von: "2026-01-01", bis: `${ab}-10` });
    expect(ul.sollKostenMonat(haus, v, ab)).toBe(Math.round(900 * 10 / tage * 100) / 100);
    const voll = vertrag({ von: "2026-01-01", bis: "" });
    expect(ul.sollKostenMonat(haus, voll, ab)).toBe(900);
  });

  it("⑥ K17.8: wöchentlich und pro Nacht → Monatskosten nach Zyklus", () => {
    const w = vertrag({ von: "2026-01-01", zyklus: "woechentlich", betrag: 210 });
    expect(ul.monatsKostenAm(haus, w, `${ab}-15`)).toBe(Math.round(210 * 365 / 12 / 7 * 100) / 100);
    expect(ul.sollKostenMonat(haus, w, ab)).toBe(Math.round(210 / 7 * tage * 100) / 100);
    const n = vertrag({ von: "2026-01-01", zyklus: "pro_nacht", betrag: 40 });
    expect(ul.sollKostenMonat(haus, n, ab)).toBe(40 * tage);
  });

  it("⑦ vor MIETE_ANTEILIG_AB: jeder Monat wie heute (voller Monat, Betrag ohne Zyklus)", () => {
    const v = vertrag({ von: "2026-10-20", zyklus: "woechentlich", betrag: 210 });
    expect(ul.sollKostenMonat(haus, v, "2026-10")).toBe(210);
    expect(ul.monatsKostenAm(haus, v, "2026-10-25")).toBe(210);
  });
});
