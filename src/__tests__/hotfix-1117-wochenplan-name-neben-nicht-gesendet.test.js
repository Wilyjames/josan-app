// ============================================================
//  HOTFIX 17.11.2026 · WOCHENPLAN — LE NOM À CÔTÉ DE « NICHT GESENDET »
//
//  Signalé par le propriétaire sur son téléphone (captures du 17.11, 08:20) :
//  dans une carte du Wochenplan, dès qu'une personne porte la marque
//  « Änderung nicht gesendet », son nom se casse lettre par lettre sur quatre
//  à huit lignes, et la voiture tombe seule sur une ligne.
//
//  LA CAUSE, MESURÉE DANS LE NAVIGATEUR. La ligne d'une personne
//  (`.wm-linien .wm-crow`) est une grille à trois colonnes :
//  fonction | nom (minmax(0,1fr)) | auto. Le JSX y pose QUATRE enfants :
//  la fonction, le nom, la marque (NichtGesendetMarke), puis `.wm-zusatz`
//  (voiture, hébergement, blocage). La marque prenait donc la troisième
//  colonne à sa pleine largeur (185 px, sans retour à la ligne) et ne laissait
//  au nom que 43 à 75 px sur un téléphone, 0 px sur un écran large (le nom
//  disparaissait) ; `.wm-zusatz`, quatrième enfant, tombait sur une ligne à lui.
//
//  LA CORRECTION. La marque passe sur sa propre ligne, sous le nom, sur toute
//  la largeur restante, et peut revenir à la ligne ; `.wm-zusatz` est épinglé
//  à la troisième colonne de la première ligne. Le nom retrouve sa colonne.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const lesen = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
const STYLE = lesen("src/styles.js");
const APP = lesen("src/legacy/App.jsx");
const regel = (selektor) => {
  const i = STYLE.indexOf(selektor + "{");
  return i < 0 ? null : STYLE.slice(i + selektor.length + 1, STYLE.indexOf("}", i));
};

describe("HOTFIX 17.11 · la ligne d'une personne dans une carte du Wochenplan", () => {
  it("la ligne est toujours la grille à trois colonnes : fonction, nom, compléments", () => {
    expect(regel(".wm-linien .wm-crow")).toContain("grid-template-columns:minmax(18px,max-content) minmax(0,1fr) auto");
  });
  it("le JSX pose toujours la marque juste après le nom, puis les compléments", () => {
    expect(APP).toMatch(/<b className=\{t\.nm&&t\.farbe\?"bst-nm-"\+t\.farbe:""\}>\{t\.nm\|\|tt\("offen"\)\}<\/b><NichtGesendetMarke grund=\{t\.ng\}\/>\{\(t\.auto\|\|t\.uk\|\|t\.sperre\)&&<span className="wm-zusatz">/);
  });
  it("la marque « nicht gesendet » a sa propre ligne, sous le nom, et ne prend plus la colonne du nom", () => {
    const r = regel(".wm-linien .wm-crow>[data-nicht-gesendet]");
    expect(r, "la règle de la marque").toBeTruthy();
    expect(r).toContain("grid-column:2/-1");
    expect(r).toContain("grid-row:2");
    expect(r).toContain("justify-self:start");
  });
  it("la marque peut revenir à la ligne : elle ne dépasse pas d'une carte étroite", () => {
    const r = regel(".wm-linien .wm-crow>[data-nicht-gesendet]");
    expect(r).toContain("white-space:normal");
    expect(r).toContain("max-width:100%");
  });
  it("les compléments (voiture, hébergement, blocage) restent sur la ligne du nom, à droite", () => {
    const r = regel(".wm-linien .wm-crow>.wm-zusatz");
    expect(r, "la règle des compléments").toBeTruthy();
    expect(r).toContain("grid-column:3");
    expect(r).toContain("grid-row:1");
  });
});
