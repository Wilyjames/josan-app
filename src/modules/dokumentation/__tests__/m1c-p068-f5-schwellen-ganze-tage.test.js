// M1.c-projekte (11.11.2026) — P068-F5 (routeur M1.r16c, parcours 068, mineur).
//  Dokumentation › « Schwellen der Auffälligkeiten » acceptait « 5.5 » pour un seuil en JOURS, alors que
//  `tageZwischen` compte des jours entiers (regeln.js). Un seuil en Tage est un entier ; un seuil en
//  Euro garde ses centimes. Banc repris de a/parcours-068-1111 (…ganze-tage.rouge.test.js), sans « .rouge ».
import { describe, it, expect } from "vitest";
import { schwellenFehler, SCHWELLEN } from "../regeln.js";

describe("P068-F5 · un seuil en Tage est un nombre entier de jours", () => {
  it("témoins : -3 refusé, 0 et 7 acceptés, 12,5 € accepté", () => {
    expect(schwellenFehler({ lnTage: -3 })).toBeTruthy();
    expect(schwellenFehler({ lnTage: 0 })).toBeNull();
    expect(schwellenFehler({ lnTage: 7 })).toBeNull();
    expect(schwellenFehler({ differenzEuro: 12.5 })).toBeNull();
  });
  it("5.5 jours est refusé avec son motif", () => {
    expect(schwellenFehler({ lnTage: 5.5 })).toMatch(/Leistungsnachweis fehlt nach \(Tage\).*ganze Tage/);
    expect(schwellenFehler({ dokumentTage: "2.25" })).toBeTruthy();
  });
  it("chaque seuil dont l'identifiant finit par « Tage » refuse une fraction, les autres non", () => {
    for (const s of SCHWELLEN) expect(!!schwellenFehler({ [s.id]: 1.5 }), s.id).toBe(/Tage$/.test(s.id));
  });
});
