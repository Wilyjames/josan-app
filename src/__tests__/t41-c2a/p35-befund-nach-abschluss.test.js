// ============================================================
//  P35 (train 41, couloir C2a, QCM K0304.11b) — un Befund peut naître dans un
//  mois clos sans changer ses chiffres, sous read_from["statistik.befund_nach_abschluss"].
//  AUS (défaut) : la porte d'avant, mot pour mot (le banc e1 la garde aussi).
//  EIN : Befund et Aufgabe entrent dans le mois clos, marqués ; leur chemin de
//  retour (zurücknehmen, trennen) reste ouvert ; mesurer (abschliessen) et
//  rouvrir gardent leur porte (rouvrir n'est pas mesuré ici : sans Befund clos, il ne fait rien) ; la photo du mois ne bouge pas. Monde inventé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { befundRepository, BEFUND_NACH_ABSCHLUSS_SCHALTER } from "../../modules/statistik/befunde.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";

const BEFUND = {
  baustelle: "BAU-TEST", titel: "Doppelte Position", beschreibung: "Erfundene Welt.",
  besitzerRolle: "verwaltung", frist: "2026-10-10",
  nachweis: "Eine der beiden Positionen ist storniert.", betrag: 100, vorherWert: -500,
  monat: "2026-09", belege: [{ art: "kostenposition", id: "KP-A" }, { art: "kostenposition", id: "KP-B" }],
};
const STAT = { name: "Stat", rolle: "Statistiker", drole: "statistiker" };

async function septemberSchliessen() {
  setVerlaufAkteur({ name: "Chefin", rolle: "Geschäftsführung", drole: "master" });
  await abschlussRepository.schliessen({ monat: "2026-09", akteur: "Chefin", rolle: "master" });
  setVerlaufAkteur(STAT);
  expect(await abschlussRepository.istGeschlossen("2026-09")).toBe(true);
}
const foto = async () => JSON.stringify(((await sGet(ABSCHLUSS_KEY, {})) || {})["2026-09"]);

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur(STAT); });
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

describe("P35 · Befund dans un mois clos", () => {
  it("le nom de l'interrupteur", () => expect(BEFUND_NACH_ABSCHLUSS_SCHALTER).toBe("statistik.befund_nach_abschluss"));

  it("AUS (absent) : le mois clos refuse le Befund et l'Aufgabe, comme avant", async () => {
    _readFromFuerBank({});
    const alt = await befundRepository.befundAnlegen(BEFUND, "Stat");
    await septemberSchliessen();
    await expect(befundRepository.befundAnlegen({ ...BEFUND, titel: "Zweiter" }, "Stat")).rejects.toThrow(/abgeschlossen/);
    await expect(befundRepository.aufgabeVerknuepfen({ id: alt.id, akteur: "Stat" })).rejects.toThrow(/abgeschlossen/);
    expect(await befundRepository.liste()).toHaveLength(1);
  });

  it("EIN : le Befund naît, marqué nachAbschluss, et la photo du mois ne bouge pas", async () => {
    _readFromFuerBank({ [BEFUND_NACH_ABSCHLUSS_SCHALTER]: "an" });
    await septemberSchliessen();
    const vorher = await foto();
    const b = await befundRepository.befundAnlegen(BEFUND, "Stat");
    expect(b.nachAbschluss).toBe(true);
    expect(b.monat).toBe("2026-09");
    expect(await foto()).toBe(vorher);
  });

  it("EIN : un mois ouvert ne marque rien", async () => {
    _readFromFuerBank({ [BEFUND_NACH_ABSCHLUSS_SCHALTER]: "an" });
    const b = await befundRepository.befundAnlegen(BEFUND, "Stat");
    expect(b.nachAbschluss).toBeUndefined();
  });

  it("EIN : l'Aufgabe se lie et se sépare ; le Befund posé après se retire", async () => {
    _readFromFuerBank({ [BEFUND_NACH_ABSCHLUSS_SCHALTER]: "an" });
    await septemberSchliessen();
    const b = await befundRepository.befundAnlegen(BEFUND, "Stat");
    const lie = await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "Stat" });
    expect(lie.aufgabeId).toBeTruthy();
    expect(lie.aufgabeNachAbschluss).toBe(true);
    const getrennt = await befundRepository.aufgabeTrennen({ id: b.id, grund: "Falsche Aufgabe.", akteur: "Stat" });
    expect(getrennt.aufgabeId).toBeNull();
    const zurueck = await befundRepository.befundZuruecknehmen({ id: b.id, grund: "Doch kein Befund.", akteur: "Stat" });
    expect(zurueck.status).toBe("zurueckgenommen");
  });

  it("EIN : mesurer reste fermé ; un Befund d'AVANT la clôture ne se retire pas", async () => {
    _readFromFuerBank({ [BEFUND_NACH_ABSCHLUSS_SCHALTER]: "an" });
    const alt = await befundRepository.befundAnlegen(BEFUND, "Stat");
    await septemberSchliessen();
    const neu = await befundRepository.befundAnlegen({ ...BEFUND, titel: "Nach dem Abschluss" }, "Stat");
    await expect(befundRepository.befundAbschliessen({ id: neu.id, nachherWert: -1, grund: "x", akteur: "Stat" })).rejects.toThrow(/abgeschlossen/);
    await expect(befundRepository.befundZuruecknehmen({ id: alt.id, grund: "x", akteur: "Stat" })).rejects.toThrow(/abgeschlossen/);
  });
});
