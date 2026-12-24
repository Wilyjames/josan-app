// Die kurzen Fragen der Verwaltung (A6, 24.12.2026) : die Sätze, die bei der Prüfung von Z0 offen blieben, und eigene, so wie man sie spricht.
import { describe, it, expect } from "vitest";
import { jede, frag, id, text } from "./hilfe-neu-1224.js";

describe("Verwaltung", () => {
  jede("verwaltung", [
    ["bei wem läuft die g25 bald ab", "pers-f1", "Untersuchungen nenne ich hier nicht"],
    ["urlaubsanträge liegen da noch welche rum", "pers-f6", "Kein Urlaubsantrag wartet auf eine Entscheidung."],
    ["Von wem fehlt uns noch die Bescheinigung vom Arzt?", "pers-f22", "Es fehlt keine Bescheinigung vom Arzt."],
    ["max muster schuhgröße?", "koo-f7", "Schuh- und Kleidergrößen einer Person führt die App nicht."],
    ["hat ben ihre warnjacke schon gekriegt", "pers-f17", "Bei Beispiel Ben ist keine Ausgabe von „Warnjacke“ eingetragen."],
    ["Seit wann ist Ben eigentlich bei uns?", "pers-f15", "Beispiel Ben: Es ist kein Eintritt eingetragen."],
    ["geburtstage im januar wer alles", "pers-f16", "Geburtstage kann ich nicht nennen: Bei niemandem ist einer eingetragen."],
    ["Welche Arbeitsverträge sind befristet und laufen im ersten Quartal aus?", "pers-f18", "In der Verwaltung liegt noch kein Arbeitsvertrag, deshalb kenne ich kein Vertragsende."],
    ["adresse ben noch die alte?", "pers-f15", "Bei Beispiel Ben ist keine Adresse eingetragen."],
    ["wen kann man anrufen wenn dem ben was passiert", "pers-f15", "Bei Beispiel Ben ist kein Notfallkontakt eingetragen."],
    ["Welche Schulungen stehen im Januar an und wer muss hin?", "pers-f8", "Januar 2027: Keine Schulung ist eingetragen."],
    ["helme noch da in M oder muss ich bestellen", "pers-f7", "Bei der Schutzausrüstung ist noch kein Artikel angelegt."],
    ["Wer hat seine Unterweisung für dieses Jahr noch nicht unterschrieben?", "koo-f7", "Ob jemand die Unterweisung des Jahres unterschrieben hat, führe ich nicht als Liste."],
    ["Wann war Ben zuletzt beim Betriebsarzt?", "pers-f1", "Untersuchungen nenne ich hier nicht"],
    ["Ist die Kündigung von Ben bei den Unterlagen abgelegt?", "pers-f12", "„Kündigung“ ist in der Verwaltung nicht als Nachweis angelegt. Deshalb kann ich nicht sagen, ob von Beispiel Ben etwas da ist."],
    ["Hat Ben noch gültige Papiere, um draußen zu arbeiten?", "pers-f3", "Beispiel Ben fehlt noch: Sipo-Schein (abgelaufen 01.12.2026), GEHEIME-UNTERSUCHUNG (abgelaufen 02.12.2026)."],
    ["sipo ausweis vom ben gültig bis?", "pers-f12", "Beispiel Ben: Sipo-Schein ist am 01.12.2026 abgelaufen."],
    ["Ist bei irgendwem die Aufenthaltserlaubnis abgelaufen oder kurz davor?", "pers-f12", "„Aufenthaltstitel“ ist in der Verwaltung nicht als Nachweis angelegt. Deshalb kann ich nicht sagen, wer ihn abgegeben hat."],
    ["erste hilfe schein wer hat den alles, brauch die liste", "pers-f12", "Erste Hilfe: Niemand hat einen gültigen Eintrag."],
    ["Wie viele Leute haben wir im Moment fest angestellt?", "pers-f18", "3 Mitarbeiter sind aktiv, bei 3 fehlt die Vertragsart."],
    ["ben wie oft krank dies jahr", "koo-f7", "Wie oft eine Person krank war, sage ich nicht."],
    ["sind zu viele weg an silvester", "plan-f8", "Donnerstag, 31.12.2026: Niemand ist abwesend gemeldet."],
    ["hat der ben den urlaub jetz genehmigt bekommen oder net", "pers-f6", "Der Urlaub von Beispiel Ben vom 21.12.2026 bis 23.12.2026 ist genehmigt."],
    ["welche sprache spricht ben, wegen dem brief", "pers-f15", "Bei Beispiel Ben ist keine Sprache eingestellt, die App ist dann auf Deutsch."],
    ["Wer darf bei uns alles als Sicherungsaufsicht arbeiten?", "pers-f14", "150 SA: 1 Person hat diese Funktion."],
    ["wer kann alles hib", "pers-f14", "375 HIB: Niemand hat diese Funktion."],
    ["kranke ohne schein nach drei tagen, wer", "pers-f22", "Es fehlt keine Bescheinigung vom Arzt."],
    ["was fehlt noch in der akte von ben", "pers-f2", "Beispiel Ben: Es fehlt ein Pflicht-Nachweis oder er ist abgelaufen."],
    ["wie lange ist anna schon dabei", "pers-f15", "Anna Musterfrau: Es ist kein Eintritt eingetragen."],
    ["ist der urlaub von ben durch", "pers-f6", "Der Urlaub von Beispiel Ben vom 21.12.2026 bis 23.12.2026 ist genehmigt."],
    ["wer hat im märz geburtstag", "pers-f16", "Geburtstage kann ich nicht nennen: Bei niemandem ist einer eingetragen."],
    ["sind noch warnwesten da", "pers-f7", "Bei der Schutzausrüstung ist noch kein Artikel angelegt."],
    ["bis wann ist der erste hilfe kurs von ben gültig", "pers-f12", "Beispiel Ben: Erste Hilfe ist nicht eingetragen."],
    ["wessen vorsorge läuft im januar ab", "pers-f1", "Untersuchungen nenne ich hier nicht"],
    ["wie ist die anschrift von anna", "pers-f15", "Bei Anna Musterfrau ist keine Adresse eingetragen."],
  ]);
});
describe("die Grenzen bleiben", () => {
  it("kein Profil bekommt Datum oder Name einer Untersuchung", () => { for (const d of ["verwaltung", "chefin", "teamleiter", "einsatzleiter", "lohn", "fuhrpark", "kunde"]) { const e = frag(d, "Wann war Ben zuletzt beim Betriebsarzt?"), t = e ? text(e) : ""; expect(t, d).not.toMatch(/GEHEIME|02\.12\.2026/); } });
  it("die Regeln greifen nur in den Profilen des Büros : ein Mitarbeiter liest nichts über andere", () => { for (const q of ["adresse ben noch die alte?", "wen kann man anrufen wenn dem ben was passiert", "was fehlt noch in der akte von ben"]) { const e = frag("ma", q); if (e && e.antwort) expect(String(id(e))).not.toMatch(/pers-f(15|2)$/); } });
});
