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
    expect(TEAM_KOLLISION_CSS).toContain(":where(:not(.zeit-feld, .datum-feld))");   // sonst liegt das Zeitfeld beim Antippen über dem ganzen Schirm
    const css = fs.readFileSync("src/styles/team.js", "utf8");
    for (const e of ["button", "input", "textarea", "select", ".inp"]) expect(css).toContain(`.teamapp ${e}:where(:not(.anschlaege *))`);
  });
});
import { abwesenheitLage as lageOhneNamen } from "../../modules/verwaltung/personalLage.js";
describe("Abwesenheiten : eine Krankmeldung ohne Namen", () => {
  it("heißt « Ohne Namen », nie « undefined »", () => { const t = JSON.stringify(lageOhneNamen({ heute: "2026-12-25", au: [{ von: "2026-12-25", bis: "2026-12-27", tage: 0 }, { name: "Alba Testmann", von: "2026-12-25", bis: "2026-12-27", tage: 1 }] })); expect(t).toContain("Ohne Namen · 25.12."); expect(t).toContain("Alba Testmann · 25.12."); expect(t).not.toContain("undefined"); });
});
import { GESTEN_MEHR } from "../../modules/assistent/handelnBueroMehr.js";
describe("Wily, Protokoll anfordern : ein Fahrzeug ohne Kennzeichen", () => {
  it("wird mit Namen genannt, sonst « ohne Kennzeichen »", async () => { const ma = [{ id: "m1", name: "Enno Sandmark" }], lesen = GESTEN_MEHR.find((g) => g.id === "protokoll").lesen;
    for (const [f, wort] of [[{ name: "Bus Nord" }, "das Fahrzeug Bus Nord."], [{}, "das Fahrzeug ohne Kennzeichen."], [{ kennzeichen: "TE-ST 1" }, "das Fahrzeug TE-ST 1."]]) {
      const r = JSON.stringify(await lesen({ satz: "Fordere die fehlenden Protokolle an", frage: "Fordere die fehlenden Protokolle an", welt: { stammdaten: { mitarbeiter: ma }, data: { stammdaten: { mitarbeiter: ma } } }, kontext: { drole: "fuhrpark" }, lesen: { fuhrpark: async () => ({ fahrzeuge: [{ id: "f1", mitarbeiterId: "m1", ...f }], protokolle: [] }) } }));
      expect(r).toContain(wort); expect(r).not.toContain("undefined"); } });
});
import { zeitOderLeer } from "../../lib/zeitOderLeer.js";
describe("Nachricht ohne lesbare Zeit", () => {
  it("zeigt nichts, nie « Invalid Date »", () => { const w = (d) => d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }); for (const x of [undefined, null, "", "x", {}]) expect(zeitOderLeer(x, w)).toBe(""); expect(zeitOderLeer("2026-12-26T06:05:00Z", w)).toBe("06:05");
    for (const f of ["src/modules/maTeamB1/DispoFaden.jsx", "src/modules/mitteilungen/MsgsView.jsx", "src/modules/chat/components/DispoChatFaeden.jsx"]) expect(fs.readFileSync(f, "utf8")).not.toMatch(/new Date\((?:m|last)?\.?ts\)\.toLocale/); });
});
