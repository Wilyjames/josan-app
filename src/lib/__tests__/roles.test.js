// Multi-profils par compte (Wortlaut 18.07 : « le multiple profil pour un email »).
// droleListe() dérive la liste des rôles d'un compte : profiles.droles (tableau)
// sinon [drole] ; dédupliquée, filtrée aux rôles connus, repli sûr sur ["master"].
import { describe, it, expect } from "vitest";
import { droleListe, DISPO_ALLOW } from "../roles.js";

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

  it("compte sans rôle exploitable → repli sûr [\"master\"]", () => {
    expect(droleListe(null)).toEqual(["master"]);
    expect(droleListe({})).toEqual(["master"]);
    expect(droleListe({ droles: ["inconnu"] })).toEqual(["master"]);
  });

  it("tous les rôles renvoyés existent dans DISPO_ALLOW (aucune vue morte)", () => {
    const l = droleListe({ droles: ["teamleiter", "kraftstoff", "lnb"] });
    for (const d of l) expect(DISPO_ALLOW[d]).toBeTruthy();
  });
});
