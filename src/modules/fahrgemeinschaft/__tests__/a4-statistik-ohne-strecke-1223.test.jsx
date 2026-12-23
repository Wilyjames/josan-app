// A4 (23.12.2026) : deux Fahrgemeinschaften confirmées sans distance connue donnaient « 0,00 € · 0 km · 0 L ».
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FgStatistik from "../components/FgStatistik.jsx";
import { fgStatistik } from "../logic.js";

const fg = (id, km) => ({ id, status: "Bestätigt", datum: "2026-12-23", baustelle: "Nord (Übung)", plaetze: 4, mitfahrer: [{ name: "A" }], kmErsparnis: km, liter: km ? 3.4 : null, betrag: km ? 6 : null });
const seite = (liste) => renderToStaticMarkup(h(FgStatistik, { fahrgemeinschaften: liste, vorschlaege: [], regeln: {} })).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("Ersparnis ohne bekannte Strecke", () => {
  it("nichts gemessen: « nicht berechnet », kein 0,00 € bei der Schätzung", () => {
    const t = seite([fg("1", null), fg("2", null)]);
    expect(t).toMatch(/Ersparnis geschätzt nicht berechnet 2 Fahrten ohne Strecke/);
    expect(t).toMatch(/Nord \(Übung\) nicht berechnet/);
  });
  it("teilweise gemessen: der Betrag und die Zahl der Fahrten ohne Strecke", () => {
    expect(seite([fg("1", 40), fg("2", null)])).toMatch(/40 km · [\d,]+ L · 1 Fahrt ohne Strecke/);
  });
  it("alles gemessen oder keine Fahrt: wie bisher, kein neues Feld", () => {
    expect(fgStatistik([fg("1", 40)], [])).not.toHaveProperty("ohneStrecke");
    expect(seite([])).toMatch(/Ersparnis geschätzt 0,00.€ 0 km · 0 L/);
  });
});
