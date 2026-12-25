// MA-1 25.12.2026 : die Wache vor dem trainierten Leser (Befunde von Z0). Namen erfunden.
import { describe, it, expect } from "vitest"; import { passt, istFrage, verliertFilter, zweiFragen, verlangt } from "../../modules/assistent/trainiertWache1225.js"; import { marken } from "../../lib/assistent/trainiert/marken1225.js";
const A = (id, satz, roh, mehr = {}) => passt({ id, satz, art: "auftrag", ...mehr }, roh);
describe("die Wache", () => {
  it("was eine Frage ist", () => {
    for (const s of ["mitfahrn bei wem heid", "app sprache umstellen wie", "Wie viele sind im Team", "hot de Kunde die Zeite schun bestätigt", "bis wann vertrag von elif", "ist noch was zum gegenprüfen da", "stimmt das?"]) expect(istFrage(s), s).toBe(true);
    for (const s of ["kannst du dem Piet absagen?", "schreib dem team wann es losgeht am montag früh", "stell Dario uff Rumänisch um", "will urlaub von elf januar bis fünfzehn", "piet raus dario rein"]) expect(istFrage(s), s).toBe(false);
  });
  it("eine Frage öffnet nie eine Karte ; eine Frage bleibt eine Frage", () => { expect(A("ma_fahrt_ja", "Ich fahre mit", "mitfahrn bei wem heid")).toBe("nein"); expect(passt({ id: "ma-f8", satz: "Wer fährt mit mir?", art: "frage" }, "mitfahrn bei wem heid")).toBe("ja"); });
  it("ohne ihr Wort ist eine Karte nur ein Knopf", () => {
    expect(A("g:uebersetzen", "Übersetze für Dario Beispiel: …", "stell Dario uff Rumänisch um")).toBe("nein"); expect(A("g:po_kann_nicht", "Such einen Ersatz für Romy am Freitag", "romy steht freitag nicht zur verfügung")).toBe("knopf");
    expect(A("g:aufgabe", "Weise eine Aufgabe zu", "Bitte richte eine neue Rolle „Praktikant“ ein")).toBe("knopf"); expect(A("g:po_kann_nicht", "Such einen Ersatz für Romy am Freitag", "romy fällt freitag aus, such wen")).toBe("ja"); expect(A("nachricht-senden", "Schreib Piet: …", "sag dem piet er soll kommen")).toBe("ja");
  });
  it("zwei Bitten : die Karte für eine gilt nie allein", () => { expect(A("g:uk_adresse", "Schick Alba die Adresse", "alba kommt erst neun uhr abends, sag pension bescheid und ihr schick die adresse")).toBe("knopf"); expect(A("g:uk_adresse", "Schick Alba die Adresse", "schick der alba die adresse")).toBe("ja"); });
  it("das Gegenteil ist nicht einmal ein Knopf", () => {
    for (const [satz, roh] of [["Genehmige die Fahrzeuganfrage von Piet Entwurf", "piet wollte einen wagen gibts nicht ablehnen"], ["Fordere das Tankgeld von Arvid Brachfeld zurück", "das spritgeld von arvid ist zurück bar in der kasse"], ["Storniere den Urlaub von Ida Fantasius", "nimm ida den kasten 1 weg sie hat urlaub"], ["Leg am Montag in Testdorf BÜ eine neue Schicht an", "der kunde zahlt in testdorf am montag nur noch einen si"], ["Gib die Ist-Zeiten Silvester frei", "hot de Kunde die Zeite fer Silvester schun bestätigt"]]) expect(A("g:x", satz, roh), roh).toBe("nein");
    expect(A("g:urlaub_weg", "Storniere den Urlaub von Ida Fantasius", "streich der ida den urlaub")).toBe("ja"); expect(A("g:fm_anfrage", "Genehmige die Fahrzeuganfrage von Piet Entwurf", "piet kann den wagen haben")).toBe("ja");
  });
  it("gesprochene Tage ohne Punkte gehen nicht verloren", () => { expect(marken("urlaub von elf januar bis fünfzehn", {}, "urlaub von 11 januar bis 15").z).toBe("vom 11. Januar bis 15. Januar"); expect(marken("x", {}, "urlaub 11 bis 15 januar").z).toMatch(/11\. Januar bis 15\. Januar/); expect(marken("x", {}, "am 5 januar um 7 uhr").z).toBe("am 5. Januar"); });
  it("das Wort, das filtert, darf nicht verloren gehen", () => {
    for (const [l, roh] of [["Wie viele Stunden habe ich in diesem Monat?", "Wie viele Nachtstunden habe ich?"], ["Welche Telefonnummer hat eine Person?", "Bei wem fehlt die Telefonnummer?"], ["Welche Abweichungen sind offen?", "Wie viele Abweichungen sind geschlossen?"], ["Wer war heute angemeldet?", "Wer war noch nie angemeldet?"], ["Wie viele Mitarbeiter haben wir?", "Wie viele arbeiten in Teilzeit?"]]) expect(verliertFilter(l, roh), roh).toBe(true);
    for (const [l, roh] of [["Welche Mitarbeiter haben keine Telefonnummer?", "Bei wem fehlt die Telefonnummer?"], ["Wie viele Nächte habe ich in diesem Monat?", "Wie viele Nachtschichten habe ich?"], ["Welcher Kunde bringt am meisten Umsatz?", "wer bringt uns den meisten umsatz"]]) expect(verliertFilter(l, roh), roh).toBe(false);
  });
  it("Z0, 25.12. mittags : was mit dem Leser verloren ging", () => {
    for (const s of ["kann de Arvid SA mache odder nur SI", "Kann der Dario Samstag?", "darf Romy den Wagen fahren"]) expect(istFrage(s), s).toBe(true);
    for (const s of ["Können wir den Arvid am Samstag einplanen", "kann ich am Freitag frei haben", "kann jemand die Alba krank eintragen", "kann man den Piet rausnehmen"]) expect(istFrage(s), s).toBe(false);
    expect(A("ma_psa", "Ich habe meine PSA bekommen", "helm und schuhe habe ich bekommen")).toBe("knopf"); expect(A("ma_psa", "Ich habe meine PSA bekommen", "ich hab meine psa bekommen")).toBe("ja");
    expect(A("ma_tausch", "Ich möchte die Schicht mit Bruno tauschen", "den tausch von bruno nehm ich an")).toBe("nein"); expect(A("ma_tausch", "Ich möchte die Schicht mit Bruno tauschen", "ich will mit bruno tauschen")).toBe("ja");
    expect(A("g:uk_neu", "Leg eine neue Unterkunft an", "haus testblick hat jetzt fünf betten")).toBe("nein");
    expect(A("g:po_ersatz", "Such einen Ersatz für Alba", "alba krank eintragen heute und suche wer kann für sie")).toBe("knopf"); expect(A("g:antrag_entscheiden", "Genehmige den Urlaub", "genehmig em Piet da Urlaub ond schreib em glei an Gruß")).toBe("knopf");
    const F = (id, roh) => passt({ id, satz: "x?", art: "frage" }, roh);
    expect(F("ma-f19", "wann hab ich das nächste mal urlaub")).toBe("nein"); expect(F("ma-f19", "wann hab ich das nächste mal frei")).toBe("ja"); expect(F("ma-f1", "was steht heute an")).toBe("nein"); expect(F("sys-f7", "wer is allet admin bei uns")).toBe("nein"); expect(F("sys-f7", "wer sieht die löhne")).toBe("ja");
    expect(zweiFragen("umsatz november und was hat er gekostet")).toBe(true); expect(zweiFragen("und was hat er gekostet")).toBe(false);
  });
});
describe("was löscht, absagt, sperrt oder schließt, steht nur da, wenn der Satz es verlangt (Z0, 25.12)", () => {
  const V = (titel, roh) => verlangt({ titel, art: "auftrag" }, roh);
  it.each([["Konto löschen", "wolf ist raus und konto dicht machen"], ["Konto löschen", "konto vom wolf dicht machen"], ["Konto löschen", "mach das konto vom wolf neu"], ["Wieder gesund", "piet is krank bis freitag"], ["Antrag stornieren", "wie viel urlaub steht dem piet zu"], ["Tankbeleg löschen", "schick mir den tankbeleg vom kombi"], ["Büro-Monat öffnen", "lass den dezember neu durchlaufen"], ["Abweichung schließen", "der mangel in modellingen, wer kümmert sich"], ["Zugang sperren oder öffnen", "gib piet ein neues passwort"], ["Vorschuss ablehnen", "wie hoch ist der vorschuss von piet"]])("%s · %s", (t, s, ja = false) => expect(V(t, s)).toBe(ja));
  it.each([["Konto löschen", "lösch das konto vom wolf"], ["Wieder gesund", "piet ist wieder gesund"], ["Schicht absagen", "testdorf fällt morgen aus"], ["Antrag stornieren", "piet braucht den urlaub doch nicht"], ["Abweichung schließen", "der mangel ist behoben"], ["Fahrzeug sperren", "bus 5 ist kaputt"], ["Vorschuss ablehnen", "nein, piet kriegt keinen vorschuss"], ["Nachricht senden", "sag piet bescheid"]])("%s bleibt : %s", (t, s) => expect(V(t, s)).toBe(true));
});
