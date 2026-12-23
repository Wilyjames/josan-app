// 23.12.2026 — un jour krank accordé n'est pas « schichtbereit ».
import { describe, it, expect } from "vitest";
import { buildAbsences } from "../../../lib/woche.js";
import { ohneAbwesenheit } from "../ohneAbwesenheit.js";

const monday = new Date(2026, 11, 21, 12);
const L = [2, 3, 4].map((tag) => ({ tag, monday }));
const antrag = (status) => [{ typ: "krank", name: "Kira Vorlage", von: "2026-12-24", bis: "2026-12-24", status }];

describe("ohneAbwesenheit", () => {
  it("krank bestätigt : der Tag fällt weg, der nächste bleibt", () => {
    expect(ohneAbwesenheit(L, buildAbsences(antrag("genehmigt")), "Kira Vorlage").map((x) => x.tag)).toEqual([2, 4]);
  });
  it("eine andere Person, keine Abwesenheiten gelesen, leere Liste", () => {
    expect(ohneAbwesenheit(L, buildAbsences(antrag("genehmigt")), "Ida Fantasius")).toHaveLength(3);
    expect(ohneAbwesenheit(L, undefined, "Kira Vorlage")).toBe(L);
    expect(ohneAbwesenheit(undefined, new Map(), "x")).toEqual([]);
  });
});
