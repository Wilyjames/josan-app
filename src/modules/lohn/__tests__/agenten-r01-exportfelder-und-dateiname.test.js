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

  it.fails("① la sixieme porte fabrique son nom a la main, hors de lohnDateiname", () => {
    // Mesure : le nom est un gabarit litteral dans le composant.
    expect(SRC).toContain("`Josan_Verlauf_${name}_${periode}.csv`");
    // Un seul endroit nomme les fichiers du Lohn — sinon la regle se reperd.
    const appels = SRC.split(/\n/).filter((l) => l.includes("ladeCsv("));
    expect(appels.every((l) => /ladeCsv\(datei/.test(l)
      && !/`Josan_/.test(SRC.slice(SRC.indexOf(l) - 200, SRC.indexOf(l))))).toBe(true);
  });

  it.fails("② deux mois du meme homme sortent sous le MEME nom de fichier", () => {
    // `periode` vaut le MODE (« monat »), jamais le mois : le nom ne peut pas
    // distinguer aout de septembre, alors que le temoin voisin le sait
    // (`zeitraum: periodenKey(anker, periode)`).
    const gabarit = "`Josan_Verlauf_${name}_${periode}.csv`";
    expect(SRC).toContain(gabarit);
    expect(SRC).toContain("zeitraum: periodenKey(anker, periode)");
    // Le nom du fichier doit porter la meme periode que la trace.
    expect(SRC).toContain("`Josan_Verlauf_${name}_${periodenKey(anker, periode)}.csv`");
  });
});

describe("R01 · A5 · les bords d'un champ texte dans le fichier DATEV", () => {
  it.fails("③ un retour chariot dans un nom coupe la ligne du fichier DATEV", () => {
    const csv = csvDatev(einMann("Meier\rSchmidt"), { mitarbeiter: [] }, null);
    // Mesure : le \r survit a `replace(/[;\n"]/g, " ")`.
    expect(csv).toContain("\r");
    // Un lecteur CSV qui coupe sur \r y voit une ligne de plus.
    const zeilenLf = csv.split("\n").filter(Boolean).length;
    const zeilenCr = csv.split(/\r\n|\r|\n/).filter(Boolean).length;
    expect(zeilenCr).toBe(zeilenLf);
  });

  it.fails("④ un nom qui commence par « = » sort en formule vivante dans les deux CSV", () => {
    const nom = "=1+1";
    const datev = csvDatev(einMann(nom), { mitarbeiter: [] }, null);
    const monat = csvMonat(einMann(nom), { mitarbeiter: [] }, null);
    // Mesure : le champ part tel quel (csvDatev) ou simplement entre
    // guillemets (csvMonat) — dans les deux cas le tableur l'evalue.
    expect(datev.split("\n")[1].startsWith("=1+1;")).toBe(true);
    expect(monat.split("\n")[1].startsWith('"=1+1";')).toBe(true);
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
