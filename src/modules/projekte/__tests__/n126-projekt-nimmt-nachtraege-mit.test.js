// ============================================================
//  13.08 · DÉFAUT n°126 — LE PROJET PARTAIT SANS SES AVENANTS.
//
//  Mesuré UNE HEURE après avoir créé le bouton du n°123. Les deux projets
//  supprimés, `state:nachtraege` gardait encore :
//
//      N-001  genehmigt    projektId: bhauh35 → n'existe plus
//      N-002  abgerechnet  projektId: bhauh35 → n'existe plus
//      N-003  abgelehnt    projektId: bhauh35 → n'existe plus
//
//  Trois orphelins. Et le dialogue les annonçait — « 3 Nachtrag/Nachträge ».
//  **Deuxième fois dans la même journée qu'un dialogue de ma main promet une
//  destruction qui n'a pas lieu** (n°125 pour les Unterkünfte). La leçon ne
//  passe pas en l'écrivant : elle passe en la vérifiant.
//
//  POURQUOI ILS PARTENT, alors que les contrats de logement RESTENT :
//  un Nachtrag n'existe QUE par son projet — c'est un avenant à CE contrat-là,
//  il ne veut plus rien dire sans lui. Un contrat de location lie l'entreprise
//  à un bailleur extérieur et documente des loyers versés : il survit à
//  l'objet loué.
//
//  La frontière n'est pas « est-ce un montant ? » mais **« cet objet a-t-il
//  encore un sens seul ? »**. Le montant ne se perd pas pour autant : le
//  Verlauf garde chaque avenant accordé, avec sa somme et sa date.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { projekteRepository } from "../repository.js";
import { PROJEKTE_KEY, NACHTRAG_KEY } from "../logic.js";

beforeEach(() => {
  setDemo(true);
  MEM[PROJEKTE_KEY] = [
    { id: "p-a", titel: "FINALTEST-PROJEKT-001", budget: { gesamt: 600 } },
    { id: "p-b", titel: "AUTRE-PROJEKT", budget: { gesamt: 900 } },
  ];
  // Forme réelle, vérifiée en production le 13.08 : un TABLEAU NU.
  MEM[NACHTRAG_KEY] = [
    // QCM A5 (30.10.2026, Inhaber) : un avenant genehmigt/abgerechnet TIENT le
    // projet (⑧). Les avenants qui partent avec lui sont donc ceux d'avant
    // l'accord, refusés ou stornierts (A5.b).
    { id: "n1", nr: "N-001", projektId: "p-a", status: "storniert", betrag: 950 },
    { id: "n2", nr: "N-002", projektId: "p-a", status: "eingereicht", betrag: 500 },
    { id: "n3", nr: "N-003", projektId: "p-a", status: "abgelehnt", betrag: 200 },
    { id: "n9", nr: "N-009", projektId: "p-b", status: "genehmigt", betrag: 111 },
  ];
});

describe("n°126 · un projet emporte ses avenants", () => {
  it("① le défaut, reproduit : les Nachträge du projet partent", async () => {
    await projekteRepository.loeschen("p-a", "Test", "Testdaten");
    expect((MEM[NACHTRAG_KEY] || []).filter((n) => n.projektId === "p-a"),
      "un avenant sans son projet ne veut plus rien dire").toEqual([]);
  });

  it("② quel que soit leur statut hors accordé/facturé — même « storniert »", async () => {
    await projekteRepository.loeschen("p-a", "Test", "Testdaten");
    const nrs = (MEM[NACHTRAG_KEY] || []).map((n) => n.nr);
    for (const n of ["N-001", "N-002", "N-003"]) expect(nrs).not.toContain(n);
  });

  it("③ LES AVENANTS D'UN AUTRE PROJET NE BOUGENT PAS", async () => {
    await projekteRepository.loeschen("p-a", "Test", "Testdaten");
    expect((MEM[NACHTRAG_KEY] || []).map((n) => n.nr)).toEqual(["N-009"]);
  });

  it("④ et l'autre projet non plus", async () => {
    await projekteRepository.loeschen("p-a", "Test", "Testdaten");
    expect((MEM[PROJEKTE_KEY] || []).map((p) => p.id)).toEqual(["p-b"]);
  });

  it("⑤ le motif reste obligatoire — on ne supprime pas sans raison", async () => {
    await expect(projekteRepository.loeschen("p-a", "Test", "")).rejects.toThrow(/Grund/);
    expect((MEM[NACHTRAG_KEY] || []).length, "et rien n'a bougé").toBe(4);
  });

  it("⑥ LA FORME : le magasin reste un tableau nu", async () => {
    // `state:nachtraege` n'est PAS une enveloppe — contrairement aux magasins
    // d'Unterkunft. Vérifié en production avant d'écrire, précisément parce
    // que le n°125 (b) m'a appris à ne plus le supposer.
    await projekteRepository.loeschen("p-a", "Test", "Testdaten");
    expect(Array.isArray(MEM[NACHTRAG_KEY])).toBe(true);
  });

  it("⑧ QCM A5 : un avenant genehmigt ou abgerechnet bloque la suppression, rien ne bouge", async () => {
    for (const status of ["genehmigt", "abgerechnet"]) {
      MEM[NACHTRAG_KEY] = [{ id: "n1", nr: "N-001", projektId: "p-a", status, betrag: 950 }];
      await expect(projekteRepository.loeschen("p-a", "Test", "Testdaten")).rejects.toThrow(/stornieren/);
      expect(MEM[NACHTRAG_KEY].length).toBe(1);
      expect((MEM[PROJEKTE_KEY] || []).map((p) => p.id)).toContain("p-a");
    }
  });

  it("⑦ un projet SANS avenant se supprime sans bruit", async () => {
    MEM[NACHTRAG_KEY] = [];
    await expect(projekteRepository.loeschen("p-a", "Test", "Testdaten")).resolves.toBeUndefined();
    expect(MEM[NACHTRAG_KEY]).toEqual([]);
  });
});
