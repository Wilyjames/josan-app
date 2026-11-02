// Wortlaut 459, audit des recettes du LAUF 3 (lot 1, 09.10.2026) : les lignes
// [role=option] de la JosanWahl ne portaient pas la valeur de l option, donc
// une recette ne pouvait choisir que par rang ou par libelle, et deux gestes
// etaient refuses (deux Baustellenkaesten de meme titre, le QR du Fuhrpark dont
// l id du vehicule etait illisible). Chaque ligne porte desormais data-wert.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const quelle = fs.readFileSync(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "JosanWahl.jsx"),
  "utf8",
);

describe("Wortlaut 459 : chaque ligne de la JosanWahl porte sa valeur", () => {
  it("la ligne role=option porte data-wert={o.wert}", () => {
    const zeile = quelle.split("\n").findIndex((l) => l.includes('role="option"'));
    expect(zeile).toBeGreaterThan(-1);
    const bloc = quelle.split("\n").slice(zeile, zeile + 3).join("\n");
    expect(bloc).toContain("data-wert={o.wert}");
  });
});
