// ============================================================
//  LAUF 4 · D5 (P3 P18) — UN RENOMMAGE QUI NE DÉPLACE RIEN NE DOIT RIEN ÉCRIRE.
//
//  Trouvé à la relecture a2-droits (14.11.2026, quatre yeux) sur
//  `waOhneKarteUmhaengen` (modules/verwaltung/waOhneUmhaengen.js).
//
//  LE DÉFAUT. La garde `if (karte[ziel] !== undefined && !mit.length) continue;`
//  ne protégeait QUE le cas où la clef neuve existait déjà. Quand elle n'existait
//  pas encore et que PERSONNE ne partait (toutes les entrées portent la maId d'un
//  autre), la boucle écrivait quand même `aus[ziel] = ""` — une clef VIDE sous le
//  nom neuf — et comptait `zahl++` : la maison croyait avoir déplacé une liste.
//
//  CE QUE ÇA COÛTAIT. `state:wa_ohne` dit quelles cellules étaient orphelines à
//  l'envoi. Une clef vide n'est pas « rien » : c'est une liste LUE, donc une
//  réponse — « ce nom n'a aucune orpheline » — alors que la question n'a jamais
//  été posée pour lui. Et le `zahl` faux fait écrire la carte (et journaliser un
//  renommage) là où il n'y avait rien à écrire.
//
//  LA RÈGLE. Rien à déplacer = on ne touche ni la clef neuve ni l'ancienne, et on
//  ne compte pas. Le SQL jumeau (wa_ohne_umbenennen_karte, 20261113432950) juge
//  déjà ainsi.
// ============================================================
import { describe, it, expect } from "vitest";
import { waOhneKarteUmhaengen } from "../../modules/verwaltung/waOhneUmhaengen.js";

const TAG = "2026-W47";

describe("D5 · waOhneKarteUmhaengen : rien à déplacer, rien d'écrit", () => {
  it("① la clef neuve n'existe pas et aucune entrée n'est à moi : la carte ne bouge pas, zahl = 0", () => {
    //  « 0@ma-99 » : une orpheline qui appartient à QUELQU'UN D'AUTRE (ma-99),
    //  et c'est ma-01 qu'on renomme. Il n'y a donc rien à emporter.
    const karte = { [`${TAG}_marek wolf`]: "0@ma-99" };
    const r = waOhneKarteUmhaengen(karte, "Marek Wolf", "Marek Wolff", "ma-01");
    expect(r.zahl, "rien n'a été déplacé").toBe(0);
    expect(r.karte, "la carte rendue est celle d'entrée").toBe(karte);
    expect(Object.keys(r.karte), "aucune clef neuve").not.toContain(`${TAG}_marek wolff`);
    expect(r.karte[`${TAG}_marek wolf`], "l'ancienne garde sa liste").toBe("0@ma-99");
  });

  it("② le cas voisin, déjà tenu : la clef neuve existe et rien n'est à moi", () => {
    const karte = { [`${TAG}_marek wolf`]: "0@ma-99", [`${TAG}_marek wolff`]: "3@ma-02" };
    const r = waOhneKarteUmhaengen(karte, "Marek Wolf", "Marek Wolff", "ma-01");
    expect(r.zahl).toBe(0);
    expect(r.karte[`${TAG}_marek wolff`]).toBe("3@ma-02");
  });

  it("③ et ce qui DOIT bouger bouge toujours : une entrée sans maId suit le nom", () => {
    const karte = { [`${TAG}_marek wolf`]: "0,1@ma-99" };
    const r = waOhneKarteUmhaengen(karte, "Marek Wolf", "Marek Wolff", "ma-01");
    expect(r.zahl).toBe(1);
    expect(r.karte[`${TAG}_marek wolff`], "l'orpheline sans maId part sous le nom neuf").toBe("0");
    expect(r.karte[`${TAG}_marek wolf`], "celle d'un autre reste").toBe("1@ma-99");
  });
});
