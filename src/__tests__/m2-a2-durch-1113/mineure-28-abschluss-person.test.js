// M2.a2-durch (13.11) — FAUTE-A2-partiels-28 (mineure) : `geschlossenVon` et
// `wiedergeoeffnetVon` portaient le libellé du rôle, pas la personne, alors que
// la boîte de réouverture dit « mit deinem Namen ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { akteurPerson } from "../../lib/verlauf.js";

const M = readFileSync(new URL("../../modules/abschluss/components/MonatsAbschluss.jsx", import.meta.url), "utf8");

describe("FAUTE-A2-partiels-28 · la clôture porte un nom", () => {
  it("akteurName lit d'abord la personne de la session, le rôle seulement à défaut", () => {
    expect(M).toContain("const akteurName = (drole) => akteurPerson(verlaufAkteur()) || tt(DROLE_LABEL[drole] ||");
  });
  it("akteurPerson refuse un libellé de rôle et garde un nom", () => {
    expect(akteurPerson({ name: "Test Person", drole: "lohn" })).toBe("Test Person");
    expect(akteurPerson("lohn")).toBe(null);
    expect(akteurPerson(null)).toBe(null);
  });
});
