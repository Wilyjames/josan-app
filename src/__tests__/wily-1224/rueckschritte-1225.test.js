// S1, 25.12.2026 — in der gebauten App gemessen : Fragen, die an den falschen Leser gingen, wie ein Auftrag klangen oder das Fahrzeug von eben bekamen. Alle Namen erfunden.
import { describe, it, expect } from "vitest";
import { nachfrageLesen } from "../../lib/assistent/wissen/fragen/relance1224.js";
import { freieFrage, istFreieFrage } from "../../lib/assistent/freieSaetze1225.js";
import { istAenderungsauftrag } from "../../lib/assistent/auftragOffen1224.js";
import { andereWoche } from "../../modules/planspielFassung/josan/frage.js";

const G = { stand: { id: "fz-f6", fahrzeug: "bus 6" }, kopf: "x", zeilen: [] }, W = { personen: ["Max Muster"], baustellen: ["Musterstadt Gbf"], kunden: ["Kunde Eins"] };
const id = (s, p) => (/^⇢(\S+)/.exec(freieFrage(s, W, p, true) || "") || [])[1] || null;
describe("das Fahrzeug von eben", () => {
  it("« der TÜV » ist nicht « er » ; ein genanntes Fahrzeug und eine Frage nach allen gehen vor", () => {
    for (const s of ["Bei welchen Fahrzeugen läuft der TÜV bis Ende Februar ab", "bus 5 wann kommt der endlich ausser werkstatt", "Wann läuft der TÜV ab"]) expect(nachfrageLesen(s, G), s).toBeNull();
  });
  it("« Wann muss er zum TÜV? » meint weiter den Bus", () => { expect(nachfrageLesen("Wann muss er zum TÜV", G).satz).toContain("Bus 6"); expect(nachfrageLesen("wann kommt der aus der werkstatt", G).satz).toContain("Bus 6"); });
});
import { zweiFragen } from "../../lib/assistent/zweiFragen1225.js";
it("« Welche Rolle und welche Rechte hat … » ist eine Frage", () => { expect(zweiFragen("Welche Rolle und welche Rechte hat das Konto von Max Muster?")).toBeNull(); expect(zweiFragen("Wer arbeitet morgen und welche Autos sind frei?")).toHaveLength(2); });
describe("der richtige Leser", () => {
  it.each([["Welches Haus ist am teuersten?", "unterkunft", "unt-f10"], ["Wie viele LN sind ungeprüft im Speicher?", "master", "ln-f7"], ["Wer hat den LN noch nicht abgegeben?", "teamleiter", "ln-f1"], ["Welche PSA-Bestellung ist offen?", "verwaltung", "pers-f7"], ["Welche Abwesenheit ist unbezahlt?", "lohn", "pers-f20"],
    ["Reicht das Material für nächste Woche?", "material", "mat-f3"], ["Was muss ich heute entscheiden?", "chefin", "koo-f4"], ["Wie viele Einsätze haben wir heute?", "einsatzleiter", "plan-f13"], ["mahnung raus an kunde eins wann war das letzte mal", "lnb", "wi-f30"]])("%s", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("eine Frage ist kein Auftrag", () => { for (const s of ["stunden musterstadt sind wir da noch im soll", "nummer von der letzten rechnung die raus ist"]) { expect(istFreieFrage(s), s).toBe(true); expect(istAenderungsauftrag(s), s).toBe(false); } expect(istAenderungsauftrag("Setz die Soll-Stunden auf 1200")).toBe(true); });
  it("« nächste Woche krank » rechnet nicht diese Woche", () => { expect(andereWoche("enno Was wäre, wenn Enno nächste Woche krank ist?")).toBe(true); });
});
describe("das Wort der Person führt zur bekannten Frage (S1, 25.12.)", () => {
  it.each([["Wie hoch ist die Bedarfsdeckung?", "chefin", "plan-f26"], ["Wie viele Warnungen gibt es?", "einsatzleiter", "plan-f31"], ["Was kann den Plan noch scheitern lassen?", "chefin", "plan-f31"], ["Welche Sofortmaßnahmen laufen?", "qm", "qm-f12"],
    ["Wie viel ist abgerufen?", "projektmanager", "pro-f3"], ["Wie hoch ist der Grundlohn von Max Muster?", "lohn", "lohn-f30"], ["Wie heißt die E-Mail von Max Muster?", "master", "pers-f11"], ["Wer hat sich nicht verfügbar gemeldet?", "verwaltung", "plan-f8"],
    ["Wie viele aktive Mitarbeiter hatten wir im Dezember?", "statistiker", "plan-f1"], ["Ist der Nachtzuschlag auf der Rechnung mit drauf?", "lnb", "koo-f7"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("ein Auftrag bleibt ein Auftrag", () => { for (const s of ["Trag Max Muster für morgen als nicht verfügbar ein", "Schick Max Muster eine Mail"]) expect(istFreieFrage(s), s).toBe(false); });
});
import { notfallStufe } from "../../modules/assistent/notfall1225.js"; import { zweiBitten } from "../../modules/assistent/voll1224/zweiAuftraege1225.js";
describe("in der App gemessen, 25.12. früh", () => {
  it("« zehn Stunden » ist kein Zeh", () => { expect(notfallStufe("Ich überlege gerade, ob Max und Eva diese Woche schon über die zehn Stunden am Tag gekommen sind")).toBe(0); expect(notfallStufe("Max hat sich den Zeh gebrochen")).toBe(2); expect(notfallStufe("mir ist was auf die Zehen gefallen")).toBe(2); });
  it("« ab Montag … im Kopf » und « Ausfälle » sind kein Unfall", () => {
    for (const s of ["gib Max ein Bett in Haus Muster ab Montag, er steht hier mit Koffer im Kopf", "Was ist heute, Donnerstag, 24.12.2026, wichtig? Übersicht der dringenden Punkte (Ausfälle, Lücken, Fristen, Freigaben).", "Welche Probleme gibt es für morgen, Freitag, 25.12.2026? Übersicht zu Lücken, Doppelbelegungen und Ausfällen."]) expect(notfallStufe(s), s).toBe(0);
    for (const s of ["finger ab bei der säge", "mein finger ist ab", "Max ist vom Gerüst gefallen, die Schicht muss ausfallen", "ausgerutscht und kopf auf"]) expect(notfallStufe(s), s).toBeGreaterThan(0);
  });
  it("Kunde und Risiko", () => { expect(id("Für welchen Kunden arbeiten wir morgen?", "chefin")).not.toBe("plan-f44"); expect(id("Welche Baustellen haben ein Risiko?", "chefin")).toBe("plan-f31"); });
  it("ein Nachsatz, eine Bemerkung und zwei Namen sind keine zweite Bitte", () => {
    const welt = { data: { stammdaten: { mitarbeiter: [{ id: "a", name: "Enno Sandmark" }, { id: "b", name: "Cleo Musterfeld" }] }, weeks: [{ monday: "2026-12-27T23:00:00Z", blocks: [{ titles: ["Testdorf BÜ"], days: [], pers: [] }] }] } }, o = { welt, jetzt: new Date("2026-12-25T06:00:00Z"), kontext: { drole: "chefin" }, ordre: () => true, kennt: () => true };
    for (const s of ["pack enno und cleo dienstag nach beispielhausen, früh", "sollstunden übung zwei hoch auf 1200 und schreib dazu mit kunde abgesprochen", "Wann war die letzte Kontrolle auf Übungstal Tunnel und wie ist sie ausgegangen?", "gibts zum lieferanten von de warnleuchten schon reklamationen und wie viele", "Welcher Kunde hat die höchste Summe offener Rechnungen, und wie hoch ist sie?", "wat für LNs hammer der InfraGo letzte Woche jeschickt, un sind die all zurückjekommen", "hat sich heut schon wer krank gemeldet und is das im plan raus", "bagger, der gemietete, auf welches projekt läuft der und was kostet der am tag"]) expect(zweiBitten(s, o), s).toBeNull();
    expect(zweiBitten("trag enno krank ein und cleo soll am montag nach testdorf", o)).toHaveLength(2);
  });
});
import { datumZahlen, tagLesen } from "../../modules/assistent/handelnBueroHilfe.js";
it("« Silvester » ist ein Tag, « Silvesterparty » und der Text nach dem Doppelpunkt nicht", () => {
  expect(datumZahlen("Stell die Abfahrten in Testdorf auf 20:30 Uhr, Silvester")).toMatch(/31\.12\.$/u); expect(tagLesen("31.12.", new Date("2026-12-25T06:00:00Z"))).toBe("2026-12-31");
  for (const s of ["Räum nach der Silvesterparty auf", "Schick Max Muster eine Nachricht: Komm Silvester um 6"]) expect(datumZahlen(s)).toBe(s);
});
import { geglaettet } from "../../lib/assistent/freieSaetze1225.js";
it("das Jahr am Ende einer Zeitspanne gilt für beide Tage", () => {
  expect(geglaettet("Kosten vom 01.01. bis 24.12.2026")).toContain("01.01.2026 bis 24.12.2026"); expect(geglaettet("Kosten vom 20.12. bis 05.01.2027")).toContain("20.12.2026 bis 05.01.2027"); expect(geglaettet("vom 01.11. bis 30.11.")).toContain("01.11. bis 30.11.");
  expect(id("Wie viele Stunden sind noch geplant?", "statistiker")).toBe("wi-f35"); expect(id("Wie viele Stunden sind morgen noch geplant?", "statistiker")).toBeNull();
});
describe("Vergangenes, ein Kunde, der Eingang, eine Kostenart (S1, 25.12.)", () => {
  it.each([["Wer war am Montag in Musterstadt Gbf vor Ort?", "chefin", "plan-f1"], ["Stunden für Kunde Eins im November", "projektmanager", "wi-f6"], ["Wie lange dauert es, bis InfraGo zahlt?", "chefin", "wi-f36"], ["Welche LN wurden heute eingereicht?", "lnb", "ln-f7"],
    ["Wie hoch sind die Kosten der Verwaltung?", "chefin", "wi-f9"], ["Wie viele Rechnungen wurden storniert?", "chefin", "koo-f7"], ["Von wann sind die Zahlen?", "chefin", "koo-f7"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("« war am Montag » liest den vergangenen Tag", () => { expect(freieFrage("Wer war am Montag in Musterstadt Gbf vor Ort?", W, "chefin", true)).toMatch(/hat am Montag .* gearbeitet$/u); expect(id("Wer war am Montag krank?", "chefin")).not.toBe("plan-f1"); });
});
describe("die 44 Sätze daneben (Z0, 25.12.) : das Thema steht im Tun", () => {
  it.each([["Wer macht am Dienstag die Schicht in Musterstadt?", "einsatzleiter", "plan-f1"], ["Was läuft heute Nacht?", "einsatzleiter", "frei-f1"], ["Wer ist am Freitag nicht da?", "einsatzleiter", "plan-f8"], ["Zeig mir die Freien für Montag", "einsatzleiter", "plan-f2"],
    ["Wer hat am Montag noch Kapazität?", "einsatzleiter", "plan-f2"], ["Welche Baustelle ist am Freitag unterbesetzt?", "einsatzleiter", "plan-f6"], ["Wo klemmt es gerade?", "chefin", "plan-f31"], ["Ist am Montag alles startklar?", "chefin", "plan-f28"], ["Was können wir abrechnen?", "chefin", "ln-f12"],
    ["Von wem fehlt noch die Unterschrift bei A-9001?", "lnb", "ln-f9"], ["Wie lange braucht der Kunde im Schnitt zum Unterschreiben?", "lnb", "koo-f7"], ["Wer hat an den Rechten geschraubt?", "chefin", "sys-f8"], ["Wer ist unbefristet?", "verwaltung", "pers-f18"], ["Sind zwei im gleichen Auto eingeteilt?", "fuhrpark", "fg-f21"],
    ["Hat der Kunde die Uhrzeiten bestätigt?", "einsatzleiter", "koo-f7"], ["Was hast du heute auf Ansage geändert?", "master", "sm-f8"], ["Wie viele Stunden hat Projekt Übung Eins im Dezember?", "lnb", "pro-f3"], ["Wo ist Max Muster nächste Woche eingeplant?", "verwaltung", "plan-f1"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("andere Sätze mit denselben Wörtern bleiben bei ihrem Leser", () => {
    expect(id("Wo brennt das Licht?", "chefin")).not.toBe("plan-f31"); expect(id("Wer hat freie Betten für Montag?", "unterkunft")).not.toBe("plan-f2"); expect(id("Wer hat sich am Montag nicht vor Ort gemeldet?", "einsatzleiter")).not.toBe("plan-f8"); expect(id("Wie rechne ich Spesen ab?", "chefin")).not.toBe("ln-f12");
  });
  it("Tage als Wort, eine Verbesserung danach, und das Fürwort beim Vergleich", () => {
    expect(geglaettet("Trag mir am zweiten Januar Urlaub ein, nee am vierten")).toMatch(/4\. Januar/u); expect(geglaettet("am ersten Feiertag im Januar")).toContain("ersten Feiertag"); expect(geglaettet("Nimm Max am 28.12.2026 aus dem Plan, nein, am 29.12.2026")).not.toContain("28.12.");
    expect(geglaettet("Aktualisiere die Zahlen von Musterstadt und vergleiche sie dann mit Testdorf.")).toBe("Vergleiche Musterstadt mit Testdorf."); expect(geglaettet("Wer wär am Freitag noch frei")).toContain("Wer ist am Freitag"); expect(geglaettet("Was hat des Jahr gekostet")).toContain("dieses Jahr");
  });
});
it("ein Teil vom Gerät und eine Redensart rufen nicht 112, der Mensch daneben schon", () => {
  for (const q of ["Fuß vom Lichtmast ist gebrochen", "Der Arm vom Bagger ist abgebrochen", "Wir haben uns die Finger verbrannt mit dem Angebot"]) expect(!!notfallStufe(q), q).toBe(false);
  for (const q of ["Der Lichtmast hat mir den Fuß gebrochen", "Linus hat sich am Lichtmast den Arm gebrochen", "Ich hab mir die Finger verbrannt", "Mir ist der Fuß vom Lichtmast auf den Kopf gefallen", "Arm vom Kollegen gebrochen"]) expect(!!notfallStufe(q), q).toBe(true);
});
it("« Zeig mir die Woche » ist der Plan der Woche, « Wo finde ich die Akkus » bleibt das Lager", () => {
  for (const s of ["Zeig mir die Woche", "Was sagt die Woche?", "Wo finde ich die Woche?", "Wie sieht die nächste Woche aus?", "Zeig mir die Woche 52", "Überblick nächste Woche"]) expect(id(s, "chefin"), s).toBe("plan-f11");
  for (const s of ["Zeig mir die Woche von Max Muster", "Wo finde ich die Akkus?", "Wie sieht es nächste Woche mit Urlaub aus?"]) expect(id(s, "chefin"), s).not.toBe("plan-f11");
});
import { kartenLuecke } from "../../modules/assistent/voll1224/kartenWache.js";
describe("abgerechnet, abrechnen, Kontrollen und das Schwarze Brett (S1, 25.12.)", () => {
  it.each([["Ist die KW 49 für Testdorf schon abgerechnet?", "lnb", "ln-f12"], ["Welche Gutschriften gab es im Oktober, und wie viele?", "lnb", "koo-f7"], ["Gibt es einen Aushang?", "teamleiter", "koo-f7"], ["Sind die Zahlen von heute schon da?", "statistiker", "koo-f7"],
    ["Wie hoch ist die Zahlungsdauer im Durchschnitt?", "statistiker", "wi-f36"], ["Wer ist mehr als sechs Wochen krank?", "lohn", "pers-f32"], ["Welchen Stundensatz hat Max Muster?", "material", "lohn-f17"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("Ort, Tag und das Gegenteil bleiben bei ihrem Leser", () => {
    expect(id("Was wurde noch nicht abgerechnet?", "lnb")).not.toBe("ln-f12"); expect(freieFrage("Kann ich Musterstadt Gbf abrechnen?", W, "lnb") || "").not.toMatch(/^⇢ln-f12 Welche/u);
    expect(id("Auf welcher Baustelle war seit drei Wochen keine Kontrolle?", "qm")).not.toBe("koo-f7"); expect(id("Mir ist schwarz vor Augen, ein Brett ist gefallen", "teamleiter")).not.toBe("koo-f7");
  });
  it("wer umkippt oder getroffen wird, bekommt 112", () => { for (const q of ["Mir wird schwarz vor Augen", "Das Brett hat mich am Kopf getroffen"]) expect(!!notfallStufe(q), q).toBe(true); });
  it("der Zusatz in Klammern ist kein Teil des Auftrags", () => {
    const b = { titel: "Krankmeldung eintragen", auftrag: { id: "krank_eintragen", schritte: [] }, entwurf: { zeilen: [["Person", "Max Muster"], ["Zeitraum", "24.12.2026 bis 25.12.2026"]] } };
    expect(kartenLuecke(["Max Muster vom 24.12.2026 bis 25.12.2026 krankmelden (Bereich Urlaub und Krankheit)"], b, { jetzt: new Date("2026-12-24T09:00:00Z") })).toBeNull();
  });
});
it("die Lohnkosten eines Monats kommen aus dem Lohn, wer schon woanders steht wird verschoben", () => {
  expect(freieFrage("Personalkosten Oktober 2026", W, "chefin", true)).toBe("⇢lohn-f14 Was waren die Lohnkosten im Oktober 2026?"); expect(freieFrage("Lohnkosten letzten Monat", W, "chefin", true)).toContain("Lohnkosten letzten Monat"); expect(freieFrage("Lohnkosten Dezember im Vergleich zum Umsatz", W, "chefin", true) || "").not.toMatch(/Was waren die Lohnkosten/u);
  const b = { titel: "Im Plan einplanen", auftrag: { id: "plan-schreiben", schritte: [] }, entwurf: { zeilen: [["Person", "Max Muster"], ["Baustelle", "Musterstadt Gbf"], ["Mo 28.12.2026", "07:00-15:00, kommt von Testdorf BÜ"]] } }, o = { jetzt: new Date("2026-12-24T09:00:00Z") };
  expect(kartenLuecke(["Verschieb Max Muster am 28.12.2026 nach Musterstadt Gbf", "Max Muster am Montag, 28.12.2026, auf der Baustelle Musterstadt Gbf einplanen"], b, o)).toBeNull();
  expect(kartenLuecke(["Verschieb Max Muster am 28.12.2026 nach Musterstadt Gbf"], { ...b, entwurf: { zeilen: [["Person", "Max Muster"], ["Baustelle", "Musterstadt Gbf"], ["Mo 28.12.2026", "150 SA"]] } }, o)).not.toBeNull();
});
import { feldGenannt } from "../../lib/assistent/refusRecht1224.js";
it("wer Projekte nicht sehen darf, hört wer es weiß, nicht « nicht verstanden »", () => { expect(feldGenannt("Welche Projekte laufen?", "frei-f5")).toBe(true); expect(feldGenannt("Was läuft heute?", "frei-f5")).toBe(false); expect(feldGenannt("Welche Fahrten gibt es?", "frei-f6")).toBe(true); });
