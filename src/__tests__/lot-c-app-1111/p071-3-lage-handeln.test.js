// P071-3 (mineur, part App.jsx) — la Lage ordonnait « Bestätigungen nachfassen » / « Anträge entscheiden »
// à un profil qui ne peut que LIRE ces écrans (QM). L'appel passe maintenant `handeln` : les vues où le
// profil AGIT. (Le verbe constatif lui-même est la part de startTag.js, chez la revue smart.)
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { darfSchreiben } from "../../lib/roles.js";

const z = zeile("erledigen={dispoErledigen({bestaetigung:");
const ausdruck = /erledigen=\{(dispoErledigen\(\{.*?\}\))\}/.exec(z)[1];
const handeln = (drole, allow) => ausfuehren(`return ${ausdruck};`, { postUngelesen: 0, dispoErledigen: (x) => x, week: null, ub: {}, dispoBestaetigung: () => null,
  lnOffen: 0, openA: 0, openAEnt: 0, openS: [], openSEnt: 0, unread: 0, allow, drole, darfSchreiben, data: { stammdaten: {} } }).handeln;

describe("LOT C · P071-3 — la Lage sait où le profil agit", () => {
  const allow = ["lage", "unbest", "antr", "ln", "msgs"];
  it("QM (lecture seule) : ni Bestätigungen ni Anträge dans `handeln`", () => {
    expect(handeln("qm", allow)).not.toContain("unbest");
    expect(handeln("qm", allow)).not.toContain("antr");
  });
  it("Einsatzleiter : les deux y sont ; LN et Nachrichten restent comme avant pour tous", () => {
    expect(handeln("einsatzleiter", allow)).toEqual(expect.arrayContaining(["unbest", "antr", "ln", "msgs"]));
    expect(handeln("qm", allow)).toEqual(expect.arrayContaining(["ln", "msgs"]));
  });
  it("`erlaubt` (les vues lisibles) ne change pas : aucune ligne n'est cachée", () => {
    const r = ausfuehren(`return ${ausdruck};`, { postUngelesen: 0, dispoErledigen: (x) => x, week: null, ub: {}, dispoBestaetigung: () => null, lnOffen: 0, openA: 0, openAEnt: 0, openS: [], openSEnt: 0, unread: 0,
      allow, drole: "qm", darfSchreiben, data: { stammdaten: {} } });
    expect(r.erlaubt).toBe(allow);
  });
});
