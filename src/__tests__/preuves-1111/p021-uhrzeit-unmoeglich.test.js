// BANC (vert sur la prod 145305cc56, la faute est corrigée) : le Wochenplan accepte l'horaire impossible « 25:00-99:00 » sans signaler de faute de format, alors que la paie le compte 0 heure — à verdir par la correction dans src/lib/schichtVollstaendig.js (et la même règle dans src/legacy/App.jsx:10203 et :10232)
//
// Parcours 021 (Einsatzleiter · Wochenplan, 11.11.2026) : dans le Kasten du jour,
// champ « Uhrzeit », saisie « 25:00-99:00 » puis Tab → le champ reste sans bord
// rouge, sans « ⚠ Format 07:00-15:00 — sonst zählt die Schicht 0 Stunden », la
// carte affiche « 25:00-99:00 » et la liste des manques ne dit rien. Or
// netMinutes() (src/lib/lohn.js:1070) rend 0 minute pour cette Schicht.
import { describe, it, expect } from "vitest";
import { schichtLuecken, LUECKE } from "../../lib/schichtVollstaendig.js";
import { netMinutes } from "../../lib/lohn.js";
import { splitUhrzeit } from "../../lib/format.js";

const block = (uhrzeit) => ({
  titles: ["Bank Baustelle"],
  days: [{ uhrzeit, kunde: "Bank Kunde", anr: "A-1", ap: "x", tp: "y", status: "", ln: "", lo: "", re: "", kritisch: "", sid: "s1" }],
  pers: [{ perDay: [{ funktion: "SI", gemeldet: "Bank Person", abgerechnet: "Bank Person" }] }],
  mat: [{ tag: 0, name: "Bank Material" }],
});
const hatFormatLuecke = (uz) => schichtLuecken(block(uz), 0).some((l) => l.code === LUECKE.UHRZEIT_FORMAT.code);

describe("Parcours 021 · Uhrzeit unmöglich", () => {
  it("témoin : un horaire illisible est signalé, un horaire juste ne l'est pas", () => {
    expect(hatFormatLuecke("abc")).toBe(true);
    expect(hatFormatLuecke("07:00-15:00")).toBe(false);
    expect(netMinutes(...splitUhrzeit("07:00-15:00"))).toBeGreaterThan(0);
  });
  it("« 25:00-99:00 » compte 0 heure pour la paie…", () => {
    expect(netMinutes(...splitUhrzeit("25:00-99:00"))).toBe(0);
  });
  for (const uz of ["25:00-99:00", "07:61-15:00", "24:30-08:00"]) {
    it(`… donc « ${uz} » doit être signalé comme faute de format`, () => {
      expect(hatFormatLuecke(uz)).toBe(true);
    });
  }
});
