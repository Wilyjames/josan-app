// ============================================================
//  PN-07 (train 41, couloir C3b, 14.11.2026) — QCM K21.17(b) : un ou plusieurs Zahlungseingänge sur un
//  Nachtrag facturé, tracés au Verlauf. Source feat/qcm-g1 @48a53638f6, réécrit sur le gel 39 @cad00277cf.
//  Derrière read_from["projekte:nachtrag_zahlung"] = "an".
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { NACHTRAG_ZAHLUNG_SCHALTER, nachtragZahlungFehler, nachtragZahlungSummeCt, nachtragErloesCt } from "../nachtrag.js";
import { projekteRepository } from "../repository.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _readFromFuerBank({}); });
afterEach(() => { _readFromFuerBank({}); setDemo(false); });

const abgerechnet = async () => {
  const n = await projekteRepository.nachtragErfassen({ projektId: "P1", betreff: "Mehrstunden", betrag: 1000 }, "PM");
  await projekteRepository.nachtragStatus(n.id, "pruefung", "PM", "");
  await projekteRepository.nachtragStatus(n.id, "eingereicht", "PM", "");
  await projekteRepository.nachtragStatus(n.id, "genehmigt", "GF", "ok", { istGf: true });
  return projekteRepository.nachtragStatus(n.id, "abgerechnet", "LNB", "", { rechnungNr: "R-2026-117" });
};

describe("PN-07 · Zahlungseingang am Nachtrag", () => {
  it("la règle : montant > 0 et date lisible ; somme en centimes", () => {
    expect(nachtragZahlungFehler({ betrag: "", datum: "2026-11-14" })).toMatch(/Zahlungsbetrag/);
    expect(nachtragZahlungFehler({ betrag: 0, datum: "2026-11-14" })).toMatch(/größer als 0/);
    expect(nachtragZahlungFehler({ betrag: 10, datum: "" })).toMatch(/Datum/);
    expect(nachtragZahlungFehler({ betrag: 10, datum: "14.11.2026" })).toMatch(/JJJJ/);
    expect(nachtragZahlungFehler({ betrag: "12,50", datum: "2026-11-14" })).toBeNull();
    expect(nachtragZahlungSummeCt({ zahlungen: [{ betrag: 400 }, { betrag: 100.5 }] })).toBe(50050);
    expect(nachtragZahlungSummeCt({})).toBe(0);
  });
  it("AUS (défaut) : la porte refuse, rien ne s'écrit", async () => {
    const n = await abgerechnet();
    await expect(projekteRepository.nachtragZahlung({ id: n.id, betrag: 400, datum: "2026-11-14" }, "LNB")).rejects.toThrow(/freigeschaltet/);
    expect((MEM["state:nachtraege"] || []).find((x) => x.id === n.id).zahlungen).toBeUndefined();
  });
  it("AN : plusieurs versements, sans toucher au statut ni à l'Erlös", async () => {
    _readFromFuerBank({ [NACHTRAG_ZAHLUNG_SCHALTER]: "an" });
    const n = await abgerechnet();
    await projekteRepository.nachtragZahlung({ id: n.id, betrag: 400, datum: "2026-11-14", hinweis: "1. Rate" }, "LNB");
    const z = await projekteRepository.nachtragZahlung({ id: n.id, betrag: "100,50", datum: "2026-11-20" }, "LNB");
    expect(z.status).toBe("abgerechnet");
    expect(z.zahlungen.map((x) => x.betrag)).toEqual([400, 100.5]);
    expect(z.zahlungen[0]).toMatchObject({ datum: "2026-11-14", hinweis: "1. Rate" });
    expect(nachtragZahlungSummeCt(z)).toBe(50050);
    expect(nachtragErloesCt(z), "l'Erlös ne bouge pas").toBe(100000);
  });
  it("AN : refusé sur un Nachtrag pas encore facturé, et sur une saisie fausse", async () => {
    _readFromFuerBank({ [NACHTRAG_ZAHLUNG_SCHALTER]: "an" });
    const n = await projekteRepository.nachtragErfassen({ projektId: "P1", betreff: "x", betrag: 50 }, "PM");
    await expect(projekteRepository.nachtragZahlung({ id: n.id, betrag: 50, datum: "2026-11-14" }, "LNB")).rejects.toThrow(/abgerechneten/);
    const a = await abgerechnet();
    await expect(projekteRepository.nachtragZahlung({ id: a.id, betrag: -5, datum: "2026-11-14" }, "LNB")).rejects.toThrow(/größer als 0/);
  });
  it("l'écran monte le bloc sous l'interrupteur seulement", () => {
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/schalterAn\(NACHTRAG_ZAHLUNG_SCHALTER\) && <NachtragZahlung /);
  });
});
