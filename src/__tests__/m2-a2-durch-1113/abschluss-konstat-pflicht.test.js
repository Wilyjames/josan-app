// M2.a2-durch (13.11) — FAUTE-A2-partiels-21 (mineure, OUI M1 …anq7) : la
// clôture du mois lit les constats de Durchführung ouverts, sous
// read_from["abschluss.durchfuehrung_pflicht"] (passé en `konstatPflicht`).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abschlussPruefung, KONSTAT_PFLICHT_SCHALTER } from "../../modules/abschluss/logic.js";

const MONAT = "2026-10";
const basis = { einsaetze: [], monat: MONAT };

describe("FAUTE-A2-partiels-21 · constats ouverts et clôture", () => {
  it("le nom de l'interrupteur", () => expect(KONSTAT_PFLICHT_SCHALTER).toBe("abschluss.durchfuehrung_pflicht"));

  it("AUS : les points d'avant, mot pour mot — 3 constats ouverts n'empêchent rien", () => {
    const vorher = abschlussPruefung(basis);
    const r = abschlussPruefung({ ...basis, offeneKonstate: 3 });
    expect(r.punkte.map((p) => p.id)).toEqual(vorher.punkte.map((p) => p.id));
    expect(r.punkte.some((p) => p.id === "konstat")).toBe(false);
    expect(r.bereit).toBe(vorher.bereit);
  });

  it("EIN : un point « konstat » ouvert, et le mois n'est plus bereit", () => {
    const r = abschlussPruefung({ ...basis, offeneKonstate: 3, konstatPflicht: true });
    const p = r.punkte.find((x) => x.id === "konstat");
    expect(p && p.offen).toBe(3);
    expect(r.bereit).toBe(false);
  });

  it("EIN sans constat ouvert : le point est vert, rien ne bloque de plus", () => {
    const r = abschlussPruefung({ ...basis, offeneKonstate: 0, konstatPflicht: true });
    expect(r.punkte.find((x) => x.id === "konstat").offen).toBe(0);
    expect(r.bereit).toBe(abschlussPruefung(basis).bereit);
  });

  it("l'écran Lohn passe le compte et l'interrupteur", () => {
    const L = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(L).toContain("offeneKonstate: konstatOffenAnzahl, konstatPflicht:");
    expect(L).toContain("schalterAn(KONSTAT_PFLICHT_SCHALTER)");
  });
});
