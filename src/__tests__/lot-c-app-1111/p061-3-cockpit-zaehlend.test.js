// P061-3 — Cockpit : « 1 Schichten Woche · 7:30 Netto-h Woche » à côté de la Wochenbilanz « 7 · 53:00 » :
// les deux bases sont voulues (n°190), mais le libellé ne disait pas laquelle. Attendu : « (zählend) ».
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";

const kpi = (merkmal, tt = (x) => x) => jsxAusfuehren(jsxElement("Kpi", merkmal), { Kpi: "Kpi", tt, S: { schichten: 1, net: 450 }, fmtH: () => "7:30", C: {}, week: null });

describe("LOT C · P061-3 — les tuiles du Cockpit disent leur base", () => {
  it("« Schichten Woche (zählend) » et « Netto-h Woche (zählend) » ; les valeurs ne changent pas", async () => {
    const a = await kpi("v={S?S.schichten:0}"), b = await kpi('v={S?fmtH(S.net):"0:00"}');
    expect(a.props).toMatchObject({ l: "Schichten Woche (zählend)", v: 1 });
    expect(b.props).toMatchObject({ l: "Netto-h Woche (zählend)", v: "7:30" });
  });
  it("le libellé reste traduit, mot par mot", async () => {
    const tt = (x) => ({ "Schichten Woche": "Shifts week", "zählend": "counting" })[x] || x;
    expect((await kpi("v={S?S.schichten:0}", tt)).props.l).toBe("Shifts week (counting)");
  });
});
