// AUDIT-1111 Flotte — Fuhrpark R-02 à R-06 (voir docs/AUDIT-1111/flotte.md). Cas inventés. Rouge sur la prod 32i.
// R-02 repository.js zuordnungPeriodeBearbeiten : prolonger une période au-delà du TÜV passe (la création le refuse).
// R-03 effizienz.js:348/107 : les jours 1 à 6 du mois, un véhicule de 2025 est « erst N Tage im Bestand ».
// R-04 logic.js meinFahrzeug trie par ts ; letztesProtokoll lit l'ordre du tableau → le MA garde une voiture rendue.
// R-05 planBedarf.js wochenRueckblick juge au dimanche : TÜV encore valable aujourd'hui affiché « abgelaufen ».
// R-06 repository.js versicherungSpeichern : prime négative acceptée (kfzKosten et Ereignis la refusent).
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { setDemo } from "../../lib/storage.js";
import { fuhrparkRepository as fp } from "../../modules/fuhrpark/repository.js";
import { effizienzDatenJeFahrzeug, effizienzAnzeige } from "../../modules/fuhrpark/effizienz.js";
import { meinFahrzeug, letztesProtokoll } from "../../modules/fuhrpark/logic.js";
import { wochenRueckblick } from "../../modules/fuhrpark/planBedarf.js";

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T10:00:00Z")); setDemo(true); });
afterAll(() => vi.useRealTimers());

describe("AUDIT flotte — Fuhrpark", () => {
  it("R-02 : modifier la fin d'une période au-delà du TÜV est refusé comme à la création", async () => {
    const f = await fp.speichern({ kennzeichen: "GG-AU 1", typ: "auto", tuevBis: "2026-12-31" });
    await fp.fuehrerscheinSetzen("m-r02", { nummer: "B-1", klasse: "B", gueltigBis: "2030-12-31" });
    await expect(fp.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "m-r02", mitarbeiterName: "Erika Beispiel", von: "2026-12-01", bis: "2027-01-15" })).rejects.toThrow(/TÜV/);
    await fp.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "m-r02", mitarbeiterName: "Erika Beispiel", von: "2026-12-01", bis: "2026-12-20" });
    const z = (await fp.uebersicht()).zuordnungen.find((x) => x.fahrzeugId === f.id);
    await expect(fp.zuordnungPeriodeBearbeiten({ id: z.id, bis: "2027-01-15" })).rejects.toThrow(/TÜV/);
  });

  it("R-03 : le 03.12, un véhicule présent depuis 2025 n'est pas « erst 3 Tage im Bestand »", () => {
    const f = { id: "f1", kennzeichen: "GG-AU 2", createdAt: "2025-01-10T08:00:00.000Z" };
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: [f], zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "m1", von: "2025-01-10T08:00:00.000Z", bis: null }], monat: "2026-12", heute: "2026-12-03" });
    expect(effizienzAnzeige(f, d.f1).punkte.map((p) => p.grund).join(" ")).not.toMatch(/im Bestand/);
  });

  it("R-04 : une seule lecture du dernier PV (rendu écrit après, horloge 5 s en retard)", () => {
    const bestand = { fahrzeuge: [{ id: "f1", kennzeichen: "GG-AU 3", mitarbeiterId: null }], protokolle: [
      { id: "p1", fahrzeugId: "f1", art: "uebernahme", maId: "m1", maName: "Erika Beispiel", km: 100, ts: "2026-11-10T10:00:05.000Z" },
      { id: "p2", fahrzeugId: "f1", art: "rueckgabe", maId: "m1", maName: "Erika Beispiel", km: 150, ts: "2026-11-10T10:00:00.000Z" }] };
    expect(letztesProtokoll(bestand.protokolle, "f1").art).toBe("rueckgabe");
    expect(meinFahrzeug(bestand, { id: "m1", name: "Erika Beispiel" })).toBeNull();
  });

  it("R-05 : mercredi 11.11, TÜV au 13.11 n'est pas « abgelaufen »", () => {
    const r = wochenRueckblick({ montag: "2026-11-09", bedarf: [], fahrzeuge: [{ id: "f1", kennzeichen: "GG-AU 4", tuevBis: "2026-11-13", status: "verfuegbar" }], fuehrerscheine: {} });
    expect(r.tuevFaellig.map((x) => x.abgelaufen)).toEqual([false]);
  });

  it("R-06 : une prime d'assurance négative est refusée", async () => {
    const f = await fp.speichern({ kennzeichen: "GG-AU 5", typ: "auto", tuevBis: "2027-12-31" });
    await expect(fp.versicherungSpeichern({ fahrzeugId: f.id, versicherungsnummer: "V-1", beitrag: -500, von: "2026-11-01", bis: "2027-10-31" })).rejects.toThrow();
  });
});
