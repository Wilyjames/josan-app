// A6 · 23.12.2026 — la loupe dit ce qu'elle n'a pas lu et quand elle coupe. Données inventées.
import { describe, it, expect } from "vitest";
import { sucheStand } from "../sucheStand.js";
import { MAX_TREFFER } from "../globalSuche.js";
const T = (n, art = "Baustelle") => Array.from({ length: n }, () => ({ art })), da = { data: [] }, kaputt = { data: undefined, isError: true }, laedt = { data: undefined, isError: false }, allow = ["dokumente", "projekte"];
describe("Stand der Suche", () => {
  it("Panne, Laden und leer sind drei Sätze", () => {
    expect(sucheStand({ quellen: { akten: da, dokumente: da }, allow, info: false })).toEqual([]);
    expect(sucheStand({ quellen: { akten: kaputt, dokumente: laedt }, allow, info: false })).toEqual(["Akten: gerade nicht lesbar. Dort kann es noch Treffer geben.", "Dokumente: werden noch gelesen …"]);
  });
  it("eine Quelle ohne Recht wird nicht genannt", () => expect(sucheStand({ quellen: { akten: kaputt, dokumente: kaputt }, allow: ["plan"], info: false })).toEqual([]));
  it("abgeschnitten bei 50 : gesagt ; 49 : nichts", () => { expect(sucheStand({ treffer: T(MAX_TREFFER), info: false })).toHaveLength(1); expect(sucheStand({ treffer: T(MAX_TREFFER - 1), info: false })).toEqual([]); });
  it("Schlüssel ein : Anzahl und Art", () => expect(sucheStand({ treffer: [...T(1, "Mitarbeiter"), ...T(3)], info: true })).toEqual(["4 Treffer: 3 × Baustelle, 1 × Mitarbeiter"]));
});
