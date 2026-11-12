// ============================================================
//  03.09.2026 · REPARATION DU TICK — LE DEFAUT GRAVE DE R07/R08
//
//  MESURE (03.09, `agenten-axe-r07-t-quer-…`, dernier it()) : la
//  Gruppenschulung (« alle ») verrouillait chez R07 et LAISSAIT PASSER a la
//  porte du planning. `schulungAm` (einsatzsteuerung/logic.js) exigeait
//  `s.mitarbeiterId === ma.id` : une Schulung sans Mitarbeiter nomme ne
//  verrouillait PERSONNE, si bien que la Verwaltung disait l'homme en
//  formation pendant que `darfEingeplantWerden` le laissait entrer. Meme
//  famille que K-0274, prise a l'autre bord.
//
//  DECISION n°425 (le propriétaire, 02.09) : « alle » = TOUS. La porte lit desormais
//  la regle EXACTEMENT comme la Verwaltung — la Schulung nominative d'abord
//  (elle NOMME son theme), la Gruppenschulung ensuite : l'ordre de
//  `inSchulung`, pour que le motif affiche soit le meme des deux cotes.
//
//  LES DEUX REGLES SONT JOUEES COTE A COTE dans chaque it() : un index qui
//  peut repondre autrement que le balayage est une deuxieme regle qui
//  s'ignore, et les deux finiraient par diverger (doctrine F3).
// ============================================================
import { describe, it, expect } from "vitest";
import { schulungAm, darfEingeplantWerden, SPERRE, planungsKontext } from "../logic.js";
import { schulungsSperren, inSchulung } from "../../verwaltung/logic.js";

const MA = { id: "P-G-ma", name: "P-G, Max" };
const ANDERER = { id: "P-G-autre", name: "P-G, Otto" };

/** Les deux graphies que le repository ecrit (n°72 / K-1516) : von/bis pour
 *  les lecteurs neufs, datum/bisDatum pour `schulungsSperren`. */
const gruppe = { id: "s-alle", mitarbeiterId: null, thema: "Gruppenschulung Bahn",
  von: "2026-09-14", bis: "2026-09-15", datum: "2026-09-14", bisDatum: "2026-09-15" };
const seine = { id: "s-sein", mitarbeiterId: "P-G-ma", thema: "SiPO-Auffrischung",
  von: "2026-09-14", bis: "2026-09-14", datum: "2026-09-14", bisDatum: "2026-09-14" };

/** La meme question posee aux deux implementations de `schulungAm` : la liste
 *  brute, et le contexte indexe. Elles doivent rendre LA MEME chose. */
const beide = (schulungen, ma, iso) => {
  const roh = schulungAm({ schulungen }, ma, iso);
  const idx = schulungAm(planungsKontext({ schulungen }), ma, iso);
  expect(idx, `index et balayage divergent le ${iso}`)
    .toEqual(roh);
  return roh;
};

