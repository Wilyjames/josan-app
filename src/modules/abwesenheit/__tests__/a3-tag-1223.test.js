// A3-PERSONAL 23.12.2026 — la journée de la Verwaltung, jouée dans l'app montée (monde inventé).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { resturlaubJeName, resturlaubWort } from "../resturlaub.js";

describe("Abwesenheiten : le reste dit l'année de son compte", () => {
  const now = new Date("2026-12-23T12:00:00Z");
  const rest = resturlaubJeName({ mitarbeiter: [{ id: "MA-1", name: "Nora Neubert" }], urlaubKonto: { "MA-1": { jahr: 2026, anspruch: 28 } }, now });
  const r = rest.get("Nora Neubert");
  it("congé de 2027 à côté du compte 2026 : l'année est écrite", () => {
    expect(resturlaubWort(r, { von: "2027-01-18", bis: "2027-01-22" })).toBe("28 (2026)");
    expect(resturlaubWort(r, { von: "2026-12-30", bis: "2027-01-03" })).toBe("28 (2026)");
  });
  it("congé de l'année du compte : le chiffre seul, comme hier ; inconnu : « — »", () => {
    expect(resturlaubWort(r, { von: "2026-12-21", bis: "2026-12-27" })).toBe("28");
    expect(resturlaubWort({ wert: 2.5, jahr: 2026 }, { von: "2026-12-21" })).toBe("2,5");
    expect(resturlaubWort({ wert: null, unbekannt: true, jahr: 2026 }, { von: "2027-01-18" })).toBe("—");
    expect(resturlaubWort(undefined, {})).toBe("—");
  });
});

it("Krankmeldung bestätigt : le message le dit, il ne parle pas d'un Antrag genehmigt", () => {
  const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
  expect(app).toContain('status==="genehmigt"?(a&&a.typ==="krank"?"Krankmeldung bestätigt":"Antrag genehmigt")');
});
