// ============================================================
//  JOSAN-P0-004 — DEUX CHIFFRES OFFICIELS POUR LES MÊMES HEURES (06.08.2026).
//
//  Wortlaut, Bloc 11 (mission 48) : « le Zusatz peut être INDIVIDUEL — le
//  barème de Lili (par MA, par code : SI +0, SA +1, ATWS B +2 …). Sans barème
//  propre, le Zusatz GLOBAL du code s'applique. NE LES IMPOSE PAS À TOUS LES
//  MITARBEITER. »
//
//  La PAIE respectait la règle : `rateFor` lisait `l.zusaetze[code]` d'abord,
//  la table globale ensuite. Le NACHWEIS, lui, résolvait le Zusatz de son
//  côté — `funktionsZusatz(f.code, sd.funktionsZusaetze)` — c'est-à-dire la
//  table GLOBALE, et elle seule.
//
//  Conséquence : pour tout Mitarbeiter ayant son propre barème, le
//  Stundenzettel qu'il reçoit annonçait un montant DIFFÉRENT de sa fiche de
//  paie. Deux documents de l'entreprise, deux chiffres, les mêmes heures.
//  Personne ne s'en apercevait tant que les deux barèmes coïncidaient — et le
//  jour où le Lohn-Manager en règle un individuel, il fabrique la divergence
//  sans le savoir.
//
//  La règle est désormais dans UNE seule fonction, `zusatzFuer`, que la paie
//  et le Nachweis lisent tous les deux. C'est le seul remède durable : deux
//  copies d'une règle finissent toujours par diverger.
// ============================================================
import { describe, it, expect } from "vitest";
import { zusatzFuer, rateFor } from "../lib/lohn.js";

const SD = {
  // Barème GLOBAL : ARB vaut +3 € pour tout le monde.
  funktionsZusaetze: { "100": 2, "200": 3 },
  loehne: {
    "ma-global": { std: 18 },                              // aucun barème propre
    "ma-propre": { std: 18, zusaetze: { "200": 5 } },       // ARB négocié à +5
    "ma-zero": { std: 18, zusaetze: { "200": 0 } },         // ARB explicitement à 0
  },
};

describe("le barème individuel prime sur le global", () => {
  it("sans barème propre, le global s'applique", () => {
    expect(zusatzFuer("200 ARB", SD.loehne["ma-global"], SD)).toBe(3);
  });

  it("avec un barème propre, c'est LUI qui compte", () => {
    expect(zusatzFuer("200 ARB", SD.loehne["ma-propre"], SD)).toBe(5);
  });

  it("un barème propre à ZÉRO est une décision, pas une absence", () => {
    // C'est le piège classique : `0` est falsy. S'il retombait sur le global,
    // un Mitarbeiter dont on a explicitement mis le Zusatz à 0 serait payé +3.
    expect(zusatzFuer("200 ARB", SD.loehne["ma-zero"], SD)).toBe(0);
  });

  it("une chaîne vide n'est PAS une décision : le global reprend la main", () => {
    expect(zusatzFuer("200 ARB", { std: 18, zusaetze: { "200": "" } }, SD)).toBe(3);
  });

  it("un code sans barème nulle part vaut zéro, sans exception", () => {
    expect(zusatzFuer("999 Inconnu", SD.loehne["ma-propre"], SD)).toBe(0);
    expect(zusatzFuer("", {}, {})).toBe(0);
    expect(zusatzFuer("200 ARB", null, SD)).toBe(3);
  });
});

describe("la paie et le Nachweis lisent la MÊME règle", () => {
  it("rateFor applique le barème individuel — Grundlohn + Zusatz propre", () => {
    // 18 € de Grundlohn + 5 € de Zusatz négocié = 23 €, pas 21 €.
    expect(rateFor(SD, "ma-propre", "200 ARB")).toBe(23);
  });

  it("et le global pour qui n'a pas de barème propre", () => {
    expect(rateFor(SD, "ma-global", "200 ARB")).toBe(21);
  });

  it("le Zusatz que rateFor ajoute est EXACTEMENT celui de zusatzFuer", () => {
    // Le lien est mecanique : si un jour quelqu'un recopie la règle ailleurs,
    // c'est ce test qui doit tomber.
    for (const cle of ["ma-global", "ma-propre", "ma-zero"]) {
      const l = SD.loehne[cle];
      expect(rateFor(SD, cle, "200 ARB") - Number(l.std),
        `pour ${cle}, la paie doit ajouter le Zusatz de la règle commune`)
        .toBe(zusatzFuer("200 ARB", l, SD));
    }
  });

  it("un taux EXPLICITE saisi pour ce MA garde la priorité sur tout", () => {
    // « Un taux explicite dit déjà le total » — il ne s'additionne pas.
    const sdExpl = { ...SD, loehne: { ...SD.loehne, "ma-expl": { std: 18, "200 ARB": 30, zusaetze: { "200": 5 } } } };
    expect(rateFor(sdExpl, "ma-expl", "200 ARB")).toBe(30);
  });

  it("sans Grundlohn, aucun Zusatz ne paie personne", () => {
    const sdSans = { ...SD, loehne: { ...SD.loehne, "ma-sans": { std: 0, zusaetze: { "200": 5 } } } };
    expect(rateFor(sdSans, "ma-sans", "200 ARB")).toBe(0);
  });
});
