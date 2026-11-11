// ============================================================
//  11.11.2026 · CORRECTIFS ANTRAEGE — X3 (audit maHeute) :
//  LA SCHICHT DE NUIT COMMENCÉE HIER PEUT ENCORE POINTER.
//
//  22:00–06:00, arrivée à 00:05 : `checkinTagFehler` ne connaissait que le
//  JOUR de la Schicht et rendait « Check-in nur am Tag der Schicht » — le
//  bouton « Ich bin vor Ort » était grisé en plein service.
//  RÈGLE (recommandation de l'audit, rien de plus large) : une Schicht qui
//  a commencé LA VEILLE (jour de Berlin), qui passe minuit (bis ≤ von) et
//  qui n'est PAS finie peut pointer. Une Schicht d'hier terminée, une
//  Schicht de jour d'hier, avant-hier, demain : refusées comme avant.
// ============================================================
import { describe, it, expect } from "vitest";
import { checkinTagFehler, CHECKIN_NUR_HEUTE } from "../logic.js";

const NACHT = { von: "22:00", bis: "06:00" };
// Mardi 27.10.2026 (heure d'hiver, Berlin = UTC+1). La Schicht : lundi 26.10, 22:00.
const um = (hhmm) => new Date(`2026-10-27T${hhmm}:00+01:00`);

describe("X3 · Schicht de nuit de la veille, pas encore finie", () => {
  it("① 00:05 : elle pointe", () => {
    expect(checkinTagFehler("2026-10-26", um("00:05"), NACHT)).toBe("");
    expect(checkinTagFehler(new Date(2026, 9, 26), um("00:05"), NACHT)).toBe("");
  });
  it("② 05:59 : encore ; 06:00 : finie, refusée", () => {
    expect(checkinTagFehler("2026-10-26", um("05:59"), NACHT)).toBe("");
    expect(checkinTagFehler("2026-10-26", um("06:00"), NACHT)).toBe(CHECKIN_NUR_HEUTE);
    expect(checkinTagFehler("2026-10-26", um("14:00"), NACHT)).toBe(CHECKIN_NUR_HEUTE);
  });
  it("③ le soir même (lundi 22:30) : comme toujours, le jour de la Schicht", () => {
    expect(checkinTagFehler("2026-10-26", new Date("2026-10-26T22:30:00+01:00"), NACHT)).toBe("");
  });
  it("④ l'écriture avec point (« 22.00 ») et la fin à minuit pile (« 00:00 »/« 24:00 ») se lisent", () => {
    expect(checkinTagFehler("2026-10-26", um("00:05"), { von: "22.00", bis: "6.00" })).toBe("");
    expect(checkinTagFehler("2026-10-26", um("00:05"), { von: "16:00", bis: "00:00" })).toBe(CHECKIN_NUR_HEUTE);
    expect(checkinTagFehler("2026-10-26", um("00:05"), { von: "16:00", bis: "24:00" })).toBe(CHECKIN_NUR_HEUTE);
  });
});

describe("X3 · rien d'autre ne s'ouvre", () => {
  it("⑤ Schicht de JOUR d'hier (07:00–15:00) : refusée, même à 00:05 et à 08:00", () => {
    const tag = { von: "07:00", bis: "15:00" };
    expect(checkinTagFehler("2026-10-26", um("00:05"), tag)).toBe(CHECKIN_NUR_HEUTE);
    expect(checkinTagFehler("2026-10-26", um("08:00"), tag)).toBe(CHECKIN_NUR_HEUTE);
  });
  it("⑥ avant-hier et demain : refusées, nuit ou pas", () => {
    expect(checkinTagFehler("2026-10-25", um("00:05"), NACHT)).toBe(CHECKIN_NUR_HEUTE);
    expect(checkinTagFehler("2026-10-28", um("00:05"), NACHT)).toBe(CHECKIN_NUR_HEUTE);
  });
  it("⑦ sans horaire, ou horaire illisible, ou sans fin : l'ancienne règle, exactement", () => {
    expect(checkinTagFehler("2026-10-26", um("00:05"))).toBe(CHECKIN_NUR_HEUTE);
    expect(checkinTagFehler("2026-10-26", um("00:05"), null)).toBe(CHECKIN_NUR_HEUTE);
    expect(checkinTagFehler("2026-10-26", um("00:05"), { von: "", bis: "" })).toBe(CHECKIN_NUR_HEUTE);
    expect(checkinTagFehler("2026-10-26", um("00:05"), { von: "22:00", bis: "" })).toBe(CHECKIN_NUR_HEUTE);
    expect(checkinTagFehler("2026-10-26", um("00:05"), { von: "abends", bis: "früh" })).toBe(CHECKIN_NUR_HEUTE);
    expect(checkinTagFehler("2026-10-27", um("00:05"))).toBe("");
    expect(checkinTagFehler("", um("00:05"), NACHT)).toBe("");
  });
  it("⑧ l'heure se lit à BERLIN : 23:30 UTC le 26.10 = 00:30 le 27.10 à Berlin", () => {
    expect(checkinTagFehler("2026-10-26", new Date("2026-10-26T23:30:00Z"), NACHT)).toBe("");
    expect(checkinTagFehler("2026-10-26", new Date("2026-10-27T05:30:00Z"), NACHT)).toBe(CHECKIN_NUR_HEUTE);   // 06:30 Berlin
  });
  it("⑨ nuit du changement d'heure (24→25.10.2026, 25 h) : la veille reste la veille", () => {
    expect(checkinTagFehler("2026-10-24", new Date("2026-10-25T02:30:00+01:00"), NACHT)).toBe("");
    expect(checkinTagFehler("2026-10-24", new Date("2026-10-25T06:10:00+01:00"), NACHT)).toBe(CHECKIN_NUR_HEUTE);
  });
  it("⑩ premier jour du mois et de l'année : la veille est le 31", () => {
    expect(checkinTagFehler("2026-12-31", new Date("2027-01-01T00:05:00+01:00"), NACHT)).toBe("");
  });
});
