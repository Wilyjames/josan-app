// ============================================================
//  AUDIT2-1113 · A2-ma-16 — Heute « Schichten bestätigen · N offen » ne compte que ce que le Plan laisse confirmer.
//  Faute : lage.bestaetigen.unbestaetigt comptait aussi les Schichten des semaines PAS ENCORE ENVOYÉES et des jours
//  d'absence accordée (le Plan les désarme / les dit « abwesend »). PATCH-A2-ma-16 (jeton M1) :
//   ① lageMitarbeiter reçoit `zaehlt(e)` et ne compte que les Schichten qu'il accepte ;
//   ② sans `zaehlt` : la valeur d'aujourd'hui, au chiffre près (mq2-bestaetigen-zahl reste juste) ;
//   ③ App.jsx passe `zaehlt` aux DEUX appels de lageMitarbeiter, avec la règle de la pastille du Plan
//      (schichtFreigegeben + isAbsent).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";

const MO46 = new Date(2026, 10, 9).toISOString(); const MO48 = new Date(2026, 10, 23).toISOString();
vi.mock("../../../lib/woche.js", async (orig) => ({ ...(await orig()),
  bestaetigungsTorLesen: () => null,
  nextShifts: () => [
    { id: "a", wi: 0, weekTag: "KW46", monday: MO46, tag: 2, baustelle: "BS-021", unbestaetigt: true },
    { id: "b", wi: 0, weekTag: "KW46", monday: MO46, tag: 4, baustelle: "BS-021", unbestaetigt: true },
    { id: "c", wi: 0, weekTag: "KW46", monday: MO46, tag: 0, baustelle: "BS-014" },
    { id: "d", wi: 2, weekTag: "KW48", monday: MO48, tag: 1, baustelle: "BS-014", unbestaetigt: true },
  ],
}));
const { lageMitarbeiter } = await import("../../../lib/smart/lageMitarbeiter.js");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

const lage = (extra = {}) => lageMitarbeiter({ data: { weeks: [{}, {}, {}] }, person: { name: "MA-13", maId: "ma-13" }, jetzt: new Date(2026, 10, 9, 7, 30), dossiers: [], ...extra });

describe("AUDIT2-1113 · A2-ma-16 · Heute compte ce que le Plan laisse confirmer", () => {
  it("① zaehlt refuse tout → 0 offen ; zaehlt refuse la semaine non envoyée (KW48) → 2", () => {
    expect(lage({ zaehlt: () => false }).bestaetigen.unbestaetigt).toBe(0);
    expect(lage({ zaehlt: (e) => e.weekTag !== "KW48" }).bestaetigen.unbestaetigt).toBe(2);
  });
  it("② sans zaehlt : la valeur d'avant (3)", () => {
    expect(lage().bestaetigen.unbestaetigt).toBe(3);
    expect(lage({ zaehlt: "pas une fonction" }).bestaetigen.unbestaetigt).toBe(3);
  });
  it("③ App.jsx : les trois appels de lageMitarbeiter portent la règle de la pastille du Plan", () => {
    const appels = APP.match(/lageMitarbeiter\(\{data,person:maPerson,[^\n]*?\}\)\}/g) || [];
    expect(appels.length).toBe(3);   // S5-LAGE (23.12) : la bande du Mitarbeiter, avec la même règle
    for (const a of appels) {
      expect(a).toContain("zaehlt:(e)=>");
      expect(a).toContain("schichtFreigegeben({tag:w.tag,monday:w.monday,name,waState})");
      expect(a).toContain("isAbsent(abs,name,");
    }
  });
});
