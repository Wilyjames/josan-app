// ============================================================
//  P039-1 (parcours 039) — « Bitte Wert prüfen » et « Fahrer sofort wechseln? » ne suppriment rien :
//  la boîte s'ouvrait avec la pastille 🗑 rouge d'une suppression (FrageHost : gefahr !== false).
//  P039-2 — Versicherung Von 01.12.2026, Bis 01.01.2026 → « ✓ Versicherung gespeichert » : refusée
//  désormais (« Bis muss nach Von liegen »), rien n'est écrit. Un même jour Von = Bis reste permis.
//  ROUGE avant, VERT après.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { sGet, sSet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { monde } from "../lauf4/_didem-banc.js";

const src = readFileSync(new URL("../../modules/fuhrpark/components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const POLICE = { fahrzeugId: "F1", kennzeichen: "B-JO 1234", versicherungsnummer: "VS-39-2", beitrag: 480, status: "aktiv" };
const polices = async () => ((await sGet(FUHRPARK_KEY, {})).versicherungen) || [];

describe("P039-1 — boîtes sans suppression : pas de pastille 🗑", () => {
  it("« Bitte Wert prüfen » et « Fahrer sofort wechseln? » portent gefahr: false", () => {
    expect(src).toContain('abbrechenLabel: tt("Korrigieren"), gefahr: false })');
    expect(src).toContain('okLabel: tt("Wechseln"), gefahr: false }))');
  });
});

describe("P039-2 — Versicherung : Bis avant Von refusée", () => {
  beforeEach(async () => {
    await monde();
    const S = await sGet(FUHRPARK_KEY, {});
    await sSet(FUHRPARK_KEY, { ...S, fahrzeuge: [{ id: "F1", kennzeichen: "B-JO 1234" }], versicherungen: [], ereignisse: [], kfzKosten: [] });
  });
  it("Von 01.12.2026, Bis 01.01.2026 → refus, rien n'est écrit", async () => {
    await expect(fuhrparkRepository.versicherungSpeichern({ ...POLICE, von: "2026-12-01", bis: "2026-01-01" })).rejects.toThrow("Bis muss nach Von liegen");
    expect((await polices()).length).toBe(0);
  });
  it("Von = Bis, ou sans Bis : enregistré", async () => {
    await fuhrparkRepository.versicherungSpeichern({ ...POLICE, von: "2026-03-01", bis: "2026-03-01" });
    await fuhrparkRepository.versicherungSpeichern({ ...POLICE, versicherungsnummer: "VS-39-3", von: "2026-03-01" });
    expect((await polices()).length).toBe(2);
  });
});
