// ============================================================
//  LA SONDE CHOISIT SON MOIS AVANT DE LIRE — n°435, puis K-1414 (02.09.2026).
//
//  CE QUI L'A FAIT NAÎTRE : trois sondes du Lohn lisaient `tr.lm-row` sans
//  jamais toucher au sélecteur de mois. Tant que la production ouvrait sur
//  août 2026 elles trouvaient leur témoin ; le jour où l'écran s'est mis à
//  ouvrir sur février 2027 — une seule ligne, 165,00 € — elles ont rendu
//  ROUGE un étalon qui vaut 88,00 €, une case « abgerechnet » lue `null`, et
//  un témoin « introuvable par la recherche ». Aucune de ces trois rougeurs ne
//  disait quoi que ce soit de l'application.
//
//  LA DOCTRINE QUE CE BANC GARDE : une sonde ne déduit pas un défaut de
//  l'application de sa propre cécité. Deux gestes, et le second est celui
//  qu'on oublie :
//    · elle choisit le mois où sa ligne vit ;
//    · quand elle échoue, elle NOMME les mois qu'elle a regardés — sans quoi
//      le lecteur suivant reprend la rougeur pour un défaut.
//
//  Et l'étalon daté a sa propre exigence : trouver « une ligne au nom du
//  témoin » ne suffit pas, le même témoin porte des lignes dans d'autres mois
//  avec d'autres montants. C'est le mois QU'IL FAUT, pas une ligne qui lui
//  ressemble.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit des FICHIERS,
// il tourne sous Node et le dit — sans cet import la Porte est ROUGE dès P1.
import process from "node:process";

const lies = (...p) => readFileSync(join(process.cwd(), ...p), "utf8");
const OUTIL = lies("scripts", "v10", "schirm", "lohn-monat-suchen.mjs");
const ZUSCHLAEGE = lies("scripts", "v10", "schirm", "proben", "_archiv-v6-lohn-august", "lohn-zuschlaege-kumul.schirm.mjs");
const ETALON = lies("scripts", "v10", "schirm", "proben", "_archiv-v6-lohn-august", "lohn-etalon-sechs-flaechen.schirm.mjs");

describe("la sonde choisit son mois avant de lire (K-1414)", () => {
  it("① l'outil partagé existe et recule de mois en mois, borné", () => {
    expect(OUTIL).toMatch(/export async function monatMitZeileSuchen/);
    expect(OUTIL).toMatch(/export async function monatSuchenNachLabel/);
    expect(OUTIL).toMatch(/max = \d+/); // jamais une boucle sans borne
  });

  it("② il vit HORS de proben/ — un fichier qui n'est pas une sonde y tuait la volée (K-0087)", () => {
    expect(OUTIL).not.toMatch(/export const probe/);
    // le runner ne charge que *.schirm.mjs : ce nom-là n'en est pas un
    expect("lohn-monat-suchen.mjs".endsWith(".schirm.mjs")).toBe(false);
  });

  it("③ un échec NOMME les mois visités — jamais une cécité prise pour un défaut", () => {
    expect(OUTIL).toMatch(/export const monatFehlschlagSatz/);
    expect(OUTIL).toMatch(/visités/);
    expect(ZUSCHLAEGE).toMatch(/monatFehlschlagSatz\(MA, recul \|\| \{\}\)/);
  });

  it("④ la sonde des Zuschläge recule avant de conclure que son témoin manque", () => {
    expect(ZUSCHLAEGE).toMatch(/import \{ monatMitZeileSuchen, monatFehlschlagSatz \}/);
    expect(ZUSCHLAEGE).toMatch(/recul = await monatMitZeileSuchen\(page, o, MA\)/);
  });

  it("⑤ l'étalon daté exige SON mois, pas une ligne qui lui ressemble", () => {
    expect(ETALON).toMatch(/import \{ monatSuchenNachLabel \}/);
    expect(ETALON).toMatch(/monatSuchenNachLabel\(page, o, \/August 2026\/i\)/);
    // et il en fait une assertion : l'absence du mois se dit, elle ne se devine pas
    expect(ETALON).toMatch(/o\.ok\(auf\.trouve,/);
  });
});
