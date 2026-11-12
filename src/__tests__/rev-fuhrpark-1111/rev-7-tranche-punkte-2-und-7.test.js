// ============================================================
//  REV-FUHRPARK 7 · TRANCHÉ (points 2 et 7 du rapport de l'audit, délégation
//  de le propriétaire du 10.11). DONNÉES INVENTÉES.
//  ② La réouverture d'une période (« Bis » vidé) remet quelqu'un au volant :
//     la serrure « TÜV abgelaufen » (REP.1) y reste. Le chemin de correction
//     existe sans exception : TÜV d'abord, puis rouvrir. Corriger les bornes
//     d'une période FERMÉE reste libre (historique). Une réouverture ne passe
//     pas non plus par-dessus la période suivante d'un autre conducteur.
//  ⑦ « läuft heute ab » / « läuft morgen ab » : aucun écran ne compare ce
//     libellé ; les portes lisent la clé `status`, qui ne change pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { isoDay } from "../../lib/dates.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";
import { fuehrerscheinStatus } from "../../modules/fuhrpark/logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
const inTagen = (t) => isoDay(new Date(Date.now() + t * 86400000));
const schein = (id) => fuhrparkRepository.fuehrerscheinSetzen(id, { nummer: "B-" + id, klasse: "B", gueltigBis: "2035-12-31" });

describe("② TRANCHÉ · rouvrir une période garde la serrure du TÜV", () => {
  it("TÜV abgelaufen → refus ; TÜV renouvelé → la même réouverture passe", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "XX-R 7", typ: "auto", tuevBis: inTagen(-2) });
    await schein("anna");
    MEM["state:fuhrpark"] = { ...MEM["state:fuhrpark"], zuordnungen: [{ id: "z1", fahrzeugId: fz.id, mitarbeiterId: "anna",
      mitarbeiterName: "Anna", von: "2026-08-01", bis: "2026-08-15" }] };
    await expect(fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: "z1", von: "2026-08-01", bis: "" })).rejects.toThrow(/TÜV/);
    const f = (await fuhrparkRepository.uebersicht()).fahrzeuge[0];
    await fuhrparkRepository.speichern({ ...f, tuevBis: inTagen(300) });
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: "z1", von: "2026-08-01", bis: "" });
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen.find((z) => z.id === "z1").bis).toBe(null);
    expect(u.fahrzeuge[0].mitarbeiterId).toBe("anna");
  });
  it("rouvrir par-dessus la période suivante d'un autre conducteur → refusé, rien d'écrit", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "XX-R 8", typ: "auto", tuevBis: inTagen(300) });
    await schein("anna"); await schein("ben");
    MEM["state:fuhrpark"] = { ...MEM["state:fuhrpark"], zuordnungen: [
      { id: "z1", fahrzeugId: fz.id, mitarbeiterId: "anna", mitarbeiterName: "Anna", von: "2026-08-01", bis: "2026-08-15" },
      { id: "z2", fahrzeugId: fz.id, mitarbeiterId: "ben", mitarbeiterName: "Ben", von: "2026-09-01", bis: "2026-09-30" }] };
    await expect(fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: "z1", von: "2026-08-01", bis: "" })).rejects.toThrow();
    const u = await fuhrparkRepository.uebersicht();
    expect(u.zuordnungen.find((z) => z.id === "z1").bis).toBe("2026-08-15");
    expect(u.fahrzeuge[0].mitarbeiterId).toBe(null);
  });
});

describe("⑦ TRANCHÉ · le libellé du permis dit « heute » / « morgen », la clé ne bouge pas", () => {
  const now = new Date("2026-11-11T10:00:00Z");
  it.each([["2026-11-11", "läuft heute ab"], ["2026-11-12", "läuft morgen ab"], ["2026-11-16", "läuft in 5 Tagen ab"]])(
    "gültig bis %s → « %s », status laeuft_ab, fahrbereit", (bis, label) => {
      const st = fuehrerscheinStatus({ nummer: "B-1", gueltigBis: bis }, now);
      expect(st).toMatchObject({ status: "laeuft_ab", label, fahrbereit: true });
    });
  it("veille → abgelaufen (inchangé)", () => {
    expect(fuehrerscheinStatus({ nummer: "B-1", gueltigBis: "2026-11-10" }, now).status).toBe("abgelaufen");
  });
});
