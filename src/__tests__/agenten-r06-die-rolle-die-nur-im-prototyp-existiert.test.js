// ============================================================
//  R06 · LE VALIDATEUR DES DROITS ACCEPTE DES PROFILS QUI N'EXISTENT
//  PAS — ET L'APPLIQUEUR LES INSCRIT.
//
//  CE QUI L'A FAIT NAÎTRE. La matrice réglable (roles.js l.526-584,
//  Wortlaut §14.2) tient sur deux fonctions et une seule question :
//  « ce nom est-il un profil de la maison ? ». Elles la posent ainsi :
//
//    l.567  const gueltig = roh.filter((r) => DISPO_ALLOW[r]);
//    l.581  const unbekannt = rollen.filter((r) => !DISPO_ALLOW[r]);
//
//  `DISPO_ALLOW` est un objet littéral : il hérite d'Object.prototype.
//  `DISPO_ALLOW["toString"]`, `DISPO_ALLOW["constructor"]`,
//  `DISPO_ALLOW["valueOf"]`, `DISPO_ALLOW["hasOwnProperty"]` sont donc
//  tous VRAIS — et ce ne sont pas des profils. La maison connaît la
//  forme juste et l'écrit vingt lignes plus haut, dans `droleListe`
//  (l.456) : `const known = Object.keys(DISPO_ALLOW);`. C'est cette
//  divergence entre deux façons de poser la même question qui est
//  mesurée ici.
//
//  CE QUI EST MESURÉ — `schreibRechteFehler`, `schreibRollen`,
//  `darfSchreiben` et `droleListe`, importées et exercées. Aucune
//  supposition sur un écran.
//
//  LE SCÉNARIO, concret. Le Teamleiter (DARF_RECHTE_AENDERN l.559) règle
//  le domaine « plan ». La liste enregistrée contient une entrée abîmée
//  par une migration ou une saisie : `["einsatzleiter","toString"]`.
//   · `schreibRechteFehler("plan", ["einsatzleiter","toString"])` → null.
//     L'app dit « aucune erreur » et enregistre.
//   · `schreibRollen("plan", { plan:["toString"] })` → ["master","toString"].
//     La Geschäftsführung, le Teamleiter et l'Einsatzleitung PERDENT
//     l'écriture de l'Einsatztabelle, sans un mot, au profit d'un nom qui
//     n'a jamais existé.
//   · `darfSchreiben("plan","toString",{plan:["toString"]})` → true : la
//     matrice accorde un droit d'écriture à une méthode d'Object.
//  Une écriture de droits qui MENT sur sa propre validité, puis qui
//  retire une porte à trois profils réels : c'est le pire silence, celui
//  où tout paraît avoir marché.
//
//  QUATRIÈME MESURE, la même famille — `schreibRollen` rend la liste
//  STANDARD par RÉFÉRENCE (l.566 `return def.standard;`). L'appelant qui
//  trie ou pousse dans le tableau reçu modifie la matrice du module pour
//  toute la session. Une porte de droits ne se prête pas.
//
//  RÈGLE MÉTIER — non : rien ici ne demande à Wilfrid de trancher qui a
//  le droit de quoi. La règle est déjà écrite ; c'est sa garde qui ne
//  tient pas.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  schreibRechteFehler, schreibRollen, darfSchreiben, droleListe,
  DISPO_PLAN_SCHREIBT, SCHREIB_BEREICHE, DISPO_ALLOW,
} from "../lib/roles.js";

/** Des noms qui ne sont pas des profils, mais que tout objet littéral porte. */
const NICHT_PROFILE = ["toString", "constructor", "valueOf", "hasOwnProperty"];

describe("R06 · garde-fou du banc — la brèche est bien celle-là", () => {
  it("aucun de ces noms n'est un profil de la matrice", () => {
    for (const n of NICHT_PROFILE) expect(Object.keys(DISPO_ALLOW)).not.toContain(n);
  });
  it("… et pourtant la lecture par propriété les rend tous vrais", () => {
    for (const n of NICHT_PROFILE) expect(Boolean(DISPO_ALLOW[n])).toBe(true);
  });
  it("SAIN — `droleListe` pose la question de la bonne façon (Object.keys)", () => {
    expect(droleListe({ droles: ["toString", "chefin"] })).toEqual(["chefin"]);
  });
  it("SAIN — un vrai profil inconnu, lui, est bien nommé par le validateur", () => {
    expect(schreibRechteFehler("plan", ["haustechnik"])).toContain("haustechnik");
  });
  it("SAIN — un domaine inconnu se ferme, il ne s'ouvre pas", () => {
    expect(schreibRollen("gibtsnicht", {})).toEqual([]);
    expect(darfSchreiben("gibtsnicht", "master")).toBe(false);
  });
});

describe("R06 · la surcharge des droits d'écriture, aux bords", () => {
  it.fails("① le validateur nomme un « profil » qui n'existe que dans le prototype", () => {
    expect(schreibRechteFehler("plan", ["einsatzleiter", "toString"])).toMatch(/toString/);
  });

  it.fails("② une surcharge faite de ces seuls noms retombe sur la règle standard", () => {
    // Aujourd'hui : ["master","toString"] — trois profils réels perdent le plan.
    expect(schreibRollen("plan", { plan: ["toString", "valueOf"] }))
      .toEqual(SCHREIB_BEREICHE.plan.standard);
  });

  it.fails("③ l'Einsatzleitung ne perd pas l'Einsatztabelle au profit d'un mot vide", () => {
    expect(schreibRollen("plan", { plan: ["toString"] })).toContain("einsatzleiter");
  });

  it.fails("④ aucun droit d'écriture ne s'accorde à une méthode d'Object", () => {
    expect(darfSchreiben("plan", "constructor", { plan: ["constructor"] })).toBe(false);
  });

  it.fails("⑤ la liste standard ne se prête pas : l'appelant reçoit une copie", () => {
    expect(schreibRollen("plan", {})).not.toBe(DISPO_PLAN_SCHREIBT);
  });
});
