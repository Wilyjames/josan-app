// ============================================================
//  11.08.2026 — KRAFTSTOFF ET FUHRPARK : CE QUI SE SÉPARE, ET CE QUI NON.
//
//  FAUSSE ALERTE, gardée ici pour qu'on ne la refasse pas. En mesurant les
//  deux profils à l'écran, j'ai vu qu'ils portaient les MÊMES onze écrans
//  `fz*` et j'ai cru à une duplication oubliée, en citant :
//
//      « fuhrpark est un profil a lui tt seul il ne doit pas etre
//        melanger a krafstoff »                                (17.07)
//      « tout le menu fuhrpark qui est dans kraftstoß doit etre
//        transferer … et EFFACER de kraftstoff »               (§124)
//
//  J'ai retiré les onze vues. Le test `audit.menues` (d) l'a refusé — et il
//  avait raison : une instruction PLUS TARDIVE les rétablit,
//
//      « le kraftstoß manager doit avoir COMPLETEMENT ACCES au fuhrparkt
//        EN MODE LESEN UNIQUEMENT nur »                        (§296)
//
//  La leçon n'est pas « j'ai mal lu » : c'est qu'un Wortlaut se lit dans
//  l'ORDRE, et qu'une consigne peut en réviser une autre. Ce que la
//  séparation des profils protège, ce n'est pas le regard — c'est
//  l'ÉCRITURE.
//
//  Ces tests gravent donc la règle telle qu'elle est vraiment : Kraftstoff
//  VOIT tout le Fuhrpark, et n'y ÉCRIT rien.
// ============================================================
import { describe, it, expect } from "vitest";
import { DISPO_ALLOW, SCHREIB_BEREICHE, darfSchreiben, DROLE_LABEL } from "../roles.js";

const FZ = ["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzfuehrerschein",
  "fzadac", "fzwartung", "fzereignis", "fzfahrten", "fzversicherung", "fzkosten"];

describe("Kraftstoff ⇄ Fuhrpark — le regard est commun, la plume ne l'est pas", () => {
  it("① le Kraftstoff VOIT le Fuhrpark en entier (§296)", () => {
    for (const v of FZ) expect(DISPO_ALLOW.kraftstoff, v).toContain(v);
  });

  it("② …et n'y écrit RIEN — c'est là qu'est la séparation", () => {
    expect(darfSchreiben("kraftstoff", "fuhrpark"),
      "« en mode lesen uniquement nur »").toBe(false);
    expect(darfSchreiben("fuhrpark", "fuhrpark")).toBe(true);
  });

  it("③ le domaine d'écriture Fuhrpark n'appartient qu'à trois profils", () => {
    expect([...SCHREIB_BEREICHE.fuhrpark.standard].sort())
      .toEqual(["chefin", "fuhrpark", "master"]);
  });

  it("④ chacun garde SON écran métier", () => {
    expect(DISPO_ALLOW.kraftstoff, "le carburant est son métier").toContain("fuel");
    expect(DISPO_ALLOW.fuhrpark, "le parc n'ouvre pas l'écran carburant").not.toContain("fuel");
  });

  it("⑤ le Fuhrpark n'écrit pas le carburant non plus — la séparation joue dans les DEUX sens", () => {
    expect(darfSchreiben("fuhrpark", "kraftstoff")).toBe(false);
    expect(darfSchreiben("kraftstoff", "kraftstoff")).toBe(true);
  });

  it("⑥ aucune vue en double dans aucun profil", () => {
    // `datencenter` figurait deux fois dans onze profils : une explicitement,
    // une par STATS_BASE. Invisible à l'usage, mais un vrai doublon s'y serait
    // caché sans qu'on le voie.
    const fautes = [];
    for (const [role, vues] of Object.entries(DISPO_ALLOW)) {
      const vu = new Set(), dup = new Set();
      for (const v of vues) { if (vu.has(v)) dup.add(v); vu.add(v); }
      if (dup.size) fautes.push(`${DROLE_LABEL[role] || role} : ${[...dup].join(", ")}`);
    }
    expect(fautes).toEqual([]);
  });

  it("⑦ tous les profils gardent le Datencenter après ce nettoyage", () => {
    for (const [role, vues] of Object.entries(DISPO_ALLOW))
      expect(vues, DROLE_LABEL[role] || role).toContain("datencenter");
  });
});
