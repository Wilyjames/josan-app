// FAUTE-A2-partiels-21 (audit 13.11, mineure ; décision M1 07:48Z) — un constat de Durchführung ouvert bloque la
// clôture normale, sous interrupteur AUS abschluss:durchfuehrung_sperre. Monde inventé.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { abschlussPruefung } from "../../modules/abschluss/logic.js";
import { DURCHFUEHRUNG_SPERRE, durchfuehrungSperreAn } from "../../modules/abschluss/konstatSperre.js";

const BASIS = { einsaetze: [], monat: "2026-10" };

describe("FAUTE-A2-partiels-21 · Prüfung du mois et constats ouverts", () => {
  it("la clé, et AUS sans carte lue", () => {
    expect(DURCHFUEHRUNG_SPERRE).toBe("abschluss:durchfuehrung_sperre");
    expect(durchfuehrungSperreAn()).toBe(false);
  });
  it("AUS (offeneKonstate null) : rien ne change, aucun point ajouté", () => {
    const a = abschlussPruefung(BASIS);
    const b = abschlussPruefung({ ...BASIS, offeneKonstate: null });
    expect(b).toEqual(a);
    expect(a.punkte.some((p) => p.id === "durchfuehrung")).toBe(false);
  });
  it("EIN : 2 constats ouverts → point « Durchführung festgestellt » ouvert, mois pas bereit", () => {
    const ohne = abschlussPruefung({ ...BASIS, offeneKonstate: 0 });
    const mit = abschlussPruefung({ ...BASIS, offeneKonstate: 2 });
    const p = mit.punkte.find((x) => x.id === "durchfuehrung");
    expect(p && p.offen).toBe(2);
    expect(mit.bereit).toBe(false);
    expect(mit.offenGesamt).toBe(ohne.offenGesamt + 2);
    expect(ohne.punkte.find((x) => x.id === "durchfuehrung").offen).toBe(0);
  });
  it("le Lohn passe le compte seulement interrupteur AN (konstatOffenImMonat)", () => {
    const d = fs.readFileSync(path.resolve(process.cwd(), "src/modules/lohn/components/LohnBereich.jsx"), "utf8");
    expect(d).toContain("offeneKonstate: durchfuehrungSperreAn() ? konstatOffenAnzahl : null");
  });
});
