// 26.12.2026 — FONCTIONS-2 : das falsch gehörte Fragewort (josan:ohr_leser_1226).
import { afterEach, beforeAll, describe, expect, it } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { anfaenge, anfangRichten, ohneFrage } from "../../lib/stimme/anfangWort1226.js"; import { fernRichten } from "../../modules/assistent/ohrServer.js"; import * as leser from "../../lib/assistent/trainiert/leser1225.js";
beforeAll(async () => { await leser.laden(); await fernRichten({ t: "Guten Morgen", v: null, namen: null }); }, 90000);   // das erste Laden dauert unter Last
const karte = (k) => { schalterLeserSetzen(() => k); _readFromFuerBank(k); }; afterEach(() => { karte({}); });
const liest = (drole) => ({ liest: (s) => leser.klassen(s, { drole })[0] || null, gleich: leser.gleich });
describe("nur das Fragewort", () => {
  it("schlägt nur ähnlich klingende Wörter am Anfang vor", () => { expect(anfaenge("Von kommt mein Lohn.")).toEqual(["Wann kommt mein Lohn"]); expect(anfaenge("Der Zaun ist offen")).toEqual([]); expect(anfaenge("Von mir")).toEqual([]); });
  it("App der Mitarbeiter : gerichtet, wenn der Leser sicher ist", () => { for (const [a, b] of [["Von kommt mein Lohn.", "Wann kommt mein Lohn"], ["Willen muss ich heute arbeiten.", "Wie lange muss ich heute arbeiten"], ["Mitwem Arbeite ich am Dienstag.", "Mit wem Arbeite ich am Dienstag"]]) expect(anfangRichten(a, liest(null)), a).toBe(b); });
  it("richtige Sätze mit diesen Wörtern bleiben", () => { for (const s of ["Von der Leiter ist jemand gefallen", "Vor dem Haus steht ein Zaun", "Für morgen brauche ich neue Handschuhe", "Wir haben kein Material mehr", "Wir sind für heute fertig", "Wenn es regnet, brauche ich eine Jacke", "Aber ich habe keinen Schlüssel"]) expect(anfangRichten(s, liest(null)), s).toBe(null); });
  it("kennt das Haus die übrigen Wörter nicht, wird nichts gedreht", () => { expect(anfangRichten("Von kommt mein Lohn", { ...liest(null), kennt: () => false })).toBe(null); });
});
describe("im Ohr", () => {
  const t = "Von ist meine Nächster Schicht.", hoeren = () => fernRichten({ t, v: null, namen: null });
  it("AUS : der Text bleibt, wie er war", async () => { karte({ "josan:wily_trainiert_1225": "an" }); expect((await hoeren()).text).toBe(t); });
  it("AN : unsicher Gehörtes wird gerichtet und bleibt unsicher ; ohne den Leser von Wily bleibt es", async () => {
    karte({ "josan:wily_trainiert_1225": "an", "josan:ohr_leser_1226": "an" }); const r = await hoeren(); expect(r.text).toBe("Wann ist meine Nächster Schicht"); expect(r.mehr.unsicher).toBe(true);
    karte({ "josan:ohr_leser_1226": "an" }); expect((await hoeren()).text).toBe(t);
  });
  it("AN : sicher Gehörtes bleibt", async () => { karte({ "josan:wily_trainiert_1225": "an", "josan:ohr_leser_1226": "an" }); const s = "Ich möchte Urlaub im November", r = await fernRichten({ t: s, v: null, namen: null }); expect(r.text).toBe(s); });
});
describe("keine Rückfrage, wenn der Leser sehr sicher ist", () => {
  const T = "Wie viel haben wir im November getank?", L = liest("chefin"), auswahl = ["Wie viel gewinn haben wir im November gemacht", "Wie viel liter haben wir im Dezember getankt"];
  it("sicher verstanden : ja ; Kauderwelsch : nein", () => { expect(ohneFrage(T, { ...L, auswahl })).toBe(true); expect(ohneFrage("Fee vielhabin, Fee rinnufin", { ...L, auswahl })).toBe(false); });
  it("ein Name des Hauses, ein Nein oder ein anderes Ohr : die Frage bleibt", () => {
    expect(ohneFrage(T, { ...L, auswahl: ["Wie viel hat Enno getankt"], namen: ["Enno Sandmark"] })).toBe(false); expect(ohneFrage("Wer hat im November nicht getankt", { ...L, auswahl })).toBe(false);
    expect(ohneFrage(T, { ...L, auswahl, hier: "Wer ist heute krank" })).toBe(false); expect(ohneFrage(T, { ...L, auswahl, hier: "wie viel haben wir im november getankt" })).toBe(true);
  });
  it("im Ohr : AUS fragt Wily, AN geht der Satz unsicher ins Feld", async () => {
    const N = { personen: ["Enno Sandmark"], baustellen: ["Musterstadt Gbf"] }, geraet = { vokabeln: async () => new Set("wie viel haben wir im november getankt".split(" ")) }, h = () => fernRichten({ t: T, v: null, namen: N, geraet });
    karte({ "josan:wily_trainiert_1225": "an" }); const a = await h(); karte({ "josan:wily_trainiert_1225": "an", "josan:ohr_leser_1226": "an" }); const b = await h(); expect(a.mehr.gleich).toBeTruthy(); expect(b).toEqual({ text: expect.stringMatching(/^Wie viel haben wir im November getank/u), mehr: { server: true, unsicher: true } });
  });
});
