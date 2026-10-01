// ============================================================
//  30.09.2026 · P5 — LA FEUILLE SE CONSTRUIT-ELLE VRAIMENT ?
//
//  `node --check src/styles.js` ne dit QUE si le JavaScript tient. Le
//  gabarit a désormais trois pièges mesurés, et aucun des trois n'est un
//  défaut de JavaScript :
//    ① un accent grave referme le literal (mémoire « styles.js est un
//       gabarit ») ;
//    ② du texte posé après le `*/` d'un commentaire : le fichier s'importe,
//       la feuille se construit, et le navigateur avale la ligne entière
//       jusqu'à l'accolade suivante (mesuré par P1 le 29.09) ;
//    ③ une ronde `@media` qui perd son ouverture à la fusion : le contenu
//       et l'accolade fermante restent, les règles de téléphone
//       s'appliquent à TOUTE largeur, et la feuille casse au premier
//       parseur (mesuré par P5 le 30.09, deux fois dans le même lot).
//
//  Ce garde CONSTRUIT la feuille et la donne à postcss — le même analyseur
//  que la sonde de cascade hors ligne. Il nomme la ligne exacte quand elle
//  casse, parce qu'un refus sans son motif n'apprend rien (09.08).
//
//  Usage : node scripts/v10/gardes/feuille-baut-sich.mjs [sortie.css]
//  Code de sortie 0 si la feuille se parse, 1 sinon.
// ============================================================
import { writeFileSync } from "node:fs";
import postcss from "postcss";
import { css } from "../../../src/styles.js";

const sortie = process.argv[2] || "";
if (sortie) writeFileSync(sortie, css, "utf8");

try {
  postcss.parse(css);
  console.log(`CSS OK — ${css.length} caracteres, ${css.split("\n").length} lignes`);
} catch (e) {
  console.error("CSS CASSE :", e.message);
  const m = /:(\d+):(\d+)/.exec(String(e.message));
  if (m) {
    const lignes = css.split("\n");
    const n = Number(m[1]);
    for (let i = Math.max(0, n - 6); i < Math.min(lignes.length, n + 3); i += 1) {
      console.error(`${i + 1}: ${lignes[i]}`);
    }
  }
  process.exit(1);
}
