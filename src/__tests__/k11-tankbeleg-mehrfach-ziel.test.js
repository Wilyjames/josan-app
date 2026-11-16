// AUDIT-KOSTEN K11 — un Tankbeleg attribué à PLUSIEURS Baustellenkästen (LN-Management
// tankbelegMehrfachZuordnen, Wortlaut §131/§139) : statistik/sammler.js:285-295 ne lit que
// `ziele[0]` → 100 % du carburant au premier chantier, 0 € au second.
import { describe, it, expect } from "vitest";
import { kostenAusKraftstoff } from "../modules/statistik/sammler.js";

const fuelreq = {
  anfragen: [{ id: "a1", maId: "ma-test", name: "Test", status: "abgeschlossen", betragFreigegeben: 100, createdAt: "2026-10-05T07:00:00Z" }],
  transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 100 }],
  belege: [{ id: "b1", transaktionId: "t1", status: "geprueft", belegBetrag: 100, geprueftAm: "2026-10-08T10:00:00Z" }],
};
const tankbelegZuordnung = { b1: { ziele: [
  { baustelleKey: "2026-10-05|0", baustelle: "BS-Nord" },
  { baustelleKey: "2026-10-05|1", baustelle: "BS-Sued" },
], modus: "zeitraum", von: "LN", ts: "2026-10-09T08:00:00Z" } };

describe("K11 Tankbeleg sur plusieurs Kästen", () => {
  it("le second chantier visé reçoit sa part", () => {
    const pos = kostenAusKraftstoff(fuelreq, { tankbelegZuordnung });
    const je = {};
    for (const p of pos) je[p.baustelle || "—"] = (je[p.baustelle || "—"] || 0) + p.betrag;
    expect(je["BS-Nord"] + (je["BS-Sued"] || 0), `témoin total : ${JSON.stringify(je)}`).toBe(100);
    expect(je["BS-Sued"] || 0, `ROUGE : ${JSON.stringify(je)}`).toBeGreaterThan(0);
  });
});
