// ============================================================
//  09.11 · MA-DESIGN-2c (A 00:42Z, décision) — la pastille « Material » compte le matériel DU MA, comme « Noch bei mir » :
//  0 → aucune. Monde palette : plus de 4 fixe (MA-2 l'avait) ; vrai : meinMaterialNetto (remise en cours déduite).
//   ① meinMaterialNetto : une remise À LUI encore en route est déduite (comme l'écran) ;
//      la coque passe ce compte ; le monde palette ne fixe plus Material ;
//   ② sonde (scripts/css-mobil/ma-material-pastille.mjs, MA-13 / MA-2 / dorian / milan, 412/1440) : pastille = écran ;
//   ③ mutants : ancienne pastille fixe (relevé), compte brut (source) → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const KOPF = readFileSync(new URL("../../ma-design/paletteKopf.js", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const RUF = "const maMatOffen=useMemo(()=>meinMaterialNetto(maMat.inventar,maMat.bewegungen,name,me&&me.id).length,[maMat.inventar,maMat.bewegungen,name,me]);";

describe("MA-DESIGN-2c · pastille Material = matériel du MA", () => {
  it("① source", () => {
    expect(APP).toContain(RUF); expect(APP).toContain('import { meinMaterialNetto } from "../modules/maB3/meinNetto.js";');
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(KOPF).toContain("const zahl = { plan: 5, chat: 7, tank: 2 };"); expect(KOPF).toContain('id === "material" ? echt(id, klasse)');
  });
  it("② sonde : pastille = « Noch bei mir », aucune à 0", () => {
    const j = json("ma-material-pastille.json"); expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    expect(j.faelle["ma-13-412"]).toMatchObject({ pastille: "4", nochBeiMir: 4 }); expect(j.faelle["ma-2-412"]).toMatchObject({ pastille: null, nochBeiMir: 0 });
    expect(j.faelle["milan-alder-1440"].pastille).toBe(null);
  });
  it("③ mutants → rouge", () => {
    expect(APP.replace(RUF, "const maMatOffen=useMemo(()=>meinMaterial(maMat.inventar,maMat.bewegungen,name).length,[maMat.inventar,maMat.bewegungen,name]);")).not.toContain(RUF);
    const mu = json("ma-material-pastille-mutant.json"); expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(mu.faelle["ma-2-412"].pastille).toBe("4");
  });
});
