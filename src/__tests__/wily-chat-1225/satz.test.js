// « Wily damit beauftragen » (team:wily_aus_chat_1225) : aus der Nachricht eines Kollegen der Satz, den man selbst sagen würde ; was in den Chat zurückgeht. Erfundene Welt.
import { describe, it, expect } from "vitest";
import { satzAusNachricht, andereSicht, mitTag, ichStattDu, satzFuerMich, fuerWen, duStattName, ohneFahrer, alsAuftrag } from "../../modules/wilyChat1225/satz.js";
import { weitereZeilen, antwortFuer } from "../../modules/assistent/wirt1224.js";
import { ergebnisText, nurBuero } from "../../modules/wilyChat1225/post.js";
const W = { personen: ["Linus Tannreich", "Bruno Probst-Probe", "Dario Beispiel"], baustellen: ["Testdorf BÜ", "Musterstadt Gbf"], kunden: [] }, JETZT = new Date("2026-12-25T10:00:00Z"), HEUTE = "2026-12-25T08:00:00Z";
const s = (text, mehr = {}) => (satzAusNachricht({ text, von: "Linus Tannreich", am: HEUTE, woerter: W, jetzt: JETZT, ...mehr }) || {}).satz;
describe("der Satz", () => {
  it.each([
    ["ich brauche am Montag ein Auto", "Linus Tannreich braucht am Montag ein Auto"], ["Hi Chef, kannst du mir den Bus 5 geben?", "kannst du Linus Tannreich den Bus 5 geben?"],
    ["Hallo zusammen, am Dienstag kann ich nicht", "am Dienstag kann Linus Tannreich nicht"], ["ich hab noch keine Unterkunft für nächste Woche", "Linus Tannreich hat noch keine Unterkunft für nächste Woche"],
    ["ich fahre morgen nach Testdorf BÜ, trag mich bitte ein", "Linus Tannreich fährt morgen nach Testdorf BÜ, trag Linus Tannreich bitte ein"], ["Mein Auto ist kaputt", "Auto von Linus Tannreich ist kaputt"],
    ["↪ Weitergeleitet\nWer fährt morgen?", "Wer fährt morgen?"], ["Schick Bruno den Plan\nDanke", "Schick Bruno den Plan. Danke"], ["ich xyzt das", "ich xyzt das"],
  ])("%s → %s", (von, nach) => expect(s(von)).toBe(nach));
  it("ohne Namen bleibt das Ich, eine eigene Nachricht auch ; zu kurz : nichts", () => { expect(andereSicht("ich brauche Hilfe", "")).toBe("ich brauche Hilfe"); expect(s("ich brauche Hilfe", { mein: true })).toBe("ich brauche Hilfe"); expect(satzAusNachricht({ text: "ok" })).toBe(null); });
  it("« morgen » und « Montag » gelten vom Tag der Nachricht aus", () => {
    const g = "2026-12-23T16:00:00Z"; expect(mitTag("Plan Bruno morgen ein", g, JETZT)).toBe("Plan Bruno am 24.12.2026 ein"); expect(mitTag("ab Montag fehlt einer", g, JETZT)).toBe("ab 28.12.2026 fehlt einer"); expect(mitTag("Am Mittwoch ist Prüfung", g, JETZT)).toBe("Am 30.12.2026 ist Prüfung");
    expect(mitTag("jeden Morgen um 6", g, JETZT)).toBe("jeden Morgen um 6"); expect(mitTag("Plan Bruno morgen ein", HEUTE, JETZT)).toBe("Plan Bruno morgen ein"); expect(mitTag("bis übermorgen", g, JETZT)).toBe("bis 25.12.2026");
  });
  it("« ihm » und « dort » kommen aus dem Verlauf, nur wenn es eindeutig ist, und man sieht es", () => {
    const vorher = [{ text: "Bruno ist ab Montag in Testdorf BÜ" }, { text: "alles klar" }], r = satzAusNachricht({ text: "Gib ihm ein Bett dort", von: "Dario Beispiel", am: HEUTE, vorher, woerter: W, jetzt: JETZT });
    expect(r).toEqual({ satz: "Gib Bruno Probst-Probe ein Bett in Testdorf BÜ", dazu: ["Bruno Probst-Probe", "Testdorf BÜ"] });
    expect(s("Gib ihm ein Bett", { vorher: [{ text: "Bruno und Dario kommen" }] })).toBe("Gib ihm ein Bett"); expect(s("Gib ihm ein Bett", { vorher: [] })).toBe("Gib ihm ein Bett");
  });
});
describe("was in den Chat zurückgeht", () => {
  const q = { text: "ich brauche am Montag ein Auto" };
  it("ein Auftrag : erst wenn er getan ist, und nur dass er getan ist", () => {
    expect(ergebnisText(q, { befehl: true, titel: "Fahrzeug zuweisen", text: "x" })).toBe(null); expect(ergebnisText(q, { befehl: true, stand: "nicht", titel: "Fahrzeug zuweisen" })).toBe(null); expect(ergebnisText(q, { befehl: true, stand: "zurueck", titel: "Fahrzeug zuweisen" })).toBe(null);
    expect(ergebnisText(q, { befehl: true, stand: "getan", titel: "Fahrzeug zuweisen", text: "Bruno verdient 20" })).toEqual({ text: "Erledigt: „ich brauche am Montag ein Auto“" });
  });
  it("eine Frage : Wilys erster Satz ; Lohn und Gesundheit nie ; eine Rückfrage ist kein Ergebnis", () => {
    expect(ergebnisText(q, { art: "antwort", text: "2 Fahrzeuge sind frei." })).toEqual({ text: "2 Fahrzeuge sind frei." }); expect(ergebnisText(q, { art: "antwort", text: "Welches Fahrzeug?" })).toBe(null); expect(ergebnisText(q, { art: "praezisierung", text: "Meintest du" })).toBe(null);
    const f = (n) => Array.from({ length: n }, (_, i) => `Frei: Wagen ${i + 1}`), z = (n) => ergebnisText(q, { art: "antwort", text: "Frei sind:", weitere: f(n) }).text.split("\n");
    expect(z(2)).toEqual(["Frei sind:", "Frei: Wagen 1", "Frei: Wagen 2"]); expect(z(5)).toHaveLength(6); expect(z(9).at(-1)).toBe("… und 5 weitere Zeilen"); expect(ergebnisText(q, { art: "antwort", text: "Es fehlt einer.", weitere: ["Bruno ist krank"] })).toEqual({ geheim: true });
    for (const t of ["Der Lohn ist freigegeben.", "Bruno ist krank gemeldet.", "Das kostet 40 €."]) expect(ergebnisText(q, { art: "antwort", text: t })).toEqual({ geheim: true }); expect(ergebnisText({ text: "ich bin krank" }, { befehl: true, stand: "getan", titel: "Abwesenheit" })).toEqual({ geheim: true });
  });
  it("die Zeilen unter dem ersten Satz ; eine Karte hat keine", () => { const saetze = [{ text: "Frei sind:", kopf: true }, { text: "Wagen 1" }, { text: "" }]; expect(weitereZeilen([{ f: { saetze } }])).toEqual(["Wagen 1"]); expect(weitereZeilen([{ befehl: {}, f: { saetze } }])).toEqual([]); expect(weitereZeilen([])).toEqual([]); });
  it("liest ein Mitarbeiter mit : nichts über andere Personen, und ohne Namen nichts", () => {
    const m = { ...{ text: "Wo ist der Treffpunkt?" }, mitarbeiter: "Linus Tannreich", personen: W.personen }, a = (text, weitere = []) => ({ art: "antwort", text, weitere });
    expect(ergebnisText(m, a("2 Fahrten.", ["Fahrer Linus Tannreich, Treffpunkt Lager", "Fahrer Bruno Probst-Probe, Treffpunkt Bahnhof"]))).toEqual({ text: "2 Fahrten.\nFahrer Linus Tannreich, Treffpunkt Lager" });
    expect(ergebnisText(m, a("Bruno fährt."))).toEqual({ fremd: true }); expect(ergebnisText(m, a("2 Fahrten.", ["Fahrer Dario Beispiel"]))).toEqual({ fremd: true }); expect(ergebnisText({ ...m, personen: [] }, a("Lager Musterstadt."))).toEqual({ fremd: true });
    expect(ergebnisText({ ...m, mitarbeiter: "" }, a("Linus fährt."))).toEqual({ fremd: true }); expect(ergebnisText({ ...m, mitarbeiter: undefined }, a("Bruno fährt."))).toEqual({ text: "Bruno fährt." }); expect(ergebnisText({ ...m, text: "Bruno braucht ein Auto" }, { befehl: true, stand: "getan", titel: "Fahrzeug" })).toEqual({ text: "Erledigt: „Bruno braucht ein Auto“" });
  });
});
describe("App der Mitarbeiter : « du » bin ich", () => {
  it.each([["Wann bist du morgen da?", "Wann bin ich morgen da?"], ["Hast du deinen Führerschein dabei?", "Habe ich meinen Führerschein dabei?"], ["Du fährst morgen nach Testdorf, mit dir Ben.", "Ich fahre morgen nach Testdorf, mit mir Ben."], ["Wo arbeitest du heute", "Wo arbeite ich heute"], ["Wer fährt am Montag?", "Wer fährt am Montag?"], ["Wann machst du Feierabend", "Wann mache ich Feierabend"]])("%s → %s", (a, b) => expect(ichStattDu(a)).toBe(b));
  it("nicht zu beugen, oder ein zweites Verb : null statt eines falschen Satzes", () => { for (const t of ["Du hast frei und arbeitest morgen", "Kommst mit, du", "Selbst du"]) expect(ichStattDu(t)).toBe(null); });
  it("die Nachricht : Gruß weg, « morgen » vom Tag der Nachricht aus, nichts aus dem Verlauf geraten", () => { expect(satzFuerMich({ text: "Hallo, wann bist du morgen da?", von: "Disposition", am: "2026-12-23T16:00:00Z", jetzt: JETZT })).toEqual({ satz: "wann bin ich am 24.12.2026 da?", dazu: [] }); expect(satzFuerMich({ text: "ok" })).toBe(null); });
  it("Wilys Antwort geht als « ich » hinaus ; wo das nicht sicher ist, gar nicht", () => { const m = { text: "Wo arbeitest du?", ich: true }; expect(ergebnisText(m, { art: "antwort", text: "Du arbeitest morgen in Testdorf." })).toEqual({ text: "Ich arbeite morgen in Testdorf." }); expect(ergebnisText(m, { art: "antwort", text: "Du hast frei und arbeitest erst Montag." })).toBe(null); });
});

