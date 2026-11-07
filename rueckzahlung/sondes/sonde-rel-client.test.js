// Sondes C.rel-didem, client (démo). Mesuré sur a9295e063 ET 9829b6625 :
// C1 ACCEPTÉ [["an-rg","erledigt",25],["an-rg","offen",25]] · C2 REFUS Kein Schreibrecht · C3 fulfilled,rejected 1
import { describe, it, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { kraftstoffRepository as R } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
const T = "2026-11-02T08:00:00.000Z";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "L", rolle: "Administrator" });
  MEM["state:fuelreq"] = { anfragen: [{ id: "an-rg", maId: "ma1", name: "P", status: "angenommen", betragFreigegeben: 40, createdAt: T }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [] }; });
const anf = (x = {}) => R.rueckzahlungAnfordern({ anfrageId: "an-rg", maId: "ma1", maName: "P", betrag: 25, grund: "g", bearbeiter: "L", ...x });
describe("sondes C.rel-didem · client", () => {
  it("C1 anfordern → erledigen → anfordern encore", async () => {
    const a = await anf(); await R.rueckzahlungErledigen({ id: a.id, art: "zurueckgezahlt", bearbeiter: "L" });
    let r; try { r = await anf(); } catch (e) { r = "REFUS " + e.message; }
    console.log("C1", typeof r === "string" ? r : "ACCEPTÉ", JSON.stringify(MEM["state:fuelreq"].rueckzahlungen.map((x) => [x.anfrageId, x.status, x.betrag])));
  });
  it("C2 autre rôle (Mitarbeiter, sans droit)", async () => {
    let r; try { await anf({ rolle: "Mitarbeiter", schreibRechte: {} }); r = "ACCEPTÉ"; } catch (e) { r = "REFUS " + e.message; } console.log("C2", r);
  });
  it("C3 double clic concurrent", async () => {
    const rs = await Promise.allSettled([anf(), anf()]); console.log("C3", rs.map((x) => x.status).join(","), MEM["state:fuelreq"].rueckzahlungen.length);
  });
});
