import { it, expect } from "vitest"; import { gehoertRichten } from "../../lib/assistent/gehoert1225.js"; import { arbeiterSatz, tagBleibt } from "../../modules/assistent/voll1224/arbeiterSatz1225.js";
const jetzt = new Date("2026-12-16T10:00:00+01:00"), satz = (q) => (arbeiterSatz(q, { jetzt }) || {}).satz || null;   // ein Mittwoch
it("wer frei haben will, stellt einen Antrag, mit seinem Tag", () => {
  expect(satz("kann ich nächste woche mittwoch frei haben arzt termin")).toBe("Ich möchte Urlaub am 23.12. wegen Arzttermin");
  expect(satz("kann ich nächste woche montag frei haben")).toBe("Ich möchte Urlaub am 21.12."); expect(satz("darf ich nächste woche sonntag frei haben")).toBe("Ich möchte Urlaub am 27.12.");
  expect(satz("kann ich am Dienstag frei bekommen")).toBe("Ich möchte Urlaub am Dienstag"); expect(satz("i need day off next friday")).toBe("Ich möchte Urlaub am Freitag");
  expect(satz("je veux 3 jours de congé en février")).toBe("Ich möchte 3 Tage Urlaub im Februar"); expect(satz("kann ich im februar 2 wochen urlaub haben")).toBe("Ich möchte 2 Wochen Urlaub im Februar");
  expect(satz("kann ich am 23. und 24. frei haben")).toBe("Ich möchte Urlaub vom 23.12. bis 24.12."); });
it("wer fragt, bekommt seinen Plan ; mehrere Tage, ein Kollege, verneint : hier wird nicht geraten", () => {
  for (const q of ["hab ich am freitag frei", "wann kann ich frei haben", "kann mein kollege morgen frei haben", "darf ich morgen nicht frei haben", "kann ich freitag frei haben und montag auch", "kann ich morgen früher gehen", "ist mein urlaub im februar genehmigt", "kann ich meine überstunden frei nehmen", "kann ich am 23. und 27. frei haben", "kann ich vom 5. bis 9. januar frei haben", "ich will wissen wie viel urlaub ich habe"]) expect([q, satz(q)]).toEqual([q, null]);
  expect(satz("wann hab ich wieder frei nach diese woche")).toBe("Wann habe ich wieder frei?"); });
it("der Bus, der Krankenschein, das Essen", () => {
  expect(satz("der bus ist nicht gekommen")).toBe("Problem mit der Fahrt: Der bus ist nicht gekommen"); expect(satz("ist der bus nicht gekommen?")).toBe(null); expect(satz("der bus kommt nicht vor 6 uhr")).toBe(null);
  expect(satz("ich war beim arzt und hab die krankmeldung hier")).toBe("Hier ist mein Krankenschein"); expect(satz("ich habe noch keine krankmeldung")).toBe(null); expect(satz("wo ist mein krankenschein")).toBe(null);
  expect(arbeiterSatz("hab hunger wo kann man essen hier").f.kopf).toMatch(/steht nicht in deiner App/u); expect(arbeiterSatz("wo ist meine baustelle")).toBe(null); });
it("das Mikrofon trennt den Wochentag : er wird wieder ein Wort, ein freier Tag bleibt einer", () => {
  expect(gehoertRichten("mit wem arbeite ich am donners tag")).toBe("mit wem arbeite ich am Donnerstag"); expect(gehoertRichten("kann ich am dienst tag frei bekommen")).toBe("kann ich am Dienstag frei bekommen"); expect(gehoertRichten("frei tag oder sams tag")).toBe("Freitag oder Samstag");
  expect(gehoertRichten("ich brauche einen frei tag")).toBe("ich brauche einen frei tag"); expect(gehoertRichten("guten tag")).toBe("guten tag"); });
it("der genannte Tag bleibt im umgeschriebenen Satz ; eigene Worte bleiben unberührt", () => {
  expect(tagBleibt({ satz: "Mit wem arbeite ich heute?" }, "Wer ist am Dienstag mit mir im Team?")).toEqual({ satz: "Mit wem arbeite ich am Dienstag?" }); expect(tagBleibt({ satz: "Wer ist heute mit mir im Team?" }, "Mit wem arbeite ich am 29.12.?")).toEqual({ satz: "Wer ist am 29.12. mit mir im Team?" });
  expect(tagBleibt({ satz: "Wer ist heute mit mir im Team?" }, "Wer ist am Dienstag mit mir im Team?")).toBe(null); const brief = { satz: "Schreib der Disposition: Ich komme heute später" }; expect(tagBleibt(brief, "sag am Dienstag bescheid")).toBe(brief);
  expect(satz("wer ist am dienstag sakra")).toBe("Mit wem arbeite ich am Dienstag?"); expect(satz("wie heißt mein teamleiter")).toBe("Wer ist mein Teamleiter?"); expect(satz("wer ist mein teamleiter")).toBe(null); });
