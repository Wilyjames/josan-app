// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : une Fahrzeugversicherung « 01.12.26 → 01.01.26 » (fin avant début) est enregistrée sans un mot — à verdir par la correction dans src/modules/fuhrpark/repository.js:826 (versicherungSpeichern)
//
//  Parcours 039 (Disposition · profil Fuhrpark, téléphone 390×844) : Fuhrpark ›
//  Versicherung › « ＋ Versicherung » › Versicherungsnummer KH-TEST-1, Von 01.12.2026,
//  Bis 01.01.2026 › Speichern. Obtenu : « ✓ Versicherung gespeichert », la ligne dit
//  « 01.12.26 → 01.01.26 ». Attendu : le refus de la maison, le même que la période
//  d'une Zuordnung du même module (« Bis muss nach Von liegen »), rien d'écrit.
//  Banc de COMPORTEMENT : la vraie porte du dépôt, stockage de démonstration (MEM).
//  DONNÉES ERFUNDEN.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";

const FZ = { id: "fz-p039", kennzeichen: "P0-39 1", name: "Probe", typ: "auto", status: "verfuegbar" };

beforeEach(async () => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]);
  await sSet("state:fuhrpark", { fahrzeuge: [FZ], zuordnungen: [], versicherungen: [] });
});
const policen = async () => ((await sGet("state:fuhrpark", null)) || {}).versicherungen || [];

describe("parcours 039 · Versicherung : une période se lit de Von à Bis", () => {
  it("Bis avant Von → refus nommé, aucune police écrite", async () => {
    await expect(fuhrparkRepository.versicherungSpeichern({ fahrzeugId: FZ.id, kennzeichen: FZ.kennzeichen,
      versicherungsnummer: "KH-P039-1", von: "2026-12-01", bis: "2026-01-01", beitrag: 480 })).rejects.toThrow(/Bis.*Von/);
    expect(await policen()).toHaveLength(0);
  });
  it("témoin : une période juste (et une police sans fin) s'enregistre", async () => {
    await fuhrparkRepository.versicherungSpeichern({ fahrzeugId: FZ.id, kennzeichen: FZ.kennzeichen,
      versicherungsnummer: "KH-P039-2", von: "2026-01-01", bis: "2026-12-31", beitrag: 480 });
    await fuhrparkRepository.versicherungSpeichern({ fahrzeugId: FZ.id, kennzeichen: FZ.kennzeichen,
      versicherungsnummer: "KH-P039-3", von: "2026-01-01", bis: "", beitrag: 120 });
    expect((await policen()).map((p) => p.versicherungsnummer).sort()).toEqual(["KH-P039-2", "KH-P039-3"]);
  });
});
