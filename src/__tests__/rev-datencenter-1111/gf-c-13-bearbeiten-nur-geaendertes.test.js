// rev-datencenter 1111 · PR-gf-c-13 (M2.p-gf-c, profil Geschäftsführung, axe collisions) — était ROUGE.
// Datencenter › « Dokument bearbeiten », deux utilisateurs : A ouvre la boîte (catégorie « ln »), B reclasse
// la pièce en « rechnung », A ne change que le NOM et enregistre. L'écran envoyait toujours la paire
// `{ name, kategorie }` (DatencenterView.jsx:419) : la catégorie d'ouverture de A repartait et écrasait le
// reclassement de B, sans aucun signal. Correction : `bearbeitungPatch(b)` (logic.js, à côté de
// `bearbeitungGeaendert`) n'envoie que les champs que A a changés ; la porte (`dokumentSetzen`) fusionne
// sur la couche relue, donc le champ de B survit.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { datencenterRepository } from "../../modules/datencenter/repository.js";
import * as logic from "../../modules/datencenter/logic.js";

const ECRAN = readFileSync(new URL("../../modules/datencenter/components/DatencenterView.jsx", import.meta.url), "utf8");
const ID = "ln:2026-11-11|0|1";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("PR-gf-c-13 · « Dokument bearbeiten » n'envoie que ce qui a changé", () => {
  it("le patch ne porte que les champs changés (nom seul, catégorie seule, les deux, rien)", () => {
    const u = { name: "Alt", kategorie: "ln" };
    expect(typeof logic.bearbeitungPatch).toBe("function");
    expect(logic.bearbeitungPatch({ name: "Neu", kategorie: "ln", urspruenglich: u })).toEqual({ name: "Neu" });
    expect(logic.bearbeitungPatch({ name: "Alt ", kategorie: "rechnung", urspruenglich: u })).toEqual({ kategorie: "rechnung" });
    expect(logic.bearbeitungPatch({ name: "Neu", kategorie: "rechnung", urspruenglich: u })).toEqual({ name: "Neu", kategorie: "rechnung" });
    expect(logic.bearbeitungPatch({ name: "Alt", kategorie: "ln", urspruenglich: u })).toEqual({});
    // même règle que « changé » : un patch non vide ⇔ bearbeitungGeaendert
    for (const b of [{ name: "Neu", kategorie: "ln" }, { name: " Alt", kategorie: "ln" }, { name: "Alt", kategorie: "au" }]) {
      const x = { ...b, urspruenglich: u };
      expect(Object.keys(logic.bearbeitungPatch(x)).length > 0).toBe(logic.bearbeitungGeaendert(x));
    }
  });

  it("deux utilisateurs : B reclasse, A renomme depuis sa boîte ouverte avant → le reclassement de B reste", async () => {
    const boiteA = { id: ID, name: "LN Alt", kategorie: "ln", urspruenglich: { name: "LN Alt", kategorie: "ln" } };
    await datencenterRepository.dokumentSetzen(ID, { kategorie: "rechnung" }, "Testa B");
    await datencenterRepository.dokumentSetzen(ID, logic.bearbeitungPatch({ ...boiteA, name: "LN Neu" }), "Testa A");
    const d = ((await datencenterRepository.einstellungen()).dokumente || {})[ID];
    expect(d.name).toBe("LN Neu");
    expect(d.kategorie).toBe("rechnung");
  });

  it("l'écran envoie le patch, plus la paire entière", () => {
    expect(ECRAN).not.toMatch(/schichtSetzen\(bearbeiten\.id, \{ name: bearbeiten\.name, kategorie: bearbeiten\.kategorie \}\)/);
    expect(ECRAN).toMatch(/schichtSetzen\(bearbeiten\.id, bearbeitungPatch\(bearbeiten\)\)/);
  });
});
