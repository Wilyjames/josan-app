// ------------------------------------------------------------
//  n°400 (K-0263, part restante déposée le 29.08) — LA PORTE PERDAIT P1
//  CONTRE LES SONDES JETABLES DES WORKERS PARALLÈLES.
//
//  MESURÉ TROIS FOIS : eslint énumère les fichiers puis les lit, et un
//  mesureur efface sa sonde d'un instant entre les deux — ENOENT, P1 rouge.
//  Deux répertoires : scripts/v10/tmp (ignoré depuis le 28.08 23h) et
//  scripts/v10/oeil/_tmp-check-protokoll.mjs (19:59 le 29.08), qui ne
//  l'était pas. Une sonde jetable se reconnaît à son nom, où qu'elle vive.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CFG = readFileSync(new URL("../../eslint.config.js", import.meta.url), "utf8");

describe("n°400 — la Porte ne linte plus les sondes jetables, où qu'elles vivent", () => {
  it("① l'atelier tmp ET le motif _tmp-* sont hors de la Porte", () => {
    const m = CFG.match(/globalIgnores\(\[([^\]]*)\]\)/);
    expect(m, "la liste d'exclusions existe").toBeTruthy();
    const liste = m[1];
    expect(liste).toContain("'scripts/v10/tmp'");
    expect(liste, "K-0263 : _tmp-check-protokoll.mjs vivait dans oeil/, pas dans tmp/").toContain("'**/_tmp-*'");
    expect(liste).toContain("'**/_tmp-*.mjs'");
    expect(liste, "et dist/ reste ignoré").toContain("'dist'");
  });
});
