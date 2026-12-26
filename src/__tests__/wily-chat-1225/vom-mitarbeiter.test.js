// WAS EIN MITARBEITER DEM BÜRO UNTER VIER AUGEN SCHREIBT (ZWILLING-SMART-4, 26.12.2026 ; team:wily_aus_chat_1225). Erfundene Welt ; die Sätze stehen in scripts/wily-chat-1225/dreissig-direkt.json.
import { describe, it, expect } from "vitest";
import { duStattName, satzAusNachricht } from "../../modules/wilyChat1225/satz.js"; import { ergebnisText } from "../../modules/wilyChat1225/post.js"; import { orteVon } from "../../modules/wilyChat1225/vomMa1226.js";
const W = { personen: ["Enno Sandmark", "Kira Vorlage", "Falk Demowski", "Alba Testmann"], baustellen: ["Testdorf BÜ", "Musterstadt Gbf"] }, JETZT = new Date("2026-12-26T09:00:00Z");
const orte = (n, iso) => (n === "Enno Sandmark" && iso === "2026-12-28" ? ["Musterstadt Gbf"] : n === "Enno Sandmark" && iso === "2026-12-29" ? ["Musterstadt Gbf", "Testdorf BÜ"] : iso > "2027-01-10" ? null : []);
const f = (text, wer = "Enno Sandmark", mehr = {}) => satzAusNachricht({ text, von: wer, mitarbeiter: wer, am: "2026-12-26T08:00:00Z", jetzt: JETZT, woerter: W, orte, ...mehr });
describe("sein Wunsch wird der Satz des Büros", () => {
  it.each([
    ["Ich bin krank und kann am Montag nicht kommen", "Enno Sandmark ist am 28.12.2026 krank"], ["Bin leider krank vom 28.12. bis 30.12.", "Enno Sandmark ist vom 28.12.2026 bis 30.12.2026 krank"],
    ["Kann ich vom 11.01.2027 bis 15.01.2027 Urlaub haben?", "Enno Sandmark möchte vom 11.01.2027 bis 15.01.2027 Urlaub"], ["Ich möchte vom 11.01. bis 15.01. Urlaub nehmen", "Enno Sandmark möchte vom 11.01.2027 bis 15.01.2027 Urlaub"],
    ["Ich möchte am Mittwoch mit Kira Vorlage tauschen", "Tausche die Schichten von Enno Sandmark und Kira Vorlage am 30.12.2026"],
    ["Kannst du bitte Falk Demowski schreiben, dass ich am Montag um 6 Uhr am Tor bin?", "Schreib Falk Demowski: Enno Sandmark ist am Montag um 6 Uhr am Tor"],
    ["ja moin ich wollte mal fragen ob ich am donnerstag arbeiten muss", "Muss Enno Sandmark am Donnerstag arbeiten?"], ["äh du ich bin am dienstag beim arzt da kann ich nicht", "Enno Sandmark kann am 29.12.2026 nicht arbeiten"],
    ["Uns fehlen noch 2 Warnwesten in Musterstadt Gbf", "Weise der Materialwirtschaft eine Aufgabe zu: 2 Warnwesten fehlen in Musterstadt Gbf"],
    ["Kannst du mir die Adresse für Montag schicken?", "Wie ist die Adresse von Musterstadt Gbf?"], ["Wer ist am Montag mein Ansprechpartner?", "Wer ist der Ansprechpartner in Musterstadt Gbf?"],
    ["Wer ist am Montag alles mit mir auf der Baustelle?", "Mit wem arbeitet Enno Sandmark am 28.12.2026?"], ["Habe ich nächste Woche frei?", "Hat Enno Sandmark nächste Woche frei?"],
    ["Meine Tochter ist krank, ich muss am 29.12. zu Hause bleiben", "Enno Sandmark kann am 29.12.2026 nicht arbeiten"],
  ])("%s → %s", (von, nach) => expect(f(von).satz).toBe(nach));
  it("eine andere Person, ohne Schicht", () => {
    expect(f("Wer ist am Montag mein Ansprechpartner?", "Kira Vorlage").satz).toBe("Hat Kira Vorlage am 28.12.2026 eine Schicht?");
    expect(f("Ich ziehe am 28.12. ins Haus Übungsblick, bis 30.12.", "Kira Vorlage").satz).toBe("Bring Kira Vorlage vom 28.12.2026 bis 30.12.2026 im Haus Übungsblick unter");
    expect(f("Ich brauche am 28.12. ein Auto, geht der XX-UE 102?", "Kira Vorlage").satz).toBe("Gib Kira Vorlage vom 28.12.2026 bis 28.12.2026 den XX-UE 102");
  });
  it("« Ich kann arbeiten » : nichts ist geplant, das Büro wählt", () => { const r = f("Ich kann am Mittwoch arbeiten, falls ihr jemanden braucht", "Kira Vorlage"); expect(r.satz).toBe(null); expect(r.titel).toBe("Kira Vorlage kann am 30.12.2026 arbeiten."); expect(r.wahl.map((x) => x.satz)).toEqual(["Welche Posten sind am 30.12.2026 noch offen?", "Plane Kira Vorlage am 30.12.2026 ein"]); });
});
describe("nicht eindeutig : Wily rät nicht", () => {
  it("krank sind andere, oder es ist vorbei ; der Arzt nach der Arbeit ; zwei Baustellen ; eine Woche, die nicht gelesen ist", () => {
    for (const t of ["Bin ich am Montag krank gemeldet?", "Ich bin letzten Montag krank geworden", "Ich bin am Montag krank geworden", "Ich bin nicht mehr krank und komme am Montag", "Ich bin am Dienstag um 16 Uhr beim Arzt", "Ich bin am Dienstag nach der Arbeit beim Arzt", "Alba Testmann ist krank und kommt am Montag nicht"]) expect(String(f(t).satz)).not.toMatch(/ist am .* krank$|nicht arbeiten$/u);
    expect(f("Wer ist am Dienstag mein Ansprechpartner?").satz).not.toMatch(/Gbf|Testdorf/u); expect(f("Wer ist am 12.01.2027 mein Ansprechpartner?").satz).not.toMatch(/Schicht|Gbf/u);
    expect(f("Kann ich am Mittwoch mit Kira Vorlage das Auto tauschen?").satz).not.toMatch(/Schichten/u); expect(f("Ich kann am Mittwoch nicht arbeiten").wahl).toBeUndefined();
  });
  it("im Büro unter Kollegen gilt das nicht", () => { expect(satzAusNachricht({ text: "Ich bin am Montag krank", von: "Kim Büroname", am: "2026-12-26T08:00:00Z", jetzt: JETZT, woerter: W }).satz).toBe(null); });
});
describe("die Antwort spricht ihn an", () => {
  it.each([
    ["Ja, Enno Sandmark ist eingeteilt. Montag, 28.12.2026: Musterstadt Gbf.", "Ja, du bist eingeteilt. Montag, 28.12.2026: Musterstadt Gbf."], ["Dienstag, 29.12.2026: Enno Sandmark fängt um 07:00 Uhr an, Musterstadt Gbf.", "Dienstag, 29.12.2026: Du fängst um 07:00 Uhr an, Musterstadt Gbf."],
    ["Enno Sandmark: 2 Nachweise, alle gültig.", "2 Nachweise, alle gültig."], ["11.01.2027 bis 15.01.2027: Für Enno Sandmark ist kein Urlaub eingetragen.", "11.01.2027 bis 15.01.2027: Für dich ist kein Urlaub eingetragen."], ["Dezember 2026: Enno Sandmark 172,5 Stunden.", "Dezember 2026: 172,5 Stunden."], ["Nein. Montag, 28.12.2026: Enno Sandmark hat keine Schicht.", "Nein. Montag, 28.12.2026: Du hast keine Schicht."],
  ])("%s", (von, nach) => expect(duStattName(von, "Enno Sandmark")).toBe(nach));
});
it("der Wegweiser zu den Abwesenheiten ist keine Gesundheit ; eine Krankheit bleibt draußen", () => {
  const q = { text: "Habe ich nächste Woche frei?", mitarbeiter: "Kira Vorlage", personen: ["Kira Vorlage", "Enno Sandmark"] };
  expect(ergebnisText(q, { art: "antwort", text: "Kira Vorlage hat an 7 Tagen keine Schicht.", weitere: ["Gerechnet aus dem Wochenplan. Urlaub und Krankmeldung stehen unter Abwesenheiten."] })).toEqual({ text: "Du hast an 7 Tagen keine Schicht." });
  expect(ergebnisText(q, { art: "antwort", text: "Ja, Kira Vorlage ist eingeteilt. Montag, 28.12.2026: Musterstadt Gbf, 07:00–15:00.", weitere: ["Montag, 28.12.2026: Musterstadt Gbf, 07:00–15:00, 150 SA", "Gerechnet aus dem Wochenplan."] })).toEqual({ text: "Ja, du bist eingeteilt. Montag, 28.12.2026: Musterstadt Gbf, 07:00–15:00." });   // nichts zweimal
  expect(ergebnisText(q, { art: "antwort", text: "Kira Vorlage ist krank bis 30.12.2026.", weitere: [] })).toEqual({ geheim: true });
});
it("wo jemand eingeplant ist : aus der gelesenen Woche, sonst null", () => { expect(orteVon(null, "Enno Sandmark", "2026-12-28")).toBe(null); expect(orteVon({ data: { weeks: [] } }, "Enno Sandmark", "2026-12-28")).toBe(null); });
