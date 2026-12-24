// P061-3 — Cockpit : « 1 Schichten Woche · 7:30 Netto-h Woche » à côté de la Wochenbilanz « 7 · 53:00 » :
// les deux bases sont voulues (n°190), mais le libellé ne disait pas laquelle. Depuis le 23.12.2026 (A1, décision de COORD4) :
// les deux nombres, en clair, sur les deux écrans : « bestätigt » et « geplant ».
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";
import { zahlOderStrich } from "../../lib/planUngelesen.js";   // A3 : une lecture tombée dit « – », jamais un faux 0

const SZ = { bestaetigt: 1, geplant: 7, nettoBestaetigt: 450, nettoGeplant: 3180 };
const fmtH = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
const kpi = (merkmal, tt = (x) => x) => jsxAusfuehren(jsxElement("Kpi", merkmal), { Kpi: "Kpi", tt, SZ, S: { schichten: 7, net: 3180 }, fmtH, zahlOderStrich, C: {}, week: null });

describe("LOT C · P061-3 — les tuiles disent leur base", () => {
  it("Tagesübersicht : le nombre bestätigt, et geplant à côté", async () => {
    const a = await kpi("v={SZ.bestaetigt}"), b = await kpi("v={fmtH(SZ.nettoBestaetigt)}");
    expect(a.props).toMatchObject({ l: "Schichten Woche bestätigt · 7 geplant", v: 1 });
    expect(b.props).toMatchObject({ l: "Netto-h Woche bestätigt · 53:00 geplant", v: "7:30" });
  });
  it("Wochenbilanz : le nombre geplant, et bestätigt à côté", async () => {
    const a = await kpi('<Kpi l={`${tt("Schichten")} ${tt("geplant")}');
    expect(a.props).toMatchObject({ l: "Schichten geplant · 1 bestätigt", v: 7 });
  });
});
