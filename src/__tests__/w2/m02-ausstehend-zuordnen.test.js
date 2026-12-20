// Z1 · m02 (13.12.2026) — scripts/db-manifest-ausstehend.mjs : l'attribution pure (sans PGlite).
//  ① chaque écart va à la DERNIÈRE migration en attente qui change son entrée ;
//  ② un écart qu'aucune migration en attente ne touche reste « sans auteur » (jamais rangé) ;
//  ③ l'écriture sous « ausstehend » ne bouge aucune ligne existante : union triée pour une version déjà là,
//     version neuve à la fin, les autres clés intactes ;
//  ④ geaendert voit l'entrée apparue, disparue et changée.
import { describe, it, expect } from "vitest";
import { zuordnen, einordnen, geaendert } from "../../../scripts/db-manifest-ausstehend.mjs";

describe("m02 · attribution des écarts sous « ausstehend »", () => {
  it("① la dernière version qui change l'entrée ; ② sans auteur", () => {
    const schritte = [
      { version: "20261213100000", ids: new Set(["funktion:a()", "koerper:a()"]) },
      { version: "20261213200000", ids: new Set(["koerper:a()", "tabelle:t"]) },
    ];
    expect(zuordnen(schritte, ["tabelle:t", "koerper:a()", "funktion:a()", "recht:x anon"])).toEqual({
      je: { "20261213100000": ["funktion:a()"], "20261213200000": ["koerper:a()", "tabelle:t"] },
      ohne: ["recht:x anon"],
    });
  });
  it("③ l'ordre existant ne bouge pas ; union triée ; version neuve à la fin", () => {
    const abw = { _zweck: "z", akzeptiert: { k: "r" }, ausstehend: { _zweck: "y", "20261213300000": ["b"], "20261213100000": ["d"] }, jamais: {} };
    const neu = einordnen(abw, { "20261213300000": ["a", "b"], "20261213050000": ["c"] });
    expect(Object.keys(neu)).toEqual(Object.keys(abw));
    expect(neu.akzeptiert).toBe(abw.akzeptiert);
    expect(Object.entries(neu.ausstehend)).toEqual([["_zweck", "y"], ["20261213300000", ["a", "b"]], ["20261213100000", ["d"]], ["20261213050000", ["c"]]]);
    expect(abw.ausstehend["20261213300000"]).toEqual(["b"]);   // l'entrée n'est pas modifiée en place
  });
  it("④ apparue, disparue, changée — et rien d'autre", () => {
    const vorher = new Map([["a", "1"], ["b", "2"], ["c", "3"]]);
    const nachher = new Map([["a", "1"], ["b", "9"], ["d", "4"]]);
    expect([...geaendert(vorher, nachher)].sort()).toEqual(["b", "c", "d"]);
  });
});
