// ============================================================
//  BUGS-947 · L04 · defaut 5 de l ancienne main (route par L16) — LES NOTES DE
//  CHANTIER PASSAIENT SUR UN AUTRE CHANTIER A LA DUPLICATION.
//  `src/lib/baustelleCascade.js` (L299).
//
//  `state:hinweise` est indexe `${wi}_${bi}` — l index de SEMAINE et celui du
//  Kasten. La SUPPRESSION reindexe deja (`remapHinweise`) ; la DUPLICATION ne
//  le faisait pas : inserer un Kasten en position 1 decalait tous les suivants
//  et les notes restaient accrochees a l ANCIEN numero, donc a un autre
//  chantier. Quelqu un lisait sur le chantier B la consigne du chantier A.
//
//  POURQUOI UNE LIGNE N AURAIT RIEN FAIT. Le routage de L16 proposait
//  d ajouter « state:hinweise » a `DUPLIKATION_PIPE_SPEICHER`. Mesure : ①
//  ci-dessous. `pipeKeyVerschieben` rend INTACTE une clef sans barre
//  verticale, donc la note serait restee exactement ou elle etait, avec le nom
//  en plus dans la liste — l illusion d une couverture. Cette clef est une
//  TROISIEME forme, et elle a sa propre famille.
//
//  L INDEX DE SEMAINE DOIT ETRE DONNE (`plan.wi`) : sans lui, la famille passe
//  INTACTE (③), parce que deviner la semaine deplacerait les notes d une AUTRE
//  semaine — pire que de ne rien faire. Le volet appelant (`dupB`,
//  legacy/App.jsx) appartient au lot L01 et est signale a la coordination.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachDuplikationReindexieren, DUPLIKATION_HINWEIS_SPEICHER,
  DUPLIKATION_PIPE_SPEICHER } from "../../../lib/baustelleCascade.js";

const NOTES = { "3_0": "Schlüssel beim Pförtner", "3_1": "Zufahrt gesperrt", "3_2": "Gleis 4 beachten",
  "4_0": "andere Woche — darf nicht wandern" };

describe("BUGS-947 L04 · defaut 5 · les notes suivent leur Kasten", () => {
  it("① la ligne proposee par le routage n aurait RIEN fait : la clef ne porte pas de barre", () => {
    // La preuve par la porte reelle : une clef `wi_bi` confiee a la famille A
    // BARRE VERTICALE en ressort INTACTE. Ajouter « state:hinweise » a cette
    // liste aurait donc laisse chaque note exactement ou elle etait.
    const r = nachDuplikationReindexieren(
      { weekTag: "KW40", speicher: { "state:ln": { "3_1": "wie eine Notiz indexiert" } } }, 0);
    expect(Object.keys(r["state:ln"]), "intacte, donc la note resterait en place").toEqual(["3_1"]);
    expect(DUPLIKATION_PIPE_SPEICHER, "elle n est donc pas dans cette famille").not.toContain("state:hinweise");
    expect(DUPLIKATION_HINWEIS_SPEICHER, "elle a la sienne").toEqual(["state:hinweise"]);
  });

  it("② la copie du Kasten 0 decale les notes des suivants, et pas celles des autres semaines", () => {
    // La regle de la maison (`nachDuplikation`) : la copie se glisse APRES le
    // Kasten source `bi`, donc seuls les index STRICTEMENT superieurs bougent.
    const r = nachDuplikationReindexieren(
      { weekTag: "KW40", wi: 3, speicher: { "state:hinweise": NOTES } }, 0);
    const h = r["state:hinweise"];
    expect(h["3_0"], "le Kasten source garde sa note").toBe("Schlüssel beim Pförtner");
    expect(h["3_2"], "l ancien Kasten 1 est maintenant le 2").toBe("Zufahrt gesperrt");
    expect(h["3_3"], "et l ancien 2 le 3").toBe("Gleis 4 beachten");
    expect(h["4_0"], "la semaine 4 n est pas touchee").toBe("andere Woche — darf nicht wandern");
    expect(Object.keys(h).sort()).toEqual(["3_0", "3_2", "3_3", "4_0"]);
  });

  it("③ sans index de semaine, la famille passe INTACTE — on ne devine pas", () => {
    const r = nachDuplikationReindexieren(
      { weekTag: "KW40", speicher: { "state:hinweise": NOTES } }, 1);
    expect(r["state:hinweise"], "deviner deplacerait les notes d une autre semaine").toEqual(NOTES);
  });

  it("④ les deux autres familles gardent exactement leur regle", () => {
    const r = nachDuplikationReindexieren({ weekTag: "KW40", wi: 3, speicher: {
      "state:ln": { "KW40|1": { nr: "LN-7" }, "KW40|0": { nr: "LN-1" } },
      "state:hinweise": { "3_1": "Zufahrt gesperrt" },
    } }, 0);
    expect(Object.keys(r["state:ln"]).sort(), "la famille a barre verticale se decale comme avant")
      .toEqual(["KW40|0", "KW40|2"]);
    expect(r["state:hinweise"]["3_2"]).toBe("Zufahrt gesperrt");
  });
});
