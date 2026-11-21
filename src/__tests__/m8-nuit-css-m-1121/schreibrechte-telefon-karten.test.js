// 21.11.2026 · M8 (nuit 1121) — HOTFIX : Stammdaten « SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN »
// était VIDE au téléphone (capture du propriétaire, 22:22). Mesuré à 384 px sur la prod adf5082f8f :
// la règle mobile `.table-scroll table{min-width:max-content}` (≤ 760 px) étirait la colonne « Rollen »
// à 1912 px (les cases de tous les rôles sur une seule ligne) et chaque rangée à 795 px de haut. Le nom
// du domaine, centré verticalement, tombait sous le bas de la boîte de défilement (62/70 vh) : on ne voyait
// que l'en-tête « BEREICH » et du blanc.
// Correctif : la table prend la grammaire des autres tables de Stammdaten (ts-karten / tbl-karten +
// data-lbl), donc des cartes sous 620 px ; et la classe tbl-schreibrechte (min-width 0, accolée à la ligne
// existante de styles.js) pour qu'entre 621 et 760 px la colonne des rôles se replie au lieu de s'étirer.
// Aucune largeur en px dans le JSX, aucune ligne ajoutée à styles.js.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
const V = lies("modules/stammdaten/StammdatenSchirm.jsx");
const von = V.indexOf('t="SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN"');
const block = V.slice(von, V.indexOf('anker="stammdaten.alle_rechte"', von));
const CSS = lies("styles.js");

describe("Stammdaten · Schreibrechte au téléphone (n°M8 schreibrechte-karten)", () => {
  it("le bloc est trouvé", () => {
    expect(von).toBeGreaterThan(0);
    expect(block).toContain("SCHREIB_BEREICHE");
  });
  it("la table devient des cartes sous 620 px (ts-karten / tbl-karten), comme les autres tables de Stammdaten", () => {
    expect(block).toMatch(/rechteOffen\?<div className="table-scroll ts-karten"><table className="tbl tbl-karten tbl-schreibrechte">/);
  });
  it("elle ne s'étire plus à la largeur max-content entre 621 et 760 px (classe, pas de px dans le JSX)", () => {
    const m = CSS.match(/@media\(max-width:760px\)\{\n  \.tbl-wrap,\.table-scroll\{[^\n]*\n  \.tbl-wrap table,\.table-scroll table\{min-width:max-content\} \.table-scroll \.tbl\.tbl-schreibrechte\{min-width:0\}/);
    expect(m).not.toBeNull();
    expect(block).not.toMatch(/minWidth/);
  });
  it("la cellule du domaine reste À L'OCTET (banc agenten-bauB ⑥) : sans étiquette, le nom en gras est le titre de la carte", () => {
    expect(block).toContain("<td><b>{tt(SCHREIB_BEREICHE[b].label)}</b></td>");
  });
  it("les autres cellules portent leur étiquette de carte (Rollen, vide)", () => {
    expect(block).toContain('<td data-lbl={tt("Rollen")}><div style={{display:"flex",flexWrap:"wrap",gap:8}}>');
    expect(block).toMatch(/<td data-lbl="">\{eigen&&<button className="linkbtn" onClick=\{\(\)=>rechteStandard\(b\)\}>/);
  });
  it("les ancres des cases restent (bancs sim5, lauf4)", () => {
    expect(block).toContain('data-anker={"schreibrecht."+b+"."+r}');
  });
  it("le CSS des cartes existe déjà (aucune ligne neuve dans styles.js)", () => {
    expect(CSS).toContain("@media(max-width:620px){.tbl.tbl-karten,.tbl.tbl-karten tbody,.tbl.tbl-karten tr,.tbl.tbl-karten td{display:block;width:100%}}");
    expect(CSS).toContain(".table-scroll.ts-karten .tbl.tbl-karten{min-width:0}");
  });
});
