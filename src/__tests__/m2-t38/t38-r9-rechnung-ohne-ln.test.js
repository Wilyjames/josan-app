// ============================================================
//  M2.t-serveur · T38 / R9 (12.11.2026) — « facture sans LN refusée ».
//  Interrupteur read_from["db:pflichten"] = "ein" (STANDARD AUS) — valeur unifiée le 12.11 (M2), une seule pour client et serveur.
//    AUS : la facture se rattache comme aujourd'hui, avec ou sans LN.
//    EIN : un Kasten sans LN ACCEPTÉ (geprueft / whatsapp / excel) refuse le rattachement (bestaetigen
//          et zeitraumZuordnen, le lot entier ou rien) ; un LN seulement « hochgeladen » ne suffit pas.
//  DONNÉES INVENTÉES. Mode démo, magasin en mémoire.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { rechnungRepository } from "../../modules/ln/rechnungRepository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const TAG = "07.09-13.09.26";
const K0 = `${TAG}|0`, K1 = `${TAG}|1`;
const NR = "RE-T38-0001";
const zuordnung = () => MEM["state:rechnungzuordnung"] || {};
const ln = (map) => { MEM["state:ln"] = map; };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  _readFromFuerBank(null);
});
afterAll(() => _readFromFuerBank(null));

describe("T38 · R9 — interrupteur AUS : l'app d'aujourd'hui", () => {
  it("une facture se rattache à un Kasten sans LN", async () => {
    await rechnungRepository.bestaetigen({ key: K0, nr: NR, betrag: 100, akteur: "LNB", baustelle: "BS-T38" });
    expect(zuordnung()[K0]?.bestaetigt).toBe(true);
  });
});

describe("T38 · R9 — interrupteur EIN : facture sans LN refusée", () => {
  beforeEach(() => _readFromFuerBank({ "db:pflichten": "ein" }));
  it("aucun LN : refus, rien n'est écrit", async () => {
    await expect(rechnungRepository.bestaetigen({ key: K0, nr: NR, betrag: 100, akteur: "LNB", baustelle: "BS-T38" })).rejects.toThrow(/R9/);
    expect(zuordnung()[K0]).toBeUndefined();
  });
  it("LN seulement hochgeladen : refus", async () => {
    ln({ [`${K0}|0`]: { st: "hochgeladen", quelle: "sakra" } });
    await expect(rechnungRepository.bestaetigen({ key: K0, nr: NR, betrag: 100, akteur: "LNB", baustelle: "BS-T38" })).rejects.toThrow(/R9/);
  });
  it("LN accepté (geprueft) sur le Kasten : la facture se rattache", async () => {
    ln({ [`${K0}|2`]: { st: "geprueft", quelle: "sakra" } });
    await rechnungRepository.bestaetigen({ key: K0, nr: NR, betrag: 100, akteur: "LNB", baustelle: "BS-T38" });
    expect(zuordnung()[K0]?.bestaetigt).toBe(true);
  });
  it("LN accepté d'un AUTRE Kasten ne couvre pas", async () => {
    ln({ [`${K1}|0`]: { st: "geprueft", quelle: "sakra" } });
    await expect(rechnungRepository.bestaetigen({ key: K0, nr: NR, betrag: 100, akteur: "LNB", baustelle: "BS-T38" })).rejects.toThrow(/R9/);
  });
  it("lot sur Leistungszeitraum : un Kasten non couvert → le lot entier refusé, rien n'est écrit", async () => {
    ln({ [`${K0}|0`]: { st: "geprueft", quelle: "sakra" } });
    await expect(rechnungRepository.zeitraumZuordnen({ keys: [K0, K1], nr: NR, betrag: 200, von: "2026-09-07", bis: "2026-09-13", akteur: "LNB", baustellen: ["BS-T38"] })).rejects.toThrow(/R9/);
    expect(zuordnung()[K0]).toBeUndefined();
    expect(zuordnung()[K1]).toBeUndefined();
  });
  it("lot entièrement couvert : rattaché", async () => {
    ln({ [`${K0}|0`]: { st: "geprueft" }, [`${K1}|box`]: { st: "excel" } });
    await rechnungRepository.zeitraumZuordnen({ keys: [K0, K1], nr: NR, betrag: 200, von: "2026-09-07", bis: "2026-09-13", akteur: "LNB", baustellen: ["BS-T38"] });
    expect(zuordnung()[K0]?.bestaetigt && zuordnung()[K1]?.bestaetigt).toBe(true);
  });
});
