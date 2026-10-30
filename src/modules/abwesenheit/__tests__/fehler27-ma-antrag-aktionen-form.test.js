// ============================================================
//  FEHLER 27 (ROT K1-PRÜFER-E, #43 6531024326) — LE PIED D'ACTIONS
//  SOUS CHAQUE DEMANDE A UNE FORME, ET ELLE EST ÉCRITE QUELQUE PART.
//
//  Le banc `design.klassen-existieren` attrape une classe jamais définie,
//  mais il se contente de voir le nom dans la feuille : un nom cité dans
//  un COMMENTAIRE le rendrait vert sans la moindre règle. Ici on juge la
//  règle elle-même, et les deux choses qu'elle doit tenir :
//    — les deux `btn-ghost` de « Zurückziehen » (la question, puis la
//      confirmation) sont des frères JSX SANS espace entre eux : sans
//      `gap`, ils se touchent ;
//    — la Begründung est un TEXTE À LIRE, pas un bouton : elle prend sa
//      ligne, les actions passent dessous.
//
//  C'est la contrepartie « forme » de k3-ma-antraege-schirm, qui juge le
//  balisage. Ni l'un ni l'autre ne mesure des pixels : jsdom ne met pas
//  en page. On juge ce qui est VÉRIFIABLE — la règle est là et dit ça.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../../../styles.js";

const SCHIRM = path.resolve(process.cwd(), "src/modules/abwesenheit/components/MaAntragAktionen.jsx");
// La règle du conteneur, corps compris — `[^}]*` s'arrête à l'accolade,
// donc on lit bien SA déclaration et pas celle d'une voisine.
const REGEL = css.match(/\.ma-antrag-aktionen\{([^}]*)\}/);
const HINT = css.match(/\.ma-antrag-aktionen>\.hint\{([^}]*)\}/);

describe("FEHLER 27 · le pied d'actions de la demande a une forme", () => {
  it("① la classe de l'écran est bien celle que la feuille habille", () => {
    expect(fs.readFileSync(SCHIRM, "utf8")).toContain('className="ma-antrag-aktionen"');
  });
  it("② une règle existe pour le conteneur, et c'est une mise en page", () => {
    expect(REGEL, "aucune règle .ma-antrag-aktionen dans la feuille").not.toBeNull();
    expect(REGEL[1]).toMatch(/display:\s*flex/);
  });
  it("③ les deux boutons de retrait ne se touchent pas", () => {
    expect(REGEL[1], "sans gap, « Ja, zurückziehen » colle à « Abbrechen »").toMatch(/gap:\s*\d/);
    expect(REGEL[1], "une barre d'actions se replie").toMatch(/flex-wrap:\s*wrap/);
  });
  it("④ la Begründung tient sa propre ligne, au-dessus des actions", () => {
    expect(HINT, "aucune règle .ma-antrag-aktionen>.hint").not.toBeNull();
    expect(HINT[1], "un texte à lire ne partage pas sa ligne avec un bouton").toMatch(/flex:\s*1\s+0\s+100%/);
  });
});
