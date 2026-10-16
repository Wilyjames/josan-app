// ============================================================
//  BUGS-947 · L01 — LE BANC DE lib/bugs947/frischerWert.js, ET LA RAISON
//  POUR LAQUELLE LA CORRECTION PROPOSEE PAR LE RAPPORT ETAIT UN PIEGE.
//
//  Une quinzaine de défauts du lot disent la même chose : « utilise une
//  mise à jour fonctionnelle, setMsgs(p=>…) ». Dans cette maison, ce
//  conseil FABRIQUE un défaut pire. `setMsgs` n'est pas le setter de
//  React : c'est un enveloppeur qui écrit aussi dans le miroir —
//
//      const setMsgs=(v)=>{setMsgsS(v);spiegelSchreiben("state:msgs",v);};
//
//  Lui passer une fonction aurait écrit LA FONCTION dans le magasin
//  (`state:msgs`), donc perdu le fil entier à la première écriture.
//
//  La forme fonctionnelle est donc RESOLUE avant, sur la valeur fraîche
//  tenue dans une boîte que l'écran met à jour à chaque commit — ce qui
//  couvre aussi le chargement au démarrage et la rafale du temps réel,
//  qui passent par les setters bruts.
// ============================================================
import { describe, expect, it } from "vitest";
import { frischerWert } from "../../../lib/bugs947/frischerWert.js";

describe("frischerWert · la forme fonctionnelle est resolue, jamais transmise", () => {
  it("une valeur nue passe telle quelle, et se repose dans la boite", () => {
    const box = { current: { msgs: [1, 2] } };
    expect(frischerWert(box, "msgs", [9])).toEqual([9]);
    expect(box.current.msgs).toEqual([9]);
  });

  it("une fonction est APPLIQUEE : ce qui sort est une valeur, pas une fonction", () => {
    const box = { current: { msgs: [1, 2] } };
    const n = frischerWert(box, "msgs", (p) => [...p, 3]);
    expect(typeof n).not.toBe("function");
    expect(n).toEqual([1, 2, 3]);
  });

  it("LE DEFAUT REPARE : la valeur du RENDU est ignoree au profit de la fraiche", () => {
    const box = { current: { msgs: ["a", "b-arrive-pendant-la-boite"] } };
    const auRendu = ["a"];                       // ce que la fermeture avait capture
    // L'ancien geste : setMsgs([...auRendu, "neuf"]) — « b » disparaissait.
    expect([...auRendu, "neuf"]).toEqual(["a", "neuf"]);
    // Le geste neuf : il part de la valeur fraiche, donc « b » survit.
    expect(frischerWert(box, "msgs", (p) => [...p, "neuf"]))
      .toEqual(["a", "b-arrive-pendant-la-boite", "neuf"]);
  });

  it("deux appels dans LE MEME tic se chainent au lieu de s'ecraser", () => {
    const box = { current: { msgs: [] } };
    frischerWert(box, "msgs", (p) => [...p, 1]);
    const n = frischerWert(box, "msgs", (p) => [...p, 2]);
    expect(n).toEqual([1, 2]);
  });

  it("les champs ne se melangent pas", () => {
    const box = { current: { msgs: [1], lnState: { a: 1 } } };
    frischerWert(box, "msgs", (p) => [...p, 2]);
    expect(box.current.lnState).toEqual({ a: 1 });
  });

  it("sans boite, l'enveloppeur se comporte comme avant — jamais plus mal", () => {
    expect(frischerWert(null, "msgs", [7])).toEqual([7]);
    expect(frischerWert({ current: null }, "msgs", [7])).toEqual([7]);
  });
});
