// WILY · Wie im Büro und auf der Baustelle geredet wird (S1, 25.12.2026). Andere Sätze als die, nach denen gebaut wurde.
import { describe, it, expect } from "vitest";
import { freieFrage, geglaettet } from "../../lib/assistent/freieSaetze1225.js";
import { schriftlich } from "../../lib/assistent/gesprochen.js"; import { zweiFragen } from "../../lib/assistent/zweiFragen1225.js";
const W = { personen: ["Max Muster", "Eva Beispiel"], baustellen: ["Musterstadt Gbf", "Testdorf BÜ"], kunden: ["Kunde Eins"] };
const id = (s, p) => (/^⇢(\S+)/.exec(freieFrage(s, W, p, true) || "") || [])[1] || null;
describe("das Thema steht in mehreren Worten", () => {
  it.each([["Gibt es auf Musterstadt gerade Ärger?", "chefin", "plan-f47"], ["Wer war schon einmal in Musterstadt?", "einsatzleiter", "nb-f4"], ["Wie viele SAS brauchen wir am Freitag?", "einsatzleiter", "plan-f6"], ["Reicht die Pause bei Max Muster?", "einsatzleiter", "plan-f43"],
    ["Wer springt für Max Muster ein?", "chefin", "plan-f32"], ["Wann ist in Testdorf Feierabend?", "einsatzleiter", "nb-f2"], ["Hat jemand vier Nächte am Stück?", "einsatzleiter", "plan-f9"], ["Wo steckt der LN von Musterstadt?", "lnb", "ln-f4"], ["Wer hat am Freitag nichts abgegeben?", "lnb", "ln-f1"],
    ["Sind Fahrzeuge am Montag im Einsatz, welche?", "fuhrpark", "fz-f6"], ["Wann steht die nächste Inspektion an?", "fuhrpark", "fz-f10"], ["Kann Eva Beispiel den Transporter fahren?", "fuhrpark", "fz-f4"], ["Wann muss am Dienstag der erste losfahren?", "fahrgemeinschaft", "fg-f10"], ["Haben wir noch Betten für drei Mann?", "unterkunft", "unt-f2"],
    ["Bei welchen Quittungen stimmt die Summe nicht, Betrag falsch?", "kraftstoff", "fuel-f5"], ["Welcher Auftrag ist kritisch?", "projektmanager", "pro-f11"], ["Wie lange war Max Muster gestern da?", "teamleiter", "plan-f12"], ["Welche Benutzer sind ohne Akte?", "master", "sys-f20"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("dieselben Wörter für etwas anderes bleiben draußen", () => {
    for (const [s, p, nicht] of [["Ist die Nachricht bei allen angekommen?", "chefin", "plan-f22"], ["Wer ist als Vertretung von Max Muster eingetragen?", "chefin", "plan-f32"], ["Wer darf am Montag mitfahren?", "fahrgemeinschaft", "fz-f4"], ["Wer hat das Attest nicht abgegeben?", "lnb", "ln-f1"], ["Wann ist das Projekt in Testdorf fertig?", "chefin", "nb-f2"]]) expect(id(s, p), s).not.toBe(nicht);
  });
});
describe("zweite Reihe (S1, 25.12.)", () => {
  it.each([["Wie steht der Betrieb heute?", "chefin", "plan-f28"], ["Hat jeder den Wochenplan bekommen?", "einsatzleiter", "plan-f24"], ["Bei welcher Baustelle zahlen wir drauf?", "chefin", "wi-f32"], ["Welche Miete zahlen wir für die Häuser?", "chefin", "unt-f10"], ["Welcher Sakra ist am Freitag verfügbar?", "einsatzleiter", "plan-f23"],
    ["Wer ist gestern tatsächlich gekommen?", "einsatzleiter", "plan-f22"], ["Hat einer am Dienstag keine Mitfahrt?", "fahrgemeinschaft", "fg-f2"], ["Welche Zeiten muss ich noch bestätigen?", "teamleiter", "lohn-f4"], ["Was ist gestern eingegangen?", "lnb", "ln-f7"], ["Wie weit sind wir im November?", "lnb", "ln-f11"],
    ["Wer hat im Dezember Nachtzuschlag?", "lohn", "lohn-f21"], ["Welche Steuerklasse hat Max Muster?", "lohn", "lohn-f32"], ["Ist in der Pension etwas kaputt?", "unterkunft", "unt-f18"], ["Worüber hat sich der Kunde beschwert?", "qm", "qm-f8"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("ein Projekt aus zwei Wörtern ist nicht die Baustelle mit dem ähnlichen Namen", () => {
    const w = { ...W, baustellen: ["Übungstal Tunnel", "Testdorf BÜ"], projekte: ["Projekt Übung Zwei", "Testdorf BÜ"] };
    expect(geglaettet("Wer ist der Kunde bei Übung Zwei?", w)).toBe("Wer ist der Kunde bei Projekt Übung Zwei?"); expect(geglaettet("Wer leitet Projekt Übung Zwei?", w)).toBe("Wer leitet Projekt Übung Zwei?"); expect(geglaettet("Wer arbeitet auf Testdorf BÜ?", w)).not.toContain("Projekt");
    expect(schriftlich("Wer ist bei Übung Zwei?", { ...w, projekte: [] }, "chefin")).not.toContain("Übungstal");
  });
  it("« und ist Dienstag frei » gehört zur selben Person", () => { expect(zweiFragen("Wer hat die Funktion SAS und ist Dienstag frei?")).toBeNull(); expect(zweiFragen("Wer hat heute Dienst und ist das Auto frei?")).not.toBeNull(); });
});
describe("dritte Reihe, aus der Prüfung von Z0 (25.12.) : andere Worte für dieselbe Sache", () => {
  it.each([["Welche Aufträge rechnen sich nicht?", "chefin", "wi-f32"], ["Was bleibt uns bei Testdorf übrig?", "chefin", "wi-f1"], ["Welcher Auftraggeber hat die meisten Aufträge?", "projektmanager", "pro-f7"], ["Ist etwas teurer als sonst?", "statistiker", "wi-f5"],
    ["Wie steht es um unsere Ziele, Stand?", "chefin", "koo-f6"], ["Wer hat an Feiertagen gearbeitet?", "lohn", "lohn-f22"], ["Welcher Kunde macht Stress?", "chefin", "plan-f31"], ["Sind Rechnungen seit mehr als 14 Tagen überfällig?", "lnb", "wi-f14"], ["Welcher Wagen fährt die meisten Kilometer?", "fuhrpark", "fz-f9"]])("%s (%s)", (s, p, soll) => expect(id(s, p)).toBe(soll));
  it("die Dauer einer Rechnung wird wirklich gerechnet", async () => {
    const { seitMehrAls } = await import("../../lib/assistent/wissen/fragen/leser/mehrGeld.js");
    expect(seitMehrAls("länger als dreißig Tage überfällig")).toEqual({ tage: 30, wort: "30 Tagen", faellig: true }); expect(seitMehrAls("älter als ein Monat")).toEqual({ tage: 30, wort: "einem Monat", faellig: false }); expect(seitMehrAls("welche Rechnung ist am längsten offen")).toBeNull();
  });
  it("« wer hat am Montag … geändert » meint den vergangenen Montag", async () => { const { VORBEI } = await import("../../lib/assistent/wissen/fragen/erkennen.js"); expect(VORBEI.test("wer hat am montag die stunden geandert")).toBe(true); expect(VORBEI.test("wer hat am montag frei")).toBe(false); });
  it("« einen Euro mehr » ist ein Auftrag, eine Frage danach nicht", async () => { const { istAenderungsauftrag: a } = await import("../../lib/assistent/auftragOffen1224.js"); expect(a("Eva Beispiel bekommt ab März zwei Euro mehr")).toBe(true); expect(a("Wer bekommt zwei Euro mehr?")).toBe(false); });
});
describe("vierte Reihe : wo das trainierte Lesen besser war", () => {
  it.each([["Wann geht es in Musterstadt los?", "einsatzleiter", "nb-f2"], ["Was ist los in Musterstadt?", "chefin", "plan-f47"], ["Welche E-Mail hat Kunde Eins hinterlegt?", "lnb", "pro-f22"], ["Welche Autos haben noch offene Schäden?", "fuhrpark", "fz-f7"], ["Wie sieht es heute auf den Baustellen aus?", "chefin", null], ["Wie läuft es gerade auf den Baustellen?", "chefin", "plan-f44"],
    ["Hat jeder Wagen eine gültige UVV?", "fuhrpark", "koo-f7"], ["Wie viel Prozent vom Budget sind bei A-9003 verbraucht?", "projektmanager", "pro-f20"], ["Gibt es offene Bestellungen, welche?", "chefin", "mat-f25"], ["Wie viele Stunden hat Kunde Eins erhalten?", "projektmanager", "wi-f6"], ["Wann endet der Mietvertrag der Wohnung?", "unterkunft", "unt-f7"], ["Wie hoch ist das Ergebnis dieses Jahr?", "chefin", "wi-f35"]].filter((x) => x[2]))("%s (%s)", (s, p, soll) => expect(id(s, p)).toBe(soll));
});
describe("fünfte Reihe (S1, 25.12.) : nach 72 neuen Sätzen und der Prüfung von Z0", () => {
  it.each([["Hatten wir im Dezember Stress mit Kunden?", "chefin", "qm-f8"], ["Ist Max Muster am Dienstag schon verplant?", "einsatzleiter", "plan-f1"], ["In welchem Auto fahren die am Montag nach Musterstadt?", "einsatzleiter", "fg-f1"], ["Erscheinen am Montag alle?", "teamleiter", "plan-f4"], ["Um wie viel Uhr muss die Mannschaft am Freitag anfangen?", "teamleiter", "nb-f2"],
    ["Wie viele LN sind in Testdorf freigegeben?", "lnb", "ln-f11"], ["Welche Nachweise für Kunde Eins kann ich verschicken?", "lnb", "ln-f12"], ["Welches Fahrzeug reicht für acht Personen?", "fuhrpark", "fz-f15"], ["Wo steht die Sozialversicherungsnummer?", "lohn", "koo-f7"], ["Kannst du bis Jahresende hochrechnen?", "statistiker", "koo-f7"], ["Statistik nach Funktionen im November", "statistiker", "wi-f35"], ["Welche Rechnungen sind diese Woche rausgegangen?", "lnb", "wi-f14"], ["Novemberstunden bitte als Excel", "lohn", "plan-f40"], ["Wie viele Stunden hat Kunde Sieben erhalten?", "projektmanager", "wi-f6"]])("%s (%s)", (s, p, soll) => expect(id(s, p)).toBe(soll));
  it("« Welches Ziel ist nicht erreicht? » ist eine Frage, keine Karte", async () => {
    const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"); expect(bueroBefehl("Welches Ziel ist nicht erreicht?", { welt: { data: {} }, jetzt: new Date("2026-12-25T10:00:00Z"), kontext: { drole: "chefin" } })).toBeNull();
  });
});
describe("sechste Reihe (S1, 25.12.) : nach 73 neuen Sätzen", () => {
  it.each([["Wer ist der Dienstälteste?", "verwaltung", "pers-f15"], ["Was sollte ich vor Silvester noch regeln?", "chefin", "koo-f4"], ["Welcher Bereich hängt hinterher?", "chefin", "koo-f3"], ["Ist die Nachtschicht am Montag besetzt?", "einsatzleiter", "plan-f6"], ["Wer kann SAS und hat am Mittwoch Zeit?", "einsatzleiter", "plan-f23"], ["Wer ist morgen unser Fahrer?", "teamleiter", "fg-f1"],
    ["Sind die Leistungsnachweise vom Montag vollständig?", "lnb", "ln-f1"], ["Welcher Bus muss bald zur Inspektion?", "fuhrpark", "fz-f10"], ["Welche Wohnungen sind im Januar leer?", "unterkunft", "unt-f2"], ["Wie viele Fehltage gab es im November?", "lohn", "pers-f32"], ["Was mache ich, falls jemand nicht kommt?", "teamleiter", "plan-f32"], ["Welche Zeiten sind noch umstritten?", "lohn", "lohn-f18"]])("%s (%s)", (s, p, soll) => expect(id(s, p)).toBe(soll));
  it("« vor sechs » ist eine Uhrzeit, « vor zwei Tagen » nicht", async () => {
    const { uhrGrenze: u } = await import("../../lib/assistent/wissen/fragen/leser/fahrt.js"); expect(u("Welche Fahrten starten morgen vor sechs?")).toEqual({ vor: true, um: "06:00" }); expect(u("Wer fährt morgen nach 7:30 Uhr los?")).toEqual({ vor: false, um: "07:30" }); expect(u("Welche Fahrten gab es vor zwei Tagen?")).toBeNull(); expect(u("Wer fährt nach Musterstadt?")).toBeNull();
  });
});
describe("zweite Prüfung von Z0 (25.12.)", () => {
  it.each([["Ich habe mein Passwort vergessen", "chefin", "koo-f7"], ["Wer hat noch keine Stunden eingetragen?", "lohn", "lohn-f4"], ["Sind bei Max Muster die Pausen erfasst?", "lohn", "koo-f7"], ["Wo fehlt noch ein Attest?", "verwaltung", "pers-f22"]])("%s (%s)", (s, p, soll) => expect(id(s, p)).toBe(soll));
  it("« stimmt das am Dienstag mit den Stunden » meint den vergangenen Dienstag", async () => { const { VORBEI } = await import("../../lib/assistent/wissen/fragen/erkennen.js"); expect(VORBEI.test("stimmt das am dienstag mit den elf stunden")).toBe(true); });
});
describe("siebte Reihe (S1, 25.12.) : nach 74 neuen Sätzen", () => {
  it.each([["Fehlen am Dienstag Sicherungsposten?", "einsatzleiter", "plan-f6"], ["Wer ist nächste Woche überhaupt nicht eingeteilt?", "einsatzleiter", "plan-f2"], ["Wie viele Nächte hatte Max Muster im November?", "lohn", "plan-f9"], ["Was macht mein Team am Montag?", "teamleiter", "frei-f1"], ["Welcher Schein fehlt noch vom Dienstag?", "teamleiter", "ln-f1"], ["Welchen Wagen nehmen wir morgen?", "teamleiter", "fg-f1"],
    ["Muss ich noch wem antworten?", "chefin", "kom-f2"], ["Welche Leute haben im November wenig gearbeitet?", "chefin", "plan-f18"], ["Auf welchem Projekt fehlt Personal, fehlen Leute?", "projektmanager", "plan-f6"], ["Gibt es etwas, das ich vor Neujahr klären muss?", "chefin", "koo-f4"], ["Ich habe mein Passwort vergessen", "teamleiter", "koo-f7"]])("%s (%s)", (s, p, soll) => expect(id(s, p)).toBe(soll));
  it("« weniger als im letzten Monat » bleibt ein Vergleich", async () => { const { unterwegs } = await import("../../modules/assistent/unterwegs.js"); const r = unterwegs("Wer bekommt weniger als im letzten Monat?", { kontext: { drole: "lohn" }, welt: { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } }, faden: [], jetzt: new Date("2026-12-24T09:00:00Z"), ordre: () => false }); expect(String((r || {}).satz || "")).not.toContain("November"); });
});
describe("achte Reihe (S1, 25.12. mittags) : nach 82 neuen Sätzen, davon 27 daneben", () => {
  it.each([["Steht die Firma gut da, läuft es rund?", "chefin", "plan-f28"], ["Was ist im November übrig geblieben?", "chefin", "wi-f34"], ["Gibt es am Freitag noch jemanden als BÜP?", "einsatzleiter", "plan-f29"], ["Ist die nächste Woche schon verschickt?", "einsatzleiter", "plan-f24"],
    ["Wie viele sind morgen im Einsatz?", "chefin", "frei-f1"], ["Wo hakt es am Dienstag?", "einsatzleiter", "plan-f28"], ["Wer hat den Dienstplan nicht aufgemacht?", "einsatzleiter", "plan-f4"], ["Wer tritt morgen bei mir an?", "teamleiter", "frei-f1"], ["Wie lange war Max Muster gestern da?", "einsatzleiter", "plan-f12"],
    ["Wo sind unsere Funken?", "material", "mat-f12"], ["Ist beim Sprit etwas verdächtig?", "kraftstoff", "fuel-f5"], ["Welche Baustelle verbraucht die meisten Stunden?", "statistiker", "frei-f1"], ["Warum stocken die Nachweise, wo klemmt es?", "lnb", "ln-f1"], ["Reichen die Wagen am Montag?", "fuhrpark", "fz-f1"], ["Wer ist am Montag ohne Zimmer?", "unterkunft", "unt-f1"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("dieselben Wörter für etwas anderes bleiben draußen", () => {
    for (const [s, p, nicht] of [["Ist die Rechnung schon raus?", "chefin", "plan-f24"], ["Wie viel Material ist heute draußen?", "einsatzleiter", "frei-f1"], ["Reicht das Material am Montag?", "fuhrpark", "fz-f1"], ["Welches Zimmer fehlt noch auf Problem?", "unterkunft", "unt-f1"]]) expect([s, id(s, p)]).not.toEqual([s, nicht]);
  });
  it("Aussagen, aus denen eine richtige Karte wird", async () => {
    const { klartext } = await import("../../modules/assistent/voll1224/klartext1225.js"), z = (drole) => ({ kontext: { drole }, jetzt: new Date("2026-12-25T09:00:00Z"), welt: { data: { stammdaten: { mitarbeiter: W.personen.map((name, i) => ({ id: "m" + i, name })) }, weeks: [{ monday: "2026-12-20T23:00:00Z", blocks: W.baustellen.map((t) => ({ titles: [t], days: [], pers: [] })) }] } } });
    expect(klartext("Eva braucht noch Spritgeld", z("kraftstoff"))).toBe("Bereite eine Tankanfrage für Eva Beispiel vor");
    expect(klartext("Gib Max Muster 3 Paar Handschuhe aus", z("verwaltung"))).toContain("3 Handschuhe");
  });
});
describe("neunte Reihe (S1, 25.12. nachmittags) : nach 76 neuen Sätzen, davon 14 daneben", () => {
  const z = (drole) => ({ kontext: { drole }, jetzt: new Date("2026-12-25T09:00:00Z"), welt: { data: { stammdaten: { mitarbeiter: W.personen.map((name, i) => ({ id: "m" + i, name })) }, weeks: [{ monday: "2026-12-20T23:00:00Z", blocks: W.baustellen.map((t) => ({ titles: [t], days: [], pers: [] })) }] } } });
  it("aus dem gesagten Satz wird der richtige Auftrag", async () => {
    const { klartext } = await import("../../modules/assistent/voll1224/klartext1225.js"), { teamleiterSatz } = await import("../../modules/assistent/voll1224/teamleiter1225.js"), { mundart } = await import("../../modules/assistent/voll1224/maMundart1225.js");
    expect(klartext("Schick Eva bitte die Einladung zur App", z("verwaltung"))).toBe("Lade Eva Beispiel in die App ein");
    expect(klartext("In Testdorf fehlt ein Schild, bitte nimm das auf", z("qm"))).toMatch(/^Erfasse eine Abweichung zu Testdorf BÜ: .*Schild/);
    expect(klartext("Mach Musterstadt am 30.12.2026 dicht", z("einsatzleiter"))).toBe("Sag die Schicht am 30.12.2026 auf Musterstadt Gbf ab");
    expect(klartext("Max braucht Sicherheitsschuhe in 43", z("verwaltung"))).toContain("Größe 43");
    expect(teamleiterSatz("Sind in Testdorf fertig und machen Feierabend", new Date("2026-12-25T09:00:00Z"), W.personen, null)).toBe("Frag die Einsatzleitung: Wir sind in Testdorf fertig und fahren nach Hause");
    expect(mundart("Wer steht heute auf dem Plan?")).toBe("Wer steht heute auf dem Plan?");
  });
  it("eine neue Frage ist kein Wert für die offene Karte", async () => { const { istWert } = await import("../../modules/assistent/fehltKnopf1225.js"); expect(istWert("krieg ich weihnachten zuschläge")).toBe(false); expect(istWert("ein Absperrgitter")).toBe(true); });
});
