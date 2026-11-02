// ============================================================
//  BUGS-947 / L12 · S167-8 (MEDIUM) — « LA SECONDE MOITIE D'UNE JOURNEE
//  DE BUREAU DISPARAISSAIT DE LA PAIE ».
//
//  `einTagEineKategorie` tient la regle « un jour ne porte qu'une
//  categorie », et son premier geste etait :
//
//      if (alt.kuerzel === e.kuerzel) continue;   // deux fois la meme
//
//  Pour une ABSENCE il a raison : deux entrees Krank sur un jour sont le
//  MEME jour d'absence, et les additionner paierait deux fois une journee
//  qui n'a eu lieu qu'une fois.
//
//  Pour « Buero » c'est l'inverse. Ce sont des HEURES CONSTATEES et
//  VALIDEES — une ligne par saisie de `bueroRepository`, et le Bloc 15
//  dit que seules les validees font foi. Une journee COUPEE (le matin au
//  bureau, le retour le soir) en pose deux, legitimement. Le second bloc
//  etait jete sans un mot : ses heures ne partaient ni au Nachweis, ni a
//  la paie, et personne ne voyait d'erreur.
//
//  La reparation ADDITIONNE pour « Buero » seulement, retire von/bis (ils
//  ne decrivent plus la journee entiere des qu'il y a deux blocs, et les
//  laisser passer pour toute la journee serait un second mensonge) et
//  nomme le nombre de blocs.
// ============================================================
import { describe, it, expect } from "vitest";
import { einTagEineKategorie, kategorienAusDaten } from "../../../modules/lohn/nachweis.js";

const T = "2026-09-14";

describe("S167-8 · deux blocs de bureau le meme jour s'additionnent", () => {
  it("4 h le matin et 3,5 h le soir font 7,5 h, pas 4 h", () => {
    const r = einTagEineKategorie([
      { datum: T, kuerzel: "Büro", stunden: 4, von: "08:00", bis: "12:00" },
      { datum: T, kuerzel: "Büro", stunden: 3.5, von: "17:00", bis: "20:30" },
    ]);
    expect(r).toHaveLength(1);
    expect(r[0].stunden).toBe(7.5);
    expect(r[0].bloecke).toBe(2);
  });

  it("trois blocs aussi, et l'arrondi tient au centime", () => {
    const r = einTagEineKategorie([
      { datum: T, kuerzel: "Büro", stunden: 2.1 },
      { datum: T, kuerzel: "Büro", stunden: 2.2 },
      { datum: T, kuerzel: "Büro", stunden: 1.3 },
    ]);
    expect(r[0].stunden, "jamais 5.600000000000001").toBe(5.6);
    expect(r[0].bloecke).toBe(3);
  });

  it("von/bis tombent : ils ne decrivent plus la journee entiere", () => {
    const r = einTagEineKategorie([
      { datum: T, kuerzel: "Büro", stunden: 4, von: "08:00", bis: "12:00" },
      { datum: T, kuerzel: "Büro", stunden: 3.5, von: "17:00", bis: "20:30" },
    ]);
    expect(r[0].von).toBe("");
    expect(r[0].bis).toBe("");
  });

  it("UN seul bloc garde ses heures ET son von/bis — rien ne change pour lui", () => {
    const r = einTagEineKategorie([
      { datum: T, kuerzel: "Büro", stunden: 4, von: "08:00", bis: "12:00" }]);
    expect(r[0]).toMatchObject({ stunden: 4, von: "08:00", bis: "12:00" });
    expect(r[0].bloecke).toBeUndefined();
  });
});

describe("S167-8 · une ABSENCE reste UN jour", () => {
  for (const k of ["Krank", "Urlaub", "UP", "Feiertag"]) {
    it(`deux entrees ${k} sur un jour ne paient pas deux journees`, () => {
      const r = einTagEineKategorie([
        { datum: T, kuerzel: k, stunden: 8 },
        { datum: T, kuerzel: k, stunden: 8 },
      ]);
      expect(r).toHaveLength(1);
      expect(r[0].stunden, "une journee d'absence n'a eu lieu qu'une fois").toBe(8);
    });
  }

  it("et la PRIORITE entre deux categories differentes ne bouge pas", () => {
    const r = einTagEineKategorie([
      { datum: T, kuerzel: "Urlaub", stunden: 8 },
      { datum: T, kuerzel: "Krank", stunden: 8 },
    ]);
    expect(r[0].kuerzel, "un arret ne se paie pas avec ses conges").toBe("Krank");
    expect(r[0].verdraengt).toBe("Urlaub");
  });

  it("…et le Buero garde sa priorite sur tout le reste", () => {
    const r = einTagEineKategorie([
      { datum: T, kuerzel: "Krank", stunden: 8 },
      { datum: T, kuerzel: "Büro", stunden: 4 },
    ]);
    expect(r[0].kuerzel).toBe("Büro");
    expect(r[0].stunden).toBe(4);
  });
});

describe("S167-8 · par le vrai chemin : deux lignes Buero validees du meme jour", () => {
  it("le Nachweis du mois compte les deux blocs", () => {
    const kats = kategorienAusDaten({ monat: "2026-09",
      ma: { id: "m1", name: "Anna Mueller" },
      buero: [
        { maId: "m1", datum: T, stunden: 4, von: "08:00", bis: "12:00", geprueft: { von: "Lohn" } },
        { maId: "m1", datum: T, stunden: 3.5, von: "17:00", bis: "20:30", geprueft: { von: "Lohn" } },
      ] });
    const tag = kats.filter((x) => x.datum === T);
    expect(tag).toHaveLength(1);
    expect(tag[0].stunden, "la seconde moitie de la journee est payee").toBe(7.5);
  });

  it("une ligne NON validee n'entre toujours pas", () => {
    const kats = kategorienAusDaten({ monat: "2026-09",
      ma: { id: "m1", name: "Anna Mueller" },
      buero: [
        { maId: "m1", datum: T, stunden: 4, geprueft: { von: "Lohn" } },
        { maId: "m1", datum: T, stunden: 3.5 },
      ] });
    expect(kats.filter((x) => x.datum === T)[0].stunden,
      "seules les heures VALIDEES font foi").toBe(4);
  });
});
