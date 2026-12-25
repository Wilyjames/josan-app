// S1-FRAGEN · zwanzig neue Fragen für das LN-Management (24.12.), wie man spricht : ein Test je Frage. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { jede, frag, text, mit, id } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

const Q = (f) => { const m = structuredClone(welt().fragen.lnMagazin.wert); f(m.lnState, m); return mit("lnMagazin", m); };
describe("LN-Management", () => {
  jede("lnb", [
    ["welche ln fehlen noch von letzter woche", "ln-f1", "3 davon fehlen (1 abgelehnt)"], ["Von wem fehlt der LN?", "ln-f1", "KW 51"], ["Wie viele LN sind diese Woche gekommen?", "ln-f7", "1 Leistungsnachweis ist eingegangen"], ["Welcher LN ist unterschrieben?", "ln-f9", "1 ist schon angenommen"],
    ["Was muss ich heut noch schicken?", "ln-f5", "2 Entwürfe sind offen, bei 2 fehlt noch etwas"], ["Welcher LN wurde abgelehnt?", "ln-f2", "1 Leistungsnachweis ist abgelehnt"], ["Hat Max Muster seinen LN abgegeben?", "ln-f10", "Von Max Muster fehlen 5 Leistungsnachweise, 2 sind da"], ["Welche Baustelle hat keinen LN?", "ln-f1", "2 Baustellen"],
    ["Was hat der Kunde noch nicht unterschrieben?", "ln-f9", "1 Leistungsnachweis wartet auf die Unterschrift des Kunden. Am längsten Bahnhof Muster, seit 8 Tagen"], ["Welcher LN hat falsche Stunden?", "koo-f7", "prüfe ich nicht"], ["Wem muss ich hinterherlaufen?", "ln-f10", "6 Leistungsnachweise fehlen von 1 Person"], ["Wie lange warten wir schon auf den Kunden?", "ln-f9", "seit 8 Tagen"],
    ["Ist der LN für Bahnhof Muster da?", "ln-f4", "Der Leistungsnachweis fehlt noch"], ["Welcher Scan ist unklar?", "ln-f3", "1 Scan ist noch keiner Baustelle"], ["wie viele LN im dezember", "ln-f11", "16 Tage brauchen einen Leistungsnachweis, 1 davon ist angenommen"], ["Kann ich die Rechnung schreiben?", "ln-f12", "Keine Woche ist ganz bereit"],
    ["Welcher LN hat keine A-Nummer?", "ln-f13", "hat eine A-Nummer"], ["Quels LN manquent ?", "ln-f1", "KW 51"], ["Wann wurde der letzte LN verschickt?", "ln-f8", "5 Leistungsnachweise sind verschickt"], ["Wer liefert die LN immer zu spät?", "ln-f10", "Am längsten dauert es bei Max Muster, im Schnitt 1 Tag"],
  ]);
  it("die Bilanz geht auf : die Zeilen zusammen sind die Tage im Kopf, und « fehlen » ist die Zahl von ln-f10", () => {
    const a = frag("lnb", "Wie viele LN im Dezember?").antwort, n = (l) => +(/\d+/.exec(l) || [0])[0]; expect(a.zeilen.reduce((s, z) => s + n(z.text), 0)).toBe(16); expect(n(a.zeilen.find((z) => /fehl/.test(z.text)).text)).toBe(6);
  });
  it("alle angenommen : bereit für die Rechnung ; schon abgehakt : nicht mehr", () => {
    const w = Q((s) => { for (let d = 0; d < 5; d++) s[`KW50|0|${d}`] = { st: "geprueft", ts: "2026-12-12T08:00:00Z", fileId: "x" }; }); expect(text(frag("lnb", "Kann ich die Rechnung schreiben?", w))).toContain("1 Woche einer Baustelle ist bereit für die Rechnung"); expect(text(frag("lnb", "Kann ich die Rechnung für Bahnhof Muster schreiben?", w))).toMatch(/^Ja, für Bahnhof Muster/);
    for (const D of w.data.weeks[0].blocks[0].days) D.re = "X"; expect(text(frag("lnb", "Kann ich die Rechnung schreiben?", w))).toContain("Kein angenommener Leistungsnachweis wartet auf eine Rechnung");
  });
  it("ohne A-Nummer, mit Ort und Tag ; eine Person ohne LN-Pflicht", () => {
    const w = welt(); w.data.weeks[1].blocks[1].days[2].anr = ""; expect(text(frag("lnb", "Welcher LN hat keine A-Nummer?", w))).toContain("Bei 1 Tag fehlt die A-Nummer, auf 1 Baustelle.\nGleis Beispiel: 1 Tag, ab 16.12.2026");
    expect(text(frag("lnb", "Hat Anna Musterfrau ihren LN abgegeben?"))).toContain("musste keinen Leistungsnachweis abgeben"); expect(text(frag("lnb", "Hat Karl Muster seinen LN abgegeben?"))).toContain("finde ich nicht");
  });
  it("nicht gelesen ist nie « es fehlt keiner » ; ohne LN-Bereich : kein Recht", () => {
    for (const t of ["Wem muss ich hinterherlaufen?", "Kann ich die Rechnung schreiben?", "Welcher LN ist unterschrieben?", "Welcher LN hat keine A-Nummer?", "Wie viele LN im Dezember?"]) { const a = frag("lnb", t, mit("lnMagazin", null)).antwort; expect(a.gemessen, t).toBe(false); expect(a.kopf, t).toMatch(/nicht gelesen/); }
    const e = frag("kraftstoff", "Wer schuldet mir noch einen LN?"); expect(id(e)).toBe("ln-f10"); expect(e.refus.code).toBe("kein_recht");
  });
});
