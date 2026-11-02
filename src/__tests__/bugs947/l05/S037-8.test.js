//  S037-8 (MEDIUM) — « um 6.10 Uhr » devenait le 6 octobre.
//
//  `datumAus` lit « 2.10 » comme un jour et un mois, et c'est juste : « 8.12 »
//  est une date legitime. Mais le motif ne regardait pas ce qui SUIT : une
//  heure ecrite au point (« Schicht um 6.10 Uhr ») etait lue comme une date, et
//  la question changeait de jour sans qu'un mot le dise.
import { describe, it, expect } from "vitest";
import { datumAus } from "../../../lib/assistent/lesehilfe.js";

describe("S037-8 — une heure suivie de « Uhr » n'est pas une date", () => {
  it("« Schicht um 6.10 Uhr » ne porte aucune date", () => {
    expect(datumAus("Schicht um 6.10 Uhr")).toBe(null);
  });

  it("« 6.10 h » non plus", () => {
    expect(datumAus("Treffen 6.10 h")).toBe(null);
  });

  it("mais « 8.12 » nu reste une date", () => {
    expect(datumAus("Schicht am 8.12")).toMatchObject({ tag: 8, monat: 12, jahr: null });
  });

  it("et « 8.12.2026 » aussi", () => {
    expect(datumAus("Schicht am 8.12.2026")).toMatchObject({ tag: 8, monat: 12, jahr: 2026 });
  });

  it("une date ET une heure dans la meme phrase : la date gagne sa place", () => {
    expect(datumAus("Am 8.12 um 6.10 Uhr")).toMatchObject({ tag: 8, monat: 12 });
  });

  it("la forme ISO et le mois en lettres ne bougent pas", () => {
    expect(datumAus("2026-12-08")).toMatchObject({ tag: 8, monat: 12, jahr: 2026 });
    expect(datumAus("8. Dezember 2026")).toMatchObject({ tag: 8, monat: 12, jahr: 2026 });
  });
});
