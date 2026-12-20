// AUDIT C2 (30.11) — le correctif M3 du 28.11 (« une lecture TOMBÉE ne retire rien », hooks.js `lesefehler`) n'a été
// posé que sur FuhrparkWaechter (TÜV) et FuehrerscheinWaechter. Les deux autres sentinelles montées par
// FuhrparkWaechter — `ohneUebergabeGlocke.js` (fuhrpark:glocke_ohne_uebergabe_1124 = an en prod) et `bedarfGlocke.js`
// (fuhrpark:bedarf_glocke = an) — ne lisent que `geladen` : sur une lecture tombée (sGet rend le repli comme un succès,
// `fahrzeuge: []`), elles calculent un soll vide et `raeumeAuf` retire des cloches encore vraies ; la garde
// anti-résurrection (glocke:keine_auferstehung_1064 = an) les empêche ensuite de revenir à l'identique.
import { describe, it, expect, afterEach, vi } from "vitest";
import { lot2Setzen, OHNE_UEBERGABE_SCHALTER, ohneUebergabePlan } from "../../modules/fuhrpark/akteLot2.js";
import { ohneUebergabeSenden } from "../../modules/fuhrpark/ohneUebergabeGlocke.js";

afterEach(() => { lot2Setzen(OHNE_UEBERGABE_SCHALTER, null); vi.restoreAllMocks(); });

describe("Fuhrpark · « ohne Übergabe » : une lecture tombée n'est pas une flotte vide", () => {
  it("fp.geladen ET fp.lesefehler (repli servi comme succès) → aucun plan, aucun retrait", async () => {
    lot2Setzen(OHNE_UEBERGABE_SCHALTER, true);
    const fpTombe = { geladen: true, lesefehler: true, fahrzeuge: [], protokolle: [], zuordnungen: [] };   // ce que useFuhrpark rend sur une lecture tombée
    const data = { weeks: [{ monday: "2026-11-30", blocks: [] }] };
    const plan = ohneUebergabePlan({ fp: fpTombe, data, tag: "2026-11-30", darf: (r) => r === "fuhrpark.write" });
    const repo = { sendeAlle: vi.fn(), raeumeAuf: vi.fn(async () => ({ entfernt: 0, ids: [] })) };
    await ohneUebergabeSenden(plan, repo);
    expect(repo.raeumeAuf, "sur une lecture tombée, la sentinelle ne retire rien").not.toHaveBeenCalled();
  });
});
