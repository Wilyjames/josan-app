// ============================================================
//  R3.3 Einsatzsteuerung — « PLAN SENDEN » HAENGT AN `schreiben.plan`.
//
//  Koordinator-Entscheid (Etappe 3) : kein neues Recht ; der Knopf fragt
//  `hatRecht("schreiben.plan")` statt der festen Liste
//  master/chefin/einsatzleiter. Gemessen (r33-schreiben-plan-halter-pglite):
//  die Halter sind in Datenbank, Katalog und Client genau diese drei — der
//  Standard aendert sich also nicht. Was sich aendert: eine ENTZOGENE oder
//  VERGEBENE Rechtezeile (role_permissions, `rechte_setzen`) steuert jetzt
//  den Knopf. Vorher blieb er davon unberuehrt.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanSendenKnopf from "../components/PlanSendenKnopf.jsx";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";

const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Beispiel" }] }, weeks: [] };
const week = {
  tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z",
  blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke"), days: [{ uhrzeit: "07:00-15:00" }],
    pers: [{ perDay: [{ gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }] }] }],
};
const knopf = (drole) => renderToStaticMarkup(h(PlanSendenKnopf, { data, week, wi: 0, hinweise: {}, drole,
  toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {} }));

// Die Saat (gemessen) plus ein Zeilen-Fuellwert, damit die Tabelle als gelesen gilt.
const SAAT = [
  { rolle: "administrator", permission: "schreiben.plan" },
  { rolle: "geschaeftsfuehrung", permission: "schreiben.plan" },
  { rolle: "einsatzleiter", permission: "schreiben.plan" },
];

afterEach(() => { setRechteZeilen([]); });

describe("R3.3 · Plan senden folgt role_permissions", () => {
  it("Standard (Tabelle ungelesen): master, chefin, einsatzleiter sehen ihn, teamleiter nicht", () => {
    setRechteZeilen([]);
    for (const r of ["master", "chefin", "einsatzleiter"]) expect(knopf(r), r).toContain("Plan senden");
    expect(knopf("teamleiter")).toBe("");
  });

  it("entzogene Zeile: ohne schreiben.plan sieht die Einsatzleitung den Knopf nicht mehr", () => {
    setRechteZeilen(SAAT.filter((z) => z.rolle !== "einsatzleiter"));
    expect(knopf("einsatzleiter")).toBe("");
    expect(knopf("chefin")).toContain("Plan senden");
  });

  it("vergebene Zeile: mit schreiben.plan sieht der Teamleiter den Knopf", () => {
    setRechteZeilen([...SAAT, { rolle: "teamleiter", permission: "schreiben.plan" }]);
    expect(knopf("teamleiter")).toContain("Plan senden");
  });
});
