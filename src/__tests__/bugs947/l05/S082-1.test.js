//  S082-1 (MEDIUM) — « aujourd'hui » se demandait a UTC.
//
//  Sans periode, le bilan prenait `new Date().toISOString().slice(0,10)` : la
//  date UTC. Entre minuit et deux heures du matin a Berlin, UTC est encore la
//  VEILLE — un report echu CE matin se lisait donc `noch_vertagt`, et la
//  personne ne revoyait pas la tache qu'elle avait repoussee a six heures.
//  Etalon n°252 : la maison decide en Europe/Berlin, et le code le NOMME.
import { describe, it, expect, vi, afterEach } from "vitest";
import { bilanzFuer, DANACH } from "../../../lib/smart/bilanz.js";

const FAKT = { id: "ln_fehlt:3", regel: "ln_fehlt", text: "Ein Nachweis fehlt", schwere: "warn", anzahl: 1 };
const REPORT = {
  id: "ln_fehlt:3", art: "vertagt", grund: "Spaeter", bis: "2026-10-17T04:00:00.000Z",
  wer: "le propriétaire", zeit: "2026-10-16T08:00:00.000Z",
};

const bilanz = () => bilanzFuer({
  aufschuebe: [REPORT], verlauf: [], akten: [],
  entscheidungenVorher: [FAKT], entscheidungenNachher: [FAKT],
});

afterEach(() => { vi.useRealTimers(); });

describe("S082-1 — le jour du bilan est un jour de Berlin", () => {
  it("00:30 a Berlin, le 17 : le report du 17 est ECHU, la tache est revenue", () => {
    //  22:30 UTC le 16 == 00:30 a Berlin le 17 (CEST). UTC dit encore « le 16 ».
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-16T22:30:00.000Z"));
    const r = bilanz();
    expect(r.vertagt.liste).toHaveLength(1);
    expect(r.vertagt.liste[0].danach).toBe(DANACH.WIEDER_DA);
  });

  it("23:30 a Berlin le 16 : le report court encore", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-16T21:30:00.000Z"));
    expect(bilanz().vertagt.liste[0].danach).toBe(DANACH.NOCH_VERTAGT);
  });

  it("et une periode donnee garde le dernier mot", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-16T21:30:00.000Z"));
    const r = bilanzFuer({
      aufschuebe: [REPORT], verlauf: [], akten: [],
      entscheidungenVorher: [FAKT], entscheidungenNachher: [FAKT],
      zeitraum: { von: "2026-10-01", bis: "2026-10-20" },
    });
    expect(r.vertagt.liste[0].danach).toBe(DANACH.WIEDER_DA);
  });
});
