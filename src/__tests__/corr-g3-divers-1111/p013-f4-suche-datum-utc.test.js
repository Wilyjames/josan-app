/* global process */
// ROUGE VOULU : la recherche du Leitstand Kraftstoff date une Anfrage du jour UTC de `createdAt` ; déposée
// entre 00:00 et 01:00 (02:00 l'été) heure allemande, elle s'affiche à la VEILLE — à verdir par la correction
// dans src/modules/kraftstoff/sucheQuellen.js:15 (`tagDe` lit le préfixe AAAA-MM-JJ de la chaîne ISO).
//
// Joué (parcours 013, nuit du 10 au 11.11.2026, horloge réelle du banc) : recherche « Dorian » → toutes les
// lignes « Karlsruhe Gbf · 10.11.2026 · 30,24 € » ; les autres écrans du module datent en heure locale
// (Rückzahlungen : `dateLabel(new Date(createdAt))`, Belege : `tsLabel`). Une Anfrage de 00:30 le 11.11 dirait
// « 10.11 » dans la recherche et « 11.11 » sur sa carte.
import { describe, it, expect } from "vitest";

process.env.TZ = "Europe/Berlin";   // l'entreprise est allemande : le jour est le jour de Berlin
const { kraftstoffSuchQuellen } = await import("../../modules/kraftstoff/sucheQuellen.js");

const zeile = (createdAt) => {
  const [q] = kraftstoffSuchQuellen({ anfragen: [{ id: "a1", name: "Bank Person 001", status: "eingereicht",
    schichtInfo: { baustelle: "Bank Baustelle" }, betragVorschlag: 30.24, createdAt }], fahrzeuge: [] });
  return q.zeile(q.lesen()[0]).bezug;
};

describe("parcours 013 · F4 — la recherche Kraftstoff date en heure allemande", () => {
  it("préalable : l'horloge du banc est à Berlin", () => {
    expect(new Date("2026-11-10T23:30:00.000Z").getDate()).toBe(11);
  });
  it("midi : rien ne change", () => {
    expect(zeile("2026-11-11T11:00:00.000Z")).toBe("Bank Baustelle · 11.11.2026 · 30,24 €");
  });
  it("00:30 le 11.11 à Berlin (= 23:30Z le 10.11) : la ligne dit 11.11.2026, pas 10.11.2026", () => {
    expect(zeile("2026-11-10T23:30:00.000Z")).toBe("Bank Baustelle · 11.11.2026 · 30,24 €");
  });
  it("été : 01:30 le 01.07 à Berlin (= 23:30Z le 30.06) : 01.07.2026", () => {
    expect(zeile("2026-06-30T23:30:00.000Z")).toBe("Bank Baustelle · 01.07.2026 · 30,24 €");
  });
});
