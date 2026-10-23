// ============================================================
//  BUGS-947 · L01 · S015-1 — LE TAUX ORPHELIN EFFACE EMPORTAIT TOUT CE
//  QUI AVAIT BOUGE PENDANT LA BOITE.
//
//  `setStammdaten({...sd,loehne:Lo})` repartait du `sd` capturé AVANT
//  `await frage`. La boîte demande un mot à taper (`wort:tt("LÖSCHEN")`) :
//  elle reste ouverte des secondes. Tout changement de stammdaten arrivé
//  entre-temps — un autre taux, un Mitarbeiter, un Zuschlag — était
//  réécrit par la version d'avant.
//
//  POURQUOI PAS « setStammdaten(p=>…) », QUE LE RAPPORT PROPOSE :
//  `setStammdaten` n'accepte PAS de fonction. Sa définition (l. 2449) fait
//  `{...(sd||{})}` puis `mitarbeiterAlphabetisch((sd&&sd.mitarbeiter)||[])` :
//  lui passer une fonction aurait écrasé les stammdaten par `{}` et une
//  liste de Mitarbeiter VIDE. Le conseil du rapport était un piège ; la
//  correction relit donc la valeur fraîche, l'autre option qu'il nomme.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S015-1 · le piege du conseil, montre sur le vrai setStammdaten", () => {
  it("setStammdaten prend une VALEUR : une fonction y serait detruite", () => {
    expect(APP).toContain("const setStammdaten=(sd)=>{const geordnet={...(sd||{}),");
    // Rejoue le debut de ce setter avec une fonction en entree.
    const mitarbeiterAlphabetisch = (l) => l;
    const sd = (p) => ({ ...p, loehne: {} });              // ce que le rapport proposait
    const geordnet = { ...(sd || {}), mitarbeiter: mitarbeiterAlphabetisch((sd && sd.mitarbeiter) || []) };
    expect(geordnet).toEqual({ mitarbeiter: [] });         // tout est perdu
  });
});

describe("S015-1 · la valeur fraiche est relue apres la boite", () => {
  it("LohnSaetze tient sa propre lecture fraiche des stammdaten", () => {
    expect(APP).toContain("const sdRef=React.useRef(null);React.useEffect(()=>{sdRef.current=sd;},[sd]);");
  });

  it("la suppression repart de sdRef, plus du sd du rendu", () => {
    expect(APP).not.toContain("    const Lo={...(sd.loehne||{})};delete Lo[id];\n    setStammdaten({...sd,loehne:Lo});");
    expect(APP).toContain("    const sdF=sdRef.current||sd;const Lo={...(sdF.loehne||{})};delete Lo[id];");
    expect(APP).toContain("    setStammdaten({...sdF,loehne:Lo});");
  });

  it("le repli garde le comportement d'avant quand la boite est vide", () => {
    // `sdRef.current||sd` : jamais pire qu'avant, meme au premier rendu.
    expect(APP).toContain("sdRef.current||sd");
  });
});