describe("eine von Hand angelegte Gruppe : liest ein Mitarbeiter mit?", () => {
  const buero = [{ id: "B1", email: "a@probe.test" }, { kontoId: "b2" }];
  it("nur Leute des Büros : ja, alles darf hinein", () => { expect(nurBuero([{ id: "ich", ich: true }, { id: "b1" }, { id: "B2" }], buero)).toBe(true); });
  it("eine Person mehr, die nicht im Büro steht : nein ; ohne Liste der Mitglieder oder des Büros : nein", () => {
    expect(nurBuero([{ id: "ich", ich: true }, { id: "b1" }, { id: "m9" }], buero)).toBe(false); expect(nurBuero(null, buero)).toBe(false); expect(nurBuero([], buero)).toBe(false); expect(nurBuero([{ id: "ich", ich: true }, { id: "b1" }], null)).toBe(false); expect(nurBuero([{ ich: true }, {}], buero)).toBe(false);
  });
});

describe("ein Mitarbeiter fragt ohne « ich » : er meint seinen", () => {
  const N = "Gesa Platzhalter", f = (t) => fuerWen(t, N, W);
  it("vier Arten, je eine Fassung, mit dem Tag", () => {
    for (const [t, s] of [["Wo ist der Treffpunkt?", `Mit wem fährt ${N}?`], ["Wo ist am Montag der Treffpunkt?", `Mit wem fährt ${N} am Montag?`], ["Wer ist morgen der Fahrer?", `Mit wem fährt ${N} morgen?`], ["Welches Auto am Montag?", `Welches Auto hat ${N} am Montag?`], ["Wo ist das Hotel?", `Wo schläft ${N}?`], ["Wann ist morgen Beginn?", `Wann arbeitet ${N} morgen?`], ["Welche Baustelle am 28.12.2026?", `Wann arbeitet ${N} am 28.12.2026?`], ["Um wie viel Uhr morgen?", `Wann arbeitet ${N} morgen?`], ["Welche Schicht nächste Woche?", `Wann arbeitet ${N} nächste Woche?`]]) expect(f(t), t).toBe(s);
  });
  it("alles andere bleibt, wie es geschrieben wurde", () => { for (const t of ["Welche Fahrzeuge sind frei?", "Wo ist Bruno Probst-Probe morgen?", "Wo ist der Treffpunkt von Bruno?", "Wann ist die Weihnachtsfeier?", "Der Treffpunkt ist falsch", "Wer hat alles Schicht?", "Wie viele Zimmer gibt es?", "Wo ist der Treffpunkt? Ich warte.", "Wer kommt am Montag, wer am Dienstag zur Schicht?"]) expect(f(t), t).toBe(t); expect(fuerWen("Wo ist der Treffpunkt?", "", W)).toBe("Wo ist der Treffpunkt?"); });
  it("nur im Faden eines Mitarbeiters", () => { const q = { text: "Hallo, wo ist der Treffpunkt?", von: N, woerter: W }; expect(satzAusNachricht({ ...q, mitarbeiter: N }).satz).toBe(`Mit wem fährt ${N}?`); expect(satzAusNachricht({ ...q, mitarbeiter: "" }).satz).toBe("wo ist der Treffpunkt?"); expect(satzAusNachricht(q).satz).toBe("wo ist der Treffpunkt?"); });
  it("was Wily nicht lesen konnte, ist keine Antwort für den Chat", () => { const q = { text: "Wo ist der Treffpunkt?" }, a = (text, weitere = []) => ergebnisText(q, { art: "antwort", text, weitere }); expect(a("Fahrgemeinschaften: noch nicht gelesen.", ["Die Quelle ist auf diesem Gerät noch nicht geladen. Öffne das Modul oder frage gleich noch einmal."])).toBe(null); expect(a("Das habe ich nicht sicher verstanden.")).toBe(null); expect(a("Der Wochenplan ist auf diesem Gerät noch nicht gelesen.")).toBe(null); expect(a("3 Nachrichten sind noch nicht gelesen.")).toEqual({ text: "3 Nachrichten sind noch nicht gelesen." }); });
});

