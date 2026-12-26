// Z0 · 25.12.2026 — Die Frage an den Plan, aus ihren Teilen gelesen : was, worauf, wann. Ein fremdes Wort : nicht diese Frage. Erfundene Namen.
import { it, describe, expect } from "vitest";
import { planFrage, planRechnung, RECHNUNGEN, nurWerte } from "../../lib/assistent/planFrage1225.js"; import { werteKlar } from "../../modules/assistent/voll1224/werteKlar1225.js"; import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
const NAMEN = ["Enno Sandmark", "Arvid Brachfeld", "Elif Übungsberg", "Cleo Musterfeld", "Falk Demowski"], MA = NAMEN.map((name, i) => ({ id: `m${i}`, name })), jetzt = new Date("2026-12-24T21:30:00Z");
// Woche → [Baustelle, Uhrzeit, Funktion, { Tag : [Personen] }]
const kasten = (ort, u, fn, je) => ({ titles: Array.from({ length: 7 }, (_, d) => (je[d] ? ort : "")), days: Array.from({ length: 7 }, (_, d) => (je[d] ? { uhrzeit: u } : {})), pers: Array.from({ length: 3 }, (_, i) => ({ perDay: Array.from({ length: 7 }, (_, d) => { const n = (je[d] || [])[i]; return n === "?" ? { funktion: fn } : n ? { gemeldet: n, maId: `m${NAMEN.indexOf(n)}`, funktion: fn } : {}; }) })) });
const woche = (mo, blocks) => ({ tag: mo, monday: new Date(`${mo}T00:00:00`), blocks });
const A = NAMEN[0], B = NAMEN[1], E = NAMEN[2], C = NAMEN[3], F = NAMEN[4];
const WEEKS = [
  woche("2026-12-14", [kasten("Musterstadt Gbf", "07:00-15:00", "100 SI", { 0: [A, C], 1: [A, C], 2: [A], 3: [A], 4: [A], 6: [C] }), kasten("Probeheim Strecke", "22:00-06:00", "100 SI", { 0: [B, E], 1: [B, E], 2: [B, E], 3: [B, E] })]),
  woche("2026-12-21", [kasten("Musterstadt Gbf", "07:00-15:00", "100 SI", { 0: [A, C], 1: [A], 2: [A, C], 3: [A] }), kasten("Probeheim Strecke", "22:00-06:00", "100 SI", { 1: [B, E], 2: [B, E, F], 3: [B] })]),
  woche("2026-12-28", [kasten("Musterstadt Gbf", "07:00-15:00", "150 SA", { 0: [A], 1: [A], 4: [A, C, "?"] }), kasten("Beispielhausen Bf", "06:00-14:00", "100 SI", { 0: [C], 3: [C, "?", "?"] })]),
];
const WELT = { jetzt, data: { weeks: WEEKS, stammdaten: { mitarbeiter: MA, kunden: [] } }, antraege: [], fragen: {} }, ORTE = ["Musterstadt Gbf", "Probeheim Strecke", "Beispielhausen Bf"];
const lies = (q) => planFrage(q, { orte: ORTE, personen: NAMEN, jetzt }), sag = (q) => { const r = fragenStellen(`⇢plan-f50 ${q}`, { drole: "chefin" }, WELT, { roh: q }); return r && r.antwort ? r.antwort.kopf : JSON.stringify(r); };
describe("jede Frage : was sie will, und die gerechnete Antwort", () => {
  it.each([
    ["an welchem Tag waren letzte Woche die meisten Leute draußen", "tagMax", "KW 51 (14.12.2026 bis 20.12.2026): am meisten an 2 Tagen gleich, je 4 Personen: Montag, 14.12.2026 und Dienstag, 15.12.2026."],
    ["an welchem Tag war diese Woche am wenigsten los", "tagMax", "KW 52 bis heute, 24.12.2026: am wenigsten an 2 Tagen gleich, je 2 Personen: Montag, 21.12.2026 und Donnerstag, 24.12.2026."],
    ["wann haben wir das letzte mal an einem sonntag gearbeitet", "letzt", "Zuletzt am Sonntag, 20.12.2026: 1 Person, Musterstadt Gbf."],
    ["wann muss Arvid wieder raus", "naechst", "Arvid Brachfeld hat keine Schicht mehr im Plan. Der Plan reicht bis 03.01.2027."],
    ["wann sind wir wieder in musterstadt", "naechst", "Auf Musterstadt Gbf geht es weiter am Montag, 28.12.2026, 07:00–15:00, 1 Person."],
    ["wann war gestern der letzte fertig", "uhr", "Mittwoch, 23.12.2026: Die Letzten haben Feierabend um 06:00 Uhr am Donnerstag, 24.12.2026, Probeheim Strecke (Arvid Brachfeld, Elif Übungsberg und Falk Demowski). Die Tagschichten enden bis 15:00 Uhr."],
    ["wann ist die nächste nachtschicht", "naechst", "Es ist keine Nachtschicht mehr geplant. Der Plan reicht bis 03.01.2027."],
    ["wer hat heute nachtschicht", "wer", "Donnerstag, 24.12.2026 in der Nachtschicht: 1 Person, Arvid Brachfeld, Probeheim Strecke."],
    ["elif war wo eingesetzt vorige woche", "wo", "KW 51 (14.12.2026 bis 20.12.2026): Elif Übungsberg war auf 1 Baustelle: Probeheim Strecke."],
    ["wie viele leute sind am montag und wie viele am dienstag draußen", "vergleich", "Montag, 28.12.2026: 2 Personen. Dienstag, 29.12.2026: 1 Person."],
    ["sind diesen montag mehr leute draußen als letzten montag", "vergleich", "Es sind gleich viele. Montag, 28.12.2026: 2 Personen. Montag, 21.12.2026: 2 Personen."],
    ["enno nächste woche welche tage frei", "tageFrei", "Enno Sandmark hat in der Zeit KW 53 (28.12.2026 bis 03.01.2027) an 4 Tagen keine Schicht: Mittwoch, 30.12.2026, Donnerstag, 31.12.2026, Samstag, 02.01.2027 und Sonntag, 03.01.2027."],
    ["wie viele tage am stück arbeitet enno schon", "stueck", "Enno Sandmark: 4 Tage am Stück, Montag, 21.12.2026 bis Donnerstag, 24.12.2026."],
    ["probeheim nur nachts oder auch tagsüber", "nachtTag", "Probeheim Strecke: nur nachts, 22:00–06:00."],
    ["musterstadt wie viele leute im schnitt am tag", "schnitt", "01.12.2026 bis heute auf Musterstadt Gbf: im Schnitt 1,4 Personen am Tag, an 10 Tagen mit Schichten."],
    ["auf welcher baustelle ist nächste woche keiner", "ortKeiner", "KW 53 (28.12.2026 bis 03.01.2027): 1 Baustelle ohne Schicht: Probeheim Strecke."],
    ["wer war im dezember am öftesten in probeheim", "werMax", "Dezember 2026 bis heute, 24.12.2026 auf Probeheim Strecke: am meisten Arvid Brachfeld, 7 Schichten."],
    ["wann ist der nächste tag wo keiner arbeitet", "tagKeiner", "Als Nächstes ist am Freitag, 25.12.2026 niemand eingeteilt."],
    ["welcher feiertag kommt nach weihnachten als nächstes wo wir arbeiten müssen", "naechst", "Der nächste Feiertag mit Schichten ist Freitag, 01.01.2027, Musterstadt Gbf, 07:00–15:00, 2 Personen."],
    ["an welchen tagen nächste woche haben wir in musterstadt keine sicherungsaufsicht", "tageOhne", "KW 53 (28.12.2026 bis 03.01.2027) auf Musterstadt Gbf: an 4 Tagen kein 150 SA: Mittwoch, 30.12.2026, Donnerstag, 31.12.2026, Samstag, 02.01.2027 und Sonntag, 03.01.2027."],
    ["mit wem war elif am dienstag auf schicht", "mitWem", "Dienstag, 22.12.2026: Elif Übungsberg war mit Arvid Brachfeld auf Schicht, Probeheim Strecke, 22:00–06:00."],
    ["cleo nächste woche irgendwo eingeplant", "obPerson", "Ja, Cleo Musterfeld ist eingeteilt. KW 53 (28.12.2026 bis 03.01.2027): 3 Tage, 28.12.2026 bis 01.01.2027, Beispielhausen Bf und Musterstadt Gbf."],
    ["ist an silvester irgendwo schicht", "obTag", "Ja. Donnerstag, 31.12.2026: 1 Schicht mit 1 Person, Beispielhausen Bf."],
    ["wie viele stunden haben wir am montag gemacht und wie viele am mittwoch", "vergleich", "Montag, 21.12.2026: 15 Stunden. Mittwoch, 23.12.2026: 37,5 Stunden."],
    ["wer hat am 16.12. am längsten gearbeitet", "werMax", "Mittwoch, 16.12.2026: am meisten Arvid Brachfeld, Elif Übungsberg und Enno Sandmark, je 7,5 Stunden."],
    ["wo waren wir letztes wochenende überall", "wo", "Wochenende 19.12.2026 und 20.12.2026: 1 Baustelle: Musterstadt Gbf."],
    ["welcher tag letzte woche hatte die meisten nachtstunden", "tagMax", "KW 51 (14.12.2026 bis 20.12.2026): am meisten an 4 Tagen gleich, je 15 Stunden in Nachtschichten: Montag, 14.12.2026, Dienstag, 15.12.2026, Mittwoch, 16.12.2026 und Donnerstag, 17.12.2026."],
    ["wann fängt am dienstag die nachtschicht an und wann ist schluss", "uhr", "Dienstag, 29.12.2026: Es ist keine Nachtschicht geplant."],
    ["an welchem tag im februar arbeiten die meisten leute", "tagMax", "Februar 2027: Dafür gibt es noch keinen Wochenplan."],
  ])("%s", (q, was, kopf) => { expect((lies(q) || {}).was).toBe(was); expect(sag(q)).toBe(kopf); });
});
it("ein Wort, das nicht zum Plan gehört : nicht diese Frage", () => { for (const q of ["wie viel Umsatz hatten wir letzte Woche", "wer hat nächste Woche Urlaub", "hat Enno heute eingestempelt", "wer war gestern nicht da", "Setz Enno am Montag in Musterstadt ein", "wann läuft der Vertrag von Elif aus", "wer hat im Dezember die meisten Überstunden", "wo ist der Schlüssel von Bus 6", "Fällt am Montag die Schulung aus?", "wer fährt am Montag mit Enno", "Wer arbeitet morgen?"]) expect(lies(q), q).toBeNull(); });
it("zerteilte und nach Gehör geschriebene Namen", () => { expect(lies("wann muss der arwied brach felt wieder raus")).toMatchObject({ was: "naechst", person: "Arvid Brachfeld" }); expect(lies("bis wie viel uhr müssen die leute am 30.12. in bei spiel hausen bleiben")).toMatchObject({ was: "uhr", ort: "Beispielhausen Bf", schluss: true }); expect(lies("wann ist das nächste mal nachtschicht in muster stadt")).toMatchObject({ ort: "Musterstadt Gbf", nacht: true }); });
it("wer sich verbessert, meint das Zweite", () => { expect(lies("wie viele leute haben wir am montag nein warte am dienstag draußen").zeiten.map((z) => z.von)).toEqual(["2026-12-29"]); expect(lies("wie viele stunden haben wir am montag gemacht und wie viele am dienstag nee am mittwoch mein ich").zeiten.map((z) => z.von)).toEqual(["2026-12-21", "2026-12-23"]); });
it("was COORD dazu will : wer fehlt wo, um diese Uhrzeit, die nächsten drei Tage, die Fahrzeuge", () => { const W2 = { ...WELT, fragen: { fuhrpark: { wert: { fahrzeuge: [{ id: "f1", name: "Bus 6", kennzeichen: "XX-UE 105", mitarbeiterId: "m0" }], zuordnungen: [] }, stand: jetzt.toISOString() } } }, sag2 = (q) => fragenStellen(`⇢plan-f50 ${q}`, { drole: "chefin" }, W2, { roh: q }).antwort.kopf;
  const S = ["an welchem tag nächste woche fehlen die meisten leute", "wo fehlen nächste woche noch leute", "wie viele leute fehlen am freitag in musterstadt", "wer arbeitet heute nacht um drei uhr", "wer ist morgen um 8 uhr auf der baustelle", "an welchen tagen arbeiten wir in den nächsten sieben tagen", "welche autos sind am montag in musterstadt", "wie viele leute sind in den nächsten zwei wochen eingeteilt"]; for (const q of S) expect(lies(q), q).not.toBeNull(); expect(S.map(sag2)).toEqual([
    "KW 53 (28.12.2026 bis 03.01.2027): Am meisten Leute fehlen am Donnerstag, 31.12.2026: 2 Personen.",
    "KW 53 (28.12.2026 bis 03.01.2027): Es fehlen 3 Personen, Musterstadt Gbf (1) und Beispielhausen Bf (2).",
    "Freitag, 25.12.2026 auf Musterstadt Gbf: Es fehlt niemand. Alle geplanten Plätze sind besetzt.",
    "Freitag, 25.12.2026, 03:00 Uhr: 1 Person arbeitet, Arvid Brachfeld.",
    "Freitag, 25.12.2026, 08:00 Uhr: Um diese Zeit arbeitet niemand.",
    "Die nächsten 7 Tage, 25.12.2026 bis 31.12.2026: Gearbeitet wird an 3 Tagen: Montag, 28.12.2026, Dienstag, 29.12.2026 und Donnerstag, 31.12.2026.",
    "Montag, 28.12.2026 auf Musterstadt Gbf: 1 Fahrzeug, Bus 6 (XX-UE 105).",
    "Die nächsten 2 Wochen, 25.12.2026 bis 07.01.2027: 2 Personen, Cleo Musterfeld und Enno Sandmark.",
  ]); });
