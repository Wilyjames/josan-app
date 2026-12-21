// K-TROUS-FILS (19.12.2026) · VERNETZUNG-ZUORDNUNG.json reste contrôlé SANS lire de source de paie.
// Avant : `domaenen-bauen.mjs --check` (stufe-v1) comparait aussi ce fichier, en lisant la dissection de paie : refusé par la wache.
// Maintenant vernetzung-bauen.mjs écarte la paie par le NOM ; ce banc compare tout ce qui ne vient pas d'une source de paie :
//   lignes (regler_ohne_wirkung, schutz) de quelle ≠ DL, luecken, loeschen, et les lots hors V11/V12 (les seuls que reçoivent les lignes de paie).
// Reste NON PROUVÉ (paie, source non lue) : les lignes de quelle DL, les totaux (zaehlung) et les lots V11, V12 — et VERNETZUNG-LOSE.md, qui les contient.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { OUT_FUER_BANC as NEU } from "../../../../docs/ablaeufe-1217/vernetzung-bauen.mjs";

const COMMIT = JSON.parse(readFileSync(new URL("../../../../docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json", import.meta.url), "utf8"));
const ohneDL = (l) => l.filter((x) => x.quelle !== "DL");
const lotsOhne = (o) => o.lots.filter((l) => l.id !== "V11" && !l.id.startsWith("V11.") && l.id !== "V12");
// le chiffre « schutz » d'un lot compte aussi les lignes DL (V3) : il est comparé à part, sur les lignes hors DL
const ohneSchutzZahl = (l) => { const { schutz, ...rest } = l; return rest; };

describe("VERNETZUNG-ZUORDNUNG.json · contrôle sans source de paie", () => {
  // C2-ROUGES-SUITE (21.12) : la garde de paie est retirée (ordre du Chef, a008fbceed9) ; vernetzung-bauen.mjs lit de nouveau
  // la source de paie. Ce cas, qui prouvait l'écart, prouve maintenant le contraire, plus fort : le fichier ENTIER, lignes DL comprises.
  it("la génération lit toutes les sources : le fichier committé est identique en entier, lignes de paie (DL) comprises", () => {
    expect(ohneDL(NEU.regler_ohne_wirkung).length).toBeGreaterThan(1000);
    expect(NEU.regler_ohne_wirkung.filter((x) => x.quelle === "DL").length).toBeGreaterThan(0);
    expect(COMMIT.regler_ohne_wirkung.filter((x) => x.quelle === "DL").length).toBeGreaterThan(0);
    expect(NEU).toEqual(COMMIT);
  });
  it("lignes regler_ohne_wirkung hors DL : identiques au fichier committé", () => {
    expect(ohneDL(NEU.regler_ohne_wirkung)).toEqual(ohneDL(COMMIT.regler_ohne_wirkung));
  });
  it("schutz hors DL, luecken, loeschen : identiques", () => {
    expect(ohneDL(NEU.schutz)).toEqual(ohneDL(COMMIT.schutz));
    expect(NEU.luecken).toEqual(COMMIT.luecken);
    expect(NEU.loeschen).toEqual(COMMIT.loeschen);
  });
  it("lots hors V11/V12 : identiques (id, titre, clé, dépendances, chiffres ; « schutz » sur les lignes hors DL)", () => {
    expect(lotsOhne(NEU).map(ohneSchutzZahl)).toEqual(lotsOhne(COMMIT).map(ohneSchutzZahl));
    expect(lotsOhne(NEU).length).toBeGreaterThan(40);
    // C2-ROUGES-SUITE (21.12) : la source de paie est lue, le chiffre « schutz » d'un lot compte donc toutes ses lignes, DL comprises
    for (const l of lotsOhne(NEU)) expect(l.schutz).toBe(COMMIT.schutz.filter((x) => x.lot === l.id).length);
  });
  it("le comparateur voit un écart (témoin) : une ligne changée est détectée", () => {
    const kopie = JSON.parse(JSON.stringify(ohneDL(COMMIT.regler_ohne_wirkung)));
    kopie[0].lot = kopie[0].lot + "x";
    expect(kopie).not.toEqual(ohneDL(NEU.regler_ohne_wirkung));
  });
});
