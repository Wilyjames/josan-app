// ============================================================
//  N3 A5 suite — ÉMETTEUR « neuer_auftrag » : projekteRepository.anlegen. Données INVENTÉES.
//   AUS : le projet se crée comme hier, aucun événement ; AN : UN événement par projet créé, référence hachée, ni titre ni
//   Kunde ni Projekt-Nr ; le double clic (schonVorhanden) n'émet rien de plus ; une panne de la porte ne casse pas la création.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { projekteRepository as R } from "../../modules/projekte/repository.js";
import { rpc, AN, karte, aus, gesendet, warten, HEX16 } from "./_8-emit-welt.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); rpc.mockClear(); });
afterEach(() => aus());
const FELDER = { titel: "Bahnhof Talheim (erfunden)", kunde: "Kunde Beispiel", pnr: "P-4711" };

describe("neuer_auftrag à la création d'un projet", () => {
  it("AUS : le projet est créé, aucun événement", async () => {
    aus();
    const p = await R.anlegen(FELDER, "Leitung (erfunden)");
    await warten();
    expect(p.id).toBeTruthy();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("AN : un événement, référence hachée, rien du projet en clair", async () => {
    karte(AN);
    await R.anlegen(FELDER, "Leitung (erfunden)");
    await warten();
    const e = gesendet(rpc);
    expect(e).toEqual([{ art: "neuer_auftrag", objektArt: "projekt", objektRef: expect.stringMatching(HEX16), titel: "Neuer Auftrag" }]);
    expect(JSON.stringify(e)).not.toMatch(/talheim|beispiel|4711/i);
  });
  it("le double clic rend le même projet et n'émet rien de plus", async () => {
    karte(AN);
    await R.anlegen(FELDER, "Leitung (erfunden)");
    const zwei = await R.anlegen(FELDER, "Leitung (erfunden)");
    await warten();
    expect(zwei.schonVorhanden).toBe(true);
    expect(rpc).toHaveBeenCalledTimes(1);
  });
  it("la porte tombe : le projet est créé quand même", async () => {
    karte(AN);
    rpc.mockImplementationOnce(async () => { throw new Error("weg"); });
    const p = await R.anlegen({ ...FELDER, pnr: "P-4712" }, "Leitung (erfunden)");
    await warten();
    expect(p.id).toBeTruthy();
  });
});
