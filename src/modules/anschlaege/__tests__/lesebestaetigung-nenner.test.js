// ============================================================
//  Test final 11.08 · DÉFAUT n°61 — L'ACCUSÉ DE LECTURE NE POUVAIT PAS DIRE
//  « SUR COMBIEN ».
//
//  le propriétaire, à l'écran : « le Lesebestätigung est obsolète ». Il l'était, et
//  pour une raison précise : le dénominateur testait un TABLEAU
//
//      zielgruppe === "alle" || (Array.isArray(z) && z.includes("mitarbeiter"))
//
//  alors que le sélecteur de l'écran produit une CHAÎNE. « Alle Mitarbeiter »
//  — le cas le plus courant — tombait donc sur `0`, comme « Sakras » et
//  « Disposition ». Et « Alle » ne comptait que les ouvriers, en oubliant les
//  quatorze profils de bureau.
//
//  L'affichage étant `{gelesen}{gesamt ? "/" + gesamt : ""}`, un dénominateur
//  nul le fait DISPARAÎTRE : « 3 gelesen », sans jamais dire sur combien. Un
//  accusé qui ne se rapporte à rien ne prouve rien.
//
//  La correction : le dénominateur EST la liste des destinataires — celle qui
//  fait sonner la cloche (n°52). « Qui doit lire » et « qui a été prévenu »
//  deviennent la même règle, elles ne peuvent plus diverger.
// ============================================================
import { describe, it, expect } from "vitest";
import { anschlagEmpfaenger } from "../logic.js";

const MA = [
  { id: "m1", funktion: "100 SI" },
  { id: "m2", funktion: "300 SAS" },   // Sakra
  { id: "m3", funktion: "200 ARB" },
];
const DROLES = ["master", "chefin", "einsatzleiter", "statistiker"];
const Q = { mitarbeiter: MA, droles: DROLES, istSakra: (m) => /SAS/.test(m.funktion || "") };

/** Le calcul de l'écran, isolé : combien d'ouvriers, combien de profils. */
const nenner = (zielgruppe) => {
  const c = anschlagEmpfaenger({ zielgruppe }, Q);
  return { ma: c.filter((x) => x.startsWith("ma:")).length,
    dispo: c.filter((x) => x.startsWith("dispo:")).length };
};

/** L'ancien calcul, gardé pour montrer exactement ce qui était faux. */
const alterNenner = (z) =>
  ((z === "alle" || (Array.isArray(z) && z.includes("mitarbeiter"))) ? MA.length : 0);

describe("n°61 · l'accusé de lecture sait sur combien il porte", () => {
  it("① « Alle Mitarbeiter » compte les trois ouvriers", () => {
    expect(nenner("mitarbeiter").ma).toBe(3);
  });

  it("② …alors que l'ancien calcul répondait ZÉRO — le défaut, reproduit", () => {
    expect(alterNenner("mitarbeiter")).toBe(0);
  });

  it("③ « Sakras » compte le seul Sakra", () => {
    expect(nenner("sakra").ma).toBe(1);
    expect(alterNenner("sakra")).toBe(0);
  });

  it("④ « Disposition » compte les profils de bureau, et aucun ouvrier", () => {
    expect(nenner("dispo")).toEqual({ ma: 0, dispo: DROLES.length });
    expect(alterNenner("dispo")).toBe(0);
  });

  it("⑤ « Alle » compte les DEUX côtés — l'ancien oubliait le bureau", () => {
    expect(nenner("alle")).toEqual({ ma: 3, dispo: DROLES.length });
    expect(alterNenner("alle")).toBe(3);
  });

  it("⑥ la séparation du n°54 tient : le ratio des ouvriers ne mélange pas le bureau", () => {
    // `b.gelesen` ne compte que les Mitarbeiter — son total ne doit compter
    // que les Mitarbeiter VISÉS, jamais la somme des deux publics.
    const c = nenner("alle");
    expect(c.ma).toBe(3);
    expect(c.ma + c.dispo).not.toBe(c.ma);
  });

  it("⑦ un rôle nommé donne un dénominateur de 1 — l'avis ne vise qu'un profil", () => {
    expect(nenner(["lohn"])).toEqual({ ma: 0, dispo: 0 });
    expect(nenner(["chefin"]).dispo).toBe(1);
  });

  it("⑧ sans destinataire, le dénominateur est nul — et l'écran cache alors le ratio", () => {
    const vide = anschlagEmpfaenger({ zielgruppe: "dispo" }, { mitarbeiter: MA, droles: [] });
    expect(vide).toEqual([]);
  });
});