describe("die Antwort an den Mitarbeiter : « du », und wer fährt, bleibt ungenannt", () => {
  const N = "Linus Tannreich", d = (t) => duStattName(t, N), a = (text, weitere = [], q = {}) => ergebnisText({ text: "Wo ist der Treffpunkt?", mitarbeiter: N, personen: W.personen, ...q }, { art: "antwort", text, weitere });
  it("die Sätze, wie Wily sie sagt", () => { for (const [t, s] of [[`${N} ist am Montag, 28.12.2026 in Musterstadt Gbf, 07:00–15:00.`, "Du bist am Montag, 28.12.2026 in Musterstadt Gbf, 07:00–15:00."], [`Montag, 28.12.2026: ${N} hat kein Fahrzeug.`, "Montag, 28.12.2026: Du hast kein Fahrzeug."], [`Samstag, 26.12.2026: Es ist keine Fahrt eingetragen für ${N}.`, "Samstag, 26.12.2026: Es ist keine Fahrt eingetragen für dich."], [`${N} arbeitet in der Zeit KW 53.`, "Du arbeitest in der Zeit KW 53."], [`${N} wohnt am 25.12.2026 in Haus Probe, Bett 1.`, "Du wohnst am 25.12.2026 in Haus Probe, Bett 1."], [`Montag, 28.12.2026, ${N}: Keine Schichten.`, "Montag, 28.12.2026: Keine Schichten."]]) expect(d(t)).toBe(s); });
  it("nicht sicher : der Name bleibt", () => { for (const t of [`${N}, KW 52, bis gestern 30 Stunden`, `${N} ist da und hat frei.`, `Heute arbeitet ${N} nicht.`, "Es ist keine Fahrt eingetragen."]) expect(d(t)).toBe(t); });
  it("ein Kollege fährt : Zeit und Treffpunkt ja, sein Name nein", () => {
    expect(a(`Samstag, 26.12.2026: ${N} fährt um 06:00 Uhr mit Bruno Probst-Probe nach Testdorf BÜ.`, ["Treffpunkt: Lager Musterstadt"])).toEqual({ text: "Samstag, 26.12.2026: Du fährst um 06:00 Uhr mit jemandem aus dem Team nach Testdorf BÜ.\nTreffpunkt: Lager Musterstadt" });
    expect(a(`${N} fährt selbst nach Testdorf BÜ.`, ["Treffpunkt: Lager", "Dabei: Bruno Probst-Probe"])).toEqual({ text: "Du fährst selbst nach Testdorf BÜ.\nTreffpunkt: Lager" });
    expect(a("Bruno Probst-Probe fährt mit Dario Beispiel nach Testdorf BÜ.", ["Treffpunkt: Lager"])).toEqual({ fremd: true }); expect(ohneFahrer("Bruno Probst-Probe fährt mit Dario Beispiel nach X.", N, W.personen)).toContain("Dario");
  });
  it("« Alle Mitarbeiter » und das Büro : kein « du », kein Fahrer", () => { const t = `${N} fährt um 06:00 Uhr mit Bruno Probst-Probe nach Testdorf BÜ.`; expect(a(t, [], { mitarbeiter: "" })).toEqual({ fremd: true }); expect(a(t, [], { mitarbeiter: undefined })).toEqual({ text: t }); });
});

