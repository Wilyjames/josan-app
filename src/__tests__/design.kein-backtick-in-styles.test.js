// ============================================================
//  AUCUN BACKTICK DANS UN COMMENTAIRE DE `styles.js`.
//
//  POURQUOI CE BANC EXISTE : JE L'AI FAIT TROIS FOIS EN UNE HEURE.
//
//  Tout le CSS de l'app vit dans un template literal JavaScript — c'est ce
//  qui permet d'y interpoler la palette (`${C.red}`). Conséquence : un
//  backtick écrit dans un COMMENTAIRE CSS ferme la chaîne, et le fichier
//  entier cesse d'être du JavaScript valide.
//
//  Le symptôme ne ressemble pas à la cause. On obtient
//  « Parsing error: Unexpected token max » vingt lignes plus loin, sur une
//  déclaration parfaitement correcte — et on cherche le défaut là où il n'est
//  pas. Les trois fois, cinq bancs de design sont tombés d'un coup et il a
//  fallu remonter jusqu'au commentaire.
//
//  L'habitude est pourtant naturelle : dans tous les autres fichiers du
//  dépôt, on cite un identifiant entre backticks. Ici, et ici seulement,
//  c'est interdit. Une règle qui contredit une habitude ne se retient pas —
//  elle se teste.
//
//  Le banc lit le fichier comme du TEXTE, pas comme un module : si le module
//  était cassé, l'import échouerait avant l'assertion et le message serait à
//  nouveau illisible. On veut nommer la cause, pas subir le symptôme.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
// Convention du depot : `process` s importe explicitement (eslint n a pas
// les globals node).
import process from "node:process";

const FICHIER = path.resolve(process.cwd(), "src/styles.js");

describe("styles.js — le CSS vit dans un template literal", () => {
  it("aucun backtick dans un commentaire CSS", () => {
    const src = fs.readFileSync(FICHIER, "utf8");
    const zeilen = src.split(/\r?\n/);

    // On ne parse pas le JS : on suit l'état « dans un commentaire /* … */ »,
    // ce qui suffit — les backticks fautifs ont toujours été là.
    let imKommentar = false;
    const treffer = [];
    zeilen.forEach((z, i) => {
      let rest = z;
      while (rest.length) {
        if (!imKommentar) {
          const auf = rest.indexOf("/*");
          if (auf < 0) break;
          rest = rest.slice(auf + 2);
          imKommentar = true;
        } else {
          const zu = rest.indexOf("*/");
          const teil = zu < 0 ? rest : rest.slice(0, zu);
          if (teil.includes("`")) {
            treffer.push(`${i + 1}: ${z.trim().slice(0, 70)}`);
          }
          if (zu < 0) break;
          rest = rest.slice(zu + 2);
          imKommentar = false;
        }
      }
    });

    expect(treffer,
      "un backtick de commentaire ferme le template literal — "
      + "citer sans backticks dans ce fichier").toEqual([]);
  });

  it("le fichier reste importable — la garde ci-dessus n'est pas décorative", async () => {
    // Si le premier banc passe et que celui-ci tombe, la cause est ailleurs :
    // c'est ce qu'on veut savoir tout de suite.
    const mod = await import("../styles.js");
    expect(mod, "styles.js ne s'importe plus").toBeTruthy();
  });
});
