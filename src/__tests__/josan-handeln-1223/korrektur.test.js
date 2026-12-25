// JOSAN HANDELN 13 (24.12.2026) — « nein, am Freitag » et plusieurs ordres dans une phrase. Noms inventés.
import { describe, it, expect } from "vitest"; import { korrigiert, teileOrdre, teileOrdnen } from "../../modules/assistent/korrektur1224.js";
const welt = { data: { stammdaten: { mitarbeiter: [{ id: "1", name: "Max Muster" }, { id: "2", name: "Timo Beispiel" }, { id: "3", name: "Dario Beispiel" }] }, weeks: [{ tag: "KW02", monday: "2027-01-11", blocks: [{ titles: ["Hanau"] }, { titles: ["Fulda"] }] }] } };
const auf = (text, frage = "") => ({ text, stand: "offen", befehl: { blockiert: !!frage, pruefungen: frage ? [{ text: frage }] : [] } }); const k = (alt, q, frage) => { const r = korrigiert(q, auf(alt, frage), { welt }); return r && (r.nein ? "NEIN" : r.satz); };

describe("la correction d'un ordre qui attend son « Ja »", () => {
  it.each([
    ["Bestätige meine Schicht am Montag", "nein, am Freitag", "Bestätige meine Schicht am Freitag"],
    ["Melde mich für morgen krank", "Nein, am Freitag.", "Melde mich am Freitag krank"],
    ["Schreib der Disposition, dass ich am Montag nicht komme", "nein, morgen", "Schreib der Disposition, dass ich morgen nicht komme"],
    ["Beantrage Urlaub vom 11.01.2027 bis 15.01.2027", "nein, bis 16.01.2027", "Beantrage Urlaub vom 11.01.2027 bis 16.01.2027"],
    ["Beantrage Urlaub vom 11. bis 15. Januar", "ich meinte vom 18. bis 22. Januar", "Beantrage Urlaub vom 18.01. bis 22.01."],
    ["Weise Max Muster eine Aufgabe zu: Lager zählen", "nein, Timo Beispiel", "Weise Timo Beispiel eine Aufgabe zu: Lager zählen"],
    ["Erinnere Max am Montag: Schlüssel abgeben", "nicht am Montag, sondern am Freitag", "Erinnere Max am Freitag: Schlüssel abgeben"],
    ["Schick dem Team in Hanau eine Nachricht: Treffpunkt 7 Uhr", "nein, in Fulda", "Schick dem Team in Fulda eine Nachricht: Treffpunkt 7 Uhr"],
    ["Melde meine Ist-Zeiten für heute: 7:00 bis 15:00", "nein, 7:00 bis 16:30", "Melde meine Ist-Zeiten für heute: 7:00 bis 16:30"],
    ["Ich brauche einen Vorschuss von 200 Euro", "lieber 300 Euro", "Ich brauche einen Vorschuss von 300 Euro"],
    ["Plane die Woche KW 2", "nein, KW 3", "Plane die Woche KW 3"], ["Verschieb den Termin auf Montag um 8 Uhr", "nein, um 9 Uhr", "Verschieb den Termin auf Montag um 9 Uhr"],
    ["Schick Max Muster eine Nachricht: Komm um 7", "nein, schreib: Komm um 8", "Schick Max Muster eine Nachricht: Komm um 8"],
    ["Weise der Verwaltung eine Aufgabe zu: Schlüssel prüfen, bis Montag", "nein, bis Dienstag", "Weise der Verwaltung eine Aufgabe zu: Schlüssel prüfen, bis Dienstag"],
    ["Aufgabe an Max Muster bis Freitag: Lager", "nein, Montag", "Aufgabe an Max Muster bis Montag: Lager"],
  ])("%s · %s", (alt, q, soll) => { expect(k(alt, q)).toBe(soll); });
  it("un blessé, la fin du travail ou une phrase sur Wily n'est jamais le motif d'une carte ; une vraie raison le reste", () => {
    const T = "Ich möchte die Schicht am Montag mit Timo Beispiel tauschen", W = "Warum möchtest du tauschen? …"; for (const q of ["hab strom schlag gekriegt", "Kollege ist gestürzt", "du verstehst mich nicht", "feierabend"]) expect(k(T, q, W)).toBe(null);
    for (const q of ["hatte gestern einen Unfall", "mein Kind ist krank"]) expect(k(T, q, W)).toContain(`, weil ${q}`); expect(k("Melde eine Abweichung in Hanau", "Kollege ist gestürzt", "Was ist passiert? …")).toBe("Melde eine Abweichung in Hanau: Kollege ist gestürzt");
  });
  it("une question n'est jamais la réponse à la question d'une carte", () => {
    for (const q of ["wie viele stunden hatte ich letzte woche", "wo schlafe ich heute", "schreib Max: ich komme", "Muss ich morgen arbeiten"]) expect(k("Meine Stunden vom Montag stimmen nicht", q, "Was stimmt nicht? Zum Beispiel …")).toBe(null);
    expect(k("Meine Stunden vom Montag stimmen nicht", "ich war bis 18 Uhr da", "Was stimmt nicht? Zum Beispiel …")).toBeTruthy(); expect(k("Melde eine Abweichung in Hanau", "Das Tor war zu", "Was ist passiert? …")).toBe("Melde eine Abweichung in Hanau: Das Tor war zu");
  });
  it("la réponse à la question de la carte complète l'ordre", () => {
    expect(k("Ich brauche einen Vorschuss", "200 Euro", "Wie viel brauchst du? Zum Beispiel …")).toBe("Ich brauche einen Vorschuss 200 Euro"); expect(k("Ich möchte die Schicht am Montag tauschen", "Timo Beispiel", "Mit wem möchtest du tauschen? …")).toBe("Ich möchte die Schicht am Montag tauschen mit Timo Beispiel");
    expect(k("Ich möchte die Schicht am Montag mit Timo Beispiel tauschen", "ich habe einen Arzttermin", "Warum möchtest du tauschen? …")).toBe("Ich möchte die Schicht am Montag mit Timo Beispiel tauschen, weil ich habe einen Arzttermin"); expect(k("Melde eine Abweichung in Hanau", "Die Absperrung fehlt", "Was ist passiert? …")).toBe("Melde eine Abweichung in Hanau: Die Absperrung fehlt");
    expect(k("Melde meine Ist-Zeiten für heute", "7 bis 15:30", "Von wann bis wann hast du gearbeitet? …")).toBe("Melde meine Ist-Zeiten für heute: 7 bis 15:30"); expect(k("Beantrage Urlaub", "vom 11.01. bis 15.01.", "Von wann bis wann? …")).toBe("Beantrage Urlaub vom 11.01. bis 15.01.");
  });
  it("« Und Dario Beispiel auch » : le même ordre, avec cette personne en plus (A5, 24.12.)", () => {
    expect(k("Setz Timo Beispiel morgen in das Auto von Max Muster", "Und Dario Beispiel auch")).toBe("Setz Timo Beispiel und Dario Beispiel morgen in das Auto von Max Muster"); expect(k("Setz Timo Beispiel morgen in das Auto von Max Muster", "Dario Beispiel auch")).toBe("Setz Timo Beispiel und Dario Beispiel morgen in das Auto von Max Muster");
    expect(k("Setz Timo Beispiel morgen in das Auto von Max Muster", "Und Timo Beispiel auch")).toBe(null); expect(k("Setz Timo Beispiel morgen in das Auto von Max Muster", "Und was ist mit Hanau")).toBe(null);
  });
  it("« nein, lass das » referme ; une autre phrase, une question, un ordre déjà fait : rien", () => {
    expect(k("Melde mich krank", "nein, lass das")).toBe("NEIN"); for (const q of ["am Freitag", "nein, das ist alles ganz anders gemeint", "Wer arbeitet am Freitag?", "Nein, wer ist am Freitag da?", "Zeig mir den Plan"]) expect(k("Bestätige meine Schicht am Montag", q)).toBe(null);
    expect(korrigiert("nein, am Freitag", { ...auf("Bestätige meine Schicht am Montag"), stand: "lauf" }, { welt })).toBe(null); expect(k("Bestätige meine Schicht am Freitag", "nein, am Freitag")).toBe(null);
  });
});
describe("plusieurs ordres dans une phrase", () => {
  const ordre = (s) => /^(?:bitte )?(?:melde|schick|schreib|erinnere|bestätige|öffne|weise|beantrage)\b/iu.test(s);
  it.each([
    ["Melde mich krank und schreib der Disposition: Ich bin krank", ["Melde mich krank", "schreib der Disposition: Ich bin krank"]],
    ["Bestätige meine Schicht, dann öffne den Plan.", ["Bestätige meine Schicht", "öffne den Plan."]],
    ["Schick Max eine Nachricht: Komm um 8. Dann erinnere ihn am Freitag: Schlüssel", ["Schick Max eine Nachricht: Komm um 8", "erinnere Max Muster am Freitag: Schlüssel"]],
    ["Bestätige meine Schicht. Öffne den Plan und schick Max eine Nachricht: Bis gleich", ["Bestätige meine Schicht", "Öffne den Plan", "schick Max eine Nachricht: Bis gleich"]],
  ])("%s", (q, soll) => { expect(teileOrdre(q, ordre, welt)).toEqual(soll); });
  it("un écran à ouvrir ne passe jamais après un ordre qui attend son « Ja »", () => {
    expect(teileOrdnen(["Melde mich krank", "öffne den Plan"])).toEqual({ l: ["öffne den Plan", "Melde mich krank"], bleib: true }); for (const l of [["Öffne den Plan", "zeig mir die Woche"], ["Melde mich krank", "bestätige meine Schicht"]]) expect(teileOrdnen(l)).toEqual({ l, bleib: false });
  });
  it("un seul ordre reste entier", () => { for (const q of ["Schick Max und Timo eine Nachricht: Hallo", "Schick Max eine Nachricht: Hol den Schlüssel und schick mir ein Foto", "Bestätige meine Schicht am Montag und am Dienstag", "Beantrage Urlaub vom 11. Januar bis 15. Januar", "Kannst du mich krank melden und den Plan öffnen?"]) expect(teileOrdre(q, ordre, welt)).toBe(null); });
});
it("A5 25.12 : « ich bin krank », dann « bis freitag » : derselbe Auftrag, genauer ; ein ganzer Satz bleibt etwas Neues", () => {
  const x = { text: "ich bin krank", stand: "offen", befehl: { auftrag: { schritte: [{}] }, blockiert: false, pruefungen: [] } }, r = (q) => (korrigiert(q, x, { welt }) || {}).satz || null;
  expect(r("bis freitag")).toBe("ich bin krank bis freitag"); expect(r("bis ende der woche")).toBe("ich bin krank bis Sonntag");
  const y = (text, q) => (korrigiert(q, { ...x, text }, { welt }) || {}).satz || null; expect(y("Trag Max Muster krank ein, heute", "bis sonntag")).toBe("Trag Max Muster krank ein, von heute bis sonntag"); expect(y("Ich möchte Urlaub bis 06.01.2027", "ab montag")).toBe("Ich möchte Urlaub von montag bis 06.01.2027"); expect(r("ab morgen")).toBe("ich bin krank ab morgen"); expect(r("um 7 fahren wir los mit dem Bus")).toBe(null); expect(r("erste hilfe")).toBe(null);
});
