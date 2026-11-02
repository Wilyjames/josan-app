// ============================================================
//  R25 · BATTERIE DU 03.09.2026 — A2 (un chiffre suivi de bout en bout)
//  et A11 (l'argent). Dossier R25 §III : « la preuve d'etancheite EST la
//  preuve d'argent : pas un centime reel ne bouge depuis la demo, jamais ».
//
//  CE QUI EST JOUE, ET PAR QUELLES PORTES. Le territoire R25 n'a aucun
//  calcul monetaire propre — il TRANSPORTE les montants des autres Reviere.
//  Le seul chiffre qu'on peut donc suivre de bout en bout ici est un chiffre
//  d'un voisin, ecrit par SA porte reelle, pendant que le drapeau de la demo
//  est leve : `lohnRepository.konfigSetzen` (la case « Ausfall bezahlt :
//  Zuschlaege einrechnen », n°233 — elle change la PAIE, pas seulement
//  l'ecran). C'est exactement le geste que le n°92 exige jouable en demo, et
//  le n°68 exige sans trace dans le reel.
//
//  AUCUN `MEM[...]` n'est lu pour PROUVER le chiffre : il est relu par la
//  meme porte (`lohnRepository.konfig()`), des deux cotes du mur. `MEM` ne
//  sert qu'a dire de QUEL cote la donnee a atterri — c'est le seul endroit
//  ou le prefixe est visible.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { globalDemoAktivieren, globalDemoDeaktivieren } from "../global.js";
import { lohnRepository, LOHN_KONFIG_KEY } from "../../lohn/repository.js";

const ADMIN = "Administrator";

/** Les magasins ou l'argent vit, remplis comme une entreprise en production. */
const GELD_KEYS = {
  "state:lohnkonfig": { ausfallBezahltZuschlaege: false, nachtVon: "20:00" },
  "state:lohn": [{ maId: "ma-anna", monat: "2026-08", brutto: 3241.55, netto: 2118.9 }],
  "state:finanzen": { erloese: [{ nr: "26010", eur: 12480.4 }], kosten: [{ eur: 998.12 }] },
  "state:fuelwk": { "27.07-02.08": { l: 31.2, eur: 62.4, km: 390 } },
  "state:rechnreg": { 26010: { bezahlt: true, eur: 12480.4 } },
  "state:fuelreq": { konten: { "ma-anna": { saldo: -42.75 } }, transaktionen: [{ eur: 42.75 }] },
};

async function echteGeldweltAufbauen() {
  for (const [k, v] of Object.entries(GELD_KEYS)) await sSet(k, v);
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] });
  await sSet("state:eventlog", []);
}

/** La photographie litterale du monde reel : cle -> JSON, au caractere pres. */
const geldAbdruck = () => Object.fromEntries(
  Object.keys(GELD_KEYS).map((k) => [k, JSON.stringify(MEM[k])]));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);           // tout en memoire — aucun reseau
  setGlobalDemo(false);
});
afterEach(() => setGlobalDemo(false));

