// S2-HANDELN (23.12.2026) — « Erinnere mich … », « Sag mir, wenn … » : le moment juste à Berlin, et ce que Josan ne sait pas observer se dit.
import { it, expect } from "vitest";
import { wacheAusSatz } from "../../lib/assistent/wacheSatz.js";
const J = new Date("2026-12-23T09:00:00Z");   // mercredi 10:00 à Berlin
const w = (s) => wacheAusSatz(s, { jetzt: J, baustellen: ["Hanau Hbf", "Kandel", "Kandel Süd"] });

it("un moment", () => {
  expect(w("Erinnere mich morgen um 8 an den TÜV")).toEqual({ art: "zeit", text: "Denk an den TÜV", am: "2026-12-24T07:00:00.000Z" });
  expect(w("Erinnere mich am Freitag um 14:30 Uhr an die Rechnung.")).toEqual({ art: "zeit", text: "Denk an die Rechnung", am: "2026-12-25T13:30:00.000Z" });
  expect(w("Erinnere mich in 2 Stunden: Kunde anrufen")).toEqual({ art: "zeit", text: "Kunde anrufen", am: "2026-12-23T11:00:00.000Z" });
  expect(w("Erinnere mich am 1.7.2027 an die Prüfung")).toEqual({ art: "zeit", text: "Denk an die Prüfung", am: "2027-07-01T06:00:00.000Z" });   // été : +2
  expect(w("Erinnere mich um 9 an den Anruf").am).toBe("2026-12-24T08:00:00.000Z");   // 9 h est passé : demain
  expect(w("Erinnere mich am Mittwoch um 9 an den Anruf").am).toBe("2026-12-30T08:00:00.000Z");
});
it("ce qui manque se dit", () => {
  expect(w("Erinnere mich heute um 7 an den Anruf").fehlt).toEqual(["wache_vorbei"]);
  expect(w("Erinnere mich an den Anruf").fehlt).toEqual(["zeit"]);
  expect(w("Erinnere mich morgen um 8").fehlt).toEqual(["wache_text"]);
  expect(w("Erinnere mich morgen um 28 Uhr an x").fehlt).toEqual(["uhrzeit"]);
});
it("un LN attendu : le chantier du plan, jamais deviné entre deux", () => {
  expect(w("Sag mir, wenn der LN Hanau da ist")).toMatchObject({ art: "ln", baustelle: "Hanau Hbf", kw: null });
  expect(w("Sag mir Bescheid, wenn der Leistungsnachweis von Kandel Süd KW 52 eintrifft")).toMatchObject({ baustelle: "Kandel Süd", kw: 52 });
  expect(w("Sag mir Bescheid, wenn ein Leistungsnachweis eintrifft.")).toMatchObject({ art: "ln", baustelle: null });
  expect(w("Sag mir, wenn der LN Nirgendwo da ist").fehlt).toEqual(["wache_ort"]);
});
it("une condition que le serveur n'observe pas, et les autres phrases", () => {
  expect(w("Sag mir, wenn es regnet").fehlt).toEqual(["wache_art"]);
  for (const s of ["Erinnere Max an den LN", "Wer arbeitet morgen?", "Sag mir die Adresse von Kandel"]) expect(w(s), s).toBeNull();
});
