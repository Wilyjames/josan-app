// Z0 25.12 : zehn neue Sätze der LN-Abteilung. Erfundene Welt.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { klartext, frageText } = await import("../../modules/assistent/voll1224/klartext1225.js"); const { diktiert } = await import("../../lib/assistent/sueddeutsch1225.js");
const jetzt = new Date("2026-12-24T10:00:00Z"), welt = { data: { stammdaten: { mitarbeiter: ["Enno Sandmark", "Arvid Brachfeld"].map((name, i) => ({ id: `m${i}`, name })) }, weeks: [{ tag: "x", monday: "2026-12-20T23:00:00Z", blocks: [{ titles: ["Testdorf BÜ"] }, { titles: ["Probeheim Strecke"] }, { titles: ["Modellingen Hbf"] }] }] } };
const z = (drole) => ({ welt, jetzt, kontext: { drole } }), k = (s, d = "lnb") => klartext(diktiert(s), z(d)), f = (s, d = "lnb") => frageText(diktiert(s), z(d));
it("Fragen", () => {
  for (const [s, y] of [["nu sache mal was is heute an elenns reingekomm", "Welche Leistungsnachweise sind heute eingegangen?"], ["gibts für testdorf zwei ma den selben l n vom neunzehnten", "Welche Leistungsnachweise sind für Testdorf BÜ vom 19.12.2026?"], ["wer vergisst'n das immer am meisten mit de zettel", "⇢ln-f10 Wer schuldet mir noch einen Leistungsnachweis?"], ["warum is der von arvid zurück gegangen", "Warum wurde der Leistungsnachweis von Arvid Brachfeld abgelehnt?"],
    ["wer war am zwei und zwanzigsten in probeheim und wer davon hat nüscht abgegeben", "Wer war am 22.12.2026 in Probeheim Strecke und welche Leistungsnachweise fehlen für Probeheim Strecke am 22.12.2026?"]]) expect(f(s), s).toBe(y);
});
it("Bemerkung am Nachweis", () => { expect(JSON.stringify(k("bemerkung rein bei modellingen gestern komma zwei stunden warten wegen verspätung"))).toMatch(/Setz im Leistungsnachweis Modellingen Hbf vom 23\.12\.2026 die Bemerkung auf .*warten wegen verspätung/iu); });
it("Stunden eintragen ist keine Nachricht", () => { expect(k("schreib dem arvid für gestern achteinhalb stunden ein", "lohn")).toBe("Korrigiere die Arbeitszeit von Arvid Brachfeld am 23.12.2026: 8,5 Stunden"); expect(String(k("schreib dem arvid er soll gestern nachtragen", "lohn"))).not.toMatch(/Arbeitszeit/); });
it("nichts geht verloren : zwei Funktionen, das Ende der Krankmeldung, der neue Treffpunkt", () => {
  expect(k("Ich brauch zwei SI und einen SA in Modellingen am 29.12., Nachtschicht", "einsatzleiter")).toBe("Leg in Modellingen Hbf am 29.12.2026 2 SI und 1 SA als Posten an für die Nachtschicht"); expect(k("arvid ist seit heute krank, trag ein bis sonntag", "lohn")).toBe("Melde Arvid Brachfeld krank bis 27.12.2026");
  expect(k("der Treffpunkt für den Enno ist jetzt der Bahnhof und nicht mehr der Supermarkt", "fahrgemeinschaft")).toBe("Ändere den Treffpunkt von Enno Sandmark heute auf Bahnhof"); expect(k("arvid behauptet er hätte letzte woche 48 stunden gehabt, was haben wir da stehen", "lohn")).toBe("Wie viele Stunden hatte Arvid Brachfeld letzte Woche?");
});
it("fehlt, fertig, durchwinken", () => {
  for (const [s, y] of [["von wem fehlt mir noch der nachweis für ein und zwanzigsten zwölften", "Welche Leistungsnachweise fehlen am 21.12.2026?"], ["wie viel elenns haben wir im dezember schon fertig", "Wie viele Leistungsnachweise sind im Dezember angenommen?"]]) expect(f(s), s).toBe(y);
  expect(k("testdorf letzte woche komma sind die alle da")).toBe("Welche Leistungsnachweise fehlen für Testdorf BÜ letzte Woche?");
  expect(k("der von arvid passt komma kannste durchwinken")).toBe("Nimm den Leistungsnachweis von Arvid Brachfeld an"); expect(String(k("der von arvid passt nicht komma kannste durchwinken"))).not.toMatch(/^Nimm/);
});
it("eine Zelle des Nachweises berichtigen : Pause, Ende, Funktion ; Fragen und andere Profile bleiben", () => {
  for (const [s, y] of [["bei enno die pause uff fünf und vierzig minuten gestern", "Ändere im Leistungsnachweis bei Enno Sandmark am 23.12.2026 die Pause auf 45"], ["ende war nich achtzehn uhr sondern neunzehn uhr dreißig bei arvid am montag", "Ändere im Leistungsnachweis bei Arvid Brachfeld am 21.12.2026 das Ende auf 19:30"], ["arvid war da aufsicht komma nich posten komma änder ma die funktion", "Ändere im Leistungsnachweis bei Arvid Brachfeld die Funktion auf SA"], ["das is de falsche baustelle uff dem vom arvid komma nich testdorf komma probeheim", "Ändere im Leistungsnachweis bei Arvid Brachfeld die Baustelle auf Probeheim Strecke"], ["setz die pause von enno gestern auf eine halbe stunde", "Ändere im Leistungsnachweis bei Enno Sandmark am 23.12.2026 die Pause auf 30"]]) expect(k(s), s).toBe(y);
  for (const s of ["wie lang war die pause von enno gestern", "hat arvid gestern 45 minuten pause gemacht", "enno soll den nachweis nochmal machen die pause fehlt"]) expect(String(k(s)), s).not.toMatch(/^Ändere/u); expect(String(k("bei enno die pause uff 45 minuten gestern", "lohn"))).not.toMatch(/im Leistungsnachweis/u);
});
it("gefährliche Karten aus der Prüfung : die Tage der Krankmeldung, ein Austritt in der Zukunft löscht niemanden", () => {
  expect(k("arvid krank ab heute drei tage mach rein", "verwaltung")).toBe("Melde Arvid Brachfeld krank vom 24.12.2026 bis 26.12.2026"); expect(k("arvid ist ab morgen krank, 2 tage", "einsatzleiter")).toBe("Melde Arvid Brachfeld krank vom 25.12.2026 bis 26.12.2026"); expect(String(k("arvid ist schon seit drei tage krank", "verwaltung"))).not.toMatch(/krank vom/u);
  expect(k("arvid hört auf ende januar, mach austritt", "verwaltung")).toBe("Arvid Brachfeld hört zum 31.01.2027 auf");
});
it("Nachweise für einzelne Tage : die Tage bleiben im Satz ; eine neue Rolle legt niemand an", async () => {
  expect(k("leg für testdorf montag bis mittwoch die lns an")).toMatch(/^Bereite die Leistungsnachweise der KW \d+ für Testdorf BÜ vor, Montag bis Mittwoch$/u);
  const { nichtHier } = await import("../../modules/assistent/voll1224/bueroSaetze.js"), r = (d) => nichtHier("Bitte richte eine neue Rolle „Praktikant“ ein", { welt, jetzt, kontext: { drole: d } }); expect(r("master").kopf).toMatch(/nichts geändert/u); expect(r("verwaltung")).toBe(null);
});
