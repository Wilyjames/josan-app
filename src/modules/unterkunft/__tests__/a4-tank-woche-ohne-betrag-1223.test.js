// A4 (23.12.2026) : une demande sans montant (route introuvable) faisait « Tank diese Woche: 0,00 € für 1 Tag(e) ».
import { describe, it, expect } from "vitest";
import { tankUnterkunftPruefung } from "../tankgeld.js";

const a = (id, tag, betrag) => ({ id, maId: "p1", name: "Person Übung", status: "eingereicht", fahrzeugTyp: "auto", betragVorschlag: betrag, betragFreigegeben: null,
  schichtId: "s" + id, schichtInfo: { datum: tag, baustelle: "Nord (Übung)" }, baustellen: [{ primaer: true, baustelle: "Nord (Übung)" }], createdAt: `${tag.split(".").reverse().join("-")}T08:00:00Z` });
const satz = (liste) => tankUnterkunftPruefung({ anfrage: liste[0], anfragen: liste, weeks: [] }).gruende.find((g) => g.startsWith("Tank diese Woche"));

describe("Tank diese Woche", () => {
  it("kein Betrag bekannt, teilweise bekannt, ganz bekannt", () => {
    expect(satz([a("1", "21.12.2026", null)])).toBe("Tank diese Woche: Betrag noch nicht bekannt für 1 Tag (1 Anfrage)");
    expect(satz([a("1", "21.12.2026", 40), a("2", "22.12.2026", null)])).toMatch(/mindestens 40,00.€ für 2 Tage \(2 Anfragen\)/);
    expect(satz([a("1", "21.12.2026", 40), a("2", "22.12.2026", 40)])).toMatch(/: 80,00.€ für 2 Tage/);
  });
});
