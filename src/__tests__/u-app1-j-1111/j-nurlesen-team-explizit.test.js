// Lot j (synthèse M2 …hiyu, komm.md:101/109). App.jsx:6136 (TeamChat) et :5810 (MitteilungenZentrale) ne passaient jamais
// `nurLesen` : la garde Nur-Ansicht des deux composants reste morte sans que la coque le dise. Choix (a) d'A.chef-uniques :
// la coque passe nurLesen={false} EN CLAIR, avec un commentaire, et le comportement ne change pas. Le droit d'écrire dans
// le Team n'est pas tranché : SCHREIB_BEREICHE n'a pas de domaine « chat ». Ce banc épingle cette décision ; le jour où la
// garde passe derrière AUS, il se transpose.
import { describe, it, expect } from "vitest";
import { APP } from "../u-app1-1111/_app.js";
import { SCHREIB_BEREICHE } from "../../lib/roles.js";

const balise = (tag) => {
  const z = APP.filter((l) => l.includes(`<${tag} `) && l.includes('view==="showroom"'));
  expect(z).toHaveLength(1);
  return z[0].slice(z[0].indexOf(`<${tag} `));
};

describe("lot j — nurLesen passé en clair au Team", () => {
  for (const tag of ["TeamChat", "MitteilungenZentrale"]) {
    it(`${tag} reçoit nurLesen={false…} explicitement`, () => {
      expect(balise(tag)).toMatch(/^<\w+ (imTeam )?nurLesen=\{false\/\*[^*]*\*\/\}/);
    });
    it(`${tag} : le commentaire dit pourquoi (droit non tranché, AUS)`, () => {
      const c = /nurLesen=\{false\/\*([^*]*)\*\/\}/.exec(balise(tag))[1];
      expect(c).toContain("SCHREIB_BEREICHE");
      expect(c).toContain("AUS");
    });
  }
  it("le constat tient : aucun domaine « chat » dans SCHREIB_BEREICHE (sinon : brancher la garde)", () => {
    expect(SCHREIB_BEREICHE.chat).toBeUndefined();
  });
});
