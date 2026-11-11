// AUDIT 1111 · aup-pj-04 — « Bearbeiten » d'un Nachtrag LV (repository.js
// nachtragAendern) change `menge` et `betrag`, jamais `positionen[].menge`.
// Or le LV (lvLose.js nachtragMengenDesLos) ne lit QUE `positionen` :
// la Menge accordée au client n'atteint pas le Soll du Los ni son alarme.
// lvLose.js:204 annonce pourtant que la proposition se corrige par « Bearbeiten ».
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { projekteRepository } from "../../modules/projekte/repository.js";
import { PROJEKTE_KEY, NACHTRAG_KEY } from "../../modules/projekte/logic.js";
import { nachtragMengenDesLos } from "../../modules/projekte/lvLose.js";

beforeEach(() => {
  setDemo(true);
  MEM[PROJEKTE_KEY] = [{ id: "P", titel: "Projekt Test" }];
  MEM[NACHTRAG_KEY] = [];
});

describe("aup-pj-04 · la Menge corrigée est celle que le LV compte", () => {
  it("proposition 7, corrigée à 12, accordée : le LV compte 12", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "P", ref: "lv:L1", typ: "lv", betreff: "Mehrmenge Pos. 1.1",
      menge: 7, einheit: "m", betrag: 280, positionen: [{ nr: "1.1", menge: 7, preis: 40 }] }, "Test");
    await projekteRepository.nachtragAendern(n.id, { menge: 12, betrag: 480 }, "Test");
    // accordé (le circuit n'est pas l'objet du banc)
    MEM[NACHTRAG_KEY] = MEM[NACHTRAG_KEY].map((x) => ({ ...x, status: "genehmigt" }));
    expect(MEM[NACHTRAG_KEY][0].menge).toBe(12);
    expect(nachtragMengenDesLos("L1", MEM[NACHTRAG_KEY])["1.1"]).toBe(12);
  });
});
