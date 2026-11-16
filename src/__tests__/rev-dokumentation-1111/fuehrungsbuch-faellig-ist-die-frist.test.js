// rev-dokumentation 11 (11.11.2026) — Führungsbuch : « Überfällig » se juge sur
// la Frist DÉTERMINANTE (`massgeblicheFrist` : la organisationDeadline acceptée
// prime sur la deadline), mais la colonne « Fällig » et le texte de
// l'Auffälligkeit montraient la deadline. La pièce disait « Fällig am
// 20.09.2026 … überfällig » le 10.09 : une contradiction sur une ligne.
import { describe, it, expect } from "vitest";
import { fuehrungsbuch } from "../../modules/dokumentation/buecher/koordination.js";

const SEP = { art: "monat", von: "2026-09-01", bis: "2026-09-30" };

describe("Führungsbuch — « Fällig » est la Frist qui décide", () => {
  it("organisationDeadline acceptée 05.09, deadline 20.09, Stichtag 10.09", () => {
    const todo = { id: "t1", titel: "Absperrung prüfen", status: "offen", ts: "2026-09-02T08:00:00", anName: "Max Muster",
      deadline: "2026-09-20", organisationStatus: "akzeptiert", organisationDeadline: "2026-09-05" };
    const { buch } = fuehrungsbuch({ verlauf: [], koordination: { todos: [todo] } }, { spanne: SEP, jetzt: new Date(2026, 8, 10, 12) });
    const t = buch.objekte.find((o) => o.titel === "Aufgaben").bloecke[0];
    const z = t.zeilen[0];
    expect(z[t.kopf.indexOf("Fällig")]).toBe("05.09.2026");
    expect(z[t.kopf.indexOf("Überfällig")]).toBe("ja");
    expect(buch.auffaelligkeiten[0].text).toContain("Fällig am 05.09.2026");
  });
  it("sans organisationDeadline : la deadline, comme avant", () => {
    const todo = { id: "t1", titel: "A", status: "offen", ts: "2026-09-02T08:00:00", deadline: "2026-09-20" };
    const { buch } = fuehrungsbuch({ verlauf: [], koordination: { todos: [todo] } }, { spanne: SEP, jetzt: new Date(2026, 8, 10, 12) });
    const t = buch.objekte.find((o) => o.titel === "Aufgaben").bloecke[0];
    expect(t.zeilen[0][t.kopf.indexOf("Fällig")]).toBe("20.09.2026");
  });
});
