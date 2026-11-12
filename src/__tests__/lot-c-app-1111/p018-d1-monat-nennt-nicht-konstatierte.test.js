// P018-D1 / P078-F5 — « Monat & Statistik » ne compte que les Schichten qui comptent (voulu), mais taisait
// celles qui sont planifiées et pas encore konstatiert. Attendu : la tuile « Einsätze » dit leur nombre
// (« +N noch nicht konstatiert ») ; le calcul ne change pas. (P078-F5 demandait une tuile à part pour la
// même information : elle est dite ici, une seule fois.)
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";
import { monthKey } from "../../lib/dates.js";

const E = (iso, zaehlt) => ({ date: new Date(iso + "T12:00:00"), wirk: { zaehlt } });
const QUELLE = [E("2026-11-02", true), E("2026-11-03", false), E("2026-11-04", false), E("2026-11-05", false), E("2026-10-20", false)];
const kpi = (mode, quelle = QUELLE) => jsxAusfuehren(jsxElement("Kpi", "v={agg.count} c={C.prim}"), { Kpi: "Kpi", tt: (x) => x, mode, mk: "2026-11", monatsQuelle: quelle, monthKey, agg: { count: 1 }, C: { prim: "#000" } });

describe("LOT C · P018-D1 — la tuile « Einsätze » nomme les Schichten pas encore konstatiert", () => {
  it("novembre : 1 Einsatz compté, 3 planifiés non konstatiert → « Einsätze (+3 noch nicht konstatiert) », valeur 1", async () => {
    expect((await kpi("monat")).props).toMatchObject({ l: "Einsätze (+3 noch nicht konstatiert)", v: 1 });
  });
  it("Quartal : la même portée que la liste (tous les mois affichés)", async () => {
    expect((await kpi("quartal")).props.l).toBe("Einsätze (+4 noch nicht konstatiert)");
  });
  it("rien en attente : « Einsätze », comme avant", async () => {
    expect((await kpi("monat", [E("2026-11-02", true)])).props.l).toBe("Einsätze");
  });
});
