// Deux homonymes dans le même Kasten : le décompte du premier était aussi payé au second.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { weltNeu, weltZu, schalterSetzen, kasten, woche, planSetzen, ort, lohnMinuten, abrechnen } from "./_welt1224.js";
import { sGet } from "../../../lib/storage.js";

const KEY = "zeitbefund:abrechnung_homonym_1224", AN = { [KEY]: "an" };
const A = { name: "Ali Erfunden", maId: "ma-1" }, B = { name: "Ali Erfunden", maId: "ma-2" };
const eintrag = async () => Object.values(await sGet("state:zeitbefunde", {}))[0].korrekturen[0];
beforeEach(() => weltNeu()); afterEach(weltZu);

describe(KEY, () => {
  it("AUS : comme aujourd'hui, les deux reçoivent 600 et le décompte ne porte pas de maId", async () => {
    const w = woche(kasten([A, B])); await planSetzen(w); await abrechnen(A, ort(), 600);
    expect((await lohnMinuten(w)).map((z) => z[2])).toEqual([600, 600]); expect(await eintrag()).not.toHaveProperty("maId");
  });
  it("AN : seul celui de la case décomptée ; même sans maId donné par l'écran", async () => {
    weltNeu(AN); const w = woche(kasten([A, B])); await planSetzen(w); await abrechnen({ name: A.name }, ort(), 600);
    expect(await lohnMinuten(w)).toEqual([[A.name, "ma-1", 600], [B.name, "ma-2", 450]]); expect((await eintrag()).maId).toBe("ma-1");
  });
  it("AN : un décompte d'avant la clé (sans maId) se lit comme aujourd'hui", async () => {
    const w = woche(kasten([A, B])); await planSetzen(w); await abrechnen(A, ort(), 600); schalterSetzen(AN);
    expect((await lohnMinuten(w)).map((z) => z[2])).toEqual([600, 600]);
  });
  it("AN : une fiche sans maId garde son décompte", async () => {
    weltNeu(AN); const w = woche(kasten([{ name: A.name, maId: "" }])); await planSetzen(w); await abrechnen({ name: A.name }, ort(), 600);
    expect((await lohnMinuten(w)).map((z) => z[2])).toEqual([600]);
  });
});
