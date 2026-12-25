// Z0 25.12 : zehn neue Sätze der LN-Abteilung. Erfundene Welt.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { klartext, frageText } = await import("../../modules/assistent/voll1224/klartext1225.js"); const { diktiert } = await import("../../lib/assistent/sueddeutsch1225.js");
const jetzt = new Date("2026-12-24T10:00:00Z"), welt = { data: { stammdaten: { mitarbeiter: ["Enno Sandmark", "Arvid Brachfeld"].map((name, i) => ({ id: `m${i}`, name })) }, weeks: [{ tag: "x", monday: "2026-12-20T23:00:00Z", blocks: [{ titles: ["Testdorf BÜ"] }, { titles: ["Probeheim Strecke"] }, { titles: ["Modellingen Hbf"] }] }] } };
const z = (drole) => ({ welt, jetzt, kontext: { drole } }), k = (s, d = "lnb") => klartext(diktiert(s), z(d)), f = (s, d = "lnb") => frageText(diktiert(s), z(d));
it("Fragen", () => {
  for (const [s, y] of [["nu sache mal was is heute an elenns reingekomm", "Welche Leistungsnachweise sind heute eingegangen?"], ["gibts für testdorf zwei ma den selben l n vom neunzehnten", "Welche Leistungsnachweise sind für Testdorf BÜ vom 19.12.2026?"], ["wer vergisst'n das immer am meisten mit de zettel", "Wer schuldet mir noch einen Leistungsnachweis?"], ["warum is der von arvid zurück gegangen", "Warum wurde der Leistungsnachweis von Arvid Brachfeld abgelehnt?"],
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
