// MA-1 (25.12.2026) : freie Sätze im Büro. Links der Satz (frei gewählt, nicht aus dem Examen), rechts die Frage. Alle Namen erfunden.
import { it, expect } from "vitest"; import { nurFrage } from "../wissen/planbar1224.js"; import { schalterLeserSetzen } from "../../schalterKarte.js"; import { schriftlich, reinerSatz } from "../gesprochen.js"; import { istFreieFrage, verbessert, geglaettet } from "../freieSaetze1225.js"; import { mundart } from "../mundart1225.js"; import { zeitLesen } from "../wissen/fragen/erkennen.js";
const W = { personen: ["Max Muster", "Beispiel Ben", "Rosa Probe"], baustellen: ["Bahnhof Muster", "Gleis Beispiel"], kunden: ["Kunde Eins"], haeuser: ["Pension Probe"] };
const id = (q, r) => (/^⇢(\S+)/.exec(schriftlich(q, W, r)) || [])[1] || null;
it("dieselbe Sache, anders gesagt, findet ihre Frage", () => {
  for (const [r, q, soll] of [
    ["chefin", "freitag, wo brennts da", "plan-f28"], ["einsatzleiter", "hat sich im Plan was verändert seit gestern", "plan-f10"], ["einsatzleiter", "Ben und Rosa zusammen auf Schicht gearbeitet diese Woche", "plan-f16"],
    ["verwaltung", "hat Ben den Krankenschein schon eingereicht oder nicht", "pers-f22"], ["material", "ist die Bestellung mit den Helmen schon geliefert", "mat-f25"], ["chefin", "Kunde Eins, sind die übers Limit", "wi-f10"],
    ["fuhrpark", "wer hatte den Bus 6 zuletzt gehabt", "fz-f23"], ["fuhrpark", "hat Rosa den Schlüssel vom Kombi 3", "fz-f6"], ["qm", "auf welchen Baustellen fehlen noch Kontrollen", "qm-f15"], ["chefin", "Pension Probe, sind da noch Betten leer", "unt-f2"],
    ["statistiker", "wer hat im Dezember am meisten malocht", "plan-f40"], ["projektmanager", "welches Projekt läuft gerade aus dem Ruder", "pro-f3"],
  ]) expect([q, id(q, r)]).toEqual([q, soll]);
});
it("ein Mitarbeiter und ein Auftrag kommen nie hierher", () => {
  expect(schriftlich("wo brennts montag", W, null).startsWith("⇢plan-f31")).toBe(false);
  for (const q of ["Ben hat den Krankenschein abgegeben", "Bestell zehn Helme in L", "Trag Ben eine neue Telefonnummer ein", "Gib die Aufgabe von Ben an Rosa weiter", "Schick dem Ben die Adresse und wo der Schlüssel ist"]) expect([q, istFreieFrage(q)]).toEqual([q, false]);
  for (const q of ["ist die Bestellung schon gekommen", "hat der Ben die Krankmeldung schon abgegeben oder nicht"]) expect([q, istFreieFrage(q)]).toEqual([q, true]);
});
it("wer sich verbessert, meint das Letzte", () => {
  expect(verbessert("wer ist am montag da, ne, dienstag mein ich")).toBe("wer ist am dienstag da"); expect(verbessert("Kosten im März, äh nein, im April")).toBe("Kosten im April");
  expect(verbessert("wer arbeitet montag und dienstag")).toBe("wer arbeitet montag und dienstag");
});
it("Laute, die sich verschieben ; ein bekanntes Wort bleibt", () => {
  expect(mundart("hast de die aufjabe vajessen", W)).toMatch(/aufgabe vergessen/); expect(mundart("wieviel send grad agstellt", W)).toMatch(/sind grad angestellt/); expect(mundart("wo steht'n der Bus", W)).toBe("wo steht der Bus");
  for (const q of ["Jana arbeitet im Januar", "Das Objekt ist bereit", "Wer hat das Projekt abgelehnt?", "Der Abgleich ist fertig", "Pizza und Firma"]) expect(mundart(q, W)).toBe(q);
  expect(reinerSatz("Liter Kasten 1 November", W)).toBe("Liter Kasten 1 im November"); expect(reinerSatz("wo steht der kleine siebener", W)).toBe("wo steht Kleinwagen 7");
});
it("« hätten » fragt nach vorn, « hatten » nach hinten", () => { const J = new Date("2026-12-16T10:00:00+01:00"); expect(zeitLesen("wie viele Betten hätten wir am Montag", J).tag).toBe("2026-12-21"); expect(zeitLesen("wie viele Betten hatten wir am Montag", J).tag).toBe("2026-12-14"); });
it("Höflichkeit, Gruß und englische Wörter fallen weg ; ein ganzer englischer Satz bleibt", () => {
  for (const [q, soll] of [["Morgen Wily, wer fehlt heute", "wer fehlt heute"], ["Es tut mir leid, dass ich störe, aber ist die Nachtschicht besetzt", "ist die Nachtschicht besetzt"], ["welche orders haben staffing gaps", "welche Aufträge haben offene Posten"], ["wer ist montag double booked", "wer ist montag doppelt eingeplant"]]) expect([q, geglaettet(q, W)]).toEqual([q, soll]);
  for (const q of ["Who is sick on Monday?", "Which invoices are overdue?", "Wer arbeitet morgen?"]) expect(geglaettet(q, W)).toBe(q);
});
it("zweite Runde : Frage im Dialekt, höflich oder gemischt", () => {
  for (const [r, q, soll] of [
    ["einsatzleiter", "sind heute alle erschienen", "plan-f22"], ["einsatzleiter", "Welche Baustellen laufen über den Jahreswechsel weiter", "plan-f44"], ["master", "wer von uns hat Adminrechte", "sys-f20"], ["material", "hot oiner ebbes verlora", "mat-f8"],
    ["material", "was isch ondrem Mindeschtbestand", "mat-f7"], ["lnb", "welche LNs hat noch keiner geprüft", "ln-f7"], ["chefin", "wie läufts in Muster", "plan-f47"], ["teamleiter", "bis wann muss der Bagger zurück", "mat-f20"], ["verwaltung", "wer hat sich heut krankjemeldet", "plan-f8"],
  ]) expect([q, id(q, r)]).toEqual([q, soll]);
});
it("die freien Sätze des Büros nehmen dem Mitarbeiter keine Karte weg", () => {
  schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }));
  try { for (const q of ["Der Sakra ist nicht da", "hab neues handy", "meine nummer ist nicht mehr aktuell", "Schreib der Disposition: Push kommt nicht an"]) expect([q, nurFrage(q, null)]).toEqual([q, false]); expect(nurFrage("ist die Bestellung schon gekommen", { drole: "fuhrpark" })).toBe(true); expect(nurFrage("Wann ist meine Schicht?", null)).toBe(true); } finally { schalterLeserSetzen(null); }
});
