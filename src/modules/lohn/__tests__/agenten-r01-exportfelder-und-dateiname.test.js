// ============================================================
//  R01 · A13 (LA TRACE) + A5 (LES BORDS) — CE QUE LE FICHIER DU
//  STEUERBERATER LAISSE PASSER, ET COMMENT IL S'APPELLE.
//
//  CE QUI L'A FAIT NAITRE : le n°241 a nomme les portes d'export du Lohn
//  (« zwei tueren, ein dateiname ») et `lib/export/brand.js#lohnDateiname`
//  est devenue LA porte des noms — elle nettoie art et mois
//  (`[^\w.-]+` → « - ») et refuse une porte inconnue. Le Lohn-Monat s'en
//  sert deux fois (LohnBereich.jsx:310 et 327). Le CSV du
//  Mitarbeiter-Verlauf, lui, fabrique encore son nom a la main
//  (LohnBereich.jsx:653) :
//        const datei = `Josan_Verlauf_${name}_${periode}.csv`;
//  `periode` est le MODE d'affichage (« tag » | « woche » | « monat » |
//  « jahr »), pas la periode elle-meme : aout et septembre du meme homme
//  sortent tous les deux sous « Josan_Verlauf_<nom>_monat.csv ». Le
//  temoin, lui, sait laquelle — la ligne du Verlauf porte
//  `zeitraum: periodenKey(anker, periode)` (LohnBereich.jsx:656) : la
//  valeur existe, le nom du fichier ne la prend pas.
//
//  ET L'ECHAPPEMENT : `csvDatev` (logic.js:642) nettoie ses champs texte
//  avec `String(x).replace(/[;\n"]/g, " ")`. Le retour CHARIOT (\r) n'y
//  est pas — un nom colle depuis Excel ou une saisie Windows le porte, et
//  la ligne du fichier se coupe en deux. Aucun des deux CSV (csvMonat,
//  csvDatev) ne neutralise non plus un champ qui COMMENCE par « = » :
//  c'est une formule des l'ouverture chez le Steuerberater.
//
//  Chaque assertion mesure la sortie reelle (texte de la source pour la
//  chaine, fonctions pures pour les champs). Rien n'est suppose.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { csvDatev, csvMonat, mitAbzuegen } from "../logic.js";
import { lohnDateiname } from "../../../lib/export/brand.js";

const SRC = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");

function einMann(name) {
  const A = {
    name, count: 1, netMin: 480, ausfallMin: 0, grund: 88, zuschlagSum: 0,
    zuschlaege: {}, katJe: {}, katStunden: 0, katBetrag: 0,
    brutto: 88, bruttoGerundet: 88,
  };
  return mitAbzuegen({
    monat: "2026-08", rows: [A], rundung: "none",
    summe: { count: 1, netMin: 480, grund: 88, zuschlagSum: 0, brutto: 88, ausfallMin: 0,
      katStunden: 0, katBetrag: 0, mitarbeiter: 1, bruttoGerundet: 88 },
  }, new Map([[name, 6.98]]));
}

