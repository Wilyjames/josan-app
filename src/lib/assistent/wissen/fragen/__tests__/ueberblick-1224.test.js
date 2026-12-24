// S1 · « Fragen ohne Grenze », erster Teil : was COORD2 am 24.12. um 13:25 in der Produktion gefragt hat. Erfundene Namen, heute ist Mittwoch, 16.12.2026.
import { describe, it, expect } from "vitest";
import { frag, id, text, jede, W } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";
import { schriftlich } from "../../../gesprochen.js";
import { fragenStellen } from "../index.js";

describe("Alles bereit (plan-f28)", () => {
  jede("chefin", [
    ["Ist für Montag alles bereit?", "plan-f28", "Montag, 21.12.2026: Nein, noch nicht alles. 1 Schicht mit fehlenden Angaben"],
    ["Ist morgen alles bereit?", "plan-f28", "1 Posten ohne Person"],
    ["Ist für nächste Woche alles bereit?", "plan-f28", "1 Schicht mit einer abwesenden Person"],
    ["Ist die Schicht am Montag möglich?", "plan-f28", "Montag, 21.12.2026"],
    ["Ist am Samstag alles bereit?", "plan-f28", "Es ist keine Schicht geplant"],
    ["Everything ready tomorrow?", "plan-f28", "Donnerstag, 17.12.2026"],
  ]);
  it("ein Wochentag ist nie ein Name", () => { for (const t of ["Montag", "Dienstag", "den Freitag", "diesen Samstag"]) expect(text(frag("chefin", `Ist für ${t} alles bereit?`)), t).not.toContain("finde ich nicht"); });
  it("was nicht gelesen ist, zählt nicht als bereit", () => { const w = welt({ tot: ["material"] }), e = frag("chefin", "Ist morgen alles bereit?", w); expect(text(e)).toContain("Nicht gelesen: "); expect(text(e)).not.toContain("alles ist bereit"); });
  it("ein Lager fragt nach seinem Material", () => expect(id(frag("material", "Ist morgen alles bereit?"))).not.toBe("plan-f28"));
});
describe("Genug Leute, noch ein Auftrag (plan-f29)", () => {
  jede("chefin", [
    ["Haben wir nächste Woche genug Leute?", "plan-f29", "KW 52 (21.12.2026 bis 27.12.2026): Ja, an jedem Tag ist mindestens 1 Person noch frei."],
    ["Können wir nächste Woche noch einen Auftrag annehmen?", "plan-f29", "KW 52"],
    ["Können wir am Freitag noch einen Auftrag annehmen?", "plan-f29", "Freitag, 18.12.2026: Ja, 1 Person ist noch frei, die offenen Posten schon abgezogen."],
    ["Reichen unsere Leute nächste Woche?", "plan-f29", "KW 52"],
    ["Haben wir am Montag genug Sakras?", "plan-f29", "Montag, 21.12.2026: Ja, 1 Person mit 150 SA ist noch frei."],
    ["Haben wir morgen genug Leute?", "plan-f29", "Knapp, niemand ist noch frei, die offenen Posten schon abgezogen."],
    ["Can we accept another job next week?", "plan-f29", "KW 52"],
    ["Haben wir in KW 2 genug Leute?", "plan-f29", "Es gibt noch keinen Wochenplan."],
  ]);
  it("ein genannter Auftrag bleibt bei der Machbarkeit", () => expect(id(frag("chefin", "Können wir den Auftrag A-9001 annehmen?"))).not.toBe("plan-f29"));
});
describe("Wer arbeitet zu viel (plan-f30)", () => {
  jede("chefin", [
    ["Wer arbeitet diese Woche zu viel?", "plan-f30", "1 Person ist zu viel eingeplant."],
    ["Wer arbeitet nächste Woche zu viel?", "plan-f30", "Niemand ist zu viel eingeplant. Am meisten hat Anna Musterfrau, 15 h."],
    ["Arbeitet Beispiel Ben diese Woche zu viel?", "plan-f30", "Beispiel Ben ist nicht zu viel eingeplant."],
    ["Wer ist nächste Woche überlastet?", "plan-f30", "Niemand"],
  ]);
  it("mehr als 48 Stunden oder sieben Tage : mit der Zahl", () => {
    const w = welt(), k = w.data.weeks[1].blocks[1]; k.titles = k.titles.map(() => "Gleis Beispiel"); k.days = k.days.map(() => ({ ...k.days[0], uhrzeit: "19:00-06:00" })); k.pers[0].perDay = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((d) => [d, { gemeldet: "Beispiel Ben", maId: "m2", funktion: "SIPO" }]));
    const e = frag("chefin", "Wer arbeitet diese Woche zu viel?", w); expect(text(e)).toMatch(/Beispiel Ben: [\d,]+ h an 7 Tagen/);
  });
});
describe("Wo die Probleme liegen (plan-f31)", () => {
  jede("chefin", [
    ["Welcher Kunde macht uns gerade die meisten Probleme?", "plan-f31", "Muster AG hat die meisten Probleme: 2 Posten ohne Person"],
    ["Bei welchem Kunden läuft es schlecht?", "plan-f31", "Muster AG"],
    ["Welche Baustelle macht die meisten Probleme?", "plan-f31", "Bahnhof Muster hat die meisten Probleme: 2 Posten ohne Person"],
  ]);
  it("ohne Register sagt die Antwort es", () => expect(text(frag("chefin", "Welcher Kunde macht die meisten Probleme?", { ...welt(), abweichungen: null }))).toContain("Die Abweichungen sind nicht gelesen."));
});
it("ohne das Recht auf den Plan : keine Zahl", () => { for (const t of ["Wer arbeitet diese Woche zu viel?", "Haben wir nächste Woche genug Leute?"]) { const e = fragenStellen(schriftlich(t, W, null), { drole: null, person: { name: "Max Muster", maId: "m1" } }, { ...welt(), maWochen: welt().data.weeks }); expect(JSON.stringify(e || "")).not.toContain("Beispiel Ben"); } });
