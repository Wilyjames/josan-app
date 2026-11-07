// Sonde C.rel-didem T1 — à poser dans src/__tests__/lauf4/ sur ecce39426.
import { describe, it, expect, beforeEach } from "vitest";
import { faelleRepository } from "../../modules/einsatzsteuerung/repository.js";
import { monde, journal } from "./_didem-banc.js";
const FALL = { schluessel: "fall:VT2609-B01:2026-11-26:unterkunft", baustelle: "VT2609-B01",
  datum: "2026-11-26", zielBereich: "unterkunft", status: "offen", antwort: [] };
const A = { bereich: "unterkunft", wer: "dispo", text: "Zimmer ist reserviert.", am: "2026-11-26" };
const viv = async () => (((await faelleRepository.lesen())[FALL.schluessel] || {}).antwort || []).filter((x) => x && !x.zurueckgezogen);
describe("sonde C.rel-didem ㉕", () => {
  beforeEach(() => monde());
  it("S1 rejeu tardif du premier envoi après retrait → la réponse revit (mesuré : vivantes=1)", async () => {
    await faelleRepository.antworten({ ...FALL }, { ...A }, "dispo");
    await faelleRepository.antwortZuruecknehmen({ schluessel: FALL.schluessel, ...A, grund: "falsch" }, "dispo");
    await faelleRepository.antworten({ ...FALL }, { ...A }, "dispo");
    expect((await viv()).length).toBe(1);
  });
  it("S2 course : deux envois concurrents → 1 réponse, 1 journal", async () => {
    await Promise.all([faelleRepository.antworten({ ...FALL }, { ...A }, "dispo"), faelleRepository.antworten({ ...FALL }, { ...A }, "dispo")]);
    expect((await viv()).length).toBe(1);
    expect((await journal("einsatzsteuerung", "fall_beantwortet")).length).toBe(1);
  });
  it("S3 autre jour → deux réponses", async () => {
    await faelleRepository.antworten({ ...FALL }, { ...A }, "dispo");
    await faelleRepository.antworten({ ...FALL }, { ...A, am: "2026-11-27" }, "dispo");
    expect((await viv()).length).toBe(2);
  });
});
