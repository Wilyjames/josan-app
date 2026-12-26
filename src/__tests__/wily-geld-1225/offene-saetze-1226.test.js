// S1, 26.12.2026 (passe/S1.md, Teil 5) — einzelne Sätze, die keine oder eine falsche Antwort hatten. Der ganze Weg wie in der App. Erfundene Namen.
import { it, expect, beforeAll, afterAll } from "vitest"; import { lies, laden, fragenFirmaSetzen, weltJetzt, KARTE } from "../wily-1224/_lies1225.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { wochenendFrage, wochenendAntwort } from "../../lib/assistent/wochenenden1226.js"; import { offenSatz, zweiFragen } from "../../modules/assistent/voll1224/offen1226.js";
beforeAll(async () => { const K = { ...KARTE, "josan:wissen_voll_1213": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); fragenFirmaSetzen(); await laden(); }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
const J = new Date("2026-12-24T09:00:00+01:00"), P = ["Enno Sandmark", "Alba Testmann"], f = (s) => wochenendFrage(s, { personen: P, jetzt: J });
it("die Frage nach den Wochenenden, und welche Zeit gemeint ist", () => {
  for (const [s, von, bis] of [["Wer hat die letzten zwei Wochen kein freies Wochenende gehabt?", "2026-12-10", "2026-12-24"], ["Wer hatte in den letzten 2 Wochen kein Wochenende frei?", "2026-12-10", "2026-12-24"], ["Wer hat jedes Wochenende gearbeitet?", "2026-11-26", "2026-12-24"], ["Wer war letzten Monat jedes Wochenende im Einsatz?", "2026-11-01", "2026-11-30"], ["Wer hatte im Oktober nie ein Wochenende frei?", "2026-10-01", "2026-10-31"]]) { const q = f(s); expect(q && [q.zeit.von, q.zeit.bis], s).toEqual([von, bis]); expect(q.person).toBe(null); }
  expect(f("Hat Enno jedes Wochenende gearbeitet?").person).toBe("Enno Sandmark"); expect(f("Wie viele Wochenenden hat Alba gearbeitet?").zahl).toBe(true);
  for (const s of ["Wer arbeitet am Wochenende?", "Wer hat nächstes Wochenende frei?", "Wer hat am Wochenende frei?", "Wer will jedes Wochenende arbeiten?", "Plan jedes Wochenende zwei Leute ein", "Wer hat kein Bett am Wochenende?"]) expect(f(s), s).toBe(null);
});
it("gezählt wird jedes Wochenende für sich ; ein Wochenende ohne Plan wird genannt, nie als frei gezählt", () => {
  const q = f("Wer hat jedes Wochenende gearbeitet?"), S = [["2026-11-28", P[0]], ["2026-12-06", P[0]], ["2026-12-12", P[0]], ["2026-12-13", P[0]], ["2026-12-12", P[1]], ["2026-12-09", P[1]]].map(([iso, name]) => ({ iso, name })), plan = (iso) => iso !== "2026-12-19", r = wochenendAntwort(q, { schichten: S, geplant: plan });
  expect(r.kopf).toBe("Die letzten 4 Wochen: 1 Person hatte kein freies Wochenende, bei 3 Wochenenden."); expect(r.zeilen).toEqual([P[0]]); expect(r.grenze).toContain("Ohne Plan in der App: 19.12. und 20.12.");
  expect(wochenendAntwort(f("Hat Alba jedes Wochenende gearbeitet?"), { schichten: S, geplant: plan }).kopf).toBe("Nein. Die letzten 4 Wochen: Alba Testmann hatte 2 von 3 Wochenenden frei."); expect(wochenendAntwort(f("Wie viele Wochenenden hat Enno gearbeitet?"), { schichten: S, geplant: plan }).kopf).toBe("Die letzten 4 Wochen: Enno Sandmark hat an 3 von 3 Wochenenden gearbeitet.");
  expect(wochenendAntwort(q, { schichten: S, geplant: () => false }).kopf).toContain("steht kein Plan in der App"); expect(wochenendAntwort(q, { schichten: S.slice(4), geplant: plan })).toMatchObject({ kopf: "Die letzten 4 Wochen: Niemand hat an allen 3 Wochenenden gearbeitet.", zeilen: ["Alba Testmann: 1 von 3 Wochenenden"] });
});
it("was der Satz meint", () => {
  const o = { welt: weltJetzt(), jetzt: new Date(weltJetzt().jetzt) }, x = (s) => offenSatz(s, o) || {};
  expect(x("Wem haben wir zu viel gezahlt?").satz).toBe("⇢lohn-f13 ueberzahlt"); expect(x("Wer hat den Bohrhammer zurückgebracht?").satz).toBe("⇢mat-f12 zurueck 〔Bohrhammer〕"); expect(x("Welches Haus ist am vollsten?").satz).toBe("⇢unt-f19 auslastung vollste"); expect(x("Tausch die Fahrer von Montag").kopf).toBe("Wer soll fahren?"); expect(x("Kann ich die Leute heimschicken?").kopf).toMatch(/^Das entscheidest du\. Heute arbeite/u);
  for (const s of ["Wer hat den Schlüssel zurückgebracht?", "Tausch die Fahrer Max und Anna am Montag", "Schick die Leute nach Hanau", "Welches Haus ist frei?", "Genehmige den Urlaub", "Sag allen: ihr könnt früher gehen"]) expect(offenSatz(s, o), s).toBe(null);
  expect(zweiFragen("Wie viele Überstunden und wie viel Urlaub hat Enno?").map((z) => z.satz)).toEqual(["Wie viele Überstunden hat Enno?", "Wie viel Urlaub hat Enno?"]); expect(zweiFragen("Überstunden und Urlaub von Enno").map((z) => z.satz)).toEqual(["Wie viele Überstunden hat Enno?", "Wie viel Urlaub hat Enno?"]); expect(zweiFragen("Wie viele Stunden und Pausen hat Enno?")).toBe(null);
});
it("die Antwort kommt aus den echten Zahlen, ohne Zeichen für die Maschine", () => {
  for (const [s, re] of [["Welches Haus ist am vollsten?", /Am vollsten (?:ist|sind) .*Prozent belegt\./u], ["Welches Haus ist am leersten?", /Am leersten (?:ist|sind) /u], ["Wem haben wir zu viel gezahlt?", /zu viel gezahlt/u], ["Wer hat jedes Wochenende gearbeitet?", /Wochenende/u]]) { const r = lies(s, "chefin"); expect(`${r.voll || r.text}`, s).toMatch(re); expect(`${r.voll || r.text}`, s).not.toMatch(/⇢|wird gelesen/u); }
});
it("wie sich die Überstunden entwickeln : Monat für Monat, nie der Umsatz", () => {
  const T = (s) => { const r = lies(s, "chefin"); return `${r.voll || r.text}`; };
  for (const s of ["Entwicklung der Überstunden aller Mitarbeiter je Monat", "Wie haben sich die Überstunden entwickelt?", "Überstunden je Monat"]) { expect(T(s), s).toMatch(/Überstunden|über \d+ Stunden je Schicht/u); expect(T(s), s).not.toMatch(/Umsatz|€|⇢/u); expect(T(s), s).toMatch(/Dezember 2026: .*Monat läuft noch|Nur im |keine Schicht im geladenen Plan|keine Schicht länger als \d+ Stunden/u); }
  expect(T("Wie viele Überstunden hatten wir im November?")).not.toMatch(/gestiegen|gesunken/u);
});
it("26.12. abends, im Schirm gesehen", () => {
  const o = { welt: weltJetzt(), jetzt: new Date(weltJetzt().jetzt) };
  const u = offenSatz("Zieh Enno einen Tag Urlaub ab", o); expect(u.kopf).toBe("Wie meinst du das?"); expect(u.chips.map((c) => c.text)).toEqual(["Urlaubstag eintragen", "Anspruch ändern", "Wie viel ist übrig?"]); expect(offenSatz("Zieh Enno 50 Euro ab", o)).toBe(null);
  expect(`${offenSatz("Kann ich die Leute heimschicken?", o).kopf}`).not.toMatch(/arbeitet (?:[2-9]|\d\d)/u);
  const r = lies("Wer hat den Bohrhammer zurückgebracht?", "chefin"); expect(`${r.voll || r.text}`).toContain("Bohrhammer");
  for (const s of ["Wer hat jedes Wochenende gearbeitet?"]) { const a = lies(s, "chefin"); expect(`${a.voll || a.text}`).not.toContain(".. "); }
});
