// MA-1 (24.12.2026) — das Büro nach Ideen : Sätze aus dem Examen von Z0 und aus einer Liste, die ohne den Code geschrieben wurde. Je Familie die Frage, die gemeint war.
import { it, expect, vi, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { lauf, laden, KARTE } = await import("./_lauf.js"); const { bueroZiel, nurName, ohneArtikel } = await import("../../lib/assistent/bueroVerstehen1224.js");
beforeAll(async () => { Object.assign(K, KARTE); schalterLeserSetzen(() => K); await laden(); });
const SAETZE = {
  Geld: [["chefin", "wer schuldet uns noch kohle", "wi-f30"], ["chefin", "wer schuldet uns noch geld und wie lang schon", "wi-f30"], ["chefin", "who still hasnt paid us and how much", "wi-f10"], ["lnb", "offene posten liste excel stand heute", "wi-f30"], ["chefin", "was kam dezember rein", "wi-f34"], ["statistiker", "was ham wir november umgesetzt", "wi-f34"], ["chefin", "wieviel ham wir dies jahr schon reingeholt", "wi-f35"], ["chefin", "welche baustelle frisst grad am meisten geld", "wi-f15"], ["chefin", "sprit is das mehr geworden", "fuel-f20"]],
  Leute: [["chefin", "Wie viele Leute haben wir gerade unter Vertrag?", "pers-f9"], ["master", "wer is nächste woche noch nirgends drin", "plan-f2"], ["verwaltung", "wer muss die nächsten 2 mon zum betriebsarzt", "pers-f1"], ["verwaltung", "sind zu viele weg an silvester", "plan-f8"], ["lohn", "wer hat unbezahlt frei genommen dies monat", "pers-f20"], ["verwaltung", "hat jeder ne warnweste und s3 schuhe bekommen oder fehlt wem was", "pers-f17"], ["einsatzleiter", "kw 32 wo fehlt noch wer", "plan-f50"]],
  Autos: [["master", "Steht irgendwo noch ein Auto ohne TÜV rum?", "fz-f3"], ["fuhrpark", "wer hat die beule in den crafter gefahrn", "fz-f7"], ["fahrgemeinschaft", "um wieviel uhr fährt der früheste am montag", "fg-f10"]],
  Haus: [["chefin", "wer pennt grad im haus übungsblick", "unt-f20"], ["unterkunft", "is über weihnachten irgendwer in haus übungsblick", "unt-f12"], ["unterkunft", "wer hat für kw 30 noch keine bude", "unt-f1"]],
  Lager: [["material", "Welche Geräte müssen im Januar geprüft werden?", "koo-f7"], ["material", "bohrmaschine hilti wann muss die wieder zur prüfung", "koo-f7"]],
  "Zweite Liste": [["chefin", "welcher kunde bringt uns am meisten", "wi-f13"], ["master", "wv mitarbeiter ham wir grad aktiv", "pers-f9"], ["teamleiter", "wann gehts morgen los", "nb-f2"], ["teamleiter", "gleis beispiel adresse", "plan-f14"], ["teamleiter", "nummer von ben", "pers-f30"], ["einsatzleiter", "sipo frei freitag nacht", "plan-f23"], ["einsatzleiter", "bahnhof muster kw 3 wer alles", "plan-f50"], ["lohn", "spesen ben beispiel letzter monat", "lohn-f19"], ["lnb", "wer hat sein zettel nich abgegeben", "ln-f1"], ["kraftstoff", "hot oaner am sonntag tankt obwohl koa schicht war", "nb-f7"], ["material", "welche signalhörner müssen zur prüfung", "koo-f7"], ["qm", "darf ben sakra machen", "plan-f23"], ["verwaltung", "max wie oft krank dies jahr", "pers-f32"], ["lohn", "was verdient der max die stunde", "lohn-f17"], ["qm", "bei welcher baustelle war lange keiner mehr zur kontrolle", "qm-f15"] /* Z0 26.12 : « Fehlende Kontrollen » beantwortet genau das */],
  Nachweise: [["master", "ln die seit wochen auf unterschrift warten?", "ln-f9"]],
};
for (const [familie, l] of Object.entries(SAETZE)) it(`${familie} : ${l.length} Sätze finden ihre Frage`, () => expect(l.map(([d, q]) => [q, lauf(q, d).ziel[0].replace("wissen:frage_", "")])).toEqual(l.map(([, q, id]) => [q, id])));
it("ein Auftrag ist hier nie eine Frage ; zwei unbekannte Wörter, ein fremder Name : hier liest niemand", () => {
  for (const q of ["schick allen die offenen rechnungen", "trag 300 euro vorschuss ein", "bestell neue helme", "stunden von erfundener mensch", "kwalumpe fringel rechnung offen"]) expect([q, bueroZiel(q, { personen: ["Max Muster"] }, "chefin")]).toEqual([q, null]);
  expect(bueroZiel("wer schuldet uns noch geld", null, null)).toBe(null);   // ohne Büro-Profil : nie
});
it("« gern », « allen », « quatsch » sind keine Personen ; der Artikel gehört nicht zum Namen", () => {
  for (const w of ["gern", "allen", "denen", "setz", "ändern", "quatsch", "ick", "dit", "etz", "halbe stunde", "geräusch", "sicherungsaufsicht"]) expect([w, nurName(w)]).toEqual([w, ""]);
  expect(nurName("elif rumgemacht")).toBe("elif"); expect(nurName("Karl Muster")).toBe("Karl Muster"); expect(nurName("Hartig")).toBe("Hartig");
  expect(ohneArtikel("was kriegt der max die stunde", { personen: ["Max Muster"] })).toBe("was kriegt max die stunde"); expect(ohneArtikel("steht der kran noch", { personen: ["Max Muster"] })).toBe("steht der kran noch");
});
it("eine neue kurze Frage ist nicht die Fortsetzung der alten ; der Stundensatz, nicht der Monat", async () => {
  const { fragenStellen } = await import("../../lib/assistent/wissen/fragen/index.js"); const { welt } = await import("./_lauf.js"); const { schriftlich } = await import("../../lib/assistent/gesprochen.js");
  const w = welt(), k = { drole: "verwaltung" }, eins = fragenStellen("Wer hat nächste Woche Urlaub?", k, w), nach = (t) => (fragenStellen(t, k, { ...w, fragenVorher: eins.frageStand }) || {}).frage;
  expect(nach("nummer von ben")).toBe("wissen:frage_pers-f11"); expect(nach("und heute?")).toBe(eins.frage);
  expect(schriftlich("was verdient der max die stunde", { personen: ["Max Muster"] }, "lohn")).toMatch(/^⇢lohn-f17 satz /u); expect(lauf("was verdient der max die stunde", "lohn").text).toContain("16,50 € je Stunde");
});
