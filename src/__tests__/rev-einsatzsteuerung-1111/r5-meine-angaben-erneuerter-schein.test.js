// ============================================================
//  REVUE einsatzsteuerung 11.11 · R5 — « MEINE ANGABEN » NE DIT PLUS
//  « ABGELAUFEN » D'UN SCHEIN RENOUVELÉ.
//
//  `expiredCerts` tait depuis le 27.10 l'ancien Schein échu quand un titre
//  du même nom est valide (renouvellement). `meineAngaben` ne lisait pas
//  cette règle : le Mitarbeiter qui avait renouvelé son SCC voyait encore
//  une lacune « zertifikat » et sa fiche comptait « unvollständig ».
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { meineAngaben, expiredCerts, planungsKontext } from "../../modules/einsatzsteuerung/logic.js";

const ma = { id: "m1", name: "Anna Test", start: "Teststraße 1, 10115 Berlin" };
const lauf = (qualis) => meineAngaben(planungsKontext({ stammdaten: { mitarbeiter: [ma] }, qualis }), ma, { heute: "2026-11-10" });

describe("R5 · Schein renouvelé", () => {
  it("échu + renouvelé du même nom : aucune lacune, comme expiredCerts", () => {
    const qualis = [{ maId: "m1", name: "SCC", ablauf: "2025-01-01" }, { maId: "m1", name: " scc ", ablauf: "2028-01-01" }];
    expect(expiredCerts(qualis, ma.name, "2026-11-10", "m1")).toEqual([]);
    const r = lauf(qualis);
    expect(r.luecken.filter((l) => l.code === "zertifikat")).toEqual([]);
  });
  it("échu sans renouvellement : la lacune reste", () => {
    const r = lauf([{ maId: "m1", name: "SCC", ablauf: "2025-01-01" }, { maId: "m1", name: "Bahnarzt", ablauf: "2028-01-01" }]);
    expect(r.luecken.filter((l) => l.code === "zertifikat").map((l) => l.text)).toEqual(["SCC"]);
  });
  it("le Schein d'un AUTRE homme ne renouvelle pas le sien", () => {
    const r = lauf([{ maId: "m1", name: "SCC", ablauf: "2025-01-01" }, { maId: "m2", name: "SCC", ablauf: "2028-01-01" }]);
    expect(r.luecken.filter((l) => l.code === "zertifikat").length).toBe(1);
  });
});
