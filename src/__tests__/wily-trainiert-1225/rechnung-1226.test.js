// Z0 26.12.2026 (jugement des poids 27d948a492a, décision de COORD) : sur les calculs du planning, un lecteur sûr passe devant la règle ; trois phrases perdues reviennent. Noms inventés.
import { describe, it, expect, vi, beforeEach } from "vitest";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
import * as leser from "../../lib/assistent/trainiert/leser1225.js"; import { planFrage } from "../../lib/assistent/planFrage1225.js"; import { planFrageAus } from "../../lib/assistent/wissen/fragen/leser/planFrage1225.js";
import { maAnWen, tagDerWoche } from "../../modules/assistent/voll1224/maAnWen1226.js"; import { qmOrdre } from "../../modules/assistent/voll1224/qmOrdre1225.js"; import { passt } from "../../modules/assistent/trainiertWache1225.js";
import { fremdesWort } from "../../modules/assistent/voll1224/fremdWort1225.js"; import { schriftdeutsch } from "../../modules/assistent/voll1224/klartextWorte.js";
import { fragenTuerLaden } from "../../lib/assistent/wissen/fragen/tuer.js";
await fragenTuerLaden();   // A5 26.12 : der Wortschatz kommt mit dem Katalog, wie in der App kurz nach dem Feld
const { gegenprobe, leserSetzen } = await import("../../modules/assistent/trainiert1225.js");
const W = { personen: ["Dario Beispiel", "Piet Entwurf"], baustellen: ["Modellingen Hbf", "Testdorf BÜ"], kunden: [] }, jetzt = new Date("2026-12-24T09:00:00+01:00"), namen = ["Linus Tannreich", "Bruno Probst", "Bruno Muster", "Piet Entwurf"];
beforeEach(() => { K["josan:wily_trainiert_1225"] = "an"; });
const probe = (s, id, sicher, h, zweite = 0.02) => { const l = [{ id, sicher }, { id: "plan-f9", sicher: zweite }]; leserSetzen({ ...leser, klassen: () => l, trainiert: () => [{ id, sicher, art: "frage", satz: "Wer hat Nachtschicht?", ruf: `⇢${id} ${s}` }] }); return gegenprobe(s, { drole: "chefin", jetzt, woerter: W, heute: () => h, lies: () => "ja", regelSicher: true }); };
describe("die Rechnungen am Plan", () => {
  it("sicher gelesen, gilt der Leser gegen eine andere Antwort der Regel", () => {
    expect(probe("wer schiebt am dienstag die nacht", "plan-f70", 0.97, "tageslage")).toMatchObject({ satz: "⇢plan-f70 wer schiebt am dienstag die nacht" }); expect(probe("wer ist denn am öftesten in testdorf", "plan-f71", 0.9, "plan-f50")).toMatchObject({ satz: expect.stringMatching(/^⇢plan-f71 /) });
    expect(probe("zeig ma was in der kw zwei so ansteht", "plan-f63", 0.96, "auftrag")).toMatchObject({ satz: expect.stringMatching(/^⇢plan-f63 /) });
  });
  it("nie gegen eine Karte, nie halb sicher, nie bei Urlaub, nie für andere Fragen", () => {
    const satz = (r) => (r && r.satz) || null;
    expect(satz(probe("wer schiebt am dienstag die nacht", "plan-f70", 0.97, "g:po_ein"))).toBeNull(); expect(satz(probe("wer schiebt am dienstag die nacht", "plan-f70", 0.75, "plan-f1"))).toBeNull(); expect(satz(probe("wer schiebt am dienstag die nacht", "plan-f70", 0.82, "plan-f1", 0.4))).toBeNull();
    expect(satz(probe("an welchem tag sind die meisten im urlaub", "plan-f57", 0.95, "pers-f33"))).toBeNull(); expect(satz(probe("wer schiebt am dienstag die nacht", "fz-f1", 0.97, "plan-f1"))).toBeNull(); expect(satz(probe("setz piet am dienstag nachts ein", "plan-f70", 0.97, "auftrag"))).toBeNull();
  });
  it("lesen Regel und Nummer eine andere Rechnung, gilt die Nummer", () => {
    const x = (text) => ({ f: { text }, leute: W.personen.map((name) => ({ name })), jetzt, weeks: [{ blocks: [{ titles: W.baustellen }] }] });
    expect(planFrageAus(x("⇢plan-f64 wann hat der piet nächste woche nix"))).toMatchObject({ was: "tageFrei", person: "Piet Entwurf" }); expect(planFrageAus(x("⇢plan-f50 Wer arbeitet am Montag?"))).toMatchObject({ was: "wer" });
  });
  it("« an welchen Januartagen » nennt den Monat", () => { const o = { orte: W.baustellen, personen: W.personen, jetzt }; expect(planFrage("An welchen Januartagen ist Dario im Dienst?", o)).toMatchObject({ was: "tage", person: "Dario Beispiel", zeiten: [{ von: "2027-01-01", bis: "2027-01-31" }] }); });
});
describe("an wen, welcher Tag", () => {
  it("« sag das dem Linus » geht an Linus, nie ans Büro", () => {
    expect(maAnWen("zug fällt aus, bin erst um dreiundzwanzig uhr da, sag das dem linus", namen, jetzt)).toBe("Schreib Linus Tannreich: Zug fällt aus, bin erst um dreiundzwanzig uhr da");
    for (const s of ["zug fällt aus, bin später da, sag das dem büro", "bin im stau, sag das dem teamleiter", "zaun steht offen, sag das dem bruno"]) expect(maAnWen(s, namen, jetzt)).toBeNull();   // zwei Brunos : niemand wird geraten
  });
  it("nächste Woche Freitag ist nie morgen", () => {
    expect(tagDerWoche("ich brauch nächste woche freitag frei", jetzt)).toBe("ich brauch am 01.01.2027 frei"); expect(tagDerWoche("am Freitag nächste Woche frei bitte", jetzt)).toBe("am 01.01.2027 frei bitte"); expect(tagDerWoche("übernächste woche mittwoch urlaub", jetzt)).toBe("am 06.01.2027 urlaub");
    expect(tagDerWoche("nächste woche montag bis freitag urlaub", jetzt)).toBeNull(); expect(tagDerWoche("am freitag frei", jetzt)).toBeNull(); expect(tagDerWoche("muss ich nächste woche freitag arbeiten", jetzt, true)).toBeNull();
    expect(tagDerWoche("nächste woche montag frei", new Date("2026-12-27T23:30:00+01:00"))).toBe("am 28.12.2026 frei");   // Sonntagnacht in Berlin
    expect(maAnWen("kann ich nächste woche freitag blau machen, also richtig mit urlaubsschein", namen, jetzt)).toBe("Ich möchte am 01.01.2027 Urlaub"); expect(maAnWen("ich will freitag blau machen", namen, jetzt)).toBeNull();
  });
});
describe("was die alten Gewichte noch konnten", () => {
  it("das QM nimmt die Beschwerde eines Kunden selbst auf, am Tag, der war", () => {
    const welt = { data: { weeks: [{ blocks: [{ titles: ["Testdorf BÜ"], days: [{}] }] }], stammdaten: { mitarbeiter: [] } } }, r = qmOrdre("beschwerde von kunde eins aufnehmen, posten war am handy, testdorf dienstagnacht", { kontext: { drole: "qm" }, welt, jetzt });
    expect(r && r.satz).toMatch(/^Erfasse eine Abweichung in Testdorf BÜ am 22\.12\.2026: Beschwerde von Kunde Eins, Posten war am handy/);
  });
  it("Nachweise zur Rechnung geben mahnt niemanden", () => { const x = { id: "g:ln", art: "auftrag", sicher: 0.55, satz: "Mahne die fehlenden Leistungsnachweise an" }; expect(passt(x, "gib die nachweise probeheim november rüber an die rechnung")).toBe("knopf"); expect(passt(x, "mahn die nachweise probeheim november an")).toBe("ja"); });
});
describe("« Zu … finde ich in der App nichts » nur für eine Sache, die es nicht gibt", () => {
  const f = (s) => fremdesWort(s, ["Piet Entwurf"], schriftdeutsch(s, jetzt));
  for (const s of ["Wohin muss Cleo am Neujahrstag?", "nachtdienst am sonntag, wen hammer da", "Wo legen wir in der ersten Januarwoche los", "wer is sonnabend nich verplant", "welcher tag is am vollsten mit leut", "wo hab i den piet am dienstag hingsteckt", "nich jeschriebene rechnungen", "was hemmer für Lohnkoschda gheet", "warum wurde LN-217 nicht anerkannt"]) it(s, () => { expect(f(s)).toBe(""); });
  for (const [s, w] of [["wo liegt das Logbuch", "Logbuch"], ["wann kommt der schornsteinfeger", "schornsteinfeger"], ["putzdienst haus übungsblick wer", "putzdienst"], ["wer hat die Photovoltaik bestellt", "Photovoltaik"]]) it(s, () => { expect(f(s)).toBe(w); });
});
