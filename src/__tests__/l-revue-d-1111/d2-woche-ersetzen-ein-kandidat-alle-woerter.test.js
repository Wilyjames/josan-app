// ============================================================
//  l-revue-d — D-2 (décision A.chef-lib, 11.11.2026, clause 528) :
//  dispo/wocheErsetzenPlan.js `alleNamenAufloesen`. Avec UN seul candidat, un
//  seul mot commun de quatre lettres suffisait : « Thomas Becker » était relié
//  à « Thomas Schmidt », une autre personne écrite dans « Abgerechnet als ».
//  Règle : le candidat unique n'est relié QUE si tous les mots du classeur sont
//  dans sa fiche (le nom incomplet de la clause 528) ; sinon le nom reste
//  `offen`, écrit tel quel, et aucune fiche ne naît pour lui. Noms inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { alleNamenAufloesen } from "../../lib/dispo/wocheErsetzenPlan.js";

const woche = (namen) => ({ blocks: [{ pers: namen.map((n) => ({ perDay: [{ gemeldet: n, abgerechnet: n }] })) }] });
let n = 0; const idGeber = () => `neu${++n}`;

describe("D-2 · un candidat unique n'est relié que s'il porte tous les mots du classeur", () => {
  it("« Thomas Becker » n'est pas relié à « Thomas Schmidt » : il reste ouvert, aucune fiche ne naît", () => {
    const w = woche(["Thomas Becker"]);
    const r = alleNamenAufloesen(w, [{ id: "t1", name: "Thomas Schmidt" }], idGeber);
    expect(r.verknuepft).toEqual([]);
    expect(r.neueFiches).toEqual([]);
    expect(r.offen.map((x) => x.roh)).toEqual(["Thomas Becker"]);
    expect(w.blocks[0].pers[0].perDay[0]).toMatchObject({ gemeldet: "Thomas Becker", abgerechnet: "Thomas Becker" });
    expect(w.blocks[0].pers[0].perDay[0].abMaId).toBeUndefined();
  });
  it("TÉMOIN : le nom incomplet de la clause 528 (mots dans un autre ordre, fiche plus longue) est relié", () => {
    const w = woche(["Lorenz Quast"]);
    const r = alleNamenAufloesen(w, [{ id: "q1", name: "Quast Lorenz Ebeling" }], idGeber);
    expect(r.verknuepft.map((x) => x.maId)).toEqual(["q1"]);
  });
});
