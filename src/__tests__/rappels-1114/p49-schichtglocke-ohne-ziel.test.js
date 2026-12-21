// P3 P49 (couloir RAPPELS, 14.11.2026) — LA LARGEUR DE L'EXCEPTION K11.7.
//
// K11.7 : une cloche « Schicht » SANS cible n'offre plus « Bestätigen » /
// « Ablehnen », seulement « Im Plan öffnen ». L'hôte du Mitarbeiter
// (App.jsx `onEntscheidung`) ne trouvait aucune Schicht et rendait `true` :
// la cloche passait « erledigt » et la Bestätigung n'était jamais écrite.
//
// CE BANC TIENT LA FRONTIÈRE, parce que c'est elle qui a bougé en reprenant
// le correctif sur le gel 39 : la source écartait les gestes dès qu'il
// manquait `ziel.block` ou `ziel.tag`, ce qui contredisait trois bancs déjà
// verts (notifications/__tests__/logic.test.js l.282 et l.290, n191 ①,
// bugs947/l11 S180-8) et, avec eux, le registre du Wortlaut du 18.07.
// La mesure de K11.7 (Staging 30.10, lecture seule) ne porte que sur des
// cloches SANS ziel : 21 cloches serveur `ziel = null` contre 20 cloches
// d'app à ziel complet. L'exception est posée aussi large que la preuve.
import { describe, it, expect } from "vitest";
import { aktionenFuer, FRIST_TYPEN } from "../../modules/notifications/logic.js";

const NOW = new Date(2026, 9, 1);
const kinds = (n) => aktionenFuer(n, { now: NOW }).map((a) => a.kind);
const cloche = (ziel, typ = "schicht_zuweisung") => ({
  id: "p49", an: "ma:m1", typ, prioritaet: "wichtig",
  titel: "Neue Schicht am 24.09.2026", ...(ziel === undefined ? {} : { ziel }),
});

describe("P49 ① sans cible du tout : un seul geste, « Im Plan öffnen »", () => {
  for (const typ of FRIST_TYPEN) {
    for (const [nom, ziel] of [["ziel absent", undefined], ["ziel null", null], ["ziel vide", {}]]) {
      it(`${typ} · ${nom} : ni Bestätigen ni Ablehnen`, () => {
        const k = kinds(cloche(ziel, typ));
        expect(k, nom).not.toContain("bestaetigen");
        expect(k, nom).not.toContain("ablehnen");
        expect(aktionenFuer(cloche(ziel, typ), { now: NOW }).find((a) => a.prim))
          .toMatchObject({ kind: "nav", label: "Im Plan öffnen", ziel: { tab: "plan" } });
      });
    }
  }
});

describe("P49 ② la cible complète ne bouge pas", () => {
  it("ziel complet : Bestätigen reste le geste premier", () => {
    const n = cloche({ tab: "plan", wi: 0, block: 0, tag: 1 });
    expect(kinds(n)).toContain("bestaetigen");
    expect(aktionenFuer(n, { now: NOW }).filter((a) => a.prim).map((a) => a.kind)).toEqual(["bestaetigen"]);
  });
});

describe("P49 ③ LA FRONTIÈRE : un ziel PARTIEL garde ses gestes (Wortlaut 18.07)", () => {
  // Si ce banc rougit, c'est que l'exception a été élargie au ziel partiel :
  // alors n191 ①, logic.test.js l.282/290 et bugs947 S180-8 rougissent aussi.
  // Cet élargissement demande une décision (question ouverte à M4, 14.11) ;
  // il ne se fait pas par accident.
  it("ziel { tab: 'plan' } (sans block ni tag) : Bestätigen est encore offert", () => {
    expect(kinds(cloche({ tab: "plan" }))).toContain("bestaetigen");
  });
  it("ziel { view, weekTag, tag: null } (cas S180-8) : Bestätigen est encore offert", () => {
    expect(kinds(cloche({ view: "plan", weekTag: "24.8-30.8.26", tag: null }))).toContain("bestaetigen");
  });
});
