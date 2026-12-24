// C5 (17.11.2026) · un poste de nuit commencé HIER et encore en cours n'est pas compté par la paie avant sa fin —
// comme la vue du Mitarbeiter. Clé lohn:nachtschicht_gestern_1117 — AUS = seule la date du jour est jugée. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { alsBerlin } from "../../lib/dates.js";   // h125 : une heure de Schicht est une heure de Berlin, quelle que soit l'horloge de la machine (Z5, 24.12.)
import { zaehltMit } from "../../modules/lohn/logic.js";
import { istGeleistet } from "../../modules/zeitbefund/maStundenZeitraum.js";
import { NACHT_GESTERN_SCHALTER, tagImEndeFenster } from "../../modules/lohn/nachtGestern.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const e = { id: "09.11-15.11.26_0_5_0", name: "Testperson Alpha", weekTag: "09.11-15.11.26", block: 0, tag: 5, pi: 0,
  date: new Date(2026, 10, 14), monday: new Date(2026, 10, 9), von: "22:00", bis: "06:00", net: 450, funktion: "100 SI", status: "Erfolgreich" };
const um = (h, m = 0) => ({ nurBestaetigt: false, bisTag: "2026-11-15", bisJetzt: alsBerlin(new Date(2026, 10, 15, h, m)).getTime() });

afterEach(() => lohnEntscheidSetzen(NACHT_GESTERN_SCHALTER, null));

describe("C5 · poste de nuit d'hier 22:00–06:00", () => {
  it("témoin : à 02:00 la vue MA ne le compte pas encore", () => { expect(istGeleistet(e, alsBerlin(new Date(2026, 10, 15, 2, 0)))).toBe(false); });
  it("AN : à 02:00 la paie ne le compte pas ; à 06:00 et après, elle le compte", () => {
    lohnEntscheidSetzen(NACHT_GESTERN_SCHALTER, true);
    expect(zaehltMit(e, um(2), null)).toBe(false);
    expect(zaehltMit(e, um(5, 59), null)).toBe(false);
    expect(zaehltMit(e, um(6), null)).toBe(true);
    expect(zaehltMit(e, um(9), null)).toBe(true);
  });
  it("AN : un poste de jour d'hier (fini) et un poste d'avant-hier comptent toujours", () => {
    lohnEntscheidSetzen(NACHT_GESTERN_SCHALTER, true);
    expect(zaehltMit({ ...e, von: "07:00", bis: "15:00" }, um(2), null)).toBe(true);
    expect(zaehltMit({ ...e, date: new Date(2026, 10, 13), tag: 4 }, um(2), null)).toBe(true);
  });
  it("AN : un autre jour que le jour même (bisJetzt absent) — rien ne change", () => {
    lohnEntscheidSetzen(NACHT_GESTERN_SCHALTER, true);
    expect(zaehltMit(e, { nurBestaetigt: false, bisTag: "2026-11-15", bisJetzt: null }, null)).toBe(true);
    expect(zaehltMit(e, { nurBestaetigt: false }, null)).toBe(true);
  });
  it("le poste du jour même reste jugé, clé allumée ou non", () => {
    const heute = { ...e, date: new Date(2026, 10, 15), tag: 6, von: "00:30", bis: "06:00" };
    expect(zaehltMit(heute, um(2), null)).toBe(false);
    lohnEntscheidSetzen(NACHT_GESTERN_SCHALTER, true);
    expect(zaehltMit(heute, um(2), null)).toBe(false);
  });
  it("AUS (défaut) : comme avant — le poste d'hier est compté dès 02:00 ; tagImEndeFenster ne voit que le jour", () => {
    expect(zaehltMit(e, um(2), null)).toBe(true);
    expect(tagImEndeFenster("2026-11-14", "2026-11-15")).toBe(false);
    expect(tagImEndeFenster("2026-11-15", "2026-11-15")).toBe(true);
    lohnEntscheidSetzen(NACHT_GESTERN_SCHALTER, true);
    expect(tagImEndeFenster("2026-10-31", "2026-11-01")).toBe(true);
    expect(tagImEndeFenster("2026-11-13", "2026-11-15")).toBe(false);
  });
});
