// « HIER » IM CHAT EINER BAUSTELLE, AM BÜRO GELESEN (ZWILLING-SMART-4, 26.12.2026). Erfundene Welt.
import { describe, expect, it } from "vitest";
import { satzAusNachricht } from "../../modules/wilyChat1225/satz.js";
const W = { personen: ["Alba Testmann", "Enno Sandmark"], baustellen: ["Testdorf BÜ", "Musterstadt Gbf"] }, f = (text, mehr = {}) => satzAusNachricht({ text, von: "Alba Testmann", mitarbeiter: "", baustelle: "Musterstadt Gbf", am: "2026-12-26T08:00:00Z", jetzt: new Date("2026-12-26T09:00:00Z"), woerter: W, orte: () => ["Musterstadt Gbf"], ...mehr }).satz;
describe("hier ist diese Baustelle", () => {
  it.each([["Wer kommt am Montag alles?", "Wer arbeitet am Montag auf Musterstadt Gbf?"], ["Wo ist am Montag der Treffpunkt?", "Wo ist am Montag der Treffpunkt auf Musterstadt Gbf?"], ["Hier fehlen noch 4 Warnwesten", "Weise der Materialwirtschaft eine Aufgabe zu: 4 Warnwesten fehlen in Musterstadt Gbf"], ["Die Absperrung am Zugang ist kaputt", "Erfass eine Abweichung zu Musterstadt Gbf: Die Absperrung am Zugang ist kaputt"], ["Wer ist hier der Ansprechpartner?", "Wer ist der Ansprechpartner in Musterstadt Gbf?"]])("%s", (a, b) => expect(f(a)).toBe(b));
  it("eine genannte Baustelle bleibt ; ohne den Chat einer Baustelle wird keine erfunden", () => { expect(f("Wer kommt am Montag alles nach Testdorf BÜ?")).not.toMatch(/Musterstadt/u); expect(f("Wer kommt am Montag alles?", { baustelle: "" })).not.toMatch(/Musterstadt/u); });
});