describe("R25 · A2 — un chiffre suivi de bout en bout, de la saisie au mur", () => {
  it("A2 · la regle de paie changee EN DEMO se relit en demo, ne bouge pas le reel, et disparait a l'extinction", async () => {
    await echteGeldweltAufbauen();
    // ① LA SAISIE REELLE, avant tout : la case est a `false` en production.
    expect((await lohnRepository.konfig()).ausfallBezahltZuschlaege,
      "① la production part de false").toBe(false);

    // ② LE BRANCHEMENT — le master seul, et la photographie emporte le chiffre.
    await globalDemoAktivieren(ADMIN, "master");
    expect((await lohnRepository.konfig()).ausfallBezahltZuschlaege,
      "② la demo s'ouvre sur la valeur du reel — c'est la photographie").toBe(false);

    // ③ LE GESTE, par la porte reelle du voisin (n°92 : tout est jouable).
    const neu = await lohnRepository.konfigSetzen({ ausfallBezahltZuschlaege: true }, "Demo-Besucher");
    expect(neu.ausfallBezahltZuschlaege, "③ la porte rend bien la valeur ecrite").toBe(true);

    // ④ L'ECRAN DEMO LA MONTRE — relecture par la MEME porte, en demo.
    expect((await lohnRepository.konfig()).ausfallBezahltZuschlaege,
      "④ relue en demo : le chiffre est la").toBe(true);

    // ⑤ DE QUEL COTE DU MUR : la cle demo l'a, la cle reelle ne l'a pas.
    expect(MEM["demo:" + LOHN_KONFIG_KEY].ausfallBezahltZuschlaege,
      "⑤ la saisie a atterri dans le monde parallele").toBe(true);
    expect(MEM[LOHN_KONFIG_KEY].ausfallBezahltZuschlaege,
      "⑥ et AUCUNE cle reelle n'a bouge").toBe(false);

    // ⑦ L'EXTINCTION REND LE REEL INTACT (TEST 96, quatrieme puce).
    await globalDemoDeaktivieren(ADMIN, "master");
    expect((await lohnRepository.konfig()).ausfallBezahltZuschlaege,
      "⑦ le monde reel retrouve sa regle, au retour").toBe(false);
  });
});

describe("R25 · A11 — l'argent : pas un centime reel ne bouge depuis la demo", () => {
  it("A11 · une visite demo entiere touche les SIX magasins d'argent : le reel ressort identique au caractere pres", async () => {
    await echteGeldweltAufbauen();
    const vorher = geldAbdruck();

    await globalDemoAktivieren(ADMIN, "master");
    // La visite : on maltraite l'argent par tous les bouts, comme une recette.
    await lohnRepository.konfigSetzen({ ausfallBezahltZuschlaege: true }, "Demo");
    await sSet("state:lohn", [{ maId: "ma-anna", monat: "2026-08", brutto: 99999.99, netto: 0 }]);
    await sSet("state:finanzen", { erloese: [], kosten: [{ eur: 1 }] });
    await sSet("state:fuelwk", { "27.07-02.08": { l: 0, eur: 0, km: 0 } });
    await sSet("state:rechnreg", { 26010: { bezahlt: false, eur: 0 } });
    await sSet("state:fuelreq", { konten: { "ma-anna": { saldo: 0 } }, transaktionen: [] });
    // ① Le monde demo a bien tout pris (sinon la demo serait un trou noir,
    //    et le n°92 tomberait : « la demo respecte TOUTES les fonctionnalites »).
    expect(MEM["demo:state:lohn"][0].brutto, "① la demo a bien enregistre le chiffre fou").toBe(99999.99);

    await globalDemoDeaktivieren(ADMIN, "master");
    // ② LA PREUVE REINE — au caractere pres, cle par cle.
    expect(geldAbdruck(), "② les six magasins d'argent du reel, inchanges").toEqual(vorher);
  });

  it("A11 · dans l'autre sens : rien du reel ne fuit vers un chiffre que la demo n'a pas photographie", async () => {
    await echteGeldweltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    // Le visiteur efface un montant DANS la demo : le reel le garde…
    await sSet("state:rechnreg", {});
    expect(await sGet("state:rechnreg", null), "① en demo, le registre est vide").toEqual({});
    await globalDemoDeaktivieren(ADMIN, "master");
    expect((await sGet("state:rechnreg", null))["26010"].eur,
      "② le reel a toujours sa facture de 12 480,40 €").toBe(12480.4);
    // …et le rebranchement re-photographie le reel : le vide de la demo est perdu,
    // pas transporte dans le reel (le sens interdit du n°68).
    await globalDemoAktivieren(ADMIN, "master");
    expect((await sGet("state:rechnreg", null))["26010"].eur,
      "③ la nouvelle demo repart du chiffre reel").toBe(12480.4);
  });
});
