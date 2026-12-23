// ============================================================
//  E — 26.10.2026 · AUDIT LOHN : l'écran du mois (MonatTab) calculait le
//  mois PRÉCÉDENT deux fois à chaque rendu — une fois pour le Brutto de la
//  comparaison (`vormonatBrutto`), une fois pour la mémoire du
//  Prüfassistent (`vormonate[0]`). Même fonction, mêmes arguments, deux
//  passes sur tous les Einsätze. Le résultat se calcule une fois et sert
//  les deux lecteurs : le même objet, donc le même euro par construction.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
const debut = SRC.indexOf("const vormonat = useMemo(");
const fin = SRC.indexOf("[mk, imFenster, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund", debut);
const BLOC = SRC.slice(debut, SRC.indexOf("\n", fin));

describe("E — le mois précédent se calcule une fois", () => {
  it("le bloc des mois d'avant est trouvé", () => {
    expect(debut).toBeGreaterThan(0);
    expect(fin).toBeGreaterThan(debut);
  });
  it("un seul appel à berechneLohnMonat sur `monat: vormonat`, réutilisé par la mémoire", () => {
    expect(BLOC.match(/monat: vormonat\b/g) || []).toHaveLength(1);
    expect(BLOC).toMatch(/const vormonatRes = useMemo\(/);
    expect(BLOC).toMatch(/const vormonatBrutto = vormonatRes \? vormonatRes\.summe\.brutto : null;/);
    expect(BLOC).toMatch(/res: m === vormonat && vormonatRes \? vormonatRes : monatPlatz\(\[m, [^\]]*\], \(\) => berechneLohnMonat\(/);
  });
});
