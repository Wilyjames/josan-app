// A4 · 23.12.2026 — aucun trajet chiffré : ni « 0,00 € im Rahmen », ni une Begründung à demander.
import { describe, it, expect } from "vitest";
import { wochenSollIst } from "../wochenPrognose.js";
import { dossierDesMitarbeiters } from "../wochenArchiv.js";
const prognose = (summe) => ({ weekTag: "KW51", summe });
describe("wochenSollIst", () => {
  it("alle Fahrten offen → nicht berechnet, nicht über der Toleranz", () => {
    expect(wochenSollIst({ prognose: prognose({ eur: 0, anzahl: 5, offen: 5 }) })).toMatchObject({ status: "nicht_berechnet", nichtBerechnet: true, ueberToleranz: false });
  });
  it("eine berechnete Fahrt genügt für den Vergleich; ohne Fahrt bleibt « ohne_prognose »", () => {
    expect(wochenSollIst({ prognose: prognose({ eur: 10, anzahl: 5, offen: 4 }) }).status).toBe("im_rahmen");
    expect(wochenSollIst({ prognose: prognose({ eur: 0, anzahl: 0, offen: 0 }) }).status).toBe("ohne_prognose");
  });
});
it("eine Woche, die noch nicht begonnen hat, « läuft » nicht", () => {
  const w = (tag, monday) => ({ tag, monday, blocks: [] }), z = { maId: "m1", name: "Anna Probe", schaetzung: { fahrten: 1 }, besonderheiten: {} };
  const l = dossierDesMitarbeiters({ maId: "m1", weeks: [w("KW52", "2026-12-21"), w("KW53", "2026-12-28")], live: [{ weekTag: "KW52", zeilen: [z] }, { weekTag: "KW53", zeilen: [z] }], heuteIso: "2026-12-23" });
  expect(l.map((x) => [x.weekTag, x.stand, !!x.kommt])).toEqual([["KW53", "laufend", true], ["KW52", "laufend", false]]);
});
