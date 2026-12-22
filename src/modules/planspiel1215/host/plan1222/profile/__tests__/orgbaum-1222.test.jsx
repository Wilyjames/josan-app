// PLAN 1222 · PROFILE — T5 : le Rückstand par l'organisation, exact à chaque étage. Données inventées.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { FUNKTION_ABTEILUNG } from "../../../../../tagesbericht/zwillingLernenKomplett.js";
import { probeStand } from "../../stunde/_probe.js";
import { rueckstand } from "../kopfModell.js";
import { minuten } from "../../stunde/_vertrag.js";
import { FUNKTIONEN } from "../funktionen.js";
import OrgBaum, { baumVon } from "../OrgBaum.jsx";

const P = { id: "v1", ablauf: "x", name: "Probe-Ablauf", schritt: { nr: 2, titel: "Prüfen", funktion: "verwaltung", profile: ["verwaltung"] }, frist: { tag: "2026-12-21" }, stunden: { schichten: ["s05"] } };
const k = { stand: probeStand() };
describe("der Rückstand nach Organisation", () => {
  it("die Wurzel ist genau die Zahl der Kachel „Rückstand“", () => { expect(minuten(baumVon(k, () => ({ punkte: [P] })).stunden)).toBe(rueckstand(k.stand, null).minuten); });
  it("die Abteilungen der 17 Funktionen sind die der App", () => { for (const f of FUNKTIONEN) if (FUNKTION_ABTEILUNG[f.id]) expect([f.id, f.abteilung]).toEqual([f.id, FUNKTION_ABTEILUNG[f.id]]); });
  it("eine Stufe auf einmal, jede Zeile mit Stunden", () => { const h = renderToStaticMarkup(<OrgBaum k={k} baum={baumVon(k, () => ({ punkte: [P] }))} />); expect(h).toContain("Je Abteilung"); expect(h).toContain('data-org-art="abteilung"'); expect(h).toContain("Std."); });
  it("Abläufe nicht gelesen: gesagt, nichts erfunden ; geht es nicht auf, keine Zahl", () => {
    const b = baumVon(k, () => { throw new Error("weg"); }); expect(b.kinder[0].kinder.some((x) => x.label === "Abläufe nicht gelesen")).toBe(true);
    const h = renderToStaticMarkup(<OrgBaum k={k} baum={{ fehler: ["x"] }} />); expect(h).toContain("geht nicht auf"); expect(h).not.toMatch(/\d Std/);
    expect(baumVon({ stand: null }, () => ({ punkte: [] }))).toBe(null);
  });
});
