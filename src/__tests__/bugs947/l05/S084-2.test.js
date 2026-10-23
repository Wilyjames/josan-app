//  S084-2 (MEDIUM) — le plan non lu effacait les pieces LUES.
//
//  Quand la semaine n'etait pas lue, chaque horizon recevait
//  `nachweise: { gelesen: meine !== null, liste: [] }` : la dimension
//  « vorschau » se disait donc MESUREE a zero, alors que la personne avait des
//  pieces perimees sous les yeux ailleurs dans l'app. Un zero mesure est pire
//  qu'une absence : il dit « rien a signaler ».
import { describe, it, expect } from "vitest";
import { lageMitarbeiter, LAGE_STAND } from "../../../lib/smart/lageMitarbeiter.js";

const PERSON = { name: "Adel Mansour", maId: "ma-1" };
const JETZT = new Date("2026-10-16T09:00:00.000Z");

/** Deux pieces de la personne : une perimee, une dont la validite est inconnue. */
const MEINE = [
  { stueck: { name: "Bahnübergangsposten-Schein", stand: "abgelaufen", gueltigBis: "2026-01-31", befristet: true } },
  { stueck: { name: "Sicherungsposten", stand: "unbekannt", gueltigBis: "", befristet: true } },
];

const dim = (r, id) => r.dimensionen.find((d) => d.id === id);

describe("S084-2 — une piece perimee se compte meme sans le plan", () => {
  it("sans la semaine, la Lage le dit — et compte quand meme les pieces", () => {
    const r = lageMitarbeiter({ data: null, person: PERSON, jetzt: JETZT, dossiers: MEINE });
    expect(r.horizonte.every((h) => h.stand === LAGE_STAND.NICHT_GELESEN), "le plan n'a pas ete lu").toBe(true);
    const v = dim(r, "vorschau");
    expect(v.gemessen).toBe(true);
    expect(v.anzahl, "deux pieces a signaler, pas zero").toBe(2);
    for (const h of r.horizonte) {
      expect(h.nachweise.gelesen).toBe(true);
      expect(h.nachweise.liste).toHaveLength(2);
    }
  });

  it("et des pieces NON LUES restent non lues", () => {
    const r = lageMitarbeiter({ data: null, person: PERSON, jetzt: JETZT, dossiers: null });
    expect(dim(r, "vorschau").gemessen).toBe(false);
    for (const h of r.horizonte) expect(h.nachweise.gelesen).toBe(false);
  });

  it("une liste lue et VIDE compte zero, et c'est vrai", () => {
    const r = lageMitarbeiter({ data: null, person: PERSON, jetzt: JETZT, dossiers: [] });
    expect(dim(r, "vorschau").gemessen).toBe(true);
    expect(dim(r, "vorschau").anzahl).toBe(0);
  });
});
