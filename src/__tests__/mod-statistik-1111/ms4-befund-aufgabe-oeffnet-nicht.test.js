// mod-statistik 4 (11.11.2026) — UNE TÂCHE LIÉE NE ROUVRE PAS UN BEFUND CLOS, ET LA CHRONIQUE DIT LE VRAI STATUT.
// « Aufgabe anlegen » restait offert sur un Befund abgeschlossen ; la porte posait alors `in_arbeit` : le Befund
// clos redevenait ouvert SANS motif (la réouverture a sa propre porte, `befundWiedereroeffnen`, motif obligatoire),
// en gardant son Vorher/Nachher. Et la réouverture d'un Befund qui porte une tâche écrivait « offen » dans la
// chronique alors que le statut posé est « in_arbeit ». Monde inventé.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { befundRepository } from "../../modules/statistik/befunde.js";

const BEFUND = { baustelle: "BAU-MS4", titel: "Gerüst doppelt berechnet", besitzerRolle: "verwaltung", frist: "2026-12-10",
  nachweis: "Eine der beiden Rechnungen ist storniert.", betrag: 500, vorherWert: -1000, monat: "2026-11",
  belege: [{ art: "kostenposition", id: "KP-MS4" }] };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setVerlaufAkteur({ name: "Probe MS4", rolle: "Statistiker", drole: "statistiker" });
});

describe("mod-statistik 4 · Befund", () => {
  it("lier une tâche à un Befund CLOS le laisse clos, avec sa Wirkung", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "Probe MS4");
    const zu = await befundRepository.befundAbschliessen({ id: b.id, nachherWert: 50, grund: "Storno gebucht", akteur: "Probe MS4" });
    expect(zu.status).toBe("abgeschlossen");
    const lie = await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "Probe MS4" });
    expect(lie.aufgabeId).toBeTruthy();
    expect(lie.status).toBe("abgeschlossen");                      // ROUGE avant : in_arbeit
    expect(lie.nachherWert).toBe(50);
    expect(lie.verlauf[lie.verlauf.length - 1].status).toBe("abgeschlossen");
  });
  it("témoin : sur un Befund ouvert, la tâche le met « in_arbeit » comme avant", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "Probe MS4");
    const lie = await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "Probe MS4" });
    expect(lie.status).toBe("in_arbeit");
  });
  it("rouvrir un Befund qui porte une tâche : statut et chronique disent tous deux « in_arbeit »", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "Probe MS4");
    await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "Probe MS4" });
    await befundRepository.befundAbschliessen({ id: b.id, nachherWert: 50, grund: "Storno gebucht", akteur: "Probe MS4" });
    const auf = await befundRepository.befundWiedereroeffnen({ id: b.id, grund: "Rechnung kam doch", akteur: "Probe MS4" });
    expect(auf.status).toBe("in_arbeit");
    expect(auf.verlauf[auf.verlauf.length - 1].status).toBe("in_arbeit");   // ROUGE avant : offen
  });
  it("rouvrir sans tâche : « offen » des deux côtés", async () => {
    const b = await befundRepository.befundAnlegen(BEFUND, "Probe MS4");
    await befundRepository.befundAbschliessen({ id: b.id, nachherWert: 50, grund: "Storno gebucht", akteur: "Probe MS4" });
    const auf = await befundRepository.befundWiedereroeffnen({ id: b.id, grund: "Rechnung kam doch", akteur: "Probe MS4" });
    expect(auf.status).toBe("offen");
    expect(auf.verlauf[auf.verlauf.length - 1].status).toBe("offen");
  });
});
