// FAUTE-A2-partiels-30 (audit 13.11, mineure) — une Anforderung ne va pas à un sorti. Monde inventé.
import { describe, it, expect } from "vitest";
import { empfaengerWahl } from "../../modules/anforderungen/dispoAnsicht.js";

const MA = [
  { id: "1", name: "Test Aktiv" },
  { id: "2", name: "Test Sorti", austritt: "2026-10-31" },
  { id: "3", name: "Test Sortira", austritt: "2026-12-31" },
  { id: "4", name: "Test Ce Jour", austritt: "2026-11-13" },
  { id: "5", name: "Test Inaktiv", aktiv: false },
];

describe("FAUTE-A2-partiels-30 · destinataires d'une Anforderung", () => {
  it("un sorti (austritt passé) n'est pas proposé", () => {
    expect(empfaengerWahl(MA, "", "2026-11-13").map((x) => x.id)).not.toContain("2");
  });
  it("témoins : actif, sortie future, sortie aujourd'hui restent ; inaktiv reste exclu", () => {
    const ids = empfaengerWahl(MA, "", "2026-11-13").map((x) => x.id);
    expect(ids).toEqual(expect.arrayContaining(["1", "3", "4"]));
    expect(ids).not.toContain("5");
  });
  it("sans jour donné, le jour de Berlin d'aujourd'hui sert (un sorti de 2020 est exclu)", () => {
    expect(empfaengerWahl([{ id: "9", name: "Test Alt", austritt: "2020-01-01" }]).length).toBe(0);
  });
});