describe("R01 · KETTE · le nom des fichiers de paie", () => {
  it("l'etalon : le Lohn-Monat passe deux fois par la porte des noms", () => {
    expect(process.env).toBeTruthy();
    expect((SRC.match(/lohnDateiname\(/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(SRC).toContain('lohnDateiname("Lohn", "monat", mk)');
    expect(SRC).toContain('lohnDateiname("DATEV_Lohn", "monat", mk)');
  });

  // 02.09.2026, reparation : la sixieme porte passe par lohnDateiname. La
  // mesure du gabarit litteral n'a plus d'objet — on mesure l'inverse.
  it("① la sixieme porte passe elle aussi par lohnDateiname", () => {
    expect(SRC).not.toContain("`Josan_Verlauf_${name}_${periode}.csv`");
    expect(SRC).toContain('lohnDateiname(`Verlauf_${name}`, "monat", periodenKey(anker, periode))');
    // Un seul endroit nomme les fichiers du Lohn — sinon la regle se reperd.
    // (La DEFINITION de ladeCsv n'est pas un appel : elle nomme son parametre
    // `name`, et l'inclure faisait echouer la mesure sans rien mesurer.)
    const appels = SRC.split(/\n/)
      .filter((l) => l.includes("ladeCsv(") && !/function ladeCsv/.test(l));
    // 01.10.2026 · décision 42 : le troisième fichier (Gesamt) est le quatrième
    // appel, et il passe par la même porte des noms que les trois autres.
    expect(appels).toHaveLength(4);
    expect(appels.every((l) => /ladeCsv\(datei/.test(l)
      && !/`Josan_/.test(SRC.slice(SRC.indexOf(l) - 200, SRC.indexOf(l))))).toBe(true);
  });

  // 02.09.2026, reparation : le nom porte desormais la PERIODE (periodenKey),
  // comme le temoin voisin, et passe par la porte des noms qui nettoie. On
  // mesure donc le nom PRODUIT, pas le texte de la source.
  it("② deux mois du meme homme sortent sous deux noms distincts et propres", () => {
    expect(SRC).toContain("zeitraum: periodenKey(anker, periode)");
    const aout = lohnDateiname("Verlauf_Hans Müller", "monat", "2026-08");
    const sept = lohnDateiname("Verlauf_Hans Müller", "monat", "2026-09");
    expect(aout).not.toBe(sept);
    expect(aout).toBe("Josan_Verlauf_Hans-M-ller_2026-08.csv");
    // Le nom est nettoye : un « / » ou un « ; » n'entre plus dans le download.
    expect(lohnDateiname("Verlauf_A/B;C", "monat", "2026-08"))
      .toBe("Josan_Verlauf_A-B-C_2026-08.csv");
  });
});

describe("R01 · A5 · les bords d'un champ texte dans le fichier DATEV", () => {
  // 02.09.2026, reparation : \r est neutralise comme ; \n et " — la mesure
  // « le \r survit » devient donc son contraire.
  it("③ un retour chariot dans un nom ne coupe plus la ligne du fichier DATEV", () => {
    const csv = csvDatev(einMann("Meier\rSchmidt"), { mitarbeiter: [] }, null);
    expect(csv).not.toContain("\r");
    // Un lecteur CSV qui coupe sur \r y voit une ligne de plus.
    const zeilenLf = csv.split("\n").filter(Boolean).length;
    const zeilenCr = csv.split(/\r\n|\r|\n/).filter(Boolean).length;
    expect(zeilenCr).toBe(zeilenLf);
  });

  // 02.09.2026, reparation : le champ texte est desamorce par une apostrophe
  // (convention des tableurs) dans les DEUX portes.
  it("④ un nom qui commence par « = » ne sort plus en formule vivante", () => {
    const nom = "=1+1";
    const datev = csvDatev(einMann(nom), { mitarbeiter: [] }, null);
    const monat = csvMonat(einMann(nom), { mitarbeiter: [] }, null);
    expect(datev.split("\n")[1].startsWith("'=1+1;")).toBe(true);
    expect(monat.split("\n")[1].startsWith('"\'=1+1";')).toBe(true);
    expect(monat.split("\n")[1].startsWith('"=')).toBe(false);
    // Un champ texte d'un fichier comptable ne doit jamais s'ouvrir en formule.
    expect(datev.split("\n")[1].startsWith("=")).toBe(false);
  });

  it("SAIN · le point-virgule, le guillemet et le saut de ligne sont bien neutralises", () => {
    const csv = csvDatev(einMann('Meier;"Schmidt"\nBerlin'), { mitarbeiter: [] }, null);
    const zeilen = csv.split("\n").filter(Boolean);
    expect(zeilen).toHaveLength(3);               // en-tete + Grundlohn 1000 + Abzug 2000
    expect(zeilen[1].split(";")).toHaveLength(13); // 8 colonnes + 5 du Vermerk
    expect(zeilen[1]).not.toContain('"');
  });
});
