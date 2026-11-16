// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-D12-011.
//  « Anlegen » d'une maison : 5,0 s, ≈ 12 relectures app_state. Après chaque
//  écriture, `invalidiere()` invalidait le PRÉFIXE « unterkunft » : les neuf
//  lectures du module (maisons, Zuordnungen, Verträge, Zahlungen, Regeln,
//  Entscheidungen, Kandidaten, Entscheidungs-Regeln, EL-Marke) repartaient
//  au serveur, pour une seule clé écrite. Désormais la porte invalide la
//  lecture de la clé ÉCRITE (bus `aufSchreiben` de storage.js), et retombe
//  sur le préfixe entier quand elle ne sait pas ce qui a été écrit.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { unterkunftRepository, unterkunftVertragRepository, UNTERKUNFT_QK } from "../repository.js";

let spy;
beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  spy = vi.spyOn(queryClient, "invalidateQueries");
});
afterEach(() => { spy.mockRestore(); setDemo(false); });
const schluessel = () => spy.mock.calls.map(([o]) => JSON.stringify([o.queryKey, !!o.exact]));

describe("AUD-D12-011 · invalidiere() invalide la clé écrite, pas tout le module", () => {
  it("anlegen d'une maison : seule la liste des maisons (et la Statistik) se relit", async () => {
    await unterkunftRepository.anlegen({ name: "AUD Haus", adresse: "Weg 1", plaetze: 2 }, "Test");
    const k = schluessel();
    expect(k, "le préfixe entier « unterkunft » repart encore").not.toContain(JSON.stringify([["unterkunft"], false]));
    expect(k).toContain(JSON.stringify([UNTERKUNFT_QK, true]));
    expect(k).toContain(JSON.stringify([["statistik"], false]));
    expect(k.some((x) => x.includes("vertraege") || x.includes("zuordnungen"))).toBe(false);
  });
  it("une écriture d'un Vertrag relit les Verträge, et non les maisons", async () => {
    const u = await unterkunftRepository.anlegen({ name: "AUD Haus 2", adresse: "Weg 2", plaetze: 2 }, "Test");
    spy.mockClear();
    await unterkunftVertragRepository.anlegen({ unterkunftId: u.id, von: "2026-11-01", betrag: 900 }, "Test");
    const k = schluessel();
    expect(k).toContain(JSON.stringify([["unterkunft", "vertraege"], true]));
    expect(k).not.toContain(JSON.stringify([["unterkunft"], false]));
  });
});
