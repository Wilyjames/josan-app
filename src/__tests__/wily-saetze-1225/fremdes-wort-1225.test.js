// S2 25.12.2026 : ein Wort, das Wily nirgends kennt, bekommt « finde ich in der App nichts » ; ein bekanntes Wort, ein Name, ein Tippfehler oder ein Verb nie.
import { describe, expect, it } from "vitest"; import { fremdesWort, nichtsDazu, sprichtDavon } from "../../modules/assistent/voll1224/fremdWort1225.js"; import { antwortGewacht } from "../../modules/assistent/voll1224/antwortTraegt1225.js";
import { fragenTuerLaden } from "../../lib/assistent/wissen/fragen/tuer.js";
await fragenTuerLaden();   // A5 26.12 : der Wortschatz kommt mit dem Katalog, wie in der App kurz nach dem Feld
const N = ["Musterstadt Gbf", "Modellingen Hbf", "Enno Sandmark", "Haus Übungsblick", "Absperrgitter (Übung)", "Kleinwagen 7"];
describe("das Wort, das Wily nirgends kennt", () => {
  it.each([["Ist das Briefmarkenalbum vom Kleinwagen 7 für Dezember vollständig?", "Briefmarkenalbum"], ["zweitschlüsel kombi 4 wo is der", ""], ["putzdienst haus übungsblick nä woche wer", "putzdienst"], ["Gibt es dort eine Wünschelrute?", "Wünschelrute"]])("%s", (s, w) => expect(fremdesWort(s, N)).toBe(w));
  it.each(["wer hat am montag frei", "wieviele leute brauchen wir nächste woche in Modellingen", "welche leistungsnachweise fehlen", "was kommt am siebenundzwanzigsten auf uns zu", "wer hat gestern gearbeitet und was wurde abgerechnet", "ist die unterkunft in musterstadt voll", "haben wir genug absperrgitter", "wer hat keine gültige unterweisung", "welche tankbelege fehlen", "wieviele überstunden hat enno", "welche rechnungen sind überfällig", "mich würde mal interessieren wer übermorgen im dienst ist"])("bekannt : %s", (s) => expect(fremdesWort(s, N)).toBe(""));
  const f = (t, art = "antwort") => ({ sprache: "de", art, saetze: [{ text: t, kopf: true }, { text: "Mehr dazu." }], gesten: [] }), o = { kontext: { drole: "chefin" }, welt: { data: { weeks: [], stammdaten: { mitarbeiter: [] } } }, jetzt: new Date("2026-12-25T18:00:00+01:00") };
  it("sagt es vor der Antwort, statt « nicht verstanden », und nur dann", () => {
    const a = antwortGewacht(f("Der Kleinwagen fährt mit Enno."), "Ist das Briefmarkenalbum vollständig?", o); expect(a.saetze.map((s) => s.text)).toEqual([nichtsDazu("Briefmarkenalbum"), "Das Nächste, was ich dazu habe:", "Der Kleinwagen fährt mit Enno.", "Mehr dazu."]);
    expect(antwortGewacht(f("Das habe ich nicht sicher verstanden. Meinst du das eine oder das andere?", "praezisierung"), "Gibt es dort eine Wünschelrute?", o).saetze[0].text).toBe("Zu „Wünschelrute“ finde ich in der App nichts.");
    const g = f("Keine Wünschelrute ist hinterlegt."); expect(antwortGewacht(g, "Gibt es dort eine Wünschelrute?", o)).toBe(g); expect(sprichtDavon("1 Person hat noch keinen Platz im Auto", "mitfahrplatz")).toBe(true);
    const ma = f("Deine Schicht beginnt um 7."); expect(antwortGewacht(ma, "Ist das Briefmarkenalbum vollständig?", { ...o, kontext: { person: { name: "Muster" } } }).saetze[0].text).not.toMatch(/finde ich in der App nichts/);
  });
});
