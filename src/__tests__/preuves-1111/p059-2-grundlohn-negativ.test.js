// ROUGE VOULU : Stundenlöhne › Grundlohn « -5 » s'enregistre sans un mot (8 h Urlaub = « -40,00 € » brut au Lohn-Monat) — à verdir par la correction dans src/modules/lohn/stundenlohnTabelle.js (stundenlohnSetzen, l.97 : juger le montant AVANT le chemin « stammdaten »)
// ============================================================
//  PARCOURS 059 (11.11.2026) — Lohnbuchhaltung · Stammdaten (Stundenlöhne).
//
//  Mesuré au navigateur (build de prod, monde de banc PGlite, compte
//  p-rolle-lohn, 1366×768) : Stundenlöhne › ligne « Linus Tannreich » ›
//  colonne Std. → « -5 » puis Tab : aucun message, state:lohnsaetze porte
//  `std: -5` ; Lohn-Monat › Linus Tannreich « Brutto -40,00 € » (8 h Urlaub ×
//  -5 €/h), « Summe 110,00 € » au lieu de 290,00 €. Même chose pour « 0 »
//  et « 99999 » (aucune borne), et pour un Zusatz par Mitarbeiter.
//
//  La maison a DÉJÀ la règle et sa phrase : `konditionFehler`
//  (src/modules/lohn/konditionen.js:162) « Ein Stundensatz ist nie negativ »,
//  et `stundenlohnSetzen` juge déjà « Kein gültiger Betrag » — mais SEULEMENT
//  sur le chemin « kondition » (mois clos ou version datée). Sur le chemin
//  ordinaire (« stammdaten », celui d'un mois ouvert sans version datée,
//  donc le cas de tous les jours), `basis()` écrit sans juger (l.97).
//
//  Ce banc joue `stundenlohnSetzen` à blanc (portes injectées, aucun réseau).
// ============================================================
import { describe, it, expect } from "vitest";
import { stundenlohnSetzen } from "../../modules/lohn/stundenlohnTabelle.js";

const OFFEN = async () => ({ konditionen: [], bau: {}, buero: {} });   // aucun mois clos, aucune version datée → chemin « stammdaten »
const spiel = async (feld, wert) => {
  let basisGerufen = 0;
  const r = await stundenlohnSetzen({ maId: "p059-ma", feld, wert, basis: async () => { basisGerufen++; },
    lesen: OFFEN, konditionSetzen: async () => { throw new Error("pas ce chemin"); }, drole: "lohn", heute: "2026-11-11" })
    .then((x) => ({ ok: x }), (e) => ({ fehler: String(e.message) }));
  return { ...r, basisGerufen };
};

describe("P059-2 · un Stundensatz négatif ou illisible ne s'écrit pas (chemin ordinaire, mois ouvert)", () => {
  it("Grundlohn « -5 » → refus « Ein Stundensatz ist nie negativ », rien d'écrit", async () => {
    const r = await spiel("std", "-5");
    expect(r.basisGerufen, "aujourd'hui : écrit (std: -5 → brut négatif)").toBe(0);
    expect(r.fehler).toMatch(/nie negativ/);
  });

  it("Zusatz par Mitarbeiter et taux fixe de Funktion « -2 » → même refus", async () => {
    for (const feld of ["zusatz:150", "150 SA"]) {
      const r = await spiel(feld, "-2");
      expect(r.basisGerufen, feld).toBe(0);
      expect(r.fehler, feld).toMatch(/nie negativ/);
    }
  });

  it("garde-fous (verts) : « 17.5 », « 0 » et le vide (effacer) s'écrivent comme aujourd'hui", async () => {
    for (const w of ["17.5", "0", ""]) {
      const r = await spiel("std", w);
      expect(r.basisGerufen, JSON.stringify(w)).toBe(1);
      expect(r.fehler, JSON.stringify(w)).toBeUndefined();
    }
  });
});
