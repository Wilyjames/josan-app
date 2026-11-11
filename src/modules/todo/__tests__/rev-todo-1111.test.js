// REV-TODO 1111 — bancs de comportement de la revue du domaine « todo ».
import { describe, it, expect } from "vitest";
import { autoTodos } from "../logic.js";

const NOW = new Date("2026-11-11T10:00:00Z");
const dok = (tage) => autoTodos({ dokAblauf: [{ refId: "d" + tage, maName: "Muster", typ: "G25", tage, ablauf: "2026-11-20" }] }, NOW)[0].beschreibung;

describe("REV-TODO 1 · « Dokument läuft ab » — le nombre de jours se lit en allemand juste", () => {
  it("1 jour : « in 1 Tag », pas « in 1 Tagen »", () => {
    expect(dok(1)).toBe("G25 läuft in 1 Tag ab. Verlängerung anfordern.");
  });
  it("0 jour : « läuft heute ab », pas « in 0 Tagen »", () => {
    expect(dok(0)).toBe("G25 läuft heute ab. Verlängerung anfordern.");
  });
  it("plusieurs jours, et jour inconnu : inchangés", () => {
    expect(dok(5)).toBe("G25 läuft in 5 Tagen ab. Verlängerung anfordern.");
    expect(dok(undefined)).toBe("G25 läuft in ? Tagen ab. Verlängerung anfordern.");
    expect(dok(null)).toBe("G25 läuft in ? Tagen ab. Verlängerung anfordern.");
  });
});
