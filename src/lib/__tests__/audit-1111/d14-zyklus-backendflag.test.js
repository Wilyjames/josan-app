// D14 (13.11) : backendFlag.js ne doit plus importer lohn.js ni vertrag.js — le cycle
// backendFlag → vertrag.js → lnOptimierung → backendFlag ajoutait une Vertragsart vide {}
// (szenario200.05 « 167 » rouge) et remettait à null le lecteur des interrupteurs de lohn.js.
import "../../../data/backendFlag.js";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { VERTRAGSARTEN, vertragsart } from "../../vertrag.js";

describe("D14 · pas de cycle backendFlag ↔ lohn.js / vertrag.js", () => {
  it("chaque Vertragsart a un id ; un contrat absent reste null", () => {
    expect(VERTRAGSARTEN.every((v) => typeof v.id === "string" && v.id)).toBe(true);
    expect(vertragsart(undefined)).toBe(null);
  });
  it("backendFlag.js n'importe ni lohn.js ni vertrag.js", () => {
    const src = readFileSync(new URL("../../../data/backendFlag.js", import.meta.url), "utf8");
    expect(/from "\.\.\/lib\/(lohn|vertrag)\.js"/.test(src)).toBe(false);
  });
});
