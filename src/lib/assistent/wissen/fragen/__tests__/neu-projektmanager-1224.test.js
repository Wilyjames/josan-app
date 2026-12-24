// S1-FRAGEN · zwanzig neue Fragen für das Projektmanagement (24.12.), wie man spricht : ein Test je Frage. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { jede, frag, text, mit, id } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

const Q = (f) => { const m = structuredClone(welt().fragen.projekteListe.wert); f(m.projekte); return mit("projekteListe", m); };
describe("Projektmanagement", () => {
  jede("projektmanager", [
    ["wie läufts bei den projekten", "pro-f11", "1 Projekt läuft, 2 beginnen später. Keines liegt über dem Soll."], ["Welches Projekt ist im Verzug?", "pro-f11", "Kein Projekt ist über seinem Ende oder über dem Soll"], ["Wann endet das Muster-Projekt?", "pro-f6", "Muster-Projekt endet am 31.12.2026"], ["Welche Angebote haben wir verloren?", "pro-f8", "Angebote für neue Aufträge führt die App nicht"],
    ["Wer ist auf dem Projekt eingeplant?", "pro-f12", "Auf 1 von 3 Projekten sind Leute eingeplant"], ["Haben wir genug Leute für Januar?", "plan-f6", "Januar 2027: Dafür gibt es noch keinen Wochenplan"], ["Welche Unterlagen fehlen für Gleis Beispiel?", "dok-f1", "kein_recht"], ["Welcher Auftrag bringt am meisten?", "wi-f1", "Am meisten: Bahnhof Muster"],
    ["Wie viele Schichten braucht das Projekt noch?", "pro-f3", "3 Projekten"], ["Wann beginnt der nächste Auftrag?", "pro-f6", "Als Nächstes beginnt Beispiel-Projekt am 04.01.2027"], ["Welche Nachträge sind offen?", "pro-f4", "3 sind insgesamt offen"], ["Was hat der Kunde zuletzt geschrieben?", "koo-f7", "Nachrichten von Kunden lese ich nicht"],
    ["Wo ist die Betra für Gleis Beispiel?", "pro-f13", "Für Gleis Beispiel ist keine Betra im Wochenplan eingetragen"], ["Welche Projekte haben keinen Verantwortlichen?", "koo-f7", "führt die App nicht"], ["Wie viele Stunden sind noch übrig?", "pro-f3", "liegt über dem Soll"], ["Welcher Kunde hat sich beschwert?", "qm-f8", "keine Reklamation offen"],
    ["Was muss diese Woche fertig werden?", "pro-f6", "KW 51 (14.12.2026 bis 20.12.2026): Kein Projekt endet"], ["Quel chantier commence bientôt ?", "pro-f6", "Als Nächstes beginnt"], ["Welches Projekt ist neu?", "pro-f11", "Bei keinem Projekt steht, wann es angelegt wurde"], ["Sind für Bahnhof Muster alle Sperrpausen da?", "pro-f13", "Bei Bahnhof Muster ist keine Sperrpause eingetragen."],
  ]);
  it("Ende vorbei, über dem Soll, neu angelegt", () => {
    const w = Q((p) => { p[0].zeitraum.bis = "2026-12-14"; p[0].sollStunden = { SAKRA: 5 }; p[1].angelegt = "2026-12-10T08:00:00Z"; }), v = text(frag("projektmanager", "Welches Projekt ist im Verzug?", w));
    expect(v).toContain("1 Projekt ist auffällig: bei 1 ist das Ende vorbei, bei 1 sind mehr Stunden geleistet als geplant"); expect(v).toContain("Muster-Projekt: Ende war am 14.12.2026"); expect(text(frag("projektmanager", "Welches Projekt ist neu?", w))).toContain("1 Projekt ist neu angelegt.\nBeispiel-Projekt, angelegt am 10.12.2026, Kunde: Probe GmbH");
  });
  it("die Leute eines Projekts beim Namen ; was diesen Monat endet", () => {
    expect(text(frag("projektmanager", "Wer ist auf dem Projekt Muster-Projekt eingeplant?"))).toContain("Muster-Projekt, KW 51 (14.12.2026 bis 20.12.2026): 2 Personen sind eingeplant.\nBeispiel Ben: 5 Schichten"); expect(text(frag("projektmanager", "Was muss diesen Monat fertig werden?"))).toContain("Dezember 2026: 1 Projekt endet.\nMuster-Projekt endet am 31.12.2026");
  });
  it("die Betra, wie sie im Wochenplan steht", () => {
    const w = welt(); w.data.weeks[1].blocks[1].days[3].z = { betra: "Muster-Betra 7", sipla: "Fassung 2" }; const t = text(frag("projektmanager", "Welche Betra haben wir?", w));
    expect(t).toContain("Bei 1 Baustelle steht eine Betra im Wochenplan, bei 1 fehlt sie."); expect(t).toContain("Gleis Beispiel, Donnerstag, 17.12.2026: Muster-Betra 7, SiPla: Fassung 2"); expect(t).toContain("Bahnhof Muster: keine Betra eingetragen");
  });
  it("nicht gelesen ist nie « kein Projekt » ; fremder Bereich : kein Recht", () => {
    for (const t of ["wie läufts bei den projekten", "Wer ist auf dem Projekt eingeplant?", "Was muss diese Woche fertig werden?"]) expect(frag("projektmanager", t, mit("projekteListe", null)).antwort.gemessen, t).toBe(false);
    const e = frag("kraftstoff", "wie läufts bei den projekten"); expect(id(e)).toBe("pro-f11"); expect(e.refus.code).toBe("kein_recht");
  });
});
