// ============================================================
//  LAUF 4 · P3 P90 (train 42) · m-ws — « GESENDET » PARTAIT DE LA VALEUR DU
//  RENDU, ET AURAIT ÉCRASÉ L'ÉCRITURE D'UN AUTRE.
//
//  LA PREUVE (audit mae tour 4, PREUVE-T5.md:45, ORDRES-LOT-18) :
//    « m-ws : gesendet() repart du waState du rendu ; une écriture concurrente
//      serait écrasée. » — App.jsx écrit `{...waState,[curKey]:…}`.
//
//  CE QUE ÇA COÛTE. `state:wa` porte, par cellule, l'HEURE D'ENVOI du plan.
//  Entre le rendu de l'écran et le clic sur « gesendet », il se passe des
//  secondes : le temps réel peut poser l'heure d'une autre cellule, un second
//  onglet peut envoyer une autre semaine. Réécrire la carte ENTIÈRE à partir de
//  `waState` — la copie capturée au rendu d'avant — efface ces heures-là. Une
//  heure d'envoi perdue n'est pas un détail d'affichage : c'est la cellule qui
//  repasse pour « jamais envoyée », donc un plan renvoyé à quelqu'un qui l'a
//  déjà reçu (et, sous mae:client, une marque « nicht gesendet » fausse).
//
//  LA RÈGLE DE LA MAISON EST DÉJÀ ÉCRITE — BUGS-947 · L01
//  (src/lib/bugs947/frischerWert.js) : « écrire sur la valeur fraîche, pas sur
//  celle du rendu ». Et `setWaState` SAIT recevoir une fonction : il la passe à
//  `frischRejouer`, qui la résout sur la boîte `frisch` avant d'écrire le
//  magasin. Le correctif est donc la forme de la maison, pas une invention.
//
//  POURQUOI CE BANC LIT DU TEXTE : App.jsx ne s'importe pas dans un banc (il
//  tire tout l'écran). Les autres bancs de la famille L01 lisent la source de
//  la même façon.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("P90 · m-ws — l'heure d'envoi s'écrit sur la valeur fraîche", () => {
  it("la ligne existe et c'est bien celle de l'audit", () => {
    const i = APP.indexOf("const gesendet=()=>{");
    expect(i, "le geste `gesendet` existe").toBeGreaterThan(-1);
  });

  it("① `gesendet` ne réécrit plus la carte capturée au rendu", () => {
    const i = APP.indexOf("const gesendet=()=>{");
    const ligne = APP.slice(i, APP.indexOf("\n", i));
    expect(ligne, "plus de `{...waState,` : c'est la copie du rendu")
      .not.toMatch(/setWaState\(\{\s*\.\.\.waState\s*,/);
  });

  it("② il passe une FONCTION, que setWaState résout sur la valeur fraîche", () => {
    const i = APP.indexOf("const gesendet=()=>{");
    const ligne = APP.slice(i, APP.indexOf("\n", i));
    expect(ligne, "la forme fonctionnelle de BUGS-947 L01")
      .toMatch(/setWaState\(\s*\(\s*\w+\s*\)\s*=>\s*\(\{\s*\.\.\./);
    expect(ligne, "et l'heure reste celle de l'envoi").toMatch(/new Date\(\)\.toISOString\(\)/);
  });

  it("③ `setWaState` accepte une fonction (la maison la résout, elle ne l'écrit pas)", () => {
    const i = APP.indexOf("const setWaState=(v)=>{");
    expect(i, "l'enveloppeur existe").toBeGreaterThan(-1);
    const def = APP.slice(i, i + 260);
    expect(def, "une fonction part vers frischRejouer, qui la résout")
      .toMatch(/typeof v==="function"[^;]*frischRejouer\("state:wa"/);
  });
});
