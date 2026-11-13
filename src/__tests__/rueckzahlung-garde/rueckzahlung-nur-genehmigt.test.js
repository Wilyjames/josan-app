// ============================================================
//  08.11.2026 · LAUF 4 · lot rueckzahlung-garde (décision e4rr de A,
//  défaut trouvé par C.rel-m4). La porte rueckzahlungAnfordern posait une
//  créance sur une Anfrage NON genehmigt : seul l'écran filtrait
//  (logic.js rueckzahlungsFaelle → istGenehmigt). Un appel direct passait.
//  Ici, la porte réelle du repository, en mode démo (MEM). ERFUNDENE DATEN.
//  13.11.2026 · train 39 · D4 (M2.a2-droits) : reprise sur a/train38-1113,
//  SOUS INTERRUPTEUR read_from["kraftstoff:rueckzahlung_nur_genehmigt"] = "an".
//  EIN : les bancs d'origine (rouges sans le correctif). AUS (défaut) : rien ne change.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { GENEHMIGT_STATUS } from "../../modules/kraftstoff/logic.js";
import { kraftstoffRepository as R, rueckzahlungNurGenehmigtAn, RUECKZAHLUNG_NUR_GENEHMIGT_SCHALTER } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = { id: "ma-rg-1", name: "Probe Person" };
const T = "2026-11-02T08:00:00.000Z";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Probe Leitung", rolle: "Administrator" });
  _readFromFuerBank({ [RUECKZAHLUNG_NUR_GENEHMIGT_SCHALTER]: "an" });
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

// T2 (verdict C.rel-didem 20261107T095840Z, MAJEUR C1) : une Anfrage, UNE Rückforderung
// tant qu'elle n'est pas storniert — la même règle que l'écran (logic.js rueckzahlungsFaelle « schon »).
describe("rueckzahlung-garde T2 · client : pas de seconde Rückforderung sur la même Anfrage", () => {
  const mitRz = (rzStatus) => {
    mitAnfrage("angenommen");
    MEM["state:fuelreq"].rueckzahlungen = [{ id: "rz-alt", anfrageId: "an-rg", maId: MA.id, betrag: 25, status: rzStatus, createdAt: T }];
  };
  for (const st of ["offen", "erledigt", "irgendwas"]) {
    it(`C1 première Rückforderung « ${st} » → seconde abgewiesen, rien écrit`, async () => {
      mitRz(st);
      await expect(anfordern()).rejects.toThrow(/Rückzahlung bereits angefordert/);
      expect(offene()).toBe(1);
    });
  }
  it("storniert puis redemandée → acceptée (chemin légitime)", async () => {
    mitRz("storniert");
    const rz = await anfordern();
    expect(rz).toMatchObject({ anfrageId: "an-rg", status: "offen" });
    expect(offene()).toBe(2);
  });
  it("une Rückforderung d'une AUTRE Anfrage ne bloque pas", async () => {
    mitAnfrage("angenommen");
    MEM["state:fuelreq"].rueckzahlungen = [{ id: "rz-x", anfrageId: "an-andere", betrag: 5, status: "erledigt", createdAt: T }];
    await expect(anfordern()).resolves.toMatchObject({ anfrageId: "an-rg" });
  });
});

// D4 · l'interrupteur : AUS (défaut, clé absente ou autre valeur) = le comportement d'avant, mot pour mot.
describe("D4 · interrupteur kraftstoff:rueckzahlung_nur_genehmigt", () => {
  it("nom de la clé et lecture « an » seulement", () => {
    expect(RUECKZAHLUNG_NUR_GENEHMIGT_SCHALTER).toBe("kraftstoff:rueckzahlung_nur_genehmigt");
    expect(rueckzahlungNurGenehmigtAn({ "kraftstoff:rueckzahlung_nur_genehmigt": "an" })).toBe(true);
    for (const v of [undefined, "aus", "ein", "AN", true, 1]) expect(rueckzahlungNurGenehmigtAn({ "kraftstoff:rueckzahlung_nur_genehmigt": v })).toBe(false);
    expect(rueckzahlungNurGenehmigtAn(null)).toBe(false);
  });
  for (const karte of [{}, { "kraftstoff:rueckzahlung_nur_genehmigt": "aus" }]) {
    it(`AUS (${JSON.stringify(karte)}) : Anfrage « eingereicht » → Rückforderung angelegt comme avant`, async () => {
      _readFromFuerBank(karte);
      mitAnfrage("eingereicht");
      await expect(anfordern()).resolves.toMatchObject({ anfrageId: "an-rg", status: "offen" });
      expect(offene()).toBe(1);
    });
    it(`AUS (${JSON.stringify(karte)}) : seconde après une « erledigt » → acceptée comme avant ; après une « offen » → refusée comme avant`, async () => {
      _readFromFuerBank(karte);
      mitAnfrage("angenommen");
      MEM["state:fuelreq"].rueckzahlungen = [{ id: "rz-alt", anfrageId: "an-rg", betrag: 25, status: "erledigt", createdAt: T }];
      await expect(anfordern()).resolves.toMatchObject({ anfrageId: "an-rg" });
      MEM["state:fuelreq"].rueckzahlungen = [{ id: "rz-alt", anfrageId: "an-rg", betrag: 25, status: "offen", createdAt: T }];
      await expect(anfordern()).rejects.toThrow(/Rückzahlung bereits angefordert/);
    });
  }
});
