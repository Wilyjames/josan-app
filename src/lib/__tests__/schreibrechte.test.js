// Droits d'écriture configurables (Wortlaut : « c'est la règle standard mais la
// règle d'accès et d'écriture en détail du tableau de planification peut être
// changée par l'administrateur, le geschäftsführer ou le chef d'équipe »).
//
// Le danger d'un réglage libre est qu'on puisse se verrouiller dehors. Les deux
// garde-fous testés ici existent pour ça.
import { describe, it, expect } from "vitest";
import {
  schreibRollen, darfSchreiben, schreibRechteFehler, darfFuhrparkSchreiben,
  SCHREIB_BEREICHE, DARF_RECHTE_AENDERN, DISPO_PLAN_SCHREIBT, MATERIAL_SCHREIBT, unentziehbar, BETRIEBSREGELN_ROLLEN } from "../roles.js";

describe("sans surcharge : la règle standard s'applique", () => {
  it("chaque domaine garde sa liste d'origine", () => {
    expect(schreibRollen("plan")).toEqual(DISPO_PLAN_SCHREIBT);
    expect(schreibRollen("material")).toEqual(MATERIAL_SCHREIBT);
    expect(darfSchreiben("plan", "einsatzleiter")).toBe(true);
    expect(darfSchreiben("plan", "kraftstoff")).toBe(false);
  });

  it("un domaine inconnu n'ouvre rien", () => {
    expect(schreibRollen("quatsch")).toEqual([]);
    expect(darfSchreiben("quatsch", "master")).toBe(false);
  });
});

describe("avec surcharge : la décision de la direction s'applique", () => {
  it("un profil peut se voir accorder l'écriture", () => {
    const ov = { plan: ["einsatzleiter", "kraftstoff"] };
    expect(darfSchreiben("plan", "kraftstoff", ov)).toBe(true);
  });

  it("…et un autre se la voir retirer", () => {
    const ov = { plan: ["einsatzleiter"] };
    expect(darfSchreiben("plan", "teamleiter", ov)).toBe(false);
    expect(darfSchreiben("plan", "einsatzleiter", ov)).toBe(true);
  });

  it("chaque domaine se règle SÉPARÉMENT", () => {
    const ov = { plan: ["einsatzleiter"] };
    expect(schreibRollen("material", ov), "Material bleibt beim Standard").toEqual(MATERIAL_SCHREIBT);
  });

  it("le Fuhrpark suit la même mécanique", () => {
    expect(darfFuhrparkSchreiben("kraftstoff")).toBe(false);
    expect(darfFuhrparkSchreiben("kraftstoff", { fuhrpark: ["fuhrpark", "kraftstoff"] })).toBe(true);
  });
});

describe("garde-fous : on ne doit jamais pouvoir verrouiller l'application", () => {
  it("l'Administrator n'est jamais retirable, même si on l'omet", () => {
    const ov = { plan: ["einsatzleiter"] };
    expect(schreibRollen("plan", ov)).toContain("master");
    expect(darfSchreiben("plan", "master", ov)).toBe(true);
  });

  it("une surcharge VIDE retombe sur le standard — pas sur « personne »", () => {
    expect(schreibRollen("plan", { plan: [] })).toEqual(DISPO_PLAN_SCHREIBT);
  });

  it("une surcharge illisible retombe sur le standard", () => {
    expect(schreibRollen("plan", { plan: "einsatzleiter" })).toEqual(DISPO_PLAN_SCHREIBT);
    expect(schreibRollen("plan", { plan: ["profil-das-es-nicht-gibt"] })).toEqual(DISPO_PLAN_SCHREIBT);
  });

  it("les rôles inconnus sont ignorés, les valables conservés", () => {
    const r = schreibRollen("plan", { plan: ["einsatzleiter", "erfunden"] });
    expect(r).toContain("einsatzleiter");
    expect(r).not.toContain("erfunden");
  });
});

describe("validation à la saisie — l'erreur est dite AVANT d'enregistrer", () => {
  it("une liste correcte passe", () => {
    // Q9 (03.09, Wilfrid) : les profils qui changent les droits restent dans la
    // liste la ou le standard les porte — une liste correcte les garde.
    expect(schreibRechteFehler("plan", [...unentziehbar("plan"), "einsatzleiter", "kraftstoff"])).toBeNull();
    expect(schreibRechteFehler("plan", ["einsatzleiter", "kraftstoff"])).toMatch(/behalten ihr Schreibrecht/);
  });

  it("un rôle inexistant est refusé avec son nom", () => {
    expect(schreibRechteFehler("plan", ["erfunden"])).toMatch(/erfunden/);
  });

  it("un domaine inconnu ou une liste absente sont refusés", () => {
    expect(schreibRechteFehler("quatsch", [])).toBeTruthy();
    expect(schreibRechteFehler("plan", null)).toBeTruthy();
  });
});

describe("qui a le droit de changer ces règles", () => {
  it("Administrator, GF et Teamleiter — personne d'autre (Wortlaut)", () => {
    // 27.10.2026 · INHABER (W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 pour CHANGER LES DROITS (DARF_RECHTE_AENDERN = master seul) ; les trois profils gardent les règles d'exploitation (BETRIEBSREGELN_ROLLEN).
    expect([...DARF_RECHTE_AENDERN].sort()).toEqual(["master"]);
    for (const d of ["kraftstoff", "lohn", "material", "lnb", "fuhrpark", "verwaltung", "statistiker"])
      expect(DARF_RECHTE_AENDERN).not.toContain(d);
  });

  // §14.2 (permissionService) : la matrice ne tenait qu'en TROIS domaines, et
  // tout le reste vivait en listes de profils écrites en dur au milieu des
  // écrans. Les domaines des commandes du §14.1 l'ont rejointe — donc ce banc
  // vérifie la forme de CHAQUE domaine, pas une liste figée qui interdirait
  // d'en ajouter un.
  it("les domaines réglables sont nommés et étiquetés", () => {
    const namen = Object.keys(SCHREIB_BEREICHE);
    // les trois d'origine restent, quoi qu'il arrive
    for (const b of ["plan", "material", "fuhrpark"]) expect(namen).toContain(b);
    // et les actes du §14.1 ont chacun leur domaine
    for (const b of ["bestaetigung", "durchfuehrung", "nachtrag", "nachtrag_entscheiden",
      "abschluss", "kraftstoff", "unterkunft", "fahrgemeinschaft", "kosten", "entscheidung"])
      expect(namen, b).toContain(b);
    for (const [name, b] of Object.entries(SCHREIB_BEREICHE)) {
      expect(b.label, name).toBeTruthy();
      expect(Array.isArray(b.standard), name).toBe(true);
      // l'Administrator n'est jamais retirable — sinon un réglage malheureux
      // verrouille l'app sans personne pour la déverrouiller.
      expect(b.standard, name).toContain("master");
    }
  });
});
