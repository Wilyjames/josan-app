// ============================================================
//  08.11.2026 · LAUF 4 · lot rueckzahlung-garde (décision e4rr de A,
//  défaut trouvé par C.rel-m4). La porte rueckzahlungAnfordern posait une
//  créance sur une Anfrage NON genehmigt : seul l'écran filtrait
//  (logic.js rueckzahlungsFaelle → istGenehmigt). Un appel direct passait.
//  Ici, la porte réelle du repository, en mode démo (MEM). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { GENEHMIGT_STATUS } from "../../modules/kraftstoff/logic.js";
import { kraftstoffRepository as R } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = { id: "ma-rg-1", name: "Probe Person" };
const T = "2026-11-02T08:00:00.000Z";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Probe Leitung", rolle: "Administrator" });
});

const mitAnfrage = (status) => {
  MEM["state:fuelreq"] = {
    anfragen: [{ id: "an-rg", maId: MA.id, name: MA.name, status, betragFreigegeben: status === "eingereicht" ? null : 40, createdAt: T }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [],
  };
};
const anfordern = () => R.rueckzahlungAnfordern({ anfrageId: "an-rg", maId: MA.id, maName: MA.name,
  betrag: 25, grund: "storniert", bearbeiter: "Probe Leitung" });
const offene = () => (MEM["state:fuelreq"].rueckzahlungen || []).length;

describe("rueckzahlung-garde · client : nur eine GENEHMIGTE Anfrage", () => {
  for (const status of ["eingereicht", "abgelehnt", "storniert", "irgendwas"]) {
    it(`Anfrage « ${status} » → Rückforderung abgewiesen, nichts geschrieben`, async () => {
      mitAnfrage(status);
      await expect(anfordern()).rejects.toThrow(/nur für eine genehmigte Anfrage/);
      expect(offene()).toBe(0);
    });
  }
  it("Anfrage ohne Status → abgewiesen", async () => {
    mitAnfrage(undefined);
    await expect(anfordern()).rejects.toThrow(/nur für eine genehmigte Anfrage/);
    expect(offene()).toBe(0);
  });
  // le chemin légitime : chaque statut genehmigt passe, comme l'écran le propose
  for (const status of GENEHMIGT_STATUS) {
    it(`Anfrage « ${status} » → Rückforderung angelegt (chemin légitime)`, async () => {
      mitAnfrage(status);
      const rz = await anfordern();
      expect(rz).toMatchObject({ anfrageId: "an-rg", status: "offen", betrag: 25 });
      expect(offene()).toBe(1);
    });
  }
  it("l'ordre des refus : Anfrage inconnue reste « nicht gefunden »", async () => {
    mitAnfrage("angenommen");
    await expect(R.rueckzahlungAnfordern({ anfrageId: "an-x", maId: MA.id, betrag: 5 })).rejects.toThrow(/nicht gefunden/);
  });
});
