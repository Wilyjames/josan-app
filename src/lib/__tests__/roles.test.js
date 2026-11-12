// Multi-profils par compte (Wortlaut 18.07 : « le multiple profil pour un email »).
// droleListe() dérive la liste des rôles d'un compte : profiles.droles (tableau)
// sinon [drole] ; dédupliquée, filtrée aux rôles connus, repli sûr sur ["master"].
import { describe, it, expect } from "vitest";
import { droleListe, DISPO_ALLOW, DROLE_IC, DROLE_LABEL, KEIN_PROFIL } from "../roles.js";

describe("droleListe — multi-profils par e-mail", () => {
  it("un seul rôle (compte classique) → [drole]", () => {
    expect(droleListe({ drole: "lohn" })).toEqual(["lohn"]);
  });

  it("plusieurs rôles (droles) → la liste, dans l'ordre", () => {
    expect(droleListe({ droles: ["einsatzleiter", "lohn", "fuhrpark"] }))
      .toEqual(["einsatzleiter", "lohn", "fuhrpark"]);
  });

  it("déduplique et écarte les rôles inconnus", () => {
    expect(droleListe({ droles: ["lohn", "lohn", "bidon", "fuhrpark"] }))
      .toEqual(["lohn", "fuhrpark"]);
  });

  it("droles prioritaire sur drole quand non vide", () => {
    expect(droleListe({ drole: "master", droles: ["lohn", "verwaltung"] }))
      .toEqual(["lohn", "verwaltung"]);
  });

  it("droles vide → repli sur [drole]", () => {
    expect(droleListe({ drole: "statistiker", droles: [] })).toEqual(["statistiker"]);
  });

  // 02.09.2026 — décision de le propriétaire, les 245 : le repli d'un compte sans
  // rôle connu n'est plus ["master"]. Ce que cela remplace : l'assertion
  // « repli sûr ["master"] » qui vivait ici depuis l'origine — le « sûr »
  // désignait le profil LE PLUS PUISSANT de la maison. Le repli est
  // désormais KEIN_PROFIL : aucune vue, aucun droit. Ce banc n'est pas
  // supprimé, il dit la nouvelle règle.
  it("compte sans rôle exploitable → repli sur le profil VIDE, jamais master", () => {
    expect(droleListe(null)).toEqual([KEIN_PROFIL]);
    expect(droleListe({})).toEqual([KEIN_PROFIL]);
    expect(droleListe({ droles: ["inconnu"] })).toEqual([KEIN_PROFIL]);
    expect(DISPO_ALLOW[KEIN_PROFIL], "le profil vide n'ouvre aucune vue").toBeUndefined();
  });

  it("tous les rôles renvoyés existent dans DISPO_ALLOW (aucune vue morte)", () => {
    const l = droleListe({ droles: ["teamleiter", "kraftstoff", "lnb"] });
    for (const d of l) expect(DISPO_ALLOW[d]).toBeTruthy();
  });
});

// ============================================================
//  10.08.2026 — L'ICÔNE D'UN PROFIL DIT SON MÉTIER.
//
//  Sur la page de choix du profil, douze profils portaient le symbole de
//  leur travail et DEUX portaient un classeur : la Verwaltung (🗂️) et le
//  Projektmanager (📁). Les seuls à ne rien dire de ce qu'on fait derrière.
//
//  Ces tests tiennent la règle, pas le goût : un profil par icône, aucune
//  icône générique de dossier, et personne n'est oublié.
// ============================================================
describe("les icônes de profil", () => {
  const droles = Object.keys(DROLE_LABEL);

  it("chaque profil en a une", () => {
    for (const d of droles) expect(DROLE_IC[d], d).toBeTruthy();
  });

  it("aucune n'est un classeur générique — c'était le défaut", () => {
    const ordner = ["📁", "🗂️", "🗂", "📂", "📄", "🗃️", "🗃"];
    for (const d of droles)
      expect(ordner, `${d} porte un dossier au lieu de son métier`).not.toContain(DROLE_IC[d]);
  });

  it("deux profils ne partagent jamais la même — c'est ce qui la rend lisible", () => {
    const vus = new Map();
    for (const d of droles) {
      expect(vus.has(DROLE_IC[d]) ? `${d} = ${vus.get(DROLE_IC[d])}` : "", DROLE_IC[d]).toBe("");
      vus.set(DROLE_IC[d], d);
    }
    expect(vus.size).toBe(droles.length);
  });

  it("la Verwaltung tient des dossiers de PERSONNES, le Projektmanager un cadre contractuel", () => {
    expect(DROLE_IC.verwaltung).toBe("🪪");
    expect(DROLE_IC.projektmanager).toBe("📐");
  });

  it("un profil inconnu n'invente pas d'icône (l'écran a son repli)", () => {
    expect(DROLE_IC.inconnu).toBeUndefined();
  });
});
