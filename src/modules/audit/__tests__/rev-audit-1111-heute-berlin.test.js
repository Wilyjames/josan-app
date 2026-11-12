// ============================================================
//  11.11.2026 · REV-AUDIT 8 — TRANCHÉ (délégation de le propriétaire) : la borne
//  « aujourd'hui » de MOD-AUDIT 1 se lit sur l'horloge du poste, mais le JOUR
//  se compte à Berlin, comme partout dans la maison (`heuteIso` = berlinTag).
//  Avant : `isoDay(jetzt)` comptait le jour du fuseau de l'appareil. Un poste
//  réglé sur New York, le 10.11 à 18 h 30 (déjà le 11.11 à Berlin), ne
//  mesurait pas la journée du 11.11 déjà commencée sur les chantiers.
//  Le banc change le fuseau du processus le temps d'un cas (Node relit TZ).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import process from "node:process";
import { wochenBefunde } from "../mappeQuellen.js";

const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const schicht = { ...leerTag, uhrzeit: "07:00-15:00", kunde: "Test" };
const mann = { ...leerPers, funktion: "100 SI", gemeldet: "Andrei" };
const ALT = process.env.TZ;
afterEach(() => { process.env.TZ = ALT; });

describe("REV-AUDIT 8 · le jour du contrôle se compte à Berlin", () => {
  it("poste à New York, 10.11 18:30 locale = 11.11 00:30 Berlin : le 11.11 se mesure", () => {
    process.env.TZ = "America/New_York";
    const woche = { tag: "KW46", monday: new Date(2026, 10, 9), blocks: [
      { addr: "", rechnr: "", titles: ["", "UHR-BAU", "UHR-BAU", "", "", "", ""],
        days: [leerTag, schicht, schicht, leerTag, leerTag, leerTag, leerTag],
        pers: [{ perDay: [leerPers, mann, mann, leerPers, leerPers, leerPers, leerPers] }], mat: [] }] };
    const b = wochenBefunde({ aNummer: "UHR-BAU", weeks: [woche], stichtag: "2026-11-30",
      jetzt: new Date(Date.UTC(2026, 10, 10, 23, 30)), lnState: {} });
    expect(b.leistungsnachweis_hinweis).toBe("2 von 2 Tagen ohne angenommenen LN: 2026-11-10, 2026-11-11");
  });
});
