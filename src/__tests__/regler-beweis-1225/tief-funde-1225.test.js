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
import { abwesenheitLage as lageOhneNamen } from "../../modules/verwaltung/personalLage.js";
describe("Abwesenheiten : eine Krankmeldung ohne Namen", () => {
  it("heißt « Ohne Namen », nie « undefined »", () => { const t = JSON.stringify(lageOhneNamen({ heute: "2026-12-25", au: [{ von: "2026-12-25", bis: "2026-12-27", tage: 0 }, { name: "Alba Testmann", von: "2026-12-25", bis: "2026-12-27", tage: 1 }] })); expect(t).toContain("Ohne Namen · 25.12."); expect(t).toContain("Alba Testmann · 25.12."); expect(t).not.toContain("undefined"); });
});
