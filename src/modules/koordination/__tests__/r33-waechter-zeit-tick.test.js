// R3.3 · Koordination — die 24-h-Eskalation greift auch ohne Datenänderung.
// Vorher: KoordinationWaechter rechnete nur bei geänderten Aufgaben neu. Eine
// Aufgabe, die bei offener App ihre 24 h überschritt, eskalierte erst nach
// einem Neuladen.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as logic from "../logic.js";

const T0 = new Date("2026-10-27T08:00:00.000Z");
const aufgabe = (id, createdAt, mehr = {}) => ({ id, titel: id, quelle: "zugewiesen", status: "zugewiesen",
  zugewiesenVon: "teamleiter", besitzerRolle: "lohn", createdAt, ...mehr });
const TODOS = [
  aufgabe("a", "2026-10-26T10:00:00.000Z"),                        // fällig um 10:00 heute
  aufgabe("b", "2026-10-26T12:00:00.000Z"),                        // fällig um 12:00 heute
  aufgabe("c", "2026-10-25T07:00:00.000Z"),                        // schon fällig
  aufgabe("d", "2026-10-26T09:00:00.000Z", { organisationStatus: "vorgeschlagen" }), // hat reagiert
];

describe("R3.3 — Wächter: nächster Weckzeitpunkt", () => {
  it("liefert die früheste noch nicht fällige Eskalation, und null, wenn nichts wartet", () => {
    expect(typeof logic.naechsteEskalationsZeit).toBe("function");
    expect(logic.naechsteEskalationsZeit(TODOS, T0)).toBe(Date.parse("2026-10-27T10:00:00.000Z"));
    expect(logic.naechsteEskalationsZeit(TODOS, new Date("2026-10-27T11:00:00.000Z")))
      .toBe(Date.parse("2026-10-27T12:00:00.000Z"));
    expect(logic.naechsteEskalationsZeit(TODOS, new Date("2026-10-27T13:00:00.000Z"))).toBe(null);
    expect(logic.naechsteEskalationsZeit([], T0)).toBe(null);
  });

  it("zum Weckzeitpunkt ist die Aufgabe tatsächlich eskalationsfällig (ohne Datenänderung)", () => {
    const vorher = logic.eskalationsFaelligeAufgaben(TODOS, T0).map((t) => t.id);
    expect(vorher).toEqual(["c"]);
    const geweckt = new Date(logic.naechsteEskalationsZeit(TODOS, T0) + 1000);
    expect(logic.eskalationsFaelligeAufgaben(TODOS, geweckt).map((t) => t.id).sort()).toEqual(["a", "c"]);
  });

  it("der Wächter stellt einen Timer, räumt ihn auf und rechnet mit der Weckzeit", () => {
    const src = readFileSync(new URL("../components/KoordinationWaechter.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/naechsteEskalationsZeit\(ko\.todos, new Date\(jetzt\), stunden\)/);
    expect(src).toMatch(/setTimeout\(\(\) => setJetzt\(Date\.now\(\)\), warte\)/);
    expect(src).toMatch(/return \(\) => clearTimeout\(h\)/);
    expect(src).toMatch(/eskalationsFaelligeAufgaben\(ko\.todos, new Date\(jetzt\), stunden\)/);
    expect(src).toMatch(/\[ko\.todos, stunden, jetzt\]/);
  });
});
