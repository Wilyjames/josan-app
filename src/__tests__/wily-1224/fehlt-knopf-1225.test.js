// S5 25.12.2026 — was auf einer Karte fehlt, steht als Knopf da : der ganze Satz mit dem Wert, vorher gelesen.
import { describe, it, expect } from "vitest";
import { fehlArt, fehltKnoepfe, einmalLesen, kandidaten, istAngabe, istWert, wertAufKarte } from "../../modules/assistent/fehltKnopf1225.js";
const jetzt = new Date("2026-12-25T10:00:00Z");
const karte = (text, zeilen = [], titel = "T") => ({ titel, blockiert: true, auftrag: { schritte: [] }, entwurf: { zeilen }, pruefungen: [{ art: "halt", stand: "verweigert", text }] });
const gut = (titel = "T") => ({ titel, blockiert: false, auftrag: { schritte: [{}] }, entwurf: { zeilen: [] }, pruefungen: [] });
const angabeSatz = (q, b, satz, x) => wertAufKarte(b, satz, q, { ...x, angabe: true, kurz: false });   // eine Tür für beides
describe("fehltKnopf1225", () => {
  it("liest, was fehlt", () => {
    for (const [t, a] of [["An welchem Tag? Zum Beispiel: x", "tag"], ["Von wann bis wann? Zum Beispiel: Beantrage Urlaub", "zeitraum"], ["Von wann bis wann hast du gearbeitet? Zum Beispiel: Melde", "uhrzeit"], ["Welche Rechnung? Sie muss", "liste"], ["Für wen? Zum Beispiel: Genehmige", "person"], ["Wie viel brauchst du?", "betrag"], ["Mit wem möchtest du tauschen?", "mitWem"], ["Welcher Tag ist falsch?", "tagVorbei"], ["Wily braucht den Zeitraum.", "zeitraum"], ["Auf welche Baustelle? Es fehlt der Name des Kastens.", "ort"], ["Dieser Tag kommt erst noch.", null]]) expect([t, fehlArt(t)]).toEqual([t, a]);
  });
  it("Tag : nur Tage, mit denen die Karte bereit ist, höchstens vier", async () => {
    const lies = async (s) => (/28\.12\.2026|30\.12\.2026/u.test(s) ? gut() : karte("An diesem Tag gibt es dort keine Schicht."));
    const w = await fehltKnoepfe(karte("An welchem Tag? Zum Beispiel: x"), "Verschiebe Enno auf Testdorf.", { lies, jetzt });
    expect(w).toEqual([{ text: "Montag, 28.12.", frage: "Verschiebe Enno auf Testdorf am 28.12.2026" }, { text: "Mittwoch, 30.12.", frage: "Verschiebe Enno auf Testdorf am 30.12.2026" }]);
  });
  it("Rechnung : die Nummern der Karte ; ein anderer Auftrag oder eine Antwort zählt nie", async () => {
    const b = karte("Welche Rechnung? Zum Beispiel: x", [["Noch offen", "UE-1 · UE-2 · und 3 weitere"]]);
    expect((await fehltKnoepfe(b, "rechnung ist bezahlt", { jetzt, lies: async (s) => (/^rechnung UE-\d ist bezahlt$/u.test(s) ? gut() : gut("Anderer")) })).map((x) => x.frage)).toEqual(["rechnung UE-1 ist bezahlt", "rechnung UE-2 ist bezahlt"]);
    expect(await fehltKnoepfe(b, "rechnung ist bezahlt", { jetzt, lies: async () => ({ ...gut(), antwort: {} }) })).toEqual([]);
  });
  it("Arbeitszeit aus dem Plan, Urlaub im genannten Monat, Wert vor dem Grund", () => {
    const b = karte("Von wann bis wann hast du gearbeitet?", [["Schicht", "25.12.2026 · 07:00–15:00 · Musterstadt Gbf"]]);
    expect(kandidaten("uhrzeit", "heute acht stunden gearbeitet", b, { jetzt })[0][1][0]).toBe("Melde meine Ist-Zeiten für 25.12.2026: 07:00 bis 15:00");
    expect(kandidaten("uhrzeit", "Melde meine Ist-Zeiten für gestern", b, { jetzt }).map((x) => x[0])).toEqual(["07:00 bis 15:00 (wie im Plan)", "07:00 bis 15:30", "07:00 bis 16:00"]);   // MA-3 25.12 : ist die Planzeit schon gemeldet, bleibt eine Wahl
    expect(kandidaten("zeitraum", "Ich möchte Urlaub im Januar", karte("x"), { jetzt })[0]).toEqual(["04.01. bis 08.01.", ["Ich möchte Urlaub im Januar vom 04.01.2027 bis 08.01.2027", "Ich möchte Urlaub vom 04.01.2027 bis 08.01.2027"]]);
    expect(kandidaten("tag", "Nimm Enno aus dem Plan: krank", karte("x"), { jetzt })[1][1][0]).toBe("Nimm Enno aus dem Plan morgen: krank");
  });
  it("steht der Wert, fehlt aber noch etwas anderes, zählt er auch ; erledigt oder fremd : nichts", async () => {
    const b = karte("An welchem Tag?"), lies = async (s) => (/morgen/u.test(s) ? karte("Auf welche Baustelle?") : karte("Dieser Tag ist vorbei."));
    expect((await fehltKnoepfe(b, "Plane Enno ein", { lies, jetzt })).map((x) => x.text)).toEqual(["Morgen"]);
    expect(await fehltKnoepfe({ ...b, buero: { fremd: true } }, "x", { lies, jetzt })).toEqual([]);
    expect(await fehltKnoepfe({ ...b, pruefungen: [{ ...b.pruefungen[0], fertig: true }] }, "x", { lies, jetzt })).toEqual([]);
  });
  it("jede Quelle einmal", async () => { let n = 0; const q = einmalLesen({ a: async (x) => { n += 1; return x; } }); await q.a(1); await q.a(1); await q.a(2); expect(n).toBe(2); });

  // ---- A5 25.12 : ein Platzwort im Satz, Karten ohne Auftrag, und die getippte Antwort
  it("« eine Person » im Satz der App macht dem Namen Platz ; ohne Auftrag stehen die Namen auch da", async () => {
    const welt = { data: { stammdaten: { mitarbeiter: [{ name: "Max Muster" }, { name: "Eva Beispiel" }] } } }, lies = async (s) => (/^(?:Frag|Beende die Unterkunft von) (?:Max Muster|Eva Beispiel)(?: nach ihrer Verfügbarkeit)?$/u.test(s) ? gut() : karte("Es fehlt ein Name."));
    expect((await fehltKnoepfe({ titel: "T", fehlt: ["person"] }, "Frag eine Person nach ihrer Verfügbarkeit.", { lies, welt, jetzt })).map((x) => x.frage)).toEqual(["Frag Max Muster nach ihrer Verfügbarkeit", "Frag Eva Beispiel nach ihrer Verfügbarkeit"]);
    expect((await fehltKnoepfe(karte("Wily braucht die Person und den Tag."), "Beende die Unterkunft einer Person.", { lies, welt, jetzt })).map((x) => x.frage)[0]).toBe("Beende die Unterkunft von Max Muster");
  });
  it("steht die Person schon auf der Karte, wird nach dem Tag gefragt, auch wenn der Satz der Karte beide nennt", async () => {
    const b = karte("Wily braucht die Person und den Tag.", [["Person", "Max Muster"], ["Auszug am", "fehlt"]]);
    expect((await fehltKnoepfe(b, "Beende die Unterkunft von Max Muster", { jetzt, lies: async (s) => (/heute|morgen/u.test(s) ? gut() : b) })).map((x) => x.text)).toEqual(["Heute", "Morgen"]);
  });
  it("die getippte Antwort gehört auf die Karte ; Frage, Auftrag, Notfall, Ja und Nein nie", () => {
    const x = { stand: "offen", befehl: karte("Wily braucht, wofür der Nachtrag ist, und den Betrag.") };
    for (const q of ["zusätzliche nachtschicht 1200 euro", "erste hilfe", "linus tannreich", "10 helme bis 12.1."]) expect(istAngabe(q, x), q).toBe(true);
    for (const q of ["ja", "nein", "danke", "stopp", "mach das rückgängig", "lies mir das vor", "wie viele leute arbeiten morgen", "wer ist krank?", "mein kollege blutet am kopf", "nein, am freitag"]) expect(istAngabe(q, x), q).toBe(false);
    expect(istAngabe("plane alba ein", x, { ordre: () => true })).toBe(false); expect(istAngabe("erste hilfe", { ...x, stand: "lauf" })).toBe(false); expect(istAngabe("erste hilfe", { stand: "offen", befehl: gut() })).toBe(false);
    expect(istAngabe("erste hilfe", { stand: "offen", befehl: karte("Diese Person ist in dieser Zeit abwesend.") })).toBe(false);
  });
  it("die Antwort wird vorher gelesen : das Datum behält seinen Punkt, eine nackte Zahl wird ein Betrag, und ohne Fortschritt bleibt alles", async () => {
    const b = karte("Wily braucht den Betrag und den Beginn.", [["Neuer Stundensatz", "fehlt"], ["Gilt ab", "fehlt"]]), mit = (z) => ({ ...gut(), entwurf: { zeilen: z } });
    expect(await angabeSatz("17,50 ab januar", b, "Trag den Stundensatz von Max ein", { lies: async (s) => (/^Trag den Stundensatz von Max ein 17,50 € ab januar$/u.test(s) ? mit([["Neuer Stundensatz", "17,50 €"], ["Gilt ab", "01.01.2027"]]) : b) })).toBe("Trag den Stundensatz von Max ein 17,50 € ab januar");
    const c = karte("Wily braucht das Material und einen Tag.", [["Gebraucht", "fehlt"]]);
    expect(await angabeSatz("10 helme bis 12.1.", c, "Lege den Bedarf für Hanau an.", { lies: async (s) => (s.endsWith("12.1.") && s.includes(": ") ? mit([["Gebraucht", "10 helme"]]) : c) })).toBe("Lege den Bedarf für Hanau an: 10 helme bis 12.1.");
    expect(await angabeSatz("wetter in kassel", b, "Trag den Stundensatz von Max ein", { lies: async () => b })).toBe(null);
  });
  it("« Welche Woche? » : diese, letzte, nächste", async () => {
    const b = karte("Welche Woche? Zum Beispiel: KW 52"), lies = async (x) => (/KW 5[1-3]$/u.test(x) ? gut() : b); expect((await fehltKnoepfe(b, "Ordne den Scan der Baustelle Testdorf BÜ zu", { lies, jetzt })).map((x) => x.text)).toEqual(["Diese Woche, KW 52", "Letzte Woche, KW 51", "Nächste Woche, KW 53"]);
  });
  it("der getippte Wert gehört auf die Karte, die gefragt hat", async () => {
    const b = karte("Für welche Baustelle?"), lies = async (x) => (/ in Musterstadt Gbf$/u.test(x) ? gut() : karte("Für welche Baustelle?")), welt = { data: { weeks: [{ blocks: [{ titles: ["Musterstadt Gbf"] }] }] } };
    expect(await wertAufKarte(b, "Fordere die Unterschrift des Kunden an", "Musterstadt Gbf", { lies, welt })).toBe("Fordere die Unterschrift des Kunden an in Musterstadt Gbf");
    expect(await wertAufKarte(b, "Fordere die Unterschrift des Kunden an", "Nirgendwo", { lies, welt })).toBe(null);
    expect(await wertAufKarte({ ...b, wahl: [{ text: "Morgen", frage: "Plane Enno morgen ein" }] }, "Plane Enno ein", "morgen", { lies })).toBe("Plane Enno morgen ein");
    for (const q of ["KW 52", "Musterstadt Gbf", "am Freitag", "300 Euro"]) expect(istWert(q), q).toBe(true); for (const q of ["Wer fehlt heute?", "nein", "danke", "zeig mir den Plan", "ja"]) expect(istWert(q), q).toBe(false);
  });
  it("eine fertige Karte : « KW 52 » meint sie, nie eine ältere Frage", async () => {
    const fertig = (kw) => ({ titel: "Scan zuordnen", auftrag: { id: "x" }, entwurf: { zeilen: [["Zeitraum", kw === 52 ? "21.12.2026 bis 27.12.2026" : `KW-${kw}`]] } }), lies = async (x) => fertig(Number((/KW (\d+)$/u.exec(x) || [])[1] || 52)), satz = "Ordne einen Scan der Baustelle Musterstadt Gbf zu", taub = async () => fertig(52);
    expect(await wertAufKarte(fertig(52), satz, "KW 52", { lies })).toBe(`${satz} in KW 52`); expect(await wertAufKarte(fertig(52), satz, "KW 51", { lies })).toBe(`${satz} in KW 51`);
    expect(await wertAufKarte(fertig(52), satz, "KW 51", { lies: taub })).toBe(null); expect(await wertAufKarte(fertig(52), satz, "Enno Sandmark", { lies })).toBe(null); expect(await wertAufKarte(fertig(52), satz, "wetter morgen", { lies })).toBe(null);
  });
  it("ein Tag oder Monat macht dieselbe Karte neu, auch wenn sie noch etwas aufhält ; der Wert steht vor dem letzten Wort", async () => {
    const lohn = (m) => ({ titel: "Lohn freigeben", blockiert: true, auftrag: null, entwurf: { zeilen: [["Monat", m]] }, pruefungen: [{ art: "halt", stand: "verweigert", text: "Nicht freigegeben. Gesa Platzhalter: Schicht ohne Stundensatz (16×)" }] });
    const lies = async (s) => (/frei$/u.test(s) ? lohn(/dezember/iu.test(s) ? "Dezember 2026" : "November 2026") : null);
    expect(await wertAufKarte(lohn("November 2026"), "Gib den Lohn von Gesa Platzhalter frei", "dezember", { lies })).toMatch(/dezember frei$/u);
    expect(await wertAufKarte(lohn("November 2026"), "Gib den Lohn von Gesa Platzhalter frei", "blau", { lies })).toBe(null);
  });
});
describe("eine neue Frage füllt nie die offene Karte (S1 25.12)", () => {
  it.each(["azk linus stand jetz", "morgen ich arbeit oder frei", "mein urlaub januar ist ja oder nein", "resturlaub cleo", "pause wird abgezogen auch wenn ich keine mache oder wie", "hat linus noch urlaub"])("%s", (q) => expect(istWert(q)).toBe(false));
  it.each(["am Freitag", "KW 52", "Musterstadt", "300 Euro", "weil Linus krank war", "doppelt gezählt"])("%s bleibt ein Wert", (q) => expect(istWert(q)).toBe(true));
  it("ein anderer Name gehört nicht auf die Karte von Bruno, ein Grund mit Namen schon", async () => {
    const b = karte("Dafür braucht es einen Grund. Was stimmt nicht?", [["Person", "Bruno Probst-Probe"]]), welt = { data: { stammdaten: { mitarbeiter: [{ id: "1", name: "Bruno Probst-Probe" }, { id: "2", name: "Linus Tannreich" }] } } }, lies = async () => gut();
    expect(await wertAufKarte(b, "azk bruno minus 16", "linus minus 4", { lies, welt })).toBe(null);
    expect(await wertAufKarte(b, "azk bruno minus 16", "weil Linus krank war", { lies, welt })).toMatch(/weil Linus krank war/u);
  });
});
