// ============================================================
//  E8 · U8.3 — UN COEFFICIENT VISIBLE, BORNÉ, RÉINITIALISABLE.
//
//  Contrat, verbatim :
//
//      « Toute correction des futures prévisions doit utiliser un
//        coefficient VISIBLE et RÉINITIALISABLE. PAS D'APPRENTISSAGE
//        OPAQUE. »
//
//  POURQUOI C'EST LA PLUS DANGEREUSE DE E8. Les deux précédentes constatent.
//  Celle-ci AGIT : elle modifie les prévisions futures. Un logiciel qui
//  s'ajuste tout seul et sans le dire devient une boîte noire — et le jour
//  où ses propositions dérivent, personne ne peut remonter à la cause, parce
//  qu'il n'y a **pas de geste humain à retrouver**. C'est U7.4 en pire : là
//  au moins il y avait quelqu'un à qui attribuer le changement.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  un constat systématique donne un coefficient, qui DIT d'où il vient.
//   F2  pas de constat → coefficient neutre, et il le dit.
//   F3  L'EMPILEMENT est impossible : la correction s'applique toujours à la
//       prévision BRUTE, jamais à une prévision déjà corrigée.
//   F4  le coefficient est BORNÉ…
//   F5  …et quand la borne mord, ELLE LE DIT.
//   F6  la remise à zéro rend exactement 1 — pas « la valeur d'avant ».
//   F7  le texte rend le coefficient contestable : nombre, groupe, mesures,
//       date.
//   F8  une prévision inconnue ne se corrige pas — on ne multiplie pas
//       `null`.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  korrekturFaktor, korrigiertePrognose, korrekturZuruecksetzen, korrekturText,
  KORREKTUR_MAX, KORREKTUR_MIN, KORREKTUR_NEUTRAL, systematischeFehler, ACHSE, LAGE,
} from "../logic.js";

const befund = (medianProzent, { n = 6, systematisch = true, gruppe = "Frankfurt" } = {}) =>
  ({ gruppe, n, medianProzent, systematisch, richtung: medianProzent > 0 ? "unterschaetzt" : "ueberschaetzt", grund: "" });

