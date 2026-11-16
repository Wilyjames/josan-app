// Hotfix 02.11. (Inhaber) : « une page d'accueil pour le Mitarbeiter qui met en
// avant son prochain Schicht, et la KW affichée est toujours la KW actuelle ».
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { startKw } from "../lib/smart/startseite.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MA = fs.readFileSync(path.join(SRC, "modules/smart/components/LageMitarbeiter.jsx"), "utf8");

describe("Empfang des Mitarbeiters : die aktuelle KW", () => {
  it("aus der Uhr (Berlin), ISO-Woche, auch am Jahreswechsel", () => {
    expect(startKw(new Date("2026-11-02T08:00:00Z"))).toBe("KW 45");
    expect(startKw(new Date("2025-12-29T10:00:00Z"))).toBe("KW 1");
    expect(startKw(new Date("2026-11-01T23:30:00Z"))).toBe("KW 45");   // Montag 00:30 in Berlin
    expect(startKw(new Date("x"))).toBe("");
  });
  it("die Begrüßung zeigt die KW der Uhr und die nächste Schicht vorn", () => {
    expect(MA).toMatch(/data-anker="start\.ma\.kw">\{startKw\(zeit\)\}/);
    expect(MA).toMatch(/tt\(n\.heute \|\| \(cd && cd\.art === "laeuft"\) \? "Heute im Einsatz" : "Nächste Schicht"\)/);   // rev-smart 11.11 (P001-2) : une Schicht qui court (nuit d'hier) est aussi « Heute im Einsatz »
  });
});
