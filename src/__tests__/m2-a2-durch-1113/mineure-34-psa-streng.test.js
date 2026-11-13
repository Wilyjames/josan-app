// M2.a2-durch (13.11) — FAUTE-A2-partiels-34 (mineure) : les PSA de `state:psaq` étaient
// rapprochées par le nom ; une entrée sans `name` passait chez tout le monde, un
// homonyme se rangeait chez moi. Sous read_from["ma.psa_unterschrift_streng"].
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { meineUnterschriften, PSA_STRENG_SCHALTER } from "../../modules/ma/meineUnterschriften.js";

const person = { name: "MA A", maId: "ma-1" };
const psaq = {
  e1: { ts: "2026-11-02T06:00:00Z", name: "MA A", maId: "ma-1" },
  e2: { ts: "2026-11-02T06:00:00Z" },                               // ni nom ni maId
  e3: { ts: "2026-11-02T06:00:00Z", name: "MA A", maId: "ma-9" },   // homonyme
};
const ids = (r) => (r.liste || r.eintraege || r).filter((x) => x.art === "psa").map((x) => x.id).sort();

describe("FAUTE-A2-partiels-34 · la PSA suit la règle des signatures", () => {
  it("le nom de l'interrupteur", () => expect(PSA_STRENG_SCHALTER).toBe("ma.psa_unterschrift_streng"));
  it("AUS : la liste d'avant", () => {
    expect(ids(meineUnterschriften({ dokumente: [], person, psaq }))).toEqual(["psa:e1", "psa:e2", "psa:e3"]);
  });
  it("EIN : seulement la mienne (maId)", () => {
    expect(ids(meineUnterschriften({ dokumente: [], person, psaq, psaStreng: true }))).toEqual(["psa:e1"]);
  });
  it("l'écran passe l'interrupteur", () => {
    const J = readFileSync(new URL("../../modules/ma/MeineUnterschriften.jsx", import.meta.url), "utf8");
    expect(J).toContain("psaStreng: (() => { try { return schalterAn(PSA_STRENG_SCHALTER)");
  });
});