describe("wie man im Büro bittet : daraus wird Wilys Auftrag", () => {
  const f = (t) => alsAuftrag(t, W);
  it("die gehörten Fassungen", () => { for (const [t, s] of [["Kann jemand den Urlaub von Dario Beispiel genehmigen?", "Bitte den Urlaub von Dario Beispiel genehmigen"], ["Kann bitte jemand dem Team in Musterstadt Gbf schreiben: Treffpunkt ist Tor Nord", "Bitte dem Team in Musterstadt Gbf schreiben: Treffpunkt ist Tor Nord"], ["Wir müssen Testdorf BÜ vom 28.12. bis 30.12. planen, 7 bis 15 Uhr, eine SA und zwei SI", "Bitte Testdorf BÜ vom 28.12. bis 30.12. planen, 7 bis 15 Uhr, eine SA und zwei SI"],
    ["XX-UE 103 muss am 12.01.2027 um 8 Uhr zur Inspektion in die Werkstatt, trägt das bitte jemand ein?", "Lege einen Werkstatt-Termin für XX-UE 103 am 12.01.2027 um 8 Uhr an: Inspektion"], ["Testdorf BÜ braucht bis 30.12. noch 5 Absperrgitter", "Lege den Bedarf für Testdorf BÜ an: 5 Absperrgitter bis 30.12."], ["In Musterstadt Gbf fehlte die Absperrung am Zugang, das müssen wir als Abweichung erfassen", "Erfass eine Abweichung zu Musterstadt Gbf: Die Absperrung am Zugang fehlte"],
    ["Die Verwaltung soll bitte bis Montag die Schlüssel prüfen", "Weise der Verwaltung eine Aufgabe zu: die Schlüssel prüfen, bis Montag"], ["Dario Beispiel zieht am 26.12. aus der Unterkunft aus", "Beende die Unterkunft von Dario Beispiel am 26.12."], ["Dario Beispiel braucht noch eine Schulung Erste Hilfe, 12.01.2027 bis 13.01.2027", "Lege eine Schulung für Dario Beispiel an: Erste Hilfe, von 12.01.2027 bis 13.01.2027"],
    ["Kunde Eins kommt am 12.01.2027 um 10 Uhr nach Musterstadt Gbf, bereitet das bitte vor", "Bereite den Kundentermin für Musterstadt Gbf am 12.01.2027 um 10 Uhr vor"], ["Hat noch jemand Platz im Auto nach Testdorf BÜ am Dienstag?", "Gibt es am Dienstag noch einen freien Platz im Auto nach Testdorf BÜ?"]]) expect(f(t), t).toBe(s); });
  it("eine Frage an die Leute, ein Bericht, ein Nein : bleibt stehen", () => { for (const t of ["Kann jemand am Montag arbeiten?", "Kann jemand für Dario Beispiel einspringen?", "Kann mir jemand sagen, wo der Schlüssel ist?", "Wir müssen das nicht planen", "Testdorf BÜ braucht noch 2 Leute", "Die Verwaltung soll das nicht wissen", "Testdorf BÜ braucht noch Zeit", "Dario Beispiel zieht um", "Wir müssen reden", "Welche Fahrzeuge sind frei?"]) expect(f(t), t).toBe(t); expect(alsAuftrag("Kann jemand den Urlaub eintragen?", null)).toBe("Kann jemand den Urlaub eintragen?"); });
  it("ein Ja, das nur einen Schirm öffnet, ist nicht « erledigt »", () => { const x = (id, schritte) => antwortFuer([{ id: 1, text: "t", lauf: { ok: true }, befehl: { titel: "Autos", auftrag: { id, schritte } } }]), q = { text: "Bitte stellt die Autos zusammen" }; expect(ergebnisText(q, x("fahrten:vorbereitet", [{ porte: "gehZu" }]))).toBe(null); expect(ergebnisText(q, x("oeffnen", [{ porte: "planSatz", args: {} }]))).toBe(null); expect(ergebnisText(q, x("oeffnen", [{ porte: "planSatz", args: { ja: true } }]))).toEqual({ text: "Erledigt: „Bitte stellt die Autos zusammen“" }); expect(ergebnisText(q, x("aufgabe-zuweisen", [{ porte: "aufgabeAnlegen" }]))).toEqual({ text: "Erledigt: „Bitte stellt die Autos zusammen“" }); });
});
