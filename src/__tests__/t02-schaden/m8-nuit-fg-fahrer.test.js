// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark) — LE CONDUCTEUR D'UNE FAHRGEMEINSCHAFT
//  CONFIRMÉE N'AVAIT PAS « UTILISÉ » SON VÉHICULE.
//
//  T02 (« Schaden / Unfall melden », fuhrpark:schaden_jedes_fahrzeug) ouvre la
//  déclaration sur tout véhicule que le Mitarbeiter a utilisé, dont « une
//  Fahrgemeinschaft où il est conducteur ou passager ». La règle lisait
//  `g.fahrerId` / `g.fahrerName` : la forme d'une Fahrt saisie à la main.
//  Une Fahrgemeinschaft CONFIRMÉE (state:fahrgemeinschaften, celle que lisent
//  l'écran, la règle et la porte serveur) porte `fahrer: { maId, name }`
//  (fahrgemeinschaft/logic.js, `fahrer: { maId: fahrer.maId, … }`, et
//  `bestaetigen` qui la recopie). Le passager était reconnu, le conducteur non :
//  l'homme au volant ne voyait pas le véhicule dans la liste, et la porte lui
//  répondait « Dieses Fahrzeug hast du nicht genutzt ».
//
//  Ce banc fabrique la Fahrgemeinschaft par le VRAI dépôt (`bestaetigen`),
//  pas par une forme écrite à la main. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { fahrgemeinschaftenRepository } from "../../modules/fahrgemeinschaft/repository.js";
import { genutzteFahrzeuge, SCHADEN_TEXTE } from "../../modules/fuhrpark/schadenMelden.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { heuteIso } from "../../lib/dates.js";

const ETAT = () => ({
  fahrzeuge: [
    { id: "F-POOL", kennzeichen: "B-PL 1", name: "Pool-Bus", typ: "bus", status: "verfuegbar", mitarbeiterId: null, tuevBis: "2030-01-01" },
    { id: "F-FREMD", kennzeichen: "B-FR 3", name: "Fremd", typ: "auto", status: "verfuegbar", mitarbeiterId: "M7", tuevBis: "2030-01-01" }],
  zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: {}, dokumente: [], fahrzeugAnfragen: [], protokolle: [],
});
const FAHRER = { id: "M9", name: "P-Bank-Fahrer" };
const MITFAHRER = { id: "M1", name: "P-Bank-Ali" };
let fgListe;

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  await sSet(FUHRPARK_KEY, ETAT());
  await fahrgemeinschaftenRepository.bestaetigen({ datum: heuteIso(), baustelle: "Bank-Baustelle", uhrzeit: "07:00", plaetze: 4,
    fahrzeugId: "F-POOL", fahrer: { maId: FAHRER.id, name: FAHRER.name }, mitfahrer: [{ maId: MITFAHRER.id, name: MITFAHRER.name }] }, "EL");
  fgListe = await fahrgemeinschaftenRepository.liste();
});

describe("NUIT 21.11 · T02 — le conducteur d'une Fahrgemeinschaft confirmée a utilisé le véhicule", () => {
  it("la forme réelle : une FG confirmée porte fahrer:{maId,name}, pas fahrerId", () => {
    expect(fgListe).toHaveLength(1);
    expect(fgListe[0].fahrer).toMatchObject({ maId: "M9", name: "P-Bank-Fahrer" });
    expect(fgListe[0].fahrerId).toBeUndefined();
  });
  it("la règle : le passager ET le conducteur voient le véhicule de la Fahrgemeinschaft", async () => {
    const fp = await sGet(FUHRPARK_KEY, null);
    expect(genutzteFahrzeuge({ fp, fahrgemeinschaften: fgListe, ma: MITFAHRER })).toEqual(["F-POOL"]);
    expect(genutzteFahrzeuge({ fp, fahrgemeinschaften: fgListe, ma: FAHRER })).toEqual(["F-POOL"]);
  });
  it("le dépôt : le conducteur déclare un Unfall sur le véhicule de sa Fahrgemeinschaft", async () => {
    const e = await fuhrparkRepository.schadenMelden({ fahrzeugId: "F-POOL", maId: FAHRER.id, maName: FAHRER.name, art: "unfall",
      beschreibung: "Parkrempler hinten", zeitpunkt: new Date(Date.now() - 3600000).toISOString() });
    expect(e).toMatchObject({ fahrzeugId: "F-POOL", typ: "panne", schadenArt: "unfall", meldungMaId: "M9", panneStatus: "gemeldet" });
    expect((await sGet(FUHRPARK_KEY, null)).ereignisse).toHaveLength(1);
  });
  it("rien de plus large : qui n'est ni conducteur ni passager reste refusé, comme sur un véhicule étranger", async () => {
    const fp = await sGet(FUHRPARK_KEY, null);
    expect(genutzteFahrzeuge({ fp, fahrgemeinschaften: fgListe, ma: { id: "M5", name: "P-Bank-Dritter" } })).toEqual([]);
    await expect(fuhrparkRepository.schadenMelden({ fahrzeugId: "F-FREMD", maId: FAHRER.id, maName: FAHRER.name, art: "schaden",
      beschreibung: "Kratzer" })).rejects.toThrow(SCHADEN_TEXTE.nichtGenutzt);
  });
});
