// ============================================================
//  V10 · n°365 — UNE SONDE QUI PROUVE UN REFUS NE POUVAIT PAS ÊTRE
//  VERTE.
//
//  Le SCHIRM tient une règle juste : toute erreur de console rougit la
//  sonde. Mais la rubrique A1 du R01 exige de mesurer un REFUS — que la
//  table de l'argent réponde 401 à un appelant anonyme. Le navigateur
//  écrit alors « Failed to load resource… 401 » dans la console, une
//  ligne par refus. La sonde `lohn-ohne-sitzung` a donc rendu, en
//  production, 15 assertions sur 15 vertes ET un verdict ROUGE : les dix
//  lignes rouges ÉTAIENT sa preuve.
//
//  Le remède ne peut pas être « le SCHIRM ignore les erreurs de
//  console » : ce serait crever l'œil pour ne plus voir la poussière.
//  Une sonde DÉCLARE donc ce qu'elle provoque, et cette déclaration
//  coûte trois choses, faute de quoi elle n'absorbe RIEN :
//    · `muster`     — ce qu'elle attend, nommé ;
//    · `warum`      — pourquoi cette ligne est une preuve et non un
//                     défaut, en clair, écrit dans le rapport ;
//    · `hoechstens` — combien au plus. Une renonciation sans plafond
//                     finirait par avaler la onzième ligne, celle qui
//                     dit qu'un mur est tombé.
//  Tout ce qui n'est pas déclaré, ou qui dépasse le plafond, rougit
//  comme avant. Et rien n'est jeté : les lignes absorbées restent au
//  rapport avec leur motif — un garde-fou qui efface sa raison d'être
//  est un garde-fou qui cache un manque.
// ============================================================
import { describe, it, expect } from "vitest";
import { konsoleSortieren } from "../../scripts/v10/gemeinsam.mjs";

const REFUS = "Failed to load resource: the server responded with a status of 401 ()";
const AUTRE = "TypeError: undefined is not a function";
const erwartung = (p = {}) => ({
  muster: ["Failed to load resource: the server responded with a status of 401"],
  warum: "la sonde mesure un refus : le 401 EST la preuve",
  hoechstens: 12,
  ...p,
});

describe("n°365 · le SCHIRM sépare le refus attendu de l'erreur vraie", () => {
  it("sans déclaration, toute erreur rougit — la règle de base ne bouge pas", () => {
    const r = konsoleSortieren([REFUS, AUTRE], null);
    expect(r.erreurs).toEqual([REFUS, AUTRE]);
    expect(r.absorbiert).toEqual([]);
  });

  it("déclarée, la ligne du refus est absorbée avec son motif", () => {
    const r = konsoleSortieren([REFUS, REFUS], erwartung());
    expect(r.erreurs).toEqual([]);
    expect(r.absorbiert).toHaveLength(2);
    expect(r.absorbiert[0].zeile).toBe(REFUS);
    expect(r.absorbiert[0].warum).toMatch(/le 401 EST la preuve/);
  });

  it("une vraie erreur passe à travers la déclaration et rougit toujours", () => {
    const r = konsoleSortieren([REFUS, AUTRE, REFUS], erwartung());
    expect(r.erreurs).toEqual([AUTRE]);
    expect(r.absorbiert).toHaveLength(2);
  });

  // ANCIENNE LOI, RÉÉCRITE AVEC SON HISTOIRE (n°380, 28.08).
  // Elle disait : « au-delà du plafond, les lignes en trop rougissent »,
  // et elle les attendait dans `erreurs` — le sac du bruit que personne
  // n'a déclaré. Le rouge est CONSERVÉ, il n'a jamais été en cause. Ce
  // qui était faux, c'est le SAC : une ligne qui matche le motif déclaré
  // dit que l'instrument compte trop bas, pas que la production a cassé.
  // Confondues, elles faisaient rougir la sonde netzwerk-ohne-sitzung
  // sans qu'une seule assertion ne rate, et le couloir A déposait
  // « ROUGE », fehl: [] (K-0042).
  it("au-delà du plafond, les lignes en trop rougissent — mais comme DÉPASSEMENT, pas comme bruit inconnu", () => {
    const lignes = [REFUS, REFUS, REFUS, REFUS];
    const r = konsoleSortieren(lignes, erwartung({ hoechstens: 2 }));
    expect(r.absorbiert).toHaveLength(2);
    expect(r.ueberzaehlig, "les deux en trop sont comptées à part").toHaveLength(2);
    expect(r.ueberzaehlig[0].zeile).toBe(REFUS);
    expect(r.ueberzaehlig[0].plafond, "et le plafond franchi est nommé").toBe(2);
    expect(r.erreurs, "elles ne sont plus confondues avec le bruit jamais déclaré").toEqual([]);
  });

  it("une déclaration SANS motif n'absorbe rien : le silence ne se rachète pas", () => {
    const r = konsoleSortieren([REFUS], erwartung({ warum: "" }));
    expect(r.erreurs).toEqual([REFUS]);
    expect(r.absorbiert).toEqual([]);
  });

  it("une déclaration SANS plafond n'absorbe rien non plus", () => {
    const r = konsoleSortieren([REFUS], erwartung({ hoechstens: undefined }));
    expect(r.erreurs).toEqual([REFUS]);
    expect(r.absorbiert).toEqual([]);
  });

  it("un plafond à zéro ou négatif n'absorbe rien", () => {
    expect(konsoleSortieren([REFUS], erwartung({ hoechstens: 0 })).erreurs).toEqual([REFUS]);
    expect(konsoleSortieren([REFUS], erwartung({ hoechstens: -3 })).erreurs).toEqual([REFUS]);
  });

  it("un motif vide ou absent n'absorbe rien — pas de renonciation muette", () => {
    expect(konsoleSortieren([REFUS], erwartung({ muster: [] })).erreurs).toEqual([REFUS]);
    expect(konsoleSortieren([REFUS], erwartung({ muster: undefined })).erreurs).toEqual([REFUS]);
    expect(konsoleSortieren([REFUS], erwartung({ muster: [""] })).erreurs).toEqual([REFUS]);
  });

  it("une expression régulière est acceptée comme motif", () => {
    const r = konsoleSortieren([REFUS], erwartung({ muster: [/status of 40[13]/] }));
    expect(r.erreurs).toEqual([]);
    expect(r.absorbiert).toHaveLength(1);
  });

  it("aucune ligne : rien à trier, rien à absorber", () => {
    const r = konsoleSortieren([], erwartung());
    expect(r.erreurs).toEqual([]);
    expect(r.absorbiert).toEqual([]);
  });

  it("l'ordre des lignes rouges est conservé", () => {
    const r = konsoleSortieren(["A", REFUS, "B"], erwartung());
    expect(r.erreurs).toEqual(["A", "B"]);
  });
});
