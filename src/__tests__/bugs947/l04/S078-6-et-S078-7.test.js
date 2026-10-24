// ============================================================
//  BUGS-947 · L04 · S078-7 CORRIGE, S078-6 REJETE AVEC SA PREUVE.
//  `src/lib/roles.js` schreibRollen / unentziehbar / schreibRechteFehler.
//
//  S078-7 — `SCHREIB_BEREICHE` est un objet LITTERAL : il repond pour
//  « constructor », « toString », « valueOf »… `SCHREIB_BEREICHE["constructor"]`
//  rendait `Object`, qui passe la garde `!def`, puis `[...def.standard]` levait
//  un TypeError sur `undefined`. Les trois portes posent desormais la question
//  sur les clefs PROPRES.
//
//  S078-6 — REJETE. Le constat est juste (une surcharge ecrite a la main peut
//  retirer chefin ou teamleiter alors que `unentziehbar` le leur promet), mais
//  la correction proposee — rajouter ces profils dans la liste EFFECTIVE —
//  contredit une decision de Wilfrid : le commit bb017ec2c (03.09.2026), celui
//  qui POSE Q9, ajoute Q9 a la section « validation a la saisie » de
//  `src/lib/__tests__/schreibrechte.test.js` et laisse dans le MEME COMMIT le
//  banc « …et un autre se la voir retirer » exiger l'inverse. ③ et ④ ci-dessous
//  mesurent les DEUX etages, pour qu'une correction future voie qu'elle en
//  casse un.
// ============================================================
import { describe, it, expect } from "vitest";
import { schreibRollen, darfSchreiben, unentziehbar, schreibRechteFehler,
  DISPO_PLAN_SCHREIBT } from "../../../lib/roles.js";

describe("BUGS-947 L04 · S078-7 · la chaine des prototypes n'est pas un domaine", () => {
  it("① « constructor », « toString », « valueOf » n'ouvrent rien et ne jettent pas", () => {
    for (const faux of ["constructor", "toString", "valueOf", "hasOwnProperty", "__proto__"]) {
      expect(() => schreibRollen(faux), faux).not.toThrow();
      expect(schreibRollen(faux), faux).toEqual([]);
      expect(darfSchreiben(faux, "master"), faux).toBe(false);
      expect(unentziehbar(faux), faux).toEqual([]);
      expect(schreibRechteFehler(faux, ["master"]), faux).toBe("Unbekannter Bereich");
    }
  });

  it("② un domaine qui n'est pas une chaine ne devient pas un domaine", () => {
    for (const faux of [null, undefined, 0, {}, []]) {
      expect(() => schreibRollen(faux)).not.toThrow();
      expect(schreibRollen(faux)).toEqual([]);
    }
  });

  it("③ REFUS S078-6, etage un — la PORTE D'ENTREE refuse de retirer un indecochable (Q9)", () => {
    const weg = DISPO_PLAN_SCHREIBT.filter((r) => r !== "teamleiter" && r !== "master");
    // 24.10.2026, hotfix de Wilfrid, re-visee T11 : « QUI CHANGE LES DROITS
    // N EST PLUS QUI LES GARDE » (roles.js l.1766). Le Teamleiter garde
    // `DARF_RECHTE_AENDERN` et SORT de `SCHREIBRECHT_UNENTZIEHBAR`, qui tient
    // desormais a ses DEUX profils — c'est ce qui decoche sa case. Il n'est
    // donc plus indecochable sur `plan`, ni nulle part ailleurs. Clause
    // remplacee 1:1 : ce que ce point mesure est que la PORTE D ENTREE refuse
    // de retirer un indecochable, et les deux qui le sont le prouvent.
    // Ce rouge etait reste OUVERT sur ma base (contre-epreuve faite, voir
    // RENDU.md) — il est herite du hotfix, pas de ce lot.
    expect(unentziehbar("plan"), "Q9 : les deux profils que l ordre ne nomme pas")
      .toEqual(["master", "chefin"]);
    expect(unentziehbar("plan"), "il s est decoche, et il reste dans DARF_RECHTE_AENDERN")
      .not.toContain("teamleiter");
    expect(schreibRechteFehler("plan", weg), "la saisie est refusee, avec le nom du profil")
      .toMatch(/behalten ihr Schreibrecht/);
  });

  it("④ REFUS S078-6, etage deux — la LISTE EFFECTIVE obeit a ce qui est ECRIT", () => {
    const ov = { plan: ["einsatzleiter"] };
    expect(darfSchreiben("plan", "teamleiter", ov),
      "banc schreibrechte.test.js l.32, laisse vert par le commit qui pose Q9").toBe(false);
    expect(darfSchreiben("plan", "einsatzleiter", ov)).toBe(true);
    expect(schreibRollen("plan", ov), "seul `master` ne se retire jamais de la liste effective")
      .toContain("master");
  });
});
