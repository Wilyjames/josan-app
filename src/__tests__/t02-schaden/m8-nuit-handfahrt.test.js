// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°178, décision 8A) — UNE FAHRT SAISIE À LA MAIN COMPTE COMME « VÉHICULE UTILISÉ ».
//
//  T02 (« Schaden / Unfall melden ») ouvre la déclaration sur tout véhicule que le Mitarbeiter a utilisé :
//  attribué, Zuordnung, PV, Fahrgemeinschaft confirmée. Les Fahrten saisies à la main par la Disposition
//  (state:fahrgemeinschaft.fahrten — celles que le Mitarbeiter voit dans son profil, « Fahrten ») n'étaient lues
//  ni par la règle du client, ni par la porte : l'homme qui a conduit ou voyagé dans le bus du parc ne trouvait
//  pas ce bus dans la liste. Changement de RÈGLE → clé neuve, AUS = hier.
//  La Fahrt est fabriquée par le VRAI dépôt (anlegen, einsteigen). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { fahrgemeinschaftRepository } from "../../modules/fahrgemeinschaft/repository.js";
import * as SM from "../../modules/fuhrpark/schadenMelden.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { heuteIso } from "../../lib/dates.js";

const { genutzteFahrzeuge, SCHADEN_TEXTE } = SM;
const CLE = "fuhrpark:schaden_handfahrt_zaehlt_1121";
const ETAT = () => ({
  fahrzeuge: [
    { id: "F-POOL", kennzeichen: "B-PL 1", name: "Pool-Bus", typ: "bus", status: "verfuegbar", mitarbeiterId: null, tuevBis: "2030-01-01" },
    { id: "F-FREMD", kennzeichen: "B-FR 3", name: "Fremd", typ: "auto", status: "verfuegbar", mitarbeiterId: "M7", tuevBis: "2030-01-01" }],
  zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: {}, dokumente: [], fahrzeugAnfragen: [], protokolle: [],
});
const FAHRER = { id: "M9", name: "P-Bank-Fahrer" };
const MITFAHRER = { id: "M1", name: "P-Bank-Ali" };
const DRITTER = { id: "M5", name: "P-Bank-Dritter" };
let fahrten;
const unfall = (wer, fz = "F-POOL") => fuhrparkRepository.schadenMelden({ fahrzeugId: fz, maId: wer.id, maName: wer.name, art: "unfall",
  beschreibung: "Parkrempler hinten", zeitpunkt: new Date(Date.now() - 3600000).toISOString() });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo(); _readFromFuerBank({ [CLE]: "an" });
  await sSet(FUHRPARK_KEY, ETAT());
  const f = await fahrgemeinschaftRepository.anlegen({ datum: heuteIso(), baustelle: "Bank-Baustelle", abfahrtZeit: "07:00", plaetze: 4,
    fahrzeugId: "F-POOL", fahrerId: FAHRER.id, fahrerName: FAHRER.name }, "EL");
  await fahrgemeinschaftRepository.einsteigen(f.id, { maId: MITFAHRER.id, name: MITFAHRER.name }, "EL");
  fahrten = await fahrgemeinschaftRepository.liste();
});

describe("NUIT 21.11 · T02 (n°178) — la Fahrt saisie à la main compte comme « véhicule utilisé » (sous clé)", () => {
  it("la forme réelle d'une Handfahrt : fahrerId + mitfahrer[], véhicule du parc", () => {
    expect(fahrten).toHaveLength(1);
    expect(fahrten[0]).toMatchObject({ fahrzeugId: "F-POOL", fahrerId: "M9" });
    expect(fahrten[0].mitfahrer.map((m) => m.maId)).toEqual(["M1"]);
  });
  it("la clé du lot : son nom, lue « an » seulement", () => {
    expect(SM.SCHADEN_HANDFAHRT_SCHALTER).toBe(CLE);
    expect(SM.schadenHandfahrtAn()).toBe(true);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) { _readFromFuerBank(k); expect(SM.schadenHandfahrtAn(), JSON.stringify(k)).toBe(false); }
  });
  it("la règle (pure) : avec les Fahrten, le conducteur ET le passager voient le véhicule ; le tiers non ; sans les Fahrten, personne", async () => {
    const fp = await sGet(FUHRPARK_KEY, null);
    expect(genutzteFahrzeuge({ fp, fahrten, ma: FAHRER })).toEqual(["F-POOL"]);
    expect(genutzteFahrzeuge({ fp, fahrten, ma: MITFAHRER })).toEqual(["F-POOL"]);
    expect(genutzteFahrzeuge({ fp, fahrten, ma: DRITTER })).toEqual([]);
    expect(genutzteFahrzeuge({ fp, ma: FAHRER })).toEqual([]);
    expect(genutzteFahrzeuge({ fp, fahrten: [{ ...fahrten[0], fahrzeugId: "privat" }, { ...fahrten[0], fahrzeugId: null }, null], ma: FAHRER })).toEqual([]);
  });
  it("la porte, clé ALLUMÉE : le conducteur et le passager déclarent un Unfall sur le véhicule de la Fahrt", async () => {
    expect(await unfall(FAHRER)).toMatchObject({ fahrzeugId: "F-POOL", schadenArt: "unfall", meldungMaId: "M9", panneStatus: "gemeldet" });
    expect(await unfall(MITFAHRER)).toMatchObject({ fahrzeugId: "F-POOL", meldungMaId: "M1" });
    expect((await sGet(FUHRPARK_KEY, null)).ereignisse).toHaveLength(2);
  });
  it("rien de plus large : le tiers reste refusé, et un véhicule étranger aussi", async () => {
    await expect(unfall(DRITTER)).rejects.toThrow(SCHADEN_TEXTE.nichtGenutzt);
    await expect(unfall(FAHRER, "F-FREMD")).rejects.toThrow(SCHADEN_TEXTE.nichtGenutzt);
  });
  for (const [nom, karte] of [["carte absente", null], ["clé absente", {}], ['""', { [CLE]: "" }], ['"aus"', { [CLE]: "aus" }], ['"ein"', { [CLE]: "ein" }], ["true", { [CLE]: true }], ['"AN"', { [CLE]: "AN" }]])
    it(`témoin des cartes — ${nom} : éteint, la porte refuse le conducteur d'une Handfahrt (l'app d'hier)`, async () => {
      _readFromFuerBank(karte);
      await expect(unfall(FAHRER)).rejects.toThrow(SCHADEN_TEXTE.nichtGenutzt);
      expect((await sGet(FUHRPARK_KEY, null)).ereignisse).toHaveLength(0);
    });
});