it("ein Bericht ist keine Frage : der Teamleiter bestätigt die Stunden", () => {
  const w = { orte: ["Musterstadt Gbf"], personen: NAMEN, jetzt };
  for (const s of ["enno hat gestern gearbeitet", "die schicht gestern in musterstadt haben wir gemacht", "enno gestern gearbeitet"]) expect(planFrage(s, w), s).toBeNull();
  for (const s of ["hat enno gestern gearbeitet", "Enno hat gestern gearbeitet?"]) expect(planFrage(s, w), s).toMatchObject({ was: "obPerson" });
});
describe("die lockere Lesung : ein fremdes Wort ist erlaubt, ein anderes Fach, ein Auftrag und eine Meldung nicht", () => {
  it.each([
    ["wann hat der enno seinen nächsten freien tag", "naechstFrei", "Enno Sandmark hat das nächste Mal frei am Freitag, 25.12.2026."],
    ["wer ist sowohl am 28.12. als auch am 31.12. eingeteilt", "beide", "Montag, 28.12.2026 und Donnerstag, 31.12.2026: 1 Person arbeitet an beiden Tagen, Cleo Musterfeld."],
    ["enno mo u di beide eingeteilt?", "beide", "Ja, Enno Sandmark ist an beiden Tagen eingeteilt: Montag, 28.12.2026 und Dienstag, 29.12.2026."],
    ["steht nächste woche einer doppelt drin", "doppelt", "Nein. KW 53 (28.12.2026 bis 03.01.2027): Niemand hat zwei Schichten am selben Tag."],
    ["hat arvid genug ruhe zwischen dienstag und mittwoch", "ruhe", null],
    ["wer war noch nie nachts dran", "werNie", "2 Personen waren noch nie in der Nachtschicht eingeteilt: Enno Sandmark und Cleo Musterfeld."],
    ["ist am montag überall eine sakra dabei", "jedeSchicht", "Nein. Montag, 28.12.2026: 1 von 2 Schichten ohne 150 SA, Beispielhausen Bf."],
    ["musterstadt oder probeheim wo sind am 22.12. mehr leute", "vergleichOrt", "Dienstag, 22.12.2026: Mehr sind es auf Probeheim Strecke. Musterstadt Gbf 1 Person, Probeheim Strecke 2 Personen."],
    ["wer fängt am montag als erstes an", "werUhr", "Montag, 28.12.2026: Als Erste beginnen Cleo Musterfeld, um 06:00 Uhr, Beispielhausen Bf."],
    ["wer fängt am montag früher an enno oder cleo", "werVor", "Cleo Musterfeld, 06:00 Uhr. Enno Sandmark: 07:00 Uhr."],
    ["wer hatte im dezember mehr als drei nächte hintereinander", "stueckAb", null],
    ["wer arbeitet nur in probeheim", "nurOrt", null],
    ["auf wie vielen verschiedenen baustellen war cleo im dezember", "anzahlOrte", null],
    ["bei welcher schicht nächste woche ist nur ein mann drauf", "schwelle", null],
    ["wann haben enno und cleo beide frei", "beideFrei", null],
    ["wie hoch ist der anteil der nachtschichten im dezember", "anteil", null],
    ["wia vui stund hod d'cleo no bis silvester", "anzahl", "Bis 31.12.2026: Cleo Musterfeld 15 Stunden."],
    ["welche woche im dezember war die stärkste von den stunden her", "wocheMax", null],
    ["wer ist nächste woche an mehr als zwei tagen eingeteilt", "tageAb", "KW 53 (28.12.2026 bis 03.01.2027): 2 Personen an mehr als 2 Tagen, Cleo Musterfeld und Enno Sandmark."],
    ["hat enno diesen monat mal mehr als zehn stunden an einem tag gearbeitet", "stundenAb", null],
    ["haben wir im dezember mehr nachtschichten oder mehr tagschichten", "anteil", null],
    ["bis wohin ist der plan überhaupt gemacht", "planEnde", null],
    ["kennt der enno sich in probeheim aus war der da schon mal", "letzt", "Enno Sandmark hatte auf Probeheim Strecke noch keine Schicht. Der Plan beginnt am 14.12.2026."],
    ["an wie viel sonntagen waren wir im dezember draußen", "anzahl", "Dezember 2026 bis heute, 24.12.2026 an Sonntagen: 1 Tag."],
    ["letztes jahr am 1. feiertag wieviel leut ham da gschafft", "anzahl", "Donnerstag, 25.12.2025: Dafür gibt es noch keinen Wochenplan."],
    ["wer muss nexte woche zwischen mehreren baustelln wechseln", "mehrereOrte", "KW 53 (28.12.2026 bis 03.01.2027): 1 Person ist auf mehr als einer Baustelle, Cleo Musterfeld."],
    ["wer war im dezember auf verschiedenen baustellen", "mehrereOrte", null],
    ["wer war an allen vier adventsonntagen draußen", "jedenTag", "29.11.2026 bis 20.12.2026: 1 Person arbeitet am Sonntag, 20.12.2026, Cleo Musterfeld."],
    ["wer arbeitet jeden montag im dezember", "jedenTag", null],
    ["welche baustelle läuft schon am längsten", "ortLaengst", "Am längsten laufen Musterstadt Gbf und Probeheim Strecke, seit Montag, 14.12.2026."],
    ["die zweite kalender woche im januar wie viel stunden sind da schon eingeplant", "anzahl", "KW 2 (11.01.2027 bis 17.01.2027): Dafür gibt es noch keinen Wochenplan."],
    ["wie viele leute haben zwischen montag und mittwoch gar keine schicht", "freiWer", "28.12.2026 bis 30.12.2026: 3 Personen haben keine Schicht, Arvid Brachfeld, Elif Übungsberg und Falk Demowski."],
    ["wie viele arbeitstage hat der januar ohne wochenenden und feiertage", "arbeitstage", "Januar 2027: 20 Arbeitstage von Montag bis Freitag, 1 Feiertag ist schon abgezogen."],
    ["wer von denen am montag in beispielhausen war noch nie da", "werNie", "Montag, 28.12.2026 auf Beispielhausen Bf: Cleo Musterfeld war vorher noch nie dort."],
    ["hat enno heuer mehr stunden gearbeitet als letztes jahr", "vergleich", "2026 bis heute, 24.12.2026: Enno Sandmark 67,5 Stunden. Für 2025 steht kein Plan in der App, vergleichen geht also nicht."],
    ["auf welcher baustelle war cleo dieses jahr am meisten eingesetzt", "ortMax", "2026 bis heute, 24.12.2026: am meisten Musterstadt Gbf, 5 Schichten."],
    ["wie viele schichten kommen in musterstadt noch", "anzahl", "Ab morgen, soweit geplant auf Musterstadt Gbf: 4 Schichten."],
    ["gibt es nächste woche schichten die länger als zehn stunden gehen", "stundenAb", null],
    ["wer arbeitet von montag bis dienstag jeden tag", "jedenTag", "28.12.2026 bis 29.12.2026: 1 Person arbeitet an jedem der 2 Tage, Enno Sandmark."],
  ])("%s", (q, was, kopf) => { expect((lies(q) || {}).was).toBe(was); if (kopf) expect(sag(q)).toBe(kopf); else expect(sag(q)).toMatch(/^\p{L}.*\.$/u); });
  it("bleibt still", () => { for (const q of ["Linus BÜP Mittwoch", "enno raus morgen", "cleo macht am montag sakra", "enno und cleo tauschen am montag", "enno kommt am montag nicht, wer springt ein", "alle in musterstadt am mittwoch erst um 7", "wie viel Vorschuss hat Enno im Dezember bekommen", "wer hat heute den Bus 6", "was hat Musterstadt im Oktober gekostet", "wer hat im Dezember Urlaub", "zeig mir den Vertrag von Enno", "wo wohnt Enno", "ist enno am montag krank", "hat enno am montag bestätigt", "warum war enno gestern nicht da", "Setz Enno am Montag in Musterstadt ein", "Dieser Monat", "gib mir für mittwoch einen büp in musterstadt"]) expect(lies(q), q).toBeNull(); });
});
it("wer an dem Tag krank gemeldet ist oder Urlaub hat, wird nicht mitgezählt und nicht als frei genannt", () => {
  const an = [{ id: "a1", typ: "krank", name: "Cleo Musterfeld", maId: "m3", von: "2026-12-23", bis: "2026-12-28", status: "genehmigt" }, { id: "a2", typ: "urlaub", name: "Arvid Brachfeld", maId: "m1", von: "2026-12-28", bis: "2026-12-28", status: "genehmigt" }, { id: "a3", typ: "urlaub", name: "Falk Demowski", maId: "m4", von: "2026-12-28", bis: "2026-12-28", status: "beantragt" }];
  const s2 = (q) => { const r = fragenStellen(`⇢plan-f50 ${q}`, { drole: "chefin" }, { ...WELT, antraege: an }, { roh: q }); return r.antwort.kopf; };
  expect(s2("wie viele leute waren am mittwoch draußen gestern")).toBe("Mittwoch, 23.12.2026: 4 Personen. Eingeteilt sind 5, Cleo Musterfeld ist abwesend gemeldet.");
  expect(s2("wer ist am montag frei")).toBe("Montag, 28.12.2026: 2 Personen haben keine Schicht, Elif Übungsberg und Falk Demowski. Abwesend gemeldet und nicht mitgezählt: Arvid Brachfeld.");
  expect(s2("arbeitet cleo am montag")).toMatch(/Cleo Musterfeld ist an dem Tag abwesend gemeldet und steht noch im Plan\.$/u);
});
it("Zeit gemeldet, Leute gesucht : nicht der Plan ; genug Leute : wo noch jemand fehlt", () => { for (const q of ["Haben alle ihre Stunden von gestern eingetragen?"])  expect(lies(q), q).toBeNull(); for (const [q, was] of [["ich bräucht am mittwoch noch zwei leute wer hätt denn da zeit", "freiWer"], ["di wieviel mann brauch ich insgesammt", "besetzung"], ["ja und in der ersten januar woche sind da alle schichten voll oder brauch ich da noch wen", "fehlt"], ["elif std dez bis jetz", "anzahl"], ["die elif übungs berg ist die am montag da oder hat die frei", "auskunft"], ["am mittwoch die früh schicht äh nein die nacht schicht wann fängt die an", "uhr"], ["hab ich am montag genug leute oder fehlt noch wer", "fehlt"], ["wie viele stunden haben wir denn die woche alle zusammen gmacht bis heut", "anzahl"], ["wer steht denn morgen früh alles auf der liste", "wer"]]) expect((lies(q) || {}).was, q).toBe(was); });
it("ein langes Wort aus einem anderen Fach : nicht diese Frage", () => { for (const q of ["mit enno wann hab ich da das letzte mal gespräch gehabt", "hat cleo für januar wunschfrei eingetragen", "hat gestern irgendwo eine schicht länger gedauert als geplant", "hat heute jemand früher feierabend gemacht als geplant", "hat cleo heute mal pause gemacht", "was nehmen wir pro arbeitsstunde ein im november", "wann war die letzte brandschutzübung in musterstadt", "wie viele mitarbeiter sind bei uns beschäftigt"]) expect(lies(q), q).toBeNull(); });
it("eine Fortsetzung hat nur Zeit, Person oder Baustelle ; ein fremdes Wort ist eine neue Frage", () => { const o = { orte: ORTE, personen: NAMEN, jetzt }; for (const q of ["und am samstag?", "und elif?", "elif", "und in probeheim nachts?"]) expect(nurWerte(q, o), q).toBe(true); for (const q of ["elif jackengröse?", "und der bus 6?", "enno telefon"]) expect(nurWerte(q, o), q).toBe(false); });
it("wer sich verbessert, meint das Zweite, auch bei Kunde, Auto und Datum", () => { const k = (q) => werteKlar(q, { jetzt, welt: null }); expect(k("mit kunde zwei äh nein kunde drei was haben wir")).toMatch(/^mit kunde drei was/iu); expect(k("wer kommt am dritten nein am vierten januar zurück")).not.toMatch(/dritten|3\./u); expect(k("Kunde zwei und Kunde drei")).toMatch(/zwei und Kunde drei/iu); });

