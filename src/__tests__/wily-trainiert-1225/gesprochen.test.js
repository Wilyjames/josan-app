import { it, expect } from "vitest"; import { gehoertRichten as g } from "../../lib/assistent/gehoert1225.js"; import { selbstKorrektur } from "../../modules/assistent/voll1224/selbstKorrektur.js";
import { geputztLesen, namenlos } from "../../modules/assistent/trainiert1225.js"; import { passt, verliertFilter } from "../../modules/assistent/trainiertWache1225.js";
it("wer Deutsch lernt, stellt « ich » vor das Verb", () => {
  expect(g("wieviel stunden ich habe diese monat schon")).toBe("wieviel stunden habe ich diesen monat schon"); expect(g("Wieviel Tage Urlaub mir bleibt")).toBe("Wieviel Tage Urlaub habe ich noch"); expect(g("wo ich muss morgen arbeiten")).toBe("wo muss ich morgen arbeiten");
  for (const s of ["Wer weiß, wo ich arbeite", "Sag mir wie viel Urlaub ich habe", "wo wohnt ihr, ich habe", "Wo muss ich morgen hin"]) expect(g(s)).toBe(s);
});
it("Tage und Wochen in Mundart, zerteilte Wörter, « zwei und zwanzigsten »", () => {
  expect(g("is do ener doppelt drin nägschd Woch")).toBe("ist da einer doppelt drin nächste Woche"); expect(g("Wer war letscht Woch in Testdorf")).toBe("Wer war letzte Woche in Testdorf"); expect(g("wer hat keine telefon nummer")).toBe("wer hat keine Telefonnummer");
  expect(g("wer war am zwei und zwanzigsten in probeheim")).toContain("am 22. in probeheim"); expect(g("wie ville Urlaub")).toBe("wie viel Urlaub");
});
it("« ne quatsch, mittwoch » : das Zweite gilt", () => {
  expect(selbstKorrektur("mach die aufsicht dienstag, ne quatsch, mittwoch, in testdorf")).toBe("mach die aufsicht mittwoch in testdorf"); expect(selbstKorrektur("pension ab dienstag, nein, ab mittwoch, drei nächte")).toBe("pension ab mittwoch drei nächte"); expect(selbstKorrektur("Bus 6 ab Montag, ne halt, ab Dienstag")).toBe("Bus 6 ab Dienstag");
});
it("der geputzte Satz wird gelesen, solange er derselbe ist", () => {
  expect(geputztLesen("mach für dario pension ab mittwoch drei nächte", "mach für dario pension ab dienstag, nein, ab mittwoch, drei nächte")).toMatch(/ab mittwoch drei/u); const roh = "i brauch für samstag en neunsitzer, isch oiner von de busle frei"; expect(geputztLesen("Frag die Verwaltung: Ich möchte Urlaub", roh)).toBe(roh);
});
it("ein Wort, das kein Name ist, ist keine Lesart ; ein echter unbekannter Name schon", () => {
  const y = (kopf) => ({ antwort: { kopf } }); expect(namenlos(y("„dene Warnleuchten“: Diese Person finde ich nicht."))).toBe(true); expect(namenlos(y("„peter unbekannt“: Diese Person finde ich nicht."))).toBe(false); expect(namenlos(y("„Planck“ finde ich nicht."))).toBe(false); expect(namenlos(y("„Doktor“ finde ich nicht."))).toBe(true); expect(namenlos(y("Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen."))).toBe(true);
  expect(namenlos(y("„Bernd Fremd“: Diese Person finde ich nicht."))).toBe(false); expect(namenlos(y("Bei 3 Personen ist keine Telefonnummer eingetragen."))).toBe(false); expect(namenlos({})).toBe(false);
});
it("Plan « naus an all » ist senden ; « Quartal » bleibt nicht « Monat »", () => { const p = { id: "g:plan-senden", art: "auftrag", satz: "Bereite eine Nachricht mit dem Plan vor" }; expect(passt(p, "Wochenplan naus an all")).toBe("ja"); expect(passt(p, "Wochenplan für Arvid")).toBe("knopf"); expect(verliertFilter("Bereite den Monatsbericht vor", "Quartalsbericht als pdf")).toBe(true); });
it("« Wer war am 22. in … » fragt nach hinten", async () => {
  const { schriftlich } = await import("../../lib/assistent/gesprochen.js"), { zeitLesen } = await import("../../lib/assistent/wissen/fragen/erkennen.js"), W = { personen: [], baustellen: ["Testdorf"], kunden: [], fahrzeuge: [], funktionen: [] };
  const jetzt = new Date("2026-12-25T10:00:00Z"), tag = (s) => zeitLesen(schriftlich(s, W, "chefin"), jetzt).tag; expect(tag("Wer war am 22. in Testdorf")).toBe("2026-12-22"); expect(tag("Wer arbeitet am 22. in Testdorf")).toBe("2027-01-22");
});
