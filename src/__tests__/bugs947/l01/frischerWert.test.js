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
import fs from "node:fs";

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

describe("LE DIXIEME ENVELOPPEUR — `setConf`, debloque pour L09", () => {
  const APP2 = fs.readFileSync(
    new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

  it("LE DEFAUT MESURE PAR L09 : `setConf` ne prenait qu'une VALEUR", () => {
    // Sa parole : « la correction que le rapport proposait (forme
    // fonctionnelle `setConf(prev => …)`) est IMPOSSIBLE : `setConf` et
    // `setMsgs` ne sont pas des setters React. » C'etait exact pour
    // `setConf` : il passait `v` tel quel a `confAnwenden`, donc une
    // fonction aurait ete RANGEE COMME VALEUR dans l'etat et dans le
    // miroir. `setMsgs`, lui, passait deja par `frischerWert`.
    expect(APP2).not.toContain("const setConf=(v)=>{confAnwenden(v);");
    expect(APP2).toContain("const setConf=(v)=>{const alt=frisch.current.conf||conf;const n=frischerWert(frisch,\"conf\",v);confAnwenden(n);");
  });

  it("et la valeur RESOLUE est celle qui part partout — ecran, porte et miroir", () => {
    expect(APP2).toContain("spiegelSchreiben(\"state:conf\",n,{vorher:alt,anwenden:confAnwenden});};");
    // `vorher` est la valeur FRAICHE sur laquelle la projection a ete batie :
    // avec une mise a jour fonctionnelle, ce n'est plus celle du rendu.
    expect(APP2).not.toContain("spiegelSchreiben(\"state:conf\",v,{vorher:conf,");
  });

  it("la regle, jouee : une fonction est resolue, une valeur passe", () => {
    const boite = { current: {} };
    expect(frischerWert(boite, "conf", { a: 1 })).toEqual({ a: 1 });
    expect(frischerWert(boite, "conf", (p) => ({ ...p, b: 2 }))).toEqual({ a: 1, b: 2 });
    // et deux mises a jour de suite dans le MEME tour se voient l'une l'autre :
    expect(frischerWert(boite, "conf", (p) => ({ ...p, c: 3 }))).toEqual({ a: 1, b: 2, c: 3 });
  });

  it("CE QUE CELA NE REPARE PAS, et qui vaut pour les dix", () => {
    // La boite `frisch` n'est tenue a jour que par les enveloppeurs
    // eux-memes. Un rechargement temps reel (`confGeladen`) pose l'etat
    // React sans passer par eux : une mise a jour fonctionnelle qui suit
    // immediatement se resoudrait alors sur une boite d'un cran en
    // arriere. C'est la limite de toute la famille, pas de ce setter-ci,
    // et elle est nommee pour que la coordination la connaisse.
    expect(APP2).toContain("const confGeladen=(v)=>{");
    const l = (APP2.match(/^.*const confGeladen=\(v\)=>\{.*$/m) || [""])[0];
    expect(l).not.toContain("frisch.current");
  });
});
