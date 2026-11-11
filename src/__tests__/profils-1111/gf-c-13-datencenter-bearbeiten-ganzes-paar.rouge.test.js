// ============================================================
//  PR-gf-c-13 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU.
//  Datencenter › « Dokument bearbeiten », deux utilisateurs (ou deux onglets).
//  A ouvre la boîte (catégorie « ln »). B reclasse la pièce en « rechnung ».
//  A ne change que le NOM et enregistre : l'écran envoie toujours la paire
//  `{ name, kategorie }` — la catégorie d'ouverture de A repart et écrase le
//  reclassement de B, sans collision (la porte relit et réussit).
//  `state:datencenter` n'est pas relu par l'autre onglet (hooks.js:19, QUELL_KEYS).
//
//  Cause : src/modules/datencenter/components/DatencenterView.jsx:419
//  (`schichtSetzen(bearbeiten.id, { name: bearbeiten.name, kategorie: bearbeiten.kategorie })`).
//  À verdir : n'envoyer que les champs qui diffèrent de `bearbeiten.urspruenglich`
//  (une fonction pure `bearbeitungPatch(b)` à côté de `bearbeitungGeaendert`, logic.js:984,
//  que l'écran emploie l.419).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as logic from "../../modules/datencenter/logic.js";

const ECRAN = readFileSync(new URL("../../modules/datencenter/components/DatencenterView.jsx", import.meta.url), "utf8");

describe("PR-gf-c-13 · « Dokument bearbeiten » n'envoie que ce qui a changé", () => {
  it("l'écran n'envoie plus la paire entière", () => {
    expect(ECRAN).not.toMatch(/schichtSetzen\(bearbeiten\.id, \{ name: bearbeiten\.name, kategorie: bearbeiten\.kategorie \}\)/);
  });
  it("nom seul changé → patch du nom seul", () => {
    expect(typeof logic.bearbeitungPatch).toBe("function");
    expect(logic.bearbeitungPatch({ name: "Neu", kategorie: "ln", urspruenglich: { name: "Alt", kategorie: "ln" } })).toEqual({ name: "Neu" });
  });
});
