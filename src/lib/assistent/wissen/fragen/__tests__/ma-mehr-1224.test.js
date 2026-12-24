// S1 · die Fragen, die MA-3 am 24.12. am Telefon gestellt hat, und die sechs von P1 im Büro. Erfundene Namen, heute ist Mittwoch, 16.12.2026, 10 Uhr.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { offenMerken, offenLesen } from "../../../../../modules/maHeute/offenMerken1224.js";
import { W, id, text, jede, mit } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

const ich = { drole: null, person: { name: "Max Muster", maId: "m1" } };
const frag = (t, w = welt()) => fragenStellen(schriftlich(t, W, null), ich, { ...w, maWochen: w.data.weeks }, { roh: t });
const F = [
  ["Was mache ich nächste Woche?", "ma-f1", "KW 52 (21.12.2026 bis 27.12.2026): Du hast keine Schicht"], ["Was mache ich morgen?", "ma-f1", "Morgen hast du 2 Schichten."],
  ["Muss ich heute noch etwas machen?", "ma-f24", "Für dich sind noch 2 Sachen offen, 1 davon dringend."], ["Was ist noch offen?", "ma-f24", "2 Sachen"], ["Was muss ich heute noch machen?", "ma-f24", "2 Sachen"],
  ["Wer ist mein Chef auf der Baustelle?", "ma-f20", "Ansprechpartner"], ["Mit welchem Auto fahre ich morgen?", "ma-f8", "Morgen fährst du mit dem Auto MU-ST 1, du fährst selbst."],
  ["Wann muss ich losfahren?", "ma-f8", "Morgen ist Abfahrt um 05:15 Uhr"], ["Um wie viel Uhr ist morgen Abfahrt?", "ma-f8", "05:15"], ["Wen rufe ich an, wenn ich mich verspäte?", "ma-f22", "Nummer"],
  ["Wo ist mein Leistungsnachweis?", "ma-f25", "4 Leistungsnachweise fehlen noch, 1 abgelehnt, 1 hochgeladen, 1 geprüft."], ["Fehlt noch ein LN von mir?", "ma-f25", "fehlen noch"], ["Welche Nachweise fehlen mir?", "ma-f14", ""],
];
describe("Mitarbeiter am Telefon", () => {
  for (const [t, soll, stueck] of F) it(t, () => { const e = frag(t); expect(id(e)).toBe(soll); expect(e.antwort.kopf).toContain(stueck); });
  it("ein gesperrtes Auto bleibt genannt, mit dem Grund", () => {
    const f = { id: "f9", status: "Bestätigt", datum: "2026-12-17", baustelle: "Bahnhof Muster", fahrer: { maId: "m2", name: "Beispiel Ben" }, mitfahrer: [{ maId: "m1", name: "Max Muster" }], abfahrtZeit: "05:15", treffpunkt: "Treffpunkt: Tor Süd", kennzeichen: "MU-ST 1", absagen: {}, empfangZurueckgezogen: {}, wagen: { kennzeichen: "MU-ST 1", grund: "x", kurz: "TÜV abgelaufen" } };
    const w = mit("maFahrten", { hand: [], fahrten: [f] }); expect(frag("Mit welchem Auto fahre ich morgen?", w).antwort.kopf).toBe("Morgen fährst du mit dem Auto MU-ST 1, Beispiel Ben fährt. Es darf an diesem Tag aber nicht fahren: TÜV abgelaufen. Sag es der Einsatzleitung.");
    expect(frag("Wann muss ich losfahren?", w).antwort.kopf).toBe("Morgen ist Abfahrt um 05:15 Uhr, Einstieg: Tor Süd, Beispiel Ben fährt.");
  });
  it("keine Fahrt eingetragen : der Beginn der Schicht, nie eine erfundene Abfahrt", () => { const e = frag("Wann muss ich losfahren?", mit("maFahrten", { hand: [], fahrten: [] })); expect(e.antwort.kopf).toContain("Eine Abfahrt ist noch nicht eingetragen. Die Schicht beginnt um"); });
  it("das Wort Treffpunkt steht einmal", () => { const w = welt(); for (const wo of w.data.weeks) for (const b of wo.blocks) for (const d of b.days) if (d && d.tp) d.tp = "Treffpunkt: Tor Nord"; expect(text(frag("Wann ist meine nächste Schicht?", w))).not.toMatch(/Treffpunkt: Treffpunkt/); });
  it("« Noch offen » : dieselbe Liste wie Heute, nur seine, und nicht gelesen ist nie leer", () => {
    offenMerken("m1", [{ id: "a", verb: "Eins" }], false); expect(offenLesen("m1")).toBe(null); offenMerken("m1", [{ id: "a", verb: "Eins" }], true); expect(offenLesen("m1")).toHaveLength(1); expect(offenLesen("m2")).toBe(null); expect(offenLesen("")).toBe(null);
    const halb = frag("Was ist noch offen?", mit("maOffen", { liste: [{ id: "a", g: 1, verb: "Eins" }], fehlt: ["Fahrzeug"] })).antwort; expect([halb.kopf, halb.grenze]).toEqual(["Für dich ist noch 1 Sache offen.", "Gerade nicht gelesen: Fahrzeug. Vielleicht kommt noch etwas dazu."]);
    expect(frag("Was ist noch offen?", mit("maOffen", { liste: [], fehlt: ["Fahrzeug"] })).antwort.gemessen).toBe(false);
    expect(frag("Was ist noch offen?", mit("maOffen", [])).antwort.kopf).toBe("Für dich ist gerade nichts offen."); expect(frag("Was ist noch offen?", welt({ tot: ["maOffen"] })).antwort.gemessen).toBe(false);
  });
});
describe("Leistungsnachweise und Dateien im Büro", () => {
  jede("chefin", [
    ["Welche LN muss ich heute prüfen?", "ln-f7", "2 Leistungsnachweise warten"], ["Sind alle LN aus KW 51 vom Kunden unterschrieben?", "ln-f9", "KW 51"], ["LN vom Montag für Bahnhof Muster", "ln-f4", "Montag, 14.12.2026"], ["Zeig mir den LN vom Dienstag von Bahnhof Muster", "ln-f4", "Dienstag, 15.12.2026"],
    ["Welche Dateien sind nicht zugeordnet?", "dok-f6", "zugeordnet"], ["Was wurde am Dienstag hochgeladen?", "dok-f7", "Dienstag, 15.12.2026: 1 Datei ist dazugekommen."],
    ["Wie viele Stunden haben wir diese Woche in Bahnhof Muster gebraucht?", "plan-f11", "bis gestern auf Bahnhof Muster: 15 h gearbeitet, in 2 Schichten."],
  ]);
});
