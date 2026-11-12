// ============================================================
//  AUDIT G4b · 04.11.2026 — AUD-D14-006 (S1), le côté client.
//  Supprimer un projet effaçait ses Nachträge — même genehmigt/abgerechnet —
//  sans Papierkorb. Le retrait doit être ANNONCÉ (Listen-Wache) pour que le
//  serveur (20261104070000, banc PGlite voisin) dépose le projet et chaque
//  Nachtrag au Papierkorb ; le Verlauf nomme les avenants décidés qui partent.
//  n°126 tient : ils quittent la liste vive avec leur projet. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const aufrufe = [];
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: (k, v, teil) => { aufrufe.push({ k, teil }); return echt.sSet(k, v, teil); } };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { projekteRepository } = await import("../../modules/projekte/repository.js");
const { PROJEKTE_KEY, NACHTRAG_KEY } = await import("../../modules/projekte/logic.js");
const { listenFormen } = await import("../../lib/schrumpfRefus.js");

beforeEach(() => {
  setDemo(true);
  aufrufe.length = 0;
  MEM[PROJEKTE_KEY] = [{ id: "p-a", titel: "AUDIT-PROJEKT-A" }, { id: "p-b", titel: "AUDIT-PROJEKT-B" }];
  MEM[NACHTRAG_KEY] = [
    { id: "n1", nr: "N-001", projektId: "p-a", status: "genehmigt", betrag: 950 },
    { id: "n2", nr: "N-002", projektId: "p-a", status: "abgerechnet", betrag: 500 },
    { id: "n3", nr: "N-003", projektId: "p-a", status: "erfasst", betrag: 20 },
    { id: "n9", nr: "N-009", projektId: "p-b", status: "genehmigt", betrag: 111 },
  ];
});

describe("AUD-D14-006 · le projet et ses Nachträge passent par le Papierkorb", () => {
  it("les deux clés sont gardées par la Listen-Wache (formes du client = serveur)", () => {
    expect(listenFormen(PROJEKTE_KEY)).toEqual([{ teil: "", pfad: [], form: "liste", id: "id" }]);
    expect(listenFormen(NACHTRAG_KEY)).toEqual([{ teil: "", pfad: [], form: "liste", id: "id" }]);
  });

  it("le retrait est annoncé : ids du projet et de CHAQUE Nachtrag, avec le Grund", async () => {
    await projekteRepository.loeschen("p-a", "Test", "AUDIT Testdaten");
    const p = aufrufe.find((a) => a.k.endsWith(PROJEKTE_KEY));
    const n = aufrufe.find((a) => a.k.endsWith(NACHTRAG_KEY));
    expect(p && p.teil).toEqual({ entfernen: ["p-a"], grund: "AUDIT Testdaten" });
    // G25 (le propriétaire 09.11.2026) : seul le Nachtrag NON décidé (n3) part, annoncé, au Papierkorb ;
    // genehmigt (n1) et abgerechnet (n2) restent, ARCHIVÉS (jamais supprimés).
    expect(n && n.teil).toEqual({ entfernen: ["n3"], grund: "AUDIT Testdaten" });
    expect(MEM[NACHTRAG_KEY].map((x) => [x.id, !!x.archiviert])).toEqual([["n1", true], ["n2", true], ["n9", false]]);
  });
});
