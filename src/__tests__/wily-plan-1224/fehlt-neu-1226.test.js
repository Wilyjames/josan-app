// A1 · Was in wily-examen/FEHLT-1225.md fehlte : Einsatzleitung, Projekte, Teamleiter, Wochenplan, Abwesenheiten. Heute ist Donnerstag, 24.12.2026. Erfundene Namen.
import { it, expect } from "vitest"; import { SD, wochen, JETZT, kontext } from "./_welt.js"; import { LISTE_GESTEN } from "../../modules/assistent/voll1224/listeGruppe1226.js"; import { fehltNeu, bleibtGanz } from "../../modules/assistent/voll1224/fehltNeu1225.js";
const zu = (q, drole = "einsatzleiter") => fehltNeu(q, { welt: { data: { weeks: wochen(), stammdaten: SD } }, kontext: { ...kontext(), drole }, jetzt: JETZT }), chips = (r) => ((r || {}).chips || []).map((c) => c.frage), sagt = (q, re, drole) => { const r = zu(q, drole); expect(r && (r.kopf || r), q).toMatch(re); return r; };

it("ein halber Tag : gefragt, nie die Uhrzeit des Termins als Ende der Schicht", () => {
  for (const q of ["Enno muss dienstag um 10 zum amt, halber tag weg, vormittag", "enno dienstag nur halber tag, vormittag hat er was vor"]) { const r = sagt(q, /halb|Vormittag|keine Schicht/u); expect(JSON.stringify(r)).not.toMatch(/bis 10:00/u); }
  const v = zu("enno ist dienstag vormittag weg"); if (chips(v).length > 1) expect(chips(v)[0]).toBe("Enno Sandmark arbeitet am 29.12.2026 erst ab 12:00 Uhr");
  expect(zu("bruno hat dienstag nachmittag schicht in testdorf")).toBe(null); expect(zu("enno dienstag halber tag urlaub")).toBe(null);
});
it("« zum Verantwortlichen vor Ort » : eine Rolle, nie ein neuer Platz im Plan", () => { const r = sagt("Mach den Arvid zum Verantwortlichen vor Ort in Beispielhausen am Dienstag", /verantwortlich/u); expect(chips(r).every((x) => /^Schreib /u.test(x))).toBe(true); expect(zu("Wo ist der Verantwortliche für Testdorf?")).toBe(null); });
it("ein Auftrag mit Nummer : absagen und verschieben, Tag für Tag, nichts von selbst", () => {
  const nr = wochen().flatMap((w) => w.blocks).flatMap((b) => (b.days || []).map((d) => d && d.anr)).find(Boolean), q = nr || "A-9006", r = zu(`${q} stornieren, der kunde hat abgesagt, grund mit reinschreiben`, "projektmanager"); expect(r.kopf).toContain(q); expect(chips(r).every((x) => /^(?:Sag die Schicht in .* ab|Leg mir eine Aufgabe an: )/u.test(x))).toBe(true);
  expect(chips(zu(`${q} verschiebt sich, geht erst am 18. januar los`, "projektmanager")).every((x) => /^(?:Verschieb die Schicht in .* auf den |Leg mir eine Aufgabe an: )/u.test(x))).toBe(true);
  expect(zu("Wie hoch ist die Rechnung zu A-9006?", "projektmanager")).toBe(null); expect(zu("Storniere die Rechnung zu A-9006", "projektmanager")).toBe(null);
});
it("Stunden umbuchen : nie die Arbeitszeit auf die genannte Zahl setzen", () => { for (const q of ["bei Joris die letzten 3 stunden vom Montag auf Testdorf umbuchen", "joris 3 std vom montag nach testdorf umbuchen"]) sagt(q, /nicht auf eine andere Baustelle/u, "lohn"); });
it("was die App nicht führt, sagt Wily", () => {
  sagt("wo ist das nächste krankenhaus von probeheim aus", /Krankenhaus steht nicht/u); sagt("Welche Strecke darf man bei Musterstadt befahren, während wir da sichern?", /steht nicht in der App/u); sagt("die drei PDFs von A-9004 zu einem zusammenfassen und mir runterladen", /kann ich nicht/u, "projektmanager");
  sagt("sperrpause eintragen samstag 9.1. 22 uhr bis sonntag 6 uhr in modellingen und dem kunden bestätigen", /Sperrpause kann ich nicht/u, "projektmanager"); expect(zu("schmeiß enno aus der gruppe", "projektmanager")).toBe(null);   // das kann jetzt die Karte « Mitglieder einer Gruppe »
  expect(zu("Bruno ist im Krankenhaus")).toBe(null); expect(zu("Der Zug kommt auf dem Gleis")).toBe(null); expect(zu("Wann ist die Sperrpause in Modellingen?")).toBe(null);
});
it("die Frage geht an den Leser, der sie schon beantwortet", () => {
  expect(zu("wann fängt dem enno sein urlaub an")).toBe("Wann hat Enno Sandmark Urlaub?"); expect(zu("Wie lang ist der weg von Enno Sandmark?")).toBe("Bis wann ist Enno Sandmark abwesend?"); expect(zu("cleo urlaub ist genehmigt ja", "verwaltung")).toBe("Ist der Urlaub von Cleo Musterfeld genehmigt?"); expect(zu("Odas Urlaub ist genehmigt", "verwaltung")).toBe(null);
  expect(zu("montag büro sind wer da, nicht baustelle, büro", "verwaltung")).toBe("⇢pers-f13 Büro anwesend am 28.12.2026"); expect(zu("Überschneiden sich da irgendwo Urlaube von den Fahrern im Januar", "verwaltung")).toBe("⇢plan-f8 Urlaub überschneidet sich Fahrer im Januar");
  expect(zu("Welche Baustellen starten in der ersten Januarwoche?", "projektmanager")).toBe("Welche Baustellen starten in KW 1?"); expect(zu("Genehmige den Urlaub von Cleo", "verwaltung")).toBe(null);
});
it("die Mitarbeiterliste als Excel : eine Karte ; eine Person in die Gruppe : der Satz der Gruppen-Karte", async () => {
  expect(zu("Exportier mir die Mitarbeiterliste mit Geburtstagen und schick sie der Chefin.", "verwaltung")).toBe("Erstell die Mitarbeiterliste als Excel mit Geburtstag"); expect(zu("Hol noch den Linus in die Gruppe Projekt Übung Zwei.", "projektmanager")).toBe("Nimm Linus Tannreich in die Gruppe Projekt Übung Zwei auf");
  const [liste] = LISTE_GESTEN, o = (satz) => ({ satz, jetzt: JETZT, kontext: kontext(), welt: { data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster", funktionen: ["100 SI"], vertrag: "Vollzeit", geburtstag: "1990-03-15" }, { id: "m2", name: "Beispiel Ben" }, { id: "m3", name: "Weg Geganger", deletedAt: "2026-01-01" }] } } } });
  const e = await liste.lesen(o("Erstell die Mitarbeiterliste als Excel mit Geburtstag")); expect(e.schritt.porte).toBe("excelLaden"); expect(e.schritt.args.kopf).toEqual(["Name", "Funktionen", "Vertrag", "Geburtstag"]); expect(e.schritt.args.zeilen).toEqual([["Beispiel Ben", "", "", ""], ["Max Muster", "100 SI", "Vollzeit", "15.03."]]); expect(JSON.stringify(e)).not.toContain("1990");
  expect((await liste.lesen(o("Erstell die Mitarbeiterliste als Excel"))).schritt.args.kopf).not.toContain("Geburtstag");
});
it("ein Mangel im Haus : das Haus und der Mangel, ohne die Bitte zu melden ; die Karte ist die der Unterkunft", () => {
  for (const [q, soll] of [["Heizung in Pension kalt, Leute frieren, mach Meldung und sag wer kommt reparieren", "Melde ein Problem in der Pension: Heizung kalt, Leute frieren"], ["heizung kaputt in haus übungsblick, mach mal ne meldung", "Melde ein Problem im Haus Übungsblick: Heizung kaputt"], ["heizung kaputt in haus übungsblick, mach mal meldung", "Melde ein Problem im Haus Übungsblick: Heizung kaputt"], ["Kein Warmwasser in der Wohnung Modell, bitte Meldung machen", "Melde ein Problem in der Wohnung Modell: Kein Warmwasser"], ["Meldung machen: toilette in der pension probe verstopft", "Melde ein Problem in der Pension Probe: Toilette verstopft"]]) expect(zu(q, "teamleiter")).toBe(soll);
  expect(zu("Heizung kaputt, mach Meldung", "teamleiter")).toBe(null);
});
it("eine Frage öffnet nie die Krankmeldung ; « meine Entscheidung » meint die Anträge der anderen", () => {
  for (const q of ["linus bis wann krank", "linus krank bis wann", "linus wie lange noch krankgeschrieben"]) expect(zu(q, "chefin"), q).toBe("Bis wann ist Linus Tannreich krank?"); expect(zu("linus krank seit wann", "chefin")).toBe("Ist Linus Tannreich krank?"); expect(zu("linus krank ja oder nein", "chefin")).toBe("Ist Linus Tannreich krank?");
  for (const q of ["Linus ist bis Freitag krank", "linus ist krank", "Trag Linus als krank ein"]) expect(zu(q, "chefin"), q).toBe(null);
  for (const q of ["Welche Urlaubsanträge warten noch auf meine Entscheidung?", "Wie viele Urlaubsanträge liegen noch bei mir?", "welche urlaubsanträge muss ich noch genehmigen"]) expect(zu(q, "chefin"), q).toBe("Welche Urlaubsanträge sind noch offen?"); expect(zu("Wann ist mein Urlaub?", "chefin")).toBe(null);
});
it("nicht gekommen trotz Plan ; neu krank gemeldet : zwei verschiedene Fragen", () => {
  for (const q of ["wer ist denn heut nicht gekommen obwohl er im plan gestanden hat", "Wer ist heute nicht erschienen, obwohl er eingeteilt war?", "wer war heute eingeplant und ist nich gekommen"]) expect(zu(q), q).toMatch(/^⇢plan-f22 Wer hat sich nicht vor Ort gemeldet/u);
  expect(zu("wer ist gestern nicht gekommen obwohl er im plan stand")).toMatch(/gestern$|23\.12\.2026$/u); expect(zu("wer ist am 22.12. nicht gekommen obwohl er im plan stand")).toMatch(/ am 22\.12\.2026$/u); expect(zu("wer ist diese woche nicht gekommen obwohl er im plan stand")).toMatch(/ diese woche$/u);
  for (const q of ["hat sich denn heut noch einer krank gemeldet wo ich noch nix von weiß", "Hat sich noch jemand krank gemeldet?", "neue krankmeldungen heute", "wer hat sich neu krank gemeldet"]) expect(zu(q, "chefin"), q).toBe("⇢pers-f6 Neue Krankmeldungen heute");
  expect(zu("Hat sich noch jemand krank gemeldet?", "einsatzleiter")).toBe(null);
  for (const q of ["wer ist noch krank", "Wer ist krank?", "Wer ist heute nicht da?", "Enno ist nicht gekommen obwohl er im Plan steht", "wer ist diese woche neu krank gemeldet"]) expect(String(zu(q, "chefin")), q).not.toMatch(/^⇢(?:pers-f6|plan-f22)/u);
});
it("Urlaub : Übertrag, Erinnerung, Übersicht ; der Eintrag gibt selbst Bescheid", () => {
  const v = (q) => zu(q, "verwaltung"); expect(v("Übertrag den Resturlaub von Linus ins nächste Jahr").kopf).toMatch(/Wie viele Tage soll Linus Tannreich mitnehmen/u); expect(v("Erinner Linus an den Resturlaub")).toMatch(/^Schick Linus Tannreich eine Nachricht: .*Resturlaub/u); expect(v("Erinner alle an ihren Resturlaub")).toMatch(/^Schick allen eine Nachricht: /u); expect(v("Erinner mich morgen an den Resturlaub")).toBe(null);
  expect(chips(v("Druck mir die Urlaubsübersicht")).slice(0, 2)).toEqual(["Druck mir, wer im Dezember 2026 Urlaub hat", "Druck mir, wer im Januar 2027 Urlaub hat"]); expect(v("Urlaubsübersicht Januar")).toBe(null); expect(v("Exportier die Anträge als Excel")).toBe("Welche Anträge sind offen? Als Excel"); expect(v("Welche Anträge sind offen? Als Excel")).toBe(null);
  for (const q of ["Trag Enno am Dienstag unbezahlt frei ein", "Trag Enno am Dienstag unbezahlt frei ein und schick ihm die Bestätigung"]) expect(v(q), q).toBe("Trag Enno Sandmark am 29.12.2026 unbezahlten Urlaub ein"); expect(v("Trag Enno am Dienstag Urlaub ein und schick ihm die Bestätigung")).toBe("Trag Enno am Dienstag Urlaub ein"); expect(bleibtGanz("Trag Enno am Dienstag Urlaub ein und schick ihm die Bestätigung")).toBe(true); expect(bleibtGanz("Trag Enno am Dienstag Urlaub ein und schick Bruno den Plan")).toBe(false);
  const z = v("Häng das Attest an die Krankmeldung von Linus"); expect(z.kopf).toMatch(/hänge ich nicht selbst an/u); expect(z.chips.length).toBe(3);
});
it("wegen eines Termins aus dem Plan : ohne den Grund, und nur, wenn der Ort stimmt", () => {
  expect(zu("Nimm Linus am Montag raus, er hat einen Arzttermin")).toBe("Nimm Linus Tannreich am 28.12.2026 aus dem Plan"); const da = zu("Nimm Linus am Montag aus Probeheim raus, er hat einen Arzttermin"); expect(da.kopf).toMatch(/ist am 28\.12\.2026 nicht in Probeheim/u); expect(JSON.stringify(da)).not.toMatch(/Arzt/u); expect(chips(da)).toEqual(["Nimm Linus Tannreich am 28.12.2026 aus dem Plan"]);
  for (const q of ["Nimm Linus am Montag raus und setz Enno rein", "Nimm Linus am Montag raus", "Wann hat Linus einen Arzttermin?"]) expect(zu(q), q).toBe(null);
});
it("Absagen im Monat sind Schichten ; « hatten wir im Januar » fragt nach dem Januar, der war", () => {
  expect(zu("Welche Absagen gab es im Dezember?")).toBe("Wie viele haben im Dezember abgesagt?"); expect(zu("Zeig mir die Absagen von gestern")).toBe("Wie viele haben gestern abgesagt?"); expect(zu("Welche Absagen gab es vom Kunden im Dezember?")).toBe(null);
  expect(zu("Wie viele Ausfälle hatten wir im Januar?")).toBe("Wie viele Ausfälle hatten wir im Januar 2026?"); expect(zu("Wie viele Ausfälle hatten wir im November?")).toBe(null); expect(zu("Schmeiß Arvid aus der Gruppe Sommerfest")).toBe(null);
});
it("ohne Büroprofil und bei fremden Sätzen : nichts ; zusammengehörende Fragen bleiben ganz", () => {
  expect(zu("sperrpause eintragen testdorf", null)).toBe(null); for (const q of ["Die Sperrpause ging drei Stunden länger, das stellen wir zusätzlich in Rechnung, erfass es", "erfass die längere sperrpause als nachtrag"]) expect(zu(q, "projektmanager"), q).toBe(null); for (const q of ["Trag für Enno am Dienstag Urlaub ein", "Nimm Enno am Dienstag aus dem Plan", "Verschieb die Schicht in Testdorf vom Dienstag auf Mittwoch", "Schick der Gruppe eine Nachricht", "Wer ist morgen in Testdorf da?"]) expect(zu(q), q).toBe(null);
  expect(bleibtGanz("wer kommt uns ablösen heute abend und wann der ist da")).toBe(true); expect(bleibtGanz("Nimm Falk raus und setz Alba ein")).toBe(false); for (const q of ["Heizung in der Pension Probe kalt, mach Meldung", "heizung kaputt in haus übungsblick, mach mal ne meldung!"]) expect(bleibtGanz(q), q).toBe(true); expect(bleibtGanz("Trag Enno krank ein, mach eine Meldung an den Kunden")).toBe(false);
});
