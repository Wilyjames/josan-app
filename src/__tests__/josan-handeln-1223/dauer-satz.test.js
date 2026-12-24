// S2-HANDELN (23.12.2026) — la phrase du concept devient un ordre permanent ; une question ou un ordre d'une fois n'en devient jamais un.
import { it, expect } from "vitest";
import { dauerAusSatz } from "../../lib/assistent/dauerSatz.js";
const kurz = (s) => { const d = dauerAusSatz(s); return d && [d.satz, d.rhythmus && (d.rhythmus.taeglich ? "t" : d.rhythmus.wochentag), d.rhythmus && d.rhythmus.uhrzeit, d.fehlt]; };

it.each([
  ["Jeden Freitag um 15 Uhr: bereite die LN der Woche vor", ["Bereite die LN der Woche vor", 4, "15:00", null]],
  ["Bereite jeden Freitag um 15 Uhr die LN der Woche vor", ["Bereite die LN der Woche vor", 4, "15:00", null]],
  ["Montags 7:30 Uhr bitte zeig die offenen Posten", ["Zeig die offenen Posten", 0, "07:30", null]],
  ["Täglich um 6:45: Zeig mir die Tageslage", ["Zeig mir die Tageslage", "t", "06:45", null]],
  ["Jeden Tag um 8 Uhr 15: Zeig den Plan", ["Zeig den Plan", "t", "08:15", null]],
  ["Chaque vendredi à 15h30 : prépare les LN", ["Prépare les LN", 4, "15:30", null]],
  ["W każdy piątek o 15:00: przygotuj LN", ["Przygotuj LN", 4, "15:00", null]],
  ["În fiecare luni la ora 9: pregătește LN", ["Pregătește LN", 0, "09:00", null]],
  ["Her cuma saat 15:00: LN hazırla", ["LN hazırla", 4, "15:00", null]],
  ["Every Monday at 9: prepare the LN", ["Prepare the LN", 0, "09:00", null]],
])("%s", (s, soll) => { expect(kurz(s)).toEqual(soll); });

it("ce qui manque se demande, rien n'est deviné", () => {
  expect(kurz("Jeden Freitag: bereite die LN vor")).toEqual(["Bereite die LN vor", null, null, "uhrzeit"]);
  expect(dauerAusSatz("Jeden Montag und jeden Mittwoch um 9 Uhr: zeig die offenen Posten").fehlt).toBe("ein_tag");
  expect(dauerAusSatz("Jeden Montag und Mittwoch um 9 Uhr: zeig die offenen Posten").fehlt).toBe("ein_tag");
  expect(dauerAusSatz("Jeden Freitag um 15 Uhr").fehlt).toBe("auftrag");
});
it.each(["Wer arbeitet jeden Freitag?", "Plane Adel jeden Freitag um 22 Uhr in Kandel", "Bereite die LN am Freitag vor", "Zeig den Plan vom 24.12.", "Erinnere Stefan am Montag um 8 Uhr",
  "Jeden Freitag um 15 Uhr frei?", "Wer ist am Montag frei?", ""])("pas un ordre permanent : %s", (s) => { expect(dauerAusSatz(s)).toBeNull(); });

// S1 (24.12.2026) — « Sag mir jeden Montag … » ist ein Dauerauftrag an Wily, keine Nachricht an jemanden ; die Uhrzeit wird erfragt, nie geraten.
it("« Sag mir jeden … » : Dauerauftrag, die Uhrzeit fehlt ; der behaltene Satz ist eine Frage, die Wily allein lesen kann", () => {
  expect(kurz("Sag mir jeden Montag die offenen Posten")).toEqual(["Zeig mir die offenen Posten", null, null, "uhrzeit"]);
  expect(kurz("Sag mir jeden Montag um 8 Uhr die offenen Posten")).toEqual(["Zeig mir die offenen Posten", 0, "08:00", null]);
  expect(kurz("Sag mir jeden Abend, was morgen ansteht")).toEqual(["Zeig mir, was morgen ansteht", null, null, "uhrzeit"]);
  for (const s of ["Sag Max jeden Montag Bescheid", "Wer arbeitet jeden Montag?", "Schick dem Team jeden Montag den Plan"]) expect(dauerAusSatz(s)).toBe(null);
});
