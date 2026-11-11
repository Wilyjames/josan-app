// ROUGE VOULU : Dokumentation › « Schwellen der Auffälligkeiten » accepte « 5.5 » pour un seuil en JOURS — à verdir par la correction dans src/modules/dokumentation/regeln.js:58-66
// ============================================================
//  PARCOURS 068 (11.11.2026) — Geschäftsführung (seule, avec master, à régler
//  ces seuils : `sonder.doku_schwellen`). Joué à l'écran : « Leistungsnachweis
//  fehlt nach (Tage) » = 5.5 → « ✓ Schwellen gespeichert ». Le même fichier dit
//  (regeln.js:68) « une Auffälligkeit se compte en journées », `tageZwischen`
//  rend des jours ENTIERS : 5,5 jours ne se compare jamais comme la personne
//  le croit (5 ou 6 ?). Le seuil en Euro (Kraftstoff-Differenz) garde ses
//  centimes. « -3 » est déjà refusé — témoin.
// ============================================================
import { describe, it, expect } from "vitest";
import { schwellenFehler } from "../../modules/dokumentation/regeln.js";

describe("PARCOURS 068 · un seuil en Tage est un nombre entier de jours", () => {
  it("témoins : -3 refusé, 0 et 7 acceptés, 12,5 € accepté", () => {
    expect(schwellenFehler({ lnTage: -3 })).toBeTruthy();
    expect(schwellenFehler({ lnTage: 0 })).toBeNull();
    expect(schwellenFehler({ lnTage: 7 })).toBeNull();
    expect(schwellenFehler({ differenzEuro: 12.5 })).toBeNull();
  });
  it("5.5 jours est refusé avec son motif", () => {
    expect(schwellenFehler({ lnTage: 5.5 })).toMatch(/Leistungsnachweis fehlt nach \(Tage\)/);
    expect(schwellenFehler({ dokumentTage: "2.25" })).toBeTruthy();
  });
});
