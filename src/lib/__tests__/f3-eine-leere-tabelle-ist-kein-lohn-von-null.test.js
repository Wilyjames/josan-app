// ============================================================
//  01.10.2026 · F3 (update 14) — UNE TABLE VIDE N'EST PAS UNE PAIE A ZERO.
//
//  D'OU VIENT CE BANC. Il ne vient pas d'une idee : il vient d'une MESURE
//  faite sur le staging le 01.10, en preparant la bascule de F3.
//    · `lohn_stundensaetze` : 0 ligne. `lohn_funktionszusaetze` : 0 ligne.
//    · aucune fonction `uebernahme_lohnsaetze()` dans la base ni dans le
//      depot — les vingt-huit `uebernahme_*` ne couvrent pas la paie.
//    · et System-Health offre pourtant de poser `read_from.lohn = tables`,
//      parce que `lohn` figure dans `VERDRAHTETE_DOMAENEN` depuis le 28.09.
//
//  CE QUE CELA AURAIT FAIT, et c'est le controle ① ci-dessous :
//  `lohnsaetzeTeilen(ls).rest` RETIRE du blob tout ce qu'une ligne devrait
//  porter. Recoller ce reste avec zero ligne ne rend pas « les taux
//  d'avant » : il rend `loehne: {}`. Tous les taux disparaissent de l'ecran,
//  sans une erreur, sans une ligne de journal — et le geste suivant du
//  Lohn-Manager les reecrit a partir du vide.
//
//  LE BANC EST A DEUX ETAGES : ① la mecanique nue, qui montre la perte ;
//  ② la garde, qui la refuse. Sans ① le vert de ② ne prouverait rien.
//
//  AUCUN NOM REEL : « … Muster », « … Beispiel ».
// ============================================================
import { describe, it, expect } from "vitest";
import { lohnsaetzeTeilen, lohnsaetzeFuegen } from "../../data/repositories/stammdatenTabellen.js";
import { tabellenNieBefuellt } from "../lohnsaetze.js";

const LS = () => ({
  loehne: { "ma-01": { std: 18.5 }, "ma-02": { std: 19, "100 SI": 21 } },
  funktionsZusaetze: { "100 SI": 1.25 },
});
const LEER = { loehne: [], funktionsZusaetze: [] };

describe("F3 ① la mécanique nue — la perte, mesurée et exigée", () => {
  it("recoller le reste du blob avec ZÉRO ligne efface tous les taux", () => {
    const ls = LS();
    const neu = lohnsaetzeFuegen(lohnsaetzeTeilen(ls).rest, LEER);
    expect(Object.keys(ls.loehne).length).toBe(2);
    expect(neu.loehne, "sans la garde, voilà ce que l'écran recevrait").toEqual({});
    expect(neu.funktionsZusaetze).toEqual({});
  });

  it("avec les lignes, le même recollage rend l'identique", () => {
    const ls = LS();
    const { rest, satz } = lohnsaetzeTeilen(ls);
    expect(lohnsaetzeFuegen(rest, satz)).toEqual(ls);
  });
});

describe("F3 ② la garde — « jamais déversé » n'est pas « déversé, et vide »", () => {
  it("tables vides pendant que le blob porte des taux : le blob fait foi", () => {
    expect(tabellenNieBefuellt(LEER, LS())).toBe(true);
  });

  it("une maison qui n'a vraiment aucun taux passe sans rien changer", () => {
    expect(tabellenNieBefuellt(LEER, { loehne: {}, funktionsZusaetze: {} })).toBe(false);
    expect(tabellenNieBefuellt(LEER, null)).toBe(false);
    expect(tabellenNieBefuellt(LEER, {})).toBe(false);
  });

  it("une seule ligne déversée suffit : la garde se retire d'elle-même", () => {
    expect(tabellenNieBefuellt({ loehne: [{ ref: "ma-01", art: "grundlohn", satz: 18.5 }], funktionsZusaetze: [] }, LS()))
      .toBe(false);
    expect(tabellenNieBefuellt({ loehne: [], funktionsZusaetze: [{ funktion: "100 SI", zusatz: 1.25 }] }, LS()))
      .toBe(false);
  });

  it("un `satz` absent n'est pas un `satz` vide, et ne lève pas", () => {
    expect(tabellenNieBefuellt(null, LS())).toBe(true);
    expect(tabellenNieBefuellt(undefined, { loehne: {} })).toBe(false);
  });
});
