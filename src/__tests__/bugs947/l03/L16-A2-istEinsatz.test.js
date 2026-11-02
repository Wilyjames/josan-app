// BUGS-947 / L03 — L16 · A.2 (route par le lot L16) : `istEinsatz`
// (src/lib/lohn.js) applique `istRec` a l Einsatz SANS verifier que le releve
// appartient bien a cette personne. L16 prescrit une garde sur le nom.
//
// LE DEFAUT EST REFUSE, et ce banc tient les trois mesures qui le refusent.
//
//  ① LE RELEVE NE TRAVERSE JAMAIS D UNE PERSONNE A L AUTRE. `istFuer`
//    (modules/zeitbefund/leser.js) est la SEULE porte qui fournit `istRec` en
//    production — les quinze appelants de `lohnVoll` passent tous par elle.
//    Elle range par CASE (`e.id`, repli `eKey(weekTag, block, tag, pi)`) : la
//    case d une personne. Et l identite du Befund porte `p:<personne>`
//    (`zeitbefundId`), vide sans personne. Le releve de la ligne 0 n est donc
//    jamais rendu a la ligne 1.
//  ② UNE LIGNE SANS NOM EST PAYEE ZERO PAR CONSTRUCTION. `lohnVoll` lit
//    `lohnStamm(sd, e.name)` : sans nom, pas de taux, donc `grund = 0` et
//    `zuschlaegeFuer` rend une liste vide (`!rate`). Les heures d une ligne
//    anonyme n achetent rien.
//  ③ LA GARDE SERAIT INERTE AUJOURD HUI ET UN PIEGE DEMAIN. Le releve ne
//    porte AUCUN nom (L16 le mesure lui-meme : legacy/App.jsx:20564 n en
//    ecrit pas). Une garde sur `istRec.name` ne ferait donc rien — et le jour
//    ou un nom y serait ecrit, une simple variante de graphie ferait
//    SILENCIEUSEMENT tomber une Abrechnung reelle au profit du plan. C est
//    une perte d argent sans erreur, exactement la famille que ce lot repare.
import { describe, it, expect } from "vitest";
import { istEinsatz, lohnVoll } from "../../../lib/lohn.js";
import { karteOder } from "../../../modules/zeitbefund/leser.js";
import { zeitbefundId } from "../../../modules/zeitbefund/logic.js";

const einsatz = (name, pi) => ({
  id: `KW-S16|0|1|${pi}`, name, weekTag: "KW-S16", block: 0, tag: 1, pi,
  date: new Date(2026, 8, 8), von: "07:00", bis: "15:00", net: 480, funktion: "100 SI",
  status: "", kunde: "InfraGO",
});
/** Un releve pose sur la case de la ligne 0 — et sur elle seule. */
// `st` est le champ du magasin que `istBrancheVon` lit comme `abgleich`.
const IST = { "KW-S16|0|1|0": { von: "06:00", bis: "18:00", st: "ok" } };
const KARTE = karteOder(null, { ist: IST });

describe("L16 A.2 ① le releve ne traverse pas d une personne a l autre", () => {
  it("la case qui porte le releve le recoit ; la case voisine rend null", () => {
    expect(KARTE.istFuer(einsatz("P-Anna Weber", 0))).toMatchObject({ von: "06:00", bis: "18:00" });
    // La ligne 1 est une AUTRE personne, sur la meme Schicht, le meme jour.
    expect(KARTE.istFuer(einsatz("P-Bernd Klein", 1))).toBe(null);
  });

  it("l identite du Befund nomme la personne, et n existe pas sans elle", () => {
    expect(zeitbefundId({ sid: "s1-abc", person: "P-Anna Weber" })).toContain("p:");
    expect(zeitbefundId({ sid: "s1-abc", person: "" })).toBe("");
  });
});

describe("L16 A.2 ② une ligne sans nom est payee zero", () => {
  const sd = { mitarbeiter: [{ id: "m1", name: "P-Anna Weber" }],
    loehne: { m1: { "100 SI": 20 } } };

  it("sans nom, ni Grundlohn ni majoration — quel que soit le releve", () => {
    const e = einsatz("", 0);
    const L = lohnVoll(sd, e, e.date, KARTE.istFuer(e));
    expect(L.rate).toBe(0);
    expect(L.grund).toBe(0);
    expect(L.zu.list).toEqual([]);
    expect(L.total).toBe(0);
  });
});

describe("L16 A.2 ③ le releve ne porte aucun nom : une garde serait inerte", () => {
  it("la forme rendue par la porte n a pas de champ `name`", () => {
    const rec = KARTE.istFuer(einsatz("P-Anna Weber", 0));
    expect(rec.name).toBeUndefined();
    expect(Object.keys(rec).sort())
      .toEqual(["abgleich", "bis", "pause", "planNetto", "quelle", "ts", "von"]);
  });

  it("`istEinsatz` retient les heures reelles de la case, et le dit", () => {
    // Le contrat que la garde prescrite aurait casse : 06:00-18:00 avec une
    // pause legale de 45 min sur 12 h donnent 675 min — compte a la main
    // (720 - 45). C est `netMinutes` qui le calcule, pas ce banc.
    const e = einsatz("P-Anna Weber", 0);
    const r = istEinsatz(e, KARTE.istFuer(e));
    expect(r.ist).toBe(true);
    expect([r.e.von, r.e.bis]).toEqual(["06:00", "18:00"]);
    expect(r.e.net).toBeGreaterThan(e.net);
    // Et sans releve, l Einsatz repart intact.
    const sans = istEinsatz(e, null);
    expect(sans).toEqual({ e, ist: false });
  });
});
