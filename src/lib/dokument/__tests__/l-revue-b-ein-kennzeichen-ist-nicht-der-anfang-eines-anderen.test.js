// ============================================================
//  l-revue-b (11.11.2026) · n°58 — « B-MU 12 » RENDAIT LES PAPIERS D'UN AUTRE
//  VÉHICULE.
//
//  CE QUE LA PERSONNE VOYAIT. Elle cherche les pièces de son camion par sa
//  plaque. La recherche du Datencenter rend d'abord les pièces liées au
//  véhicule (le Zeiger), puis — repli — celles dont le NOM porte la plaque.
//  Ce repli faisait un `includes` NU sur un texte replié sans espaces :
//  « B-MU 12 » ramenait « Tankbeleg B-MU 123 », et « Tankbeleg XB-MU 12 »
//  aussi. Deux autres véhicules, dans la liste de celui qu'on cherche.
//
//  CE QUE LA MAISON SAVAIT DÉJÀ. BUGS-947/S056-6 a nommé exactement ce défaut
//  pour l'A-Nummer — « sans la frontière, A-1 trouvait A-104 » — et a posé la
//  frontière. Elle est restée sur l'autre famille d'identifiants du MÊME
//  fichier.
//
//  POURQUOI CE N'EST PAS LA MÊME LIGNE. La forme normalisée d'une plaque n'a
//  pas d'espace, mais la maison l'écrit des deux façons dans un nom de pièce.
//  Replier les espaces du texte collerait la plaque au mot d'avant et tuerait
//  la frontière de gauche : le BON résultat se perdrait avec le mauvais (ce
//  banc le tient, cas ③ et ④). L'espace est donc rendu optionnel là où
//  `RE.kennzeichen` l'admet, et la frontière garde un seul corps.
// ============================================================
import { describe, it, expect } from "vitest";
import { dokumenteSuchen } from "../suche.js";

const eintrag = (name, zeiger = []) => ({ wurzel: `d-${name}`, name, anzeige: {}, zeiger, dateien: [] });
const LISTE = [
  eintrag("Tankbeleg B-MU 12"),
  eintrag("Tankbeleg B-MU 123"),
  eintrag("Tankbeleg XB-MU 12"),
  eintrag("Rechnung B-MU12"),
  eintrag("Tankbeleg B-MU 1"),
];
const namen = (frage, opt = {}) =>
  dokumenteSuchen(LISTE, frage, opt).treffer.map((t) => t.eintrag.name).sort();

describe("n°58 · une immatriculation cherchée dans un nom a ses deux frontières", () => {
  it("① LE DÉFAUT — « B-MU 12 » ne rend plus les papiers de « B-MU 123 »", () => {
    expect(namen("B-MU 12")).not.toContain("Tankbeleg B-MU 123");   // ← rouge avant
  });

  it("② LE DÉFAUT À GAUCHE — ni ceux de « XB-MU 12 », qui est une AUTRE plaque", () => {
    expect(namen("B-MU 12")).not.toContain("Tankbeleg XB-MU 12");   // ← rouge avant
  });

  it("③ ET LE BON RÉSULTAT RESTE — c'est tout l'enjeu", () => {
    expect(namen("B-MU 12")).toEqual(["Rechnung B-MU12", "Tankbeleg B-MU 12"]);
    const g = dokumenteSuchen(LISTE, "B-MU 12").treffer[0].gruende;
    expect(g).toHaveLength(1);
    expect(g[0].feld).toBe("name");
    expect(g[0].art).toBe("kennzeichen");
  });

  it("④ les deux graphies de la maison — « B-MU 12 » et « B-MU12 » — se trouvent l'une par l'autre", () => {
    expect(namen("B-MU12")).toEqual(["Rechnung B-MU12", "Tankbeleg B-MU 12"]);
  });

  it("⑤ témoin — une plaque plus COURTE ne ramène pas la plus longue, et l'inverse non plus", () => {
    expect(namen("B-MU 1")).toEqual(["Tankbeleg B-MU 1"]);
    expect(namen("B-MU 123")).toEqual(["Tankbeleg B-MU 123"]);
  });

  it("⑥ témoin — le lien vers le véhicule (Zeiger) décide toujours, et exactement", () => {
    const liste = [eintrag("Irgendein Beleg", [{ ziel: { art: "fahrzeug", id: "fz-1" } }])];
    const fahrzeuge = [{ id: "fz-1", kennzeichen: "B-MU 12" }];
    expect(dokumenteSuchen(liste, "B-MU 12", { fahrzeuge }).treffer).toHaveLength(1);
    expect(dokumenteSuchen(liste, "B-MU 12", { fahrzeuge }).treffer[0].gruende[0].feld).toBe("zeiger.fahrzeug");
    expect(dokumenteSuchen(liste, "B-MU 123", { fahrzeuge }).treffer).toEqual([]);
  });

  it("⑦ témoin — la frontière de l'A-Nummer (S056-6) n'a pas bougé : « A-1 » ne trouve pas « A-104 »", () => {
    const liste = [eintrag("Auftrag A-1"), eintrag("Auftrag A-104")];
    expect(dokumenteSuchen(liste, "A-1").treffer.map((t) => t.eintrag.name)).toEqual(["Auftrag A-1"]);
    expect(dokumenteSuchen(liste, "A-104").treffer.map((t) => t.eintrag.name)).toEqual(["Auftrag A-104"]);
  });
});
