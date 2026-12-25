// 24.12 — « Ça doit être valable dans tous les profils » : dans l'app du Mitarbeiter, un ordre du bureau se refuse avant tout « Ja », en une phrase ; ses propres gestes restent. Noms inventés.
import { it, expect, beforeEach, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { bueroBefehl, bueroLesen } from "../../modules/assistent/handelnBuero.js";
beforeEach(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));
const JETZT = new Date("2026-12-24T10:00:00Z"), welt = { ma: { id: "m1", name: "Max Muster" }, data: { stammdaten: { mitarbeiter: [] }, weeks: [] } }, kontext = { drole: null, person: { name: "Max Muster" } };
const lies = (s) => bueroBefehl(s, { welt, kontext, jetzt: JETZT });
it("un ordre du bureau : refus dit avant le Ja, avec ce que la personne peut faire elle-même", async () => {
  for (const s of ["Weise der Verwaltung eine Aufgabe zu: Schlüssel prüfen, bis Montag", "Erstell ein neues Projekt: Fulda Nord, Kunde Probe Gleis, Nummer P-77", "Mahne die fehlenden Leistungsnachweise der KW 51 an", "Kopiere die Woche 52 auf die Woche 53", "Fordere die fehlenden Tankbelege an."]) {
    const b = lies(s); expect(b, s).toBeTruthy(); expect(b.buero.zu, s).toContain("Auftrag für das Büro"); const k = await bueroLesen(b, { welt, kontext, jetzt: JETZT });
    expect(k.pruefungen.at(-1), s).toMatchObject({ art: "halt", stand: "verweigert" }); expect(k.pruefungen.at(-1).text).toContain("krank melden"); expect(k.blockiert, s).toBe(true);
  }
});
it("ses propres gestes et ses questions restent à lui", () => {
  expect(lies("Melde mich für morgen krank").buero.zu).toBeNull(); expect(lies("Beantrage Urlaub vom 11.01.2027 bis 15.01.2027").buero.zu).toBeNull();
  for (const s of ["Wann arbeite ich morgen?", "Erinnere mich an den Ausweis"]) expect(lies(s), s).toBeNull(); expect(lies("Frag die Lohnbuchhaltung: Wann kommt mein Lohn?").buero.id).toBe("ma_abteilung");   // S5 25.12 : « Frag … » ist ein Auftrag, die Frage geht wirklich hin
});
