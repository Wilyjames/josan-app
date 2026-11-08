// B1-r8 (C.rel-cets, charte) · le champ de la recherche Team prend sa hauteur au jeton --mx-ziel : aucun px brut dans sa règle.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const SRC = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../../chat/components/MaTeamHeld.jsx"), "utf8");
describe("MaTeamHeld · recherche Team", () => {
  it(".mth-suche input : min-height:var(--mx-ziel), pas de 44px brut", () => {
    const r = SRC.split("\n").find((l) => l.includes(".mth-suche input{"));
    expect(r, "la règle .mth-suche input existe").toBeTruthy();
    expect(r).toContain("min-height:var(--mx-ziel)");
    expect(r).not.toMatch(/\d+px/);
  });
  it("B1-r8 (charte premium) : aucune émoticône dans le héros ni la recherche — icônes du jeu de la palette (.mth-ic, --mx-ic-m)", () => {
    const code = SRC.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect(code.match(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu)).toBe(null);
    expect(code).toContain(".maapp .mth-ic{width:var(--mx-ic-m);height:var(--mx-ic-m)");
  });
});
