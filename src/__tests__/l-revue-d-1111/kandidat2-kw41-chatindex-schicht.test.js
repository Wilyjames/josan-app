// ============================================================
//  l-revue-d (relève) — CANDIDATE 2 : dispo/kw41Loeschplan.js (outil de
//  script, Wortlaut 515). Le motif de state:chatindex ne retirait que les fils
//  de KASTEN (`b_<slug>_b<bi>`, `d_b_…`) ; les fils de SCHICHT
//  (`s_<slug>_b<bi>_t<d>`, chat/logic.js:41) et leurs copies `d_s_…` restaient
//  dans l'index d'une semaine effacée. Le retour (wocheUmschluesseln.js:851)
//  lit déjà `[bs]_` : les deux disent maintenant la même appartenance.
// ============================================================
import { describe, it, expect } from "vitest";
import { kw41Loeschplan } from "../../lib/dispo/kw41Loeschplan.js";

const fam = (p, key) => p.familien.find((f) => f.key === key);

describe("candidate 2 · state:chatindex : les fils de Schicht de la semaine partent aussi", () => {
  it("s_ et d_s_ de la semaine sont retirés ; autres semaines et autres fils gardés", () => {
    const p = kw41Loeschplan({ tag: "05.10-11.10.26", werte: { "state:chatindex": [
      "b_05-10-11-10-26_b1", "s_05-10-11-10-26_b1_t2", "d_s_05-10-11-10-26_b0_t4_x__y",
      "s_12-10-18-10-26_b0_t1", "b_12-10-18-10-26_b0", "f_pflicht-x", "ms_05-10-11-10-26_b1"] } });
    expect(fam(p, "state:chatindex").neu).toEqual(["s_12-10-18-10-26_b0_t1", "b_12-10-18-10-26_b0", "f_pflicht-x", "ms_05-10-11-10-26_b1"]);
    expect(fam(p, "state:chatindex").entfernt).toBe(3);
  });
});
