// BA-05 · VT2609 AB2-3 : le registre §23b des Fahrgemeinschaften garde le
// droit « Fahrgemeinschaft », derrière `fahrgemeinschaft_register_recht`
// (AUS par défaut). Fiche : docs/schalter/fahrgemeinschaft-register-recht.md.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fahrgemeinschaftenRepository as R, FAHRGN_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const fg = () => ({ id: "fg1", datum: "2026-11-20", baustelle: "B", status: "Bestätigt", fahrer: { maId: "m1", name: "A" }, mitfahrer: [] });
beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur(null);
  await sSet(FAHRGN_KEY, { fahrgemeinschaften: [fg()] }); });
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); });
const status = async () => (await R.liste()).find((x) => x.id === "fg1").status;

describe("fahrgemeinschaft_register_recht", () => {
  it("AUS (défaut) : comme aujourd'hui, la Lohn termine la FG", async () => {
    await R.statusSetzen("fg1", "Beendet", "Lohn", "test", { rolle: "lohn" });
    expect(await status()).toBe("Beendet");
  });
  it("AN : un rôle nommé sans droit est refusé, rien n'est écrit", async () => {
    _readFromFuerBank({ fahrgemeinschaft_register_recht: "an" });
    await expect(R.statusSetzen("fg1", "Beendet", "Lohn", "test", { rolle: "lohn", schreibRechte: null })).rejects.toThrow(/Schreibrecht/);
    expect(await status()).toBe("Bestätigt");
    await expect(R.ablehnen({ id: "v1", datum: "2026-11-21", baustelle: "B", rolle: "lohn" }, "nein", "Lohn")).rejects.toThrow(/Schreibrecht/);
  });
  it("AN : sans rôle (machine, banc) ça passe ; le droit passe", async () => {
    _readFromFuerBank({ fahrgemeinschaft_register_recht: "an" });
    await R.statusSetzen("fg1", "Problem", "System", "x");
    expect(await status()).toBe("Problem");
    await R.statusSetzen("fg1", "Beendet", "EL", "fertig", { rolle: "einsatzleiter" });
    expect(await status()).toBe("Beendet");
  });
  it("rolle / schreibRechte ne s'écrivent pas dans la FG confirmée", async () => {
    const neu = await R.bestaetigen({ datum: "2026-11-22", baustelle: "C", uhrzeit: "07:00", plaetze: 4,
      fahrer: { maId: "m2", name: "B" }, mitfahrer: [{ maId: "m3", name: "C" }], rolle: "einsatzleiter", schreibRechte: null }, "EL");
    expect("rolle" in neu || "schreibRechte" in neu).toBe(false);
  });
  it("AN : sans rôle dans l'appel, la session (verlaufAkteur) décide — l'écran n'a rien à changer", async () => {
    _readFromFuerBank({ fahrgemeinschaft_register_recht: "an" });
    setVerlaufAkteur({ name: "Lohn Probe", rolle: "Lohn", drole: "lohn" });
    await expect(R.statusSetzen("fg1", "Beendet", "Lohn Probe", "test")).rejects.toThrow(/Schreibrecht|Berechtigung/);
    setVerlaufAkteur({ name: "EL Probe", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    await R.statusSetzen("fg1", "Beendet", "EL Probe", "fertig");
    expect(await status()).toBe("Beendet");
  });
});