describe("n°425 · REPARE — « alle » veut dire tous, y compris a la porte du planning", () => {
  it("la Gruppenschulung verrouille un homme qu'elle ne nomme pas — des DEUX cotes de la frontiere", () => {
    const schulungen = [gruppe];
    // Cote Verwaltung (la regle de reference, deja tenue le 02.09).
    expect(inSchulung(schulungsSperren(schulungen), MA.id, "2026-09-14"),
      "chez R07, la Gruppenschulung verrouille chacun").toBe("Gruppenschulung Bahn");
    // Cote porte du planning — c'est ce qui manquait.
    const s = beide(schulungen, MA, "2026-09-14");
    expect(s, "la porte VOIT la Gruppenschulung").toBeTruthy();
    expect(s.thema, "et elle NOMME le meme motif").toBe("Gruppenschulung Bahn");
    // Et le second jour de la periode aussi (`bis` est lu, pas seulement `von`).
    expect(beide(schulungen, MA, "2026-09-15")).toBeTruthy();
  });

  it("elle verrouille TOUT LE MONDE — pas seulement celui qu'on interroge en premier", () => {
    const schulungen = [gruppe];
    for (const ma of [MA, ANDERER, { id: "P-G-x", name: "" }])
      expect(beide(schulungen, ma, "2026-09-14"), `${ma.id} doit etre verrouille`).toBeTruthy();
  });

  it("LA PORTE REFUSE, et son refus porte son motif (jamais un refus muet)", () => {
    const tor = darfEingeplantWerden(MA, { datum: "2026-09-14" }, { schulungen: [gruppe] });
    expect(tor.erlaubt, "l'homme en formation ne passe plus").toBe(false);
    const g = tor.gruende.find((x) => x.code === SPERRE.SCHULUNG);
    expect(g, "un refus exige son motif — decision du 09.08").toBeTruthy();
    expect(g.thema).toBe("Gruppenschulung Bahn");
    expect(g.von).toBe("2026-09-14");
    expect(g.bis, "la periode entiere, pas le seul premier jour").toBe("2026-09-15");
    // Le meme homme, hors periode : la porte se rouvre. « alle » n'est pas
    // « toujours ».
    expect(darfEingeplantWerden(MA, { datum: "2026-09-16" }, { schulungen: [gruppe] }).erlaubt).toBe(true);
    expect(darfEingeplantWerden(MA, { datum: "2026-09-13" }, { schulungen: [gruppe] }).erlaubt).toBe(true);
  });

  it("LA SIENNE PASSE D'ABORD — l'ordre de `inSchulung`, pour que le motif soit le bon", () => {
    const schulungen = [gruppe, seine];
    expect(beide(schulungen, MA, "2026-09-14").thema,
      "sa formation nommee prime sur celle du groupe").toBe("SiPO-Auffrischung");
    // Le 15, il n'a plus que celle du groupe — et c'est elle qui parle.
    expect(beide(schulungen, MA, "2026-09-15").thema).toBe("Gruppenschulung Bahn");
    // Le voisin, lui, n'a que celle du groupe les deux jours.
    expect(beide(schulungen, ANDERER, "2026-09-14").thema).toBe("Gruppenschulung Bahn");
    // Et c'est le meme arbitrage que la Verwaltung rend.
    const sp = schulungsSperren(schulungen);
    expect(inSchulung(sp, MA.id, "2026-09-14")).toBe("SiPO-Auffrischung");
    expect(inSchulung(sp, ANDERER.id, "2026-09-14")).toBe("Gruppenschulung Bahn");
  });

  it("l'ancienne graphie (datum / bisDatum seuls) verrouille la periode ENTIERE, comme la neuve", () => {
    const alt = [{ id: "s-alt", mitarbeiterId: null, thema: "Alte Schrift",
      datum: "2026-09-14", bisDatum: "2026-09-16" }];
    expect(beide(alt, MA, "2026-09-14")).toBeTruthy();
    expect(beide(alt, MA, "2026-09-16"), "le dernier jour compte encore (K-1516)").toBeTruthy();
    expect(beide(alt, MA, "2026-09-17")).toBeNull();
    // La Verwaltung dit la meme periode.
    const sp = schulungsSperren(alt);
    expect(inSchulung(sp, MA.id, "2026-09-16")).toBe("Alte Schrift");
    expect(inSchulung(sp, MA.id, "2026-09-17")).toBeNull();
  });

  it("NON-REGRESSION — une Schulung nominative ne verrouille toujours QUE son homme", () => {
    const schulungen = [seine];
    expect(beide(schulungen, MA, "2026-09-14").thema).toBe("SiPO-Auffrischung");
    expect(beide(schulungen, ANDERER, "2026-09-14"),
      "le voisin n'est pas en formation — « alle » ne s'invente pas").toBeNull();
    expect(darfEingeplantWerden(ANDERER, { datum: "2026-09-14" }, { schulungen }).erlaubt).toBe(true);
  });

  it("les bords : ni homme, ni jour, ni periode a l'envers ne font parler la porte", () => {
    expect(schulungAm({ schulungen: [gruppe] }, null, "2026-09-14")).toBeNull();
    expect(schulungAm({ schulungen: [gruppe] }, MA, "")).toBeNull();
    expect(schulungAm({ schulungen: [] }, MA, "2026-09-14")).toBeNull();
    expect(schulungAm(null, MA, "2026-09-14")).toBeNull();
    // Une Schulung sans date ne verrouille rien, et ne jette pas.
    expect(beide([{ id: "s-ohne", mitarbeiterId: null, thema: "Ohne Datum" }], MA, "2026-09-14")).toBeNull();
    // Un mitarbeiterId fait d'espaces vaut « alle » (comme `clean` le veut
    // partout ailleurs) — pas un homme dont l'id serait « " " ».
    expect(beide([{ ...gruppe, mitarbeiterId: "   " }], MA, "2026-09-14")).toBeTruthy();
  });

  it("la liste NUE (un tableau, pas un contexte) est acceptee comme avant", () => {
    expect(schulungAm([gruppe], MA, "2026-09-14").thema).toBe("Gruppenschulung Bahn");
    expect(schulungAm([seine], ANDERER, "2026-09-14")).toBeNull();
  });
});
