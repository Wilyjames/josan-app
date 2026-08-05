// n°110 — le GROS WARNUNG : LN inexistant tant que pas bearbeitet.
import { describe, it, expect } from "vitest";
import { lnFehltFuerMa, lnFehltGesamt, traegtLn } from "../logic.js";

const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString(); // passé
const HEUTE = new Date("2026-08-06T12:00:00.000Z");
const tagFelder = { kunde: "", anr: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const woche = ({ ln = "", status = "", funktion = "150 SA" } = {}) => ({
  tag: "03.08-09.08.26", monday: MONTAG, blocks: [{
    addr: "", rechnr: "", titles: ["Hbf Speyer", "", "", "", "", "", ""],
    days: [{ ...tagFelder, uhrzeit: "07:00-15:00", ln, status },
      ...Array(6).fill({ ...tagFelder, uhrzeit: "", ln: "" })],
    pers: [{ perDay: [{ funktion, gemeldet: "Sakra Sam", abgerechnet: "", auto: "" },
      ...Array(6).fill({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })] }],
    mat: [],
  }],
});

describe("qui porte le LN", () => {
  it("le Sakra (150/175) et le BÜP (325/350) — pas le simple Posten", () => {
    expect(traegtLn("150 SA")).toBe(true);
    expect(traegtLn("175 SA W")).toBe(true);
    expect(traegtLn("325 BÜP")).toBe(true);
    expect(traegtLn("350 HBÜP")).toBe(true);
    expect(traegtLn("100 SI")).toBe(false);
  });
});

describe("la bannière du Mitarbeiters", () => {
  it("Schicht passée sans haken LN → warnt, datée et nommée", () => {
    const f = lnFehltFuerMa({ weeks: [woche()], name: "Sakra Sam", heute: HEUTE });
    expect(f).toHaveLength(1);
    expect(f[0].baustelle).toBe("Hbf Speyer");
    expect(f[0].datum).toBe("2026-08-03");
  });
  it("le haken LN éteint la Warnung — « tant que pas bearbeitet »", () => {
    expect(lnFehltFuerMa({ weeks: [woche({ ln: "X" })], name: "Sakra Sam", heute: HEUTE })).toHaveLength(0);
  });
  it("n°55 : SEUL Storniert est dispensé — l'Ausfallschicht warnt aussi", () => {
    expect(lnFehltFuerMa({ weeks: [woche({ status: "Storniert" })], name: "Sakra Sam", heute: HEUTE })).toHaveLength(0);
    expect(lnFehltFuerMa({ weeks: [woche({ status: "Ausfallschicht bezahlt" })], name: "Sakra Sam", heute: HEUTE })).toHaveLength(1);
  });
  it("un simple Posten (100) ne reçoit pas la Warnung — le LN n'est pas le sien", () => {
    expect(lnFehltFuerMa({ weeks: [woche({ funktion: "100 SI" })], name: "Sakra Sam", heute: HEUTE })).toHaveLength(0);
  });
  it("le futur ne warnt jamais", () => {
    const zukunft = new Date("2026-08-01T12:00:00.000Z"); // « aujourd'hui » avant la Schicht
    expect(lnFehltFuerMa({ weeks: [woche()], name: "Sakra Sam", heute: zukunft })).toHaveLength(0);
  });
});

describe("la bannière du LN-Managers", () => {
  it("chaque Schicht passée sans LN, une fois, avec ses responsables", () => {
    const g = lnFehltGesamt({ weeks: [woche()], heute: HEUTE });
    expect(g).toHaveLength(1);
    expect(g[0].verantwortlich).toEqual(["Sakra Sam"]);
  });
});