describe("U8.3 — le coefficient se voit, se borne, se remet à zéro", () => {
  it("F1 · un constat systématique donne un coefficient qui dit d'où il vient", () => {
    // « 1,12 depuis le 15.08, sur 6 mesures a Frankfurt » se discute ;
    // « 1,12 » ne se discute pas.
    const k = korrekturFaktor(befund(12), { am: "2026-08-15" });
    expect(k.faktor).toBe(1.12);
    expect(k.aktiv).toBe(true);
    expect(k.gruppe).toBe("Frankfurt");
    expect(k.n).toBe(6);
    expect(k.seit).toBe("2026-08-15");
  });

  it("F2 · pas de constat → coefficient neutre, et il le dit", () => {
    const k = korrekturFaktor(befund(12, { systematisch: false }));
    expect(k.faktor).toBe(KORREKTUR_NEUTRAL);
    expect(k.aktiv).toBe(false);
    expect(korrekturFaktor(null).grund).toBe("kein_befund");
    expect(korrekturText(korrekturFaktor(null))).toMatch(/Keine Korrektur/);
  });

  it("F3 · L'EMPILEMENT est impossible", () => {
    // Si la prevision corrigee servait de base a la mesure suivante,
    // +12 % deviendrait +25 %, puis +40 %… sans que rien ne signale
    // l'emballement. La correction s'applique TOUJOURS a la prevision BRUTE.
    const k = korrekturFaktor(befund(12), { am: "2026-08-15" });
    const a = korrigiertePrognose(8, k);
    expect(a.roh, "la brute reste lisible").toBe(8);
    expect(a.korrigiert).toBeCloseTo(8.96, 2);

    // rejouer sur la MEME brute donne le MEME resultat — pas un empilement
    const b = korrigiertePrognose(8, k);
    expect(b.korrigiert).toBe(a.korrigiert);

    // et un nouveau constat REMPLACE, il ne multiplie pas
    const k2 = korrekturFaktor(befund(12), { am: "2026-09-15" });
    expect(k2.faktor, "toujours 1,12 — pas 1,25").toBe(1.12);
    expect(korrigiertePrognose(8, k2).korrigiert).toBeCloseTo(8.96, 2);
  });

  it("F4 · le coefficient est BORNÉ", () => {
    // Une mauvaise serie (chantier exceptionnel, panne) produirait un
    // facteur de 3 ou 4 qui ruinerait toute la planification.
    expect(korrekturFaktor(befund(300)).faktor).toBe(KORREKTUR_MAX);
    expect(korrekturFaktor(befund(-90)).faktor).toBe(KORREKTUR_MIN);
    expect(KORREKTUR_MAX).toBe(1.5);
    expect(KORREKTUR_MIN).toBe(0.5);
  });

  it("F5 · quand la borne mord, ELLE LE DIT", () => {
    // Un plafond silencieux ferait croire a une mesure.
    const k = korrekturFaktor(befund(300), { am: "2026-08-15" });
    expect(k.begrenzt).toBe(true);
    expect(k.rohFaktor, "la valeur brute reste visible").toBe(4);
    expect(korrekturText(k)).toMatch(/begrenzt/);
    // …et quand elle ne mord pas, on ne le dit pas
    expect(korrekturFaktor(befund(12)).begrenzt).toBe(false);
    expect(korrekturText(korrekturFaktor(befund(12)))).not.toMatch(/begrenzt/);
  });

  it("F6 · la remise à zéro rend exactement 1", () => {
    // Pas « la valeur d'avant » — qui serait encore une memoire. Remettre a
    // zero doit etre une SORTIE COMPLETE.
    const z = korrekturZuruecksetzen("Frankfurt");
    expect(z.faktor).toBe(1);
    expect(z.aktiv).toBe(false);
    expect(z.n).toBe(0);
    expect(z.seit).toBe("");
    expect(z.grund).toBe("zurueckgesetzt");
    expect(korrigiertePrognose(8, z).korrigiert, "la prevision revient a sa brute").toBe(8);
  });

  it("F7 · le texte rend le coefficient contestable", () => {
    const txt = korrekturText(korrekturFaktor(befund(12), { am: "2026-08-15" }));
    expect(txt).toContain("1.12");
    expect(txt).toContain("Frankfurt");
    expect(txt).toContain("6");
    expect(txt).toContain("2026-08-15");
  });

  it("F8 · une prévision inconnue ne se corrige pas", () => {
    // On ne multiplie pas `null` — et surtout on n'en fait pas un zero
    // corrige, qui aurait l'air d'une prevision.
    const k = korrekturFaktor(befund(12));
    const r = korrigiertePrognose(null, k);
    expect(r.korrigiert).toBe(null);
    expect(r.roh).toBe(null);
    expect(r.aktiv).toBe(false);
    expect(r.grund).toBe("keine_prognose");
  });

  it("F9 · bout à bout : de U8.1 à la correction, rien d'opaque", () => {
    // Six mesures reelles -> un constat -> un coefficient -> une prevision
    // corrigee. A chaque etape, ce qui a servi est nomme.
    const zeilen = [10, 14, 11, 13, 12, 15].map((p) => ({
      ref: { baustelle: "Frankfurt" },
      achsen: { [ACHSE.STUNDEN]: { prozent: p, vergleichbar: true, lage: LAGE.GEMESSEN } },
    }));
    const [b] = systematischeFehler(zeilen, { achse: ACHSE.STUNDEN });
    expect(b.systematisch).toBe(true);
    const k = korrekturFaktor(b, { am: "2026-08-15" });
    expect(k.aktiv).toBe(true);
    expect(k.n, "le nombre de mesures traverse toute la chaine").toBe(6);
    const p = korrigiertePrognose(8, k);
    expect(p.korrigiert).toBeGreaterThan(p.roh);
    expect(p.gruppe).toBe("Frankfurt");
  });
});
