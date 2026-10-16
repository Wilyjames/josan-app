//  S059-4 (LOW) — un Zeiger confirme sans cible tuait toute la passe.
//
//  A l'etape ④ (« la piece qui ressemble prete son rattachement »), un Zeiger
//  ouvert et confirme dont `ziel` vaut `null` arrivait dans `merke`, ou
//  `zielSchluessel(null)` levait un TypeError. L'exception emportait TOUTE la
//  recherche de propositions, y compris celles deja trouvees aux etapes ① a ③ :
//  un ecran vide au lieu d'une liste, sur une seule donnee malformee.
//  `gedaechtnis()` ecarte deja ces entrees ; ce chemin-la ne le faisait pas.
import { describe, it, expect } from "vitest";
import { vorschlaegeFuer, INDIZ } from "../../../lib/dokument/vorschlaege.js";

const KASTEN = { key: "k-1", anr: "A-MUSTER-40", tage: { 5: "2026-10-03" } };
//  Les deux pieces portent le MEME nom : l'etape ④ fait preter les
//  rattachements de la seconde a la premiere.
const piece = (wurzel, zeiger) => ({
  wurzel, name: "LN A-MUSTER-40.pdf", kategorie: "ln", zeiger, anzeige: {},
  leistung: { tage: ["2026-10-03"] },
});

describe("S059-4 — une donnee malformee ne vide pas l'ecran", () => {
  it("un Zeiger confirme sans cible ne fait pas tomber la recherche", () => {
    const schlecht = [{ id: "z0", wurzel: "p2", ziel: null, rolle: "betrifft", bestaetigt: true, geschlossenAm: null }];
    const v = vorschlaegeFuer([piece("p1", []), piece("p2", schlecht)], { kaesten: [KASTEN], nurWurzeln: ["p1"] });
    expect(Array.isArray(v)).toBe(true);
    //  Et la clause 19, trouvee a l'etape ①, est toujours la.
    expect(v.flatMap((x) => x.indizien.map((i) => i.art))).toContain(INDIZ.KLAUSEL19);
  });

  it("un Zeiger bien forme prete toujours son rattachement", () => {
    const gut = [{ id: "z1", wurzel: "p2", ziel: { art: "person", id: "m1" }, rolle: "betrifft", bestaetigt: true, geschlossenAm: null }];
    const v = vorschlaegeFuer([piece("p1", []), piece("p2", gut)], { kaesten: [KASTEN], nurWurzeln: ["p1"] });
    expect(v.flatMap((x) => x.indizien.map((i) => i.art))).toContain(INDIZ.AEHNLICHES_STUECK);
    expect(v.some((x) => x.ziel.art === "person" && x.ziel.id === "m1")).toBe(true);
  });
});
