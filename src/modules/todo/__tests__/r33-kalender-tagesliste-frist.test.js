// R3.3 · Todo/Koordination — die Tagesliste des Kalenders (Alle Aufgaben)
// liest dieselbe Frist wie die Kalenderzelle.
// Vorher: Zelle nach massgeblicheFrist (akzeptierte Organisation), Liste nach
// t.deadline — die Zelle zeigte « 1 », die Liste des Tages blieb leer.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as todoLogic from "../logic.js";

const T = {
  id: "a1", titel: "Material bestellen", status: "in_arbeit", quelle: "zugewiesen",
  besitzerRolle: "material", prioritaet: "wichtig",
  deadline: "2026-10-22T00:00:00.000Z",
  organisationStatus: "akzeptiert", organisationDeadline: "2026-10-21T00:00:00.000Z",
};

describe("R3.3 — Kalender: Zelle und Tagesliste zeigen dieselbe Aufgabe", () => {
  it("die Aufgabe liegt in der Zelle des 21. und in der Liste des 21.", () => {
    const kal = todoLogic.todosKalender([T], { jahr: 2026, monat: 9, now: new Date("2026-10-20T10:00:00Z") });
    const zelle = kal.wochen.flat().find((z) => z.iso === "2026-10-21");
    expect(zelle.todos.map((t) => t.id)).toEqual(["a1"]);
    expect(typeof todoLogic.todosAmTag).toBe("function");
    expect(todoLogic.todosAmTag([T], "2026-10-21").map((t) => t.id)).toEqual(["a1"]);
    expect(todoLogic.todosAmTag([T], "2026-10-22")).toEqual([]);
  });

  it("Alle Aufgaben (Teamleiter/GF) benutzt dieselbe Tagesregel", () => {
    const src = readFileSync(new URL("../../koordination/components/TeamleiterBereich.jsx", import.meta.url), "utf8");
    const m = /const tagListe = useMemo\(\(\) => \(selIso\s*\?([^:]+):/.exec(src);
    expect(m, "tagListe nicht gefunden").toBeTruthy();
    expect(m[1]).toMatch(/todosAmTag\(gefiltert, selIso\)/);
  });
});
