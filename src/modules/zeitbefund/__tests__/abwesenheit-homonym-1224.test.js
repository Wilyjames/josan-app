// Un nom porté par deux fiches : l'absence partait sans rien dire sur la première.
import { describe, it, expect } from "vitest";
import { abwesenheitPerson, ABWESENHEIT_PERSON_MEHRERE, ABWESENHEIT_PERSON_UNBEKANNT } from "../zeiterfassung.js";

const A = { id: "ma-1", name: "Ali Erfunden", personalnr: "101" }, B = { id: "ma-2", name: "Ali Erfunden", datevPersonalnr: "102" }, C = { id: "ma-3", name: "Cem Erfunden" };
const p = (liste, x) => abwesenheitPerson({ mitarbeiter: liste }, x);
describe("abwesenheitPerson", () => {
  it("deux fiches au même nom : refus nommé, aucune fiche choisie", () =>
    expect(p([A, B, C], "ali erfunden")).toEqual({ name: "ali erfunden", maId: null, fehler: ABWESENHEIT_PERSON_MEHRERE }));
  it("la Personalnummer désigne la fiche", () => {
    expect(p([A, B, C], "101")).toEqual({ name: "Ali Erfunden", maId: "ma-1", fehler: "" });
    expect(p([A, B, C], "102").maId).toBe("ma-2"); expect(p([A, B, C], "103").fehler).toBe(ABWESENHEIT_PERSON_UNBEKANNT);
  });
  it("un nom unique, ou la même fiche deux fois dans la liste : comme avant", () => {
    expect(p([A, B, C], "cem erfunden")).toEqual({ name: "Cem Erfunden", maId: "ma-3", fehler: "" }); expect(p([A, A], "Ali Erfunden").maId).toBe("ma-1");
  });
});
