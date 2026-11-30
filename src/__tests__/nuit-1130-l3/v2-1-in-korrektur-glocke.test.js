// ============================================================
//  NUIT 30.11 · L3 vague 2 · (1) « Zur Korrektur zurückgeben » : la Frist
//  part avec la porte, et la cloche `ln_in_korrektur` arrive chez l'émetteur
//  (ln:in_korrektur_glocke_1130).
//  Rouge sur la base : la porte ignorait l'émetteur (aucune cloche ma:*).
//  Monde démo (mémoire). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { MEM, setDemo } = await import("../../lib/storage.js");
setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");
const { lnDossierRepository } = await import("../../modules/ln/dossierRepository.js");
const { einreicherVon, LN_IN_KORREKTUR_SCHALTER } = await import("../../modules/ln/inKorrekturGlocke.js");

const KEY = "23.11-29.11.26|0|2";
const REC = { st: "abgelehnt", quelle: "mitarbeiter", wer: "Bank Einreicher", fileId: "f-1", motiv: "Unterschrift fehlt", anzahlAblehnungen: 1, ts: "2026-11-25T08:00:00.000Z", pruefTs: "2026-11-25T09:00:00.000Z" };
const SD = { mitarbeiter: [{ id: "ma-bank-7", name: "Bank Einreicher", sprache: "de" }, { id: "ma-bank-8", name: "Bank Sakra" }] };
let gl = [], weg = [];

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM["state:ln"] = { [KEY]: { ...REC } };
  gl = []; weg = [];
  setVerlaufAkteur({ name: "Bank LNB", rolle: "lnb", drole: "lnb", droles: ["lnb"] });
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gl.push(n); return n; });
  vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation(async (id) => { weg.push(id); });
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); _readFromFuerBank(null); });

const setzen = () => lnDossierRepository.phaseSetzen({ key: KEY, phase: "in_korrektur", akteur: "Bank LNB", rolle: "lnb",
  grund: "Seite 2 fehlt", frist: "2026-12-03", einreicher: einreicherVon({ rec: REC }, SD), baustelle: "Baustelle B" });

describe("(1) AUS : la porte d'hier", () => {
  it("seule la cloche ln_phase au LN-Management ; rien pour l'émetteur", async () => {
    _readFromFuerBank({});
    await setzen();
    expect(gl.map((g) => g.typ)).toEqual(["ln_phase"]);
  });
});

describe("(1) AN : la reprise arrive chez l'émetteur, motif et Frist compris", () => {
  it("ln_in_korrektur → ma:<émetteur>, avec le motif et la Frist allemande ; la Frist est rangée", async () => {
    _readFromFuerBank({ [LN_IN_KORREKTUR_SCHALTER]: "an" });
    await setzen();
    const g = gl.find((x) => x.typ === "ln_in_korrektur");
    expect(g).toMatchObject({ an: "ma:ma-bank-7", id: "ln-in-korrektur:" + KEY, ziel: { tab: "antr", bereich: "ln" } });
    expect(g.text).toContain("Seite 2 fehlt");
    expect(g.text).toContain("03.12.2026");
    expect(MEM["state:ln"][KEY].korrekturFrist).toBe("2026-12-03");
  });
  it("une Frist illisible est refusée avant toute écriture", async () => {
    _readFromFuerBank({ [LN_IN_KORREKTUR_SCHALTER]: "an" });
    await expect(lnDossierRepository.phaseSetzen({ key: KEY, phase: "in_korrektur", akteur: "x", rolle: "lnb", grund: "Seite 2 fehlt", frist: "2026-02-30" })).rejects.toThrow(/Korrekturfrist/);
    expect(MEM["state:ln"][KEY].phase).toBeUndefined();
  });
  it("la reprise de la phase retire la cloche de l'émetteur", async () => {
    _readFromFuerBank({ [LN_IN_KORREKTUR_SCHALTER]: "an" });
    await setzen();
    await lnDossierRepository.phaseZuruecknehmen({ key: KEY, akteur: "Bank LNB", rolle: "lnb", grund: "versehentlich" });
    expect(weg).toContain("ln-in-korrektur:" + KEY);
  });
  it("l'émetteur se lit dans le rec (dépôt du terrain), pas dans le Kasten", () => {
    expect(einreicherVon({ rec: REC }, SD)).toEqual({ maId: "ma-bank-7", sprache: "de", name: "Bank Einreicher" });
    expect(einreicherVon({ rec: null }, SD)).toBe(null);
  });
});
