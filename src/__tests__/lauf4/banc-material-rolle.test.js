// ============================================================
//  LAUF 4 · banc · la décision de Rückgabe porte le rôle de l'écran
//  (05.11.2026). MaterialVerfolgung.jsx:653 appelle rueckgabeEntscheiden avec
//  `rolle: drole` ; l'adaptateur du banc le laissait tomber, et la garde
//  (material/repository.js:161) refusait le Material lui-même — dix gestes
//  rouges de la course 8 qui accusaient la matrice des droits à tort.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { AUFRUFER } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("banc · materialRepository.rueckgabeEntscheiden", () => {
  it("l'objet passé à la porte porte le rôle de la session", async () => {
    await sSet("state:material", { inventar: [], bewegungen: [], rueckgaben: [{ id: "rg-1", status: "pruefung", artikelId: "a1", maId: "m03", menge: 1 }] });
    const ctx = { akteur: { name: "Tim Reuter", drole: "material" }, geste: { id: "essai" } };
    const r = await AUFRUFER["materialRepository.rueckgabeEntscheiden"]({ status: "akzeptiert" }, ctx);
    expect(r.args[0]).toMatchObject({ id: "rg-1", status: "akzeptiert", rolle: "material" });
  });
  it("un rôle que le geste nomme lui-même l'emporte", async () => {
    await sSet("state:material", { inventar: [], bewegungen: [], rueckgaben: [{ id: "rg-1", status: "pruefung", artikelId: "a1", maId: "m03", menge: 1 }] });
    const ctx = { akteur: { name: "Tim Reuter", drole: "material" }, geste: { id: "essai" } };
    const r = await AUFRUFER["materialRepository.rueckgabeEntscheiden"]({ status: "akzeptiert", rolle: "teamleiter", schreibRechte: null }, ctx);
    expect(r.args[0].rolle).toBe("teamleiter");
    expect(r.args[0].schreibRechte).toBe(null);
  });
});
