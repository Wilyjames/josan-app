// AUDIT 1111 · aup-pj-06 — Supprimer un projet écrit en DEUX temps
// (repository.js loeschen : state:projekte, puis state:nachtraege). Si la
// seconde écriture tombe (hors ligne, conflit), le projet est déjà parti ; au
// nouvel essai, `schonWeg` rend la main AVANT les Nachträge : les avenants
// non décidés restent pour toujours, orphelins, et le Kopf de ProjekteBereich
// (offenAlle) les compte encore « offen ».
// Le banc pose l'état exact laissé par la panne, puis rejoue le geste.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { projekteRepository } from "../../modules/projekte/repository.js";
import { PROJEKTE_KEY, NACHTRAG_KEY } from "../../modules/projekte/logic.js";

beforeEach(() => {
  setDemo(true);
  MEM[PROJEKTE_KEY] = [{ id: "p-b", titel: "Autre Projekt" }];           // p-a déjà retiré (1re écriture passée)
  MEM[NACHTRAG_KEY] = [
    { id: "n1", nr: "N-001", projektId: "p-a", status: "erfasst", betrag: 100 },   // 2e écriture tombée
    { id: "n9", nr: "N-001", projektId: "p-b", status: "erfasst", betrag: 50 },
  ];
});

describe("aup-pj-06 · rejouer la suppression termine le travail", () => {
  it("le Nachtrag non décidé du projet parti ne reste pas", async () => {
    await projekteRepository.loeschen("p-a", "Test", "Testdaten");
    expect(MEM[NACHTRAG_KEY].map((n) => n.id)).toEqual(["n9"]);
  });
});
