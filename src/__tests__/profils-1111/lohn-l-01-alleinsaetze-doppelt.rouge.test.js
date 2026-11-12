// ============================================================
//  RÉÉCRITURE DÉCLARÉE (11.11.2026) : 3e cas réécrit sur le chemin Lohn (lohnEinsaetzeAus),
//  verdict A (b) bus …hd2y, aucune assertion retirée. Le contrat mesure le CHEMIN Lohn,
//  pas allEinsaetze nu. Seule la source du 3e cas change (allEinsaetze(data) →
//  lohnEinsaetzeAus(data)) ; même monde inventé, mêmes 8 appels, même sens.
//  Assertions du 3e cas : 2 avant → 2 après. Assertions du fichier : 6 avant → 6 après.
//  Relecture : A.chef-lib.
// ============================================================
//  PR-lohn-l-01 (.rouge) — `allEinsaetze(data)` RECALCULE TOUTES LES SEMAINES À CHAQUE APPEL.
//  Wortlaut (44) : « PERFORMANCE (pas de double calcul …) ».
//  Mesuré (scripts/profils-1111/lohn-l-profil.mjs, build de prod local, mois plein inventé,
//  25 semaines, 1 ouverture de Lohn (automatisch)) : allEinsaetze 8 appels, weekEinsaetze 285
//  appels (25 semaines × 11), 450 ms de script sur 1 290. Le cache du 03.11
//  (src/lib/weekEinsaetzeCache.js) n'est branché que dans App.jsx (l. 200) ;
//  src/lib/woche.js:971 appelle `weekEinsaetze` nu.
//  Preuve sans horloge : chaque Baustelle compte les lectures de ses `pers`.
//  Rouge aujourd'hui ; vert quand un second `allEinsaetze(data)` du même `data` ne relit plus rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { allEinsaetze } from "../../lib/woche.js";
import { weekEinsaetzeGemerkt } from "../../lib/weekEinsaetzeCache.js";
import { lohnEinsaetzeAus } from "../../modules/lohn/lohnMonatQuelle.js";
import { moisPleinDaten } from "./lohn-l-monde.js";

function mitZaehler() {
  const { data } = moisPleinDaten({ personen: 60, wochen: 25, erster: "2026-07-13" });
  const z = { lectures: 0 };
  for (const w of data.weeks) for (const b of w.blocks) { const pers = b.pers; Object.defineProperty(b, "pers", { get() { z.lectures++; return pers; }, enumerable: true, configurable: true }); }
  return { data, z };
}

describe("PR-lohn-l-01 — allEinsaetze : une fois par semaine et par état, pas une fois par appelant", () => {
  it("témoin : le monde inventé porte bien un mois plein (25 semaines, ≥ 5 000 Einsätze)", () => {
    const { data } = mitZaehler();
    expect(data.weeks.length).toBe(25);
    expect(allEinsaetze(data).length).toBeGreaterThanOrEqual(5000);
  });
  it("témoin : le cache du 03.11 (weekEinsaetzeGemerkt) ne relit pas une semaine inchangée", () => {
    const { data, z } = mitZaehler();
    for (const w of data.weeks) weekEinsaetzeGemerkt(w);
    const une = z.lectures;
    for (let i = 0; i < 7; i++) for (const w of data.weeks) weekEinsaetzeGemerkt(w);
    expect(z.lectures).toBe(une);
  });
  it("ROUGE : 8 appels du chemin Lohn lohnEinsaetzeAus(data) sur le même data (une ouverture de Lohn) ne lisent le plan qu'une fois", () => {
    const { data, z } = mitZaehler();
    lohnEinsaetzeAus(data);
    const une = z.lectures;
    expect(une).toBeGreaterThan(0);
    for (let i = 0; i < 7; i++) lohnEinsaetzeAus(data);
    expect(z.lectures).toBe(une);          // aujourd'hui : 8 × une
  });
  it("ROUGE : lohnEinsaetzeAus(data), la source de la paie, ne relit pas le plan au second appel", () => {
    const { data, z } = mitZaehler();
    lohnEinsaetzeAus(data);
    const une = z.lectures;
    lohnEinsaetzeAus(data);
    expect(z.lectures).toBe(une);
  });
});
