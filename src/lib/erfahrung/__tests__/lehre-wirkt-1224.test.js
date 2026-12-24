// A1 (24.12.2026) — eine Lehre verändert den nächsten Vorschlag, und der Vorschlag sagt es.
import { describe, it, expect } from "vitest";
import { lehreZahlen, lehreFuerVorschlag, hypothesenMitLehre, satzMitLehre } from "../lehreWirkt1224.js";
import { planSatz, kastenAusSatz } from "../../planung/planSatz.js";

const lehre = (id, text, x = {}) => ({ id, text, bereich: "plan", geltung: { kunde: "Kunde Eins" }, quelle: { verlaufIds: ["v1"] }, am: "2026-12-20T10:00:00Z", ereignisse: [], ...x });
const leer = { personen: null, tage: null, von: null, bis: null, gelernt: [] };

describe("lehreZahlen : nur Eindeutiges", () => {
  it.each([
    ["Immer 5 Leute", 5], ["Dort brauchen wir fünf Personen, nie weniger", 5], ["Wir sind dort zu sechst", 6], ["5 statt 4 Leute", 5], ["mindestens 3 Mann", 3],
  ])("%s → %i", (t, n) => expect(lehreZahlen(t).personen).toBe(n));
  it.each(["Nicht mehr als 4 Leute", "Am Freitag 3 Leute", "Der Parkplatz liegt 300 m weiter", "Nie ohne SA", "Die Leute vorher anrufen"])("%s → nichts", (t) => expect(lehreZahlen(t).personen).toBe(null));
  it("ein Tag gilt nur für diesen Tag", () => { expect(lehreZahlen("Am Freitag 3 Leute", { tage: [4] }).personen).toBe(3); expect(lehreZahlen("Am Freitag 3 Leute", { tage: [3, 4] }).personen).toBe(null); });
  it("Schichtzeit ja, Rufzeit und Sperrpause nein", () => {
    expect(lehreZahlen("Dort läuft es immer 21 bis 5 Uhr")).toMatchObject({ von: "21:00", bis: "05:00" });
    for (const t of ["Bauleiter erreichbar 7 bis 15 Uhr", "Sperrpause 23 bis 4 Uhr", "Lager offen 6 bis 14 Uhr", "Von 7 bis 8 Uhr einweisen"]) expect(lehreZahlen(t).von).toBe(null);
  });
  it("Posten nur mit Zahl", () => { expect(lehreZahlen("Immer eine SA und zwei SI").posten.map((p) => p.anzahl)).toEqual([1, 2]); expect(lehreZahlen("Mit SA vorher sprechen").posten).toEqual([]); });
});

describe("lehreFuerVorschlag", () => {
  it("der Kunde muss stimmen, geschlossen zählt nicht, die jüngste gewinnt", () => {
    const l = [lehre("a", "4 Leute", { am: "2026-12-01T10:00:00Z" }), lehre("b", "5 Leute"), lehre("c", "9 Leute", { geltung: { kunde: "Kunde Zwei" } }), lehre("d", "8 Leute", { am: "2026-12-23T10:00:00Z", ereignisse: [{ art: "geschlossen", rang: 1, grund: "war falsch" }] })];
    expect(lehreFuerVorschlag(l, { kunde: "KUNDE EINS" }).personen).toBe(5);
    expect(lehreFuerVorschlag(l, { kunde: "" })).toBe(null); expect(lehreFuerVorschlag(null, { kunde: "Kunde Eins" })).toBe(null);
    expect(lehreFuerVorschlag([lehre("e", "Schlüssel beim Pförtner")], { kunde: "Kunde Eins" })).toBe(null);
  });
});

describe("hypothesenMitLehre", () => {
  const e = (t) => lehreFuerVorschlag([lehre("a", t)], { kunde: "Kunde Eins" });
  it("ersetzt die Annahme und sagt warum ; die gelernte Zahl verschwindet", () => {
    const L = hypothesenMitLehre({ ...leer, personen: 4, von: "22:00", bis: "06:00", gelernt: [{ feld: "team", gilt: true, text: "Gelernt: 4" }] }, e("Immer 5 Leute, 21 bis 5 Uhr"));
    expect(L).toMatchObject({ personen: 5, von: "21:00", bis: "05:00" });
    expect(L.gelernt.map((x) => x.text)).toEqual(["Laut einer Lehre: 21:00–05:00 statt 22:00–06:00 Uhr.", "Laut einer Lehre: 5 statt 4 Leute je Schicht."]);
  });
  it("das Gesagte gilt, die Lehre sagt sich nur", () => {
    const L = hypothesenMitLehre({ ...leer, personen: 4 }, e("Immer 5 Leute"), { gesagt: { personen: 3 } });
    expect(L.personen).toBe(4); expect(L.gelernt).toEqual([expect.objectContaining({ gilt: false, text: "Eine Lehre sagt 5 Leute je Schicht. Du hast 3 gesagt, das gilt." })]);
  });
  it("mindestens / höchstens nur, wenn verletzt ; gleich : kein Wort", () => {
    expect(hypothesenMitLehre({ ...leer, personen: 6 }, e("mindestens 5 Leute")).gelernt).toEqual([]);
    expect(hypothesenMitLehre({ ...leer, personen: 6 }, e("höchstens 5 Leute")).personen).toBe(5);
    expect(hypothesenMitLehre({ ...leer, personen: 5 }, e("5 Leute")).gelernt).toEqual([]);
    const L = { ...leer, personen: 4 }; expect(hypothesenMitLehre(L, null)).toBe(L);
  });
});

describe("satzMitLehre", () => {
  const e = lehreFuerVorschlag([lehre("a", "Dort immer 21 bis 5 Uhr. Eine SA und zwei SI")], { kunde: "Kunde Eins" });
  it("füllt nur die Lücke, dann ist der Kasten fertig", () => {
    const r = satzMitLehre(planSatz("Plane Hanau am Montag"), e);
    expect(r.fehlend).toEqual([]); expect(r.lehre).toEqual(["Uhrzeit und Posten laut einer Lehre."]); expect(kastenAusSatz(r).pers).toHaveLength(3); expect(kastenAusSatz(r).days[0].uhrzeit).toBe("21:00-05:00");
  });
  it("das Gesagte bleibt", () => {
    const r = satzMitLehre(planSatz("Plane Hanau am Montag, 22 bis 6, eine SA"), e);
    expect(r.lehre).toBeUndefined(); expect(r.werte).toMatchObject({ von: "22:00", bis: "06:00" });
  });
});
