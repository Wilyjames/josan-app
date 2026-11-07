// ============================================================
//  LAUF 4 · M4 — LES RÈGLES R10 DE LA FILE NE CACHENT PAS UN DÉFAUT D'APP
//  (verdict C.rel-m4 T1, 07.11.2026 : mutants F1 et F2 survivants)
//
//  `D-RUECKWEG-AUTRE-OBJET` et `D-RUECKWEG-SANS-AKTEUR` rangent une cause chez
//  K4 (la recette d'inverse). Elles ne le font que sur PREUVE, lue dans la
//  recette du geste : un autre objet visé, ou aucun acteur nommé. Sans cette
//  preuve, la cause reste NON RANGÉE (null) — c'est peut-être la porte.
// ============================================================
import { describe, it, expect } from "vitest";

const { defautDe } = await import("../../../docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs");

const rueckweg = (motif) => ({ typ: "KONTROLLE", fam: "RÜCKWEG", verdict: "FAIL", accepte: true, motif,
  mesure: { tor: "sonstigeAntraegeRepository.antragBearbeiten", details: ["state:sonstige_antraege.antraege[4].status : \"pruefung\" → \"genehmigt\""] },
  tor: "sonstigeAntraegeRepository.antragBearbeiten" });
const geste = (renduId) => ({ id: "g-test", ergebnis: { erwartet: "ok", erhalten: "ok", rueckgabe: { id: renduId } } });

describe("② D-RUECKWEG-AUTRE-OBJET : seulement si la recette vise un AUTRE objet", () => {
  const c = rueckweg("sonstigeAntraegeRepository.antragBearbeiten refuse : Antrag nicht gefunden");
  it("la recette vise un autre id que celui que l'aller a rendu : la recette est fausse (K4)", () => {
    expect(defautDe(c, geste("vt2609-av-m01-vorschuss"), { recette: { eingabe: { id: "vt2609-av-m12-vorschuss" } } })).toBe("D-RUECKWEG-AUTRE-OBJET");
  });
  it("F1 — la recette vise l'objet même de l'aller et la porte ne le trouve pas : NON RANGÉ (la porte le perd)", () => {
    expect(defautDe(c, geste("vt2609-av-m01-vorschuss"), { recette: { eingabe: { id: "vt2609-av-m01-vorschuss" } } })).toBe(null);
  });
  it("une recette en gabarit, ou sans recette : rien ne prouve l'autre objet, NON RANGÉ", () => {
    expect(defautDe(c, geste("x"), { recette: { eingabe: { id: "<id rendu par l'aller>" } } })).toBe(null);
    expect(defautDe(c, geste("x"), { recette: null })).toBe(null);
  });
});

describe("③ D-RUECKWEG-SANS-AKTEUR : seulement si la recette ne nomme pas son acteur", () => {
  const c = rueckweg("fuhrparkRepository.fahrzeugAnfrageErledigen refuse : Kein Schreibrecht „Fuhrpark“ — die Freigabe wurde entzogen");
  it("recette sans acteur : elle se joue sous l'acteur de l'aller (K4)", () => {
    expect(defautDe(c, geste("a"), { recette: { tor: "fuhrparkRepository.fahrzeugAnfrageErledigen", eingabe: { id: "a" } } })).toBe("D-RUECKWEG-SANS-AKTEUR");
  });
  it("F2 — la recette NOMME son acteur et la porte le refuse : NON RANGÉ (le droit de l'app peut être cassé)", () => {
    expect(defautDe(c, geste("a"), { recette: { tor: "fuhrparkRepository.fahrzeugAnfrageErledigen", akteur: "fuhrpark", eingabe: { id: "a" } } })).toBe(null);
  });
});

describe("le refus silencieux : un nom à part, parce que le remède est « still »", () => {
  it("refus->still sur « nicht schreiben », LIVE RIGHT REMOVED vert : D-DREHBUCH-REFUS-SILENCIEUX", () => {
    const c = { typ: "ISSUE", fam: "refus->still", accepte: false, motif: null,
      motifErwartet: "Keine Berechtigung: Rolle „Einsatzleitung“ darf im Bereich „Einsatztabelle“ nicht schreiben", tor: "planungRepository.praesenzSetzen" };
    expect(defautDe(c, { id: "g", kontrollen: [{ kontrolle: "LIVE RIGHT REMOVED", verdict: "PASS" }] })).toBe("D-DREHBUCH-REFUS-SILENCIEUX");
    expect(defautDe(c, { id: "g", kontrollen: [{ kontrolle: "LIVE RIGHT REMOVED", verdict: "FAIL" }] })).toBe("D-TORBEREICH");
  });
});
