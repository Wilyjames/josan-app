// M10-B1 (04.12.2026) — circuit Plan : une absence qui porte `maId` (saisie
// bureau App.jsx « telefonisch gemeldet », krankAusDurchfuehrung, antragMitMaId)
// doit être jugée par son identifiant, comme deckung.js le fait déjà
// (`a.mitarbeiterId || a.maId`). Avant : la porte du plan ne lisait que
// `mitarbeiterId`, retombait sur le NOM, et un homonyme disponible était
// refusé (ou l'absent, après un renommage, laissé planifiable).
// Données inventées.
import { describe, it, expect } from "vitest";
import { abwesenheitAm, planungsKontext, meineAngaben } from "../logic.js";

const A = { id: "ma-b1-a", name: "Testa Homonym" };
const B = { id: "ma-b1-b", name: "Testa Homonym" };
const urlaub = { id: "u1", typ: "urlaub", status: "genehmigt", name: "Testa Homonym",
  maId: "ma-b1-a", von: "2026-12-07", bis: "2026-12-11" };
const stammdaten = { mitarbeiter: [A, B] };

describe("B1 · absence portée par maId", () => {
  it("balayage : seul le porteur de l'identifiant est absent", () => {
    expect(abwesenheitAm([urlaub], A, "2026-12-08")).toBeTruthy();
    expect(abwesenheitAm([urlaub], B, "2026-12-08")).toBeNull();
  });
  it("index du contexte : même verdict que le balayage", () => {
    const k = planungsKontext({ antraege: [urlaub], stammdaten });
    expect(abwesenheitAm(k, A, "2026-12-08")).toBeTruthy();
    expect(abwesenheitAm(k, B, "2026-12-08")).toBeNull();
  });
  it("fiche renommée : l'absence suit l'identifiant, pas l'ancien nom", () => {
    const renamed = { id: "ma-b1-a", name: "Testa Neuname" };
    expect(abwesenheitAm([urlaub], renamed, "2026-12-08")).toBeTruthy();
    const k = planungsKontext({ antraege: [urlaub], stammdaten: { mitarbeiter: [renamed] } });
    expect(abwesenheitAm(k, renamed, "2026-12-08")).toBeTruthy();
  });
  it("meineAngaben : le porteur voit son absence malgré l'homonyme, l'autre non", () => {
    const k = planungsKontext({ antraege: [urlaub], stammdaten, qualis: [] });
    const heute = new Date(2026, 11, 4, 12);
    expect(meineAngaben(k, A, { heute }).abwesenheiten.length).toBe(1);
    expect(meineAngaben(k, B, { heute }).abwesenheiten.length).toBe(0);
  });
  it("un enregistrement sans identifiant reste jugé par le nom (inchangé)", () => {
    const alt = { ...urlaub, maId: undefined };
    expect(abwesenheitAm([alt], B, "2026-12-08")).toBeTruthy();
  });
});
