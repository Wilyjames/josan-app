// AUDIT-STATISTIK ST-01 (banc ROUGE attendu sur a1f95e4a4)
// Un Tankbeleg contrôlé, zugeordnet à DEUX Baustellen (ziele multi-cible,
// écrit par kraftstoff/repository.js au dépôt) : la Statistik met 100 % du
// carburant sur la PREMIÈRE et 0 sur la seconde ; la seconde garde en plus
// son estimation (baustellenMitEchtemKraftstoff ne la marque pas).
import { describe, it, expect } from "vitest";
import { kostenAusKraftstoff, baustellenMitEchtemKraftstoff } from "../sammler.js";

const fuelreq = {
  anfragen: [{ id: "A1", status: "beleg_erhalten", name: "MA Test", betragFreigegeben: 100,
    datum: "2026-10-12", schichtInfo: { baustelle: "Baustelle Nord" } }],
  transaktionen: [{ id: "T1", anfrageId: "A1", betrag: 100 }],
  belege: [{ id: "B1", transaktionId: "T1", status: "geprueft", belegBetrag: 100, geprueftAm: "2026-10-13" }],
};
const tankbelegZuordnung = { B1: { ziele: [
  { baustelleKey: "2026-10-12|0", baustelle: "Baustelle Nord" },
  { baustelleKey: "2026-10-12|1", baustelle: "Baustelle Süd" },
], modus: "manuell", von: "MA Test" } };

describe("ST-01 — Tankbeleg sur deux Baustellen", () => {
  it("la seconde Baustelle reçoit une part du carburant réel", () => {
    const pos = kostenAusKraftstoff(fuelreq, { tankbelegZuordnung });
    const proBaustelle = {};
    for (const p of pos) proBaustelle[p.baustelle || "—"] = (proBaustelle[p.baustelle || "—"] || 0) + p.betrag;
    // total conservé
    expect(Object.values(proBaustelle).reduce((s, x) => s + x, 0)).toBeCloseTo(100, 2);
    // ROUGE : Süd = undefined, Nord = 100
    expect(proBaustelle["Baustelle Süd"] || 0).toBeGreaterThan(0);
  });
  it("la seconde Baustelle est marquée « carburant réel » (l'estimation se tait)", () => {
    const pos = kostenAusKraftstoff(fuelreq, { tankbelegZuordnung });
    expect(baustellenMitEchtemKraftstoff(pos).has("Baustelle Süd")).toBe(true);
  });
});
