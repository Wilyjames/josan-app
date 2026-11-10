// Audit métier 10.11.2026 · baustelle-ln m2 — après « Bestätigen & RE setzen », le LV disait encore « Rechnung nicht
// bestätigt » pendant 30 s : ses lectures (["projekte","lv-rechnungen"], LV_COCKPIT_QK) n'étaient pas invalidées par
// les écritures de la Zuordnung. ROUGE sur b3166c1009, VERT après.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { rechnungRepository } from "../rechnungRepository.js";
import { LV_COCKPIT_QK } from "../../projekte/lvCockpit.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("audit 10.11 ln m2 — la validation du LN relit le LV", () => {
  it("bestaetigen invalide les deux lectures du LV", async () => {
    const spy = vi.spyOn(queryClient, "invalidateQueries");
    await rechnungRepository.bestaetigen({ key: "2026-11-02|0", nr: "26020", betrag: 3200, akteur: "LN", baustelle: "P-AUD-1", manuell: true, tage: [0] });
    const keys = spy.mock.calls.map((c) => JSON.stringify(c[0] && c[0].queryKey));
    expect(keys).toContain(JSON.stringify(["projekte", "lv-rechnungen"]));
    expect(keys).toContain(JSON.stringify(LV_COCKPIT_QK));
    spy.mockRestore();
  });
});