/** Z0 25.12, COORD 23:07 : die geschlossene Liste der Rechnungen. Der trainierte Leser nennt nur die Nummer, Person, Baustelle und Zeit kommen aus dem Satz. */
describe("Rechnungen mit Nummer und Stichwort", () => {
  const o = { orte: ["Birkenau Bf", "Kalten Brunn Süd"], personen: ["Jonas Kreidl", "Lea Brandhuber"], jetzt: new Date("2026-12-24T21:30:00Z") };
  it("die Nummer entscheidet die Rechnung, der Satz den Rest", () => {
    expect(planRechnung("plan-f68", "kreidl wia vui dog am schdigg", o)).toMatchObject({ was: "stueck", person: "Jonas Kreidl" });
    expect(planRechnung("plan-f59", "birkenau, geht des no lang", o)).toMatchObject({ was: "letzt", ort: "Birkenau Bf" });
    expect(planRechnung("plan-f72", "seit wann sind wir in birkenau", o)).toMatchObject({ was: "letzt", erst: true });
  });
  it("fehlt die Person, die Baustelle oder die Zeit : keine geratene Antwort", () => {
    expect(planRechnung("plan-f68", "wie viele tage am stück", o)).toBe(null); expect(planRechnung("plan-f59", "bis wann geht die baustelle", o)).toBe(null); expect(planRechnung("plan-f51", "wann geht es los", o)).toBe(null); expect(planRechnung("plan-f1", "wer arbeitet", o)).toBe(null);
  });
  it("jede Nummer hat eine Frage", () => { expect(Object.keys(RECHNUNGEN)).toHaveLength(22); });
  it.each([["Kreidl: Tage am Stück?", "stueck"], ["welche Baustelle steht morgen still", "ortKeiner"], ["Wann haben wir in Birkenau angefangen?", "letzt"], ["Personalstärke morgen im Einsatz?", "anzahl"], ["wer hätte freitag noch luft", "freiWer"], ["wieviele leute ham wir di draussen", "anzahl"], ["An welchen Tagen arbeitet Lea Brandhuber?", "tage"], ["Baustellen ohne Personal heute?", "ortKeiner"]])("%s", (q, was) => { expect(planFrage(q, o)?.was).toBe(was); });
  it.each(["wer hat dienstag nachts nichts", "ist stunden kreidl november", "welche baustelle hat zu wenig", "welche Tour startet morgen zuerst?", "ist der Plan für die Woche rund"])("nicht geraten : %s", (q) => { expect(planFrage(q, o)).toBe(null); });
});
