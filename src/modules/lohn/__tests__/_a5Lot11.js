// Le lot 11 d'A5 et ses lignes exactes hors tests (fixtures/a5-lot11-1223.diff.txt). Lu par a5-lot11-paie-unveraendert-1223 et hint-err-warn-paie-chromium.
import { readFileSync } from "node:fs";
export const LOT11 = "455be54904dafbe06da2d3425316236af8e6b726";
/** Vrai si le commit porte exactement les lignes de la fiche. `git` : (...args) → sortie, ou null. */
export function lot11Zeilen(git) {
  const roh = git("show", LOT11, "-U0", "--no-color", "--format=", "--", "src", ":(exclude,glob)src/**/__tests__/**"); if (roh == null) return false;
  const ist = roh.split("\n").filter((l) => /^(\+\+\+ |[-+])/.test(l) && !/^(---|\+\+\+) \/dev\/null/.test(l)).join("\n");
  return ist === readFileSync("src/modules/lohn/__tests__/fixtures/a5-lot11-1223.diff.txt", "utf8").replace(/\n$/, "");
}
