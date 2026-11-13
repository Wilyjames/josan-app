// BA09-F2 (Wortlaut 203, tranché par M1 le 11.11 : « le Teamleiter ne doit pas voir le fil Disposition du Mitarbeiter »)
// — derrière l'interrupteur AUS `komm:tl_ohne_dispo_faden` (docs/schalter/komm-tl-ohne-dispo-faden.md).
// AN : le Teamleiter (et les deux autres profils que Proprietaire nomme sans lien direct) ne lit plus les messages des
// Mitarbeiter dans la file des Anfragen ; AUS (Standard) : comme aujourd'hui. Les autres profils : inchangés.
import { describe, it, expect } from "vitest";
import { maFadenSichtbar, OHNE_MA_DIREKT } from "../../chat/logic.js";
import { TL_OHNE_DISPO_FADEN } from "../../chat/schalter.js";
import { sichtbareArten, anfragenWarteschlange } from "../warteschlange.js";

const TL_ANSICHTEN = ["msgs", "antr", "notation"];
const msgs = [{ id: "m1", maId: "dorian-h", from: "ma", text: "Frage an die Dispo", ts: "2026-11-11T20:00:00Z" }];

describe("BA09-F2 Teamleiter ohne Dispo-Faden des Mitarbeiters", () => {
  it("la règle : nom de l'interrupteur et profils exclus (203)", () => {
    expect(TL_OHNE_DISPO_FADEN).toBe("komm:tl_ohne_dispo_faden");
    expect([...OHNE_MA_DIREKT].sort()).toEqual(["projektmanager", "statistiker", "teamleiter"]);
    expect(maFadenSichtbar("teamleiter", true)).toBe(false);
    expect(maFadenSichtbar("teamleiter", false)).toBe(true);
    expect(maFadenSichtbar("einsatzleiter", true)).toBe(true);
  });
  it("AN : la file du Teamleiter n'a plus l'art « nachricht », ni la ligne du message", () => {
    expect(sichtbareArten({ drole: "teamleiter", ansichten: TL_ANSICHTEN, ohneMaFaden: true })).not.toContain("nachricht");
    const s = anfragenWarteschlange({ drole: "teamleiter", ansichten: TL_ANSICHTEN, ohneMaFaden: true, quellen: { mitteilungen: msgs, posteingang: [] } });
    expect(s.zeilen.filter((z) => z.art === "nachricht")).toHaveLength(0);
  });
  it("AUS (Standard) : comme aujourd'hui", () => {
    expect(sichtbareArten({ drole: "teamleiter", ansichten: TL_ANSICHTEN })).toContain("nachricht");
    expect(sichtbareArten({ drole: "einsatzleiter", ansichten: TL_ANSICHTEN, ohneMaFaden: false })).toContain("nachricht");
  });
});
