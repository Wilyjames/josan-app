// FONCTIONS-1, 24.12.2026 — die Alarme der Lage, die von Geld sprechen : ein Klick endet an der Rechnung oder im Feld « Rechnungs-Nr. » des richtigen Kastens.
import { describe, expect, it } from "vitest";
import { suchVon, zielVon } from "../../modules/zwillingNeu/kern/liste.js";
import { dingVon, fallAusZeile } from "../../modules/smart/fallOeffnen1224.js";
import { leererSatz } from "../../modules/lohn/leererSatz1224.js";

describe("Geld-Alarme der Lage", () => {
  it("Rechnung fehlt : die Woche, der Kasten, das Feld ; ohne Kasten kein erfundenes Feld", () => {
    const id = "rechnung_fehlt:14.12-20.12.26|2", z = zielVon({ regel: "rechnung_fehlt", id, tag: "2026-12-18", ziel: "plan" }, "chefin", "2026-12-24");
    if (z.view === "plan") expect(z.pfad).toMatch(/kw51-2026\/kasten-2$/);
    expect(suchVon("rechnung_fehlt", id)).toEqual(["kasten-rechnr"]); expect(suchVon("rechnung_fehlt", "rechnung_fehlt:gesamt")).toEqual([]);
  });
  it("Rechnung überfällig : ihre Zeile in LN-Management › Rechnungen", () => {
    expect(suchVon("rechnung_ueberfaellig", "rechnung_ueberfaellig:R-77")).toEqual(["rechnung:R-77"]);
    expect(dingVon({ id: "rechnung_ueberfaellig:R-77", regel: "rechnung_ueberfaellig", text: "x", aktion: { view: "finanzen" } }, "chefin")).toMatchObject({ such: ["rechnung:R-77"], ziel: { view: "ln", unteransicht: "rechnung" } });
  });
  it("« Jetzt lösen » : der erste Fall der angeklickten Zeile, nie der einer anderen Regel", () => {
    const f = (id, regel, view) => ({ id, regel, aktion: { view } }), faelle = [f("a", "schicht_unbestaetigt", "plan"), f("b", "rechnung_fehlt", "plan"), f("c", "rechnung_fehlt", "plan")];
    const klick = (regel) => ({ target: { closest: () => (regel ? { getAttribute: () => regel } : null) } });
    expect(fallAusZeile({ view: "plan", anker: null }, faelle, klick("rechnung_fehlt")).id).toBe("b"); expect(fallAusZeile({ view: "todosall" }, faelle, klick("rechnung_fehlt"))).toBeNull(); expect(fallAusZeile({ view: "plan" }, faelle, klick(null))).toBeNull(); expect(fallAusZeile({ view: "plan" }, faelle, null)).toBeNull();
  });
  it("Stundensatz fehlt : der Cursor im leeren Feld « Std. » der einen Person ; sonst bleibt es bei der Suche", () => {
    const feld = (x = {}) => { const f = { value: "", dataset: {}, n: 0, focus: () => { f.n += 1; }, ...x }; return f; }, suche = (...felder) => ({ closest: () => ({ querySelectorAll: () => felder }) });
    const leer = feld(), s = suche(leer); expect(leererSatz(s)).toBe(leer); expect(leererSatz(s)).toBe(leer); expect(leer.n).toBe(1);   // einmal : wer weitergeht, dem reißt nichts den Cursor weg
    for (const l of [[], [feld(), feld()], [feld({ value: "19,5" })], [feld({ disabled: true })]]) { const x = suche(...l); expect(leererSatz(x)).toBe(x); expect(l.every((f) => !f.n)).toBe(true); }
    expect(leererSatz(null)).toBe(null);
  });
});
