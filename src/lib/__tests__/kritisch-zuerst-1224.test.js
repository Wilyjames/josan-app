// COORD, 24.12.2026 : « Rechnung zur Woche fehlt · Offen » stand vor « LN fehlt · Kritisch ». Kritisch steht jetzt immer zuerst; in jeder Gruppe bleibt die Dringlichkeit.
import { describe, expect, it } from "vitest";
import { entscheidungRang, kritischZuerst } from "../entscheidungen.js";
import { wasLiegtBei } from "../../modules/zwillingNeu/kern/liste.js";
import { DROLE_LABEL } from "../roles.js";

const jetzt = Date.parse("2030-01-09T09:00:00Z");
const f = (id, regel, schwere, r = {}) => ({ id: `${regel}:${id}`, regel, schwere, text: "Titel", baustelle: `Ort ${id}`, anzahl: 1, ...r });
const FAKTEN = [f(1, "rechnung_fehlt", "orange", { frist: "2029-12-01" }), f(2, "schicht_unbestaetigt", "orange", { tag: "2030-01-09", beginn: "2030-01-09T20:00:00Z" }), f(3, "ln_fehlt", "rot"), f(4, "rechnung_ueberfaellig", "rot", { frist: "2029-12-20" }), f(5, "rechnung_ueberfaellig", "rot", { frist: "2030-01-05" })];
const zuerst = (l) => { const i = l.map((e) => e.schwere === "rot"), letzte = i.lastIndexOf(true), offen = i.indexOf(false); return offen < 0 || letzte < offen; };

describe("Kritisch vor Offen", () => {
  it("der Vergleich: nur rot gegen nicht rot, sonst gleich", () => { expect([["rot", "orange"], ["orange", "rot"], ["rot", "rot"], ["orange", "info"]].map(([a, b]) => Math.sign(kritischZuerst({ schwere: a }, { schwere: b })) || 0)).toEqual([-1, 1, 0, 0]); });
  it("die gemeinsame Liste, alle Büro-Profile: jede kritische vor jeder offenen; darin bleibt die Dringlichkeit", () => {
    for (const p of Object.keys(DROLE_LABEL).filter((x) => x !== "mitarbeiter")) {
      const l = wasLiegtBei({ profil: p, jetzt, teile: { FILES: { [p]: { faelle: FAKTEN } } } }).eintraege; expect(zuerst(l), p).toBe(true);
      for (const s of ["rot", "orange"]) { const r = l.filter((e) => e.schwere === s).map((e) => e.rang); expect(r, p).toEqual([...r].sort((a, b) => b - a)); }
    }
  });
  it("ohne die Regel stünde die offene Schicht von heute Abend vorn: der Rang allein sagt es anders", () => { expect(entscheidungRang(FAKTEN[1], new Date(jetzt).toISOString())).toBeGreaterThan(entscheidungRang(FAKTEN[2], new Date(jetzt).toISOString())); });
});
