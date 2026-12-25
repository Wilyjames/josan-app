// Z3 · 25.12.2026 — was der tiefe Gang (alle-schirme.mjs --tief) gefunden hat : die Glocke sagte « undefined », das Schwarze Brett verlor in Team sein Kleid. ERFUNDENE Daten.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { buendelText } from "../../modules/notifications/infoStandard1223.js";
import { TEAM_KOLLISION_CSS } from "../../styles/team-kollision.js";

describe("die Glocke", () => {
  it("ein Paket nennt nie « undefined » ; das nächste Wort steht dafür da", () => {
    const x = buendelText([{ text: "Absperrung unvollständig (Übung) · Korrektur" }, { text: "undefined · Vorbeugung · Enno" }, { text: "null · Korrektur" }]);
    expect(x).toBe("Absperrung unvollständig (Übung), Vorbeugung, Korrektur");
  });
  it("jede Meldung einer Abweichung nimmt nkTitel, keine den rohen Titel", () => {
    const s = fs.readFileSync("src/lib/audit/nichtkonformitaeten.js", "utf8");
    expect(s).not.toMatch(/\$\{(?:n|zwilling)\.titel\}/); expect(s).toContain('|| "Abweichung ohne Titel"');
  });
});
describe("das Schwarze Brett in Team", () => {
  it("die Rücksetzung und die Knopf-Regeln von Team lassen es in Ruhe", () => {
    expect(TEAM_KOLLISION_CSS).toContain(":where(:not(.anschlaege, .anschlaege *)){all:revert");
    const css = fs.readFileSync("src/styles/team.js", "utf8");
    for (const e of ["button", "input", "textarea", "select", ".inp"]) expect(css).toContain(`.teamapp ${e}:where(:not(.anschlaege *))`);
  });
});
