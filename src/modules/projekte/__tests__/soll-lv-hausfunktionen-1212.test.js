// ============================================================
//  12.12 · projekte:soll_lv_gruppen_1212 — LES FONCTIONS MAISON (Stammdaten).
//  La propriétaire : « tous les Soll de toutes les fonctions ». Les fonctions
//  ajoutées dans les Stammdaten (setEigeneFunktionen, au chargement) doivent
//  avoir leur Soll dans la grille, comme les 13 du catalogue. Codes inventés
//  à l'image de la forme réelle (code ≠ catalogue, sans position au LV).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { setEigeneFunktionen, FUNKTIONEN, FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { sollLvGruppen } from "../sollLvGruppen1212.js";
import { projektLv } from "./fixtures/soll-lv-1212.js";

const HAUS = [{ code: "451", kuerzel: "TESTA", name: "Testfunktion A" }, { code: "302", kuerzel: "TESTB", name: "Testfunktion B" }];

describe("Soll LV 1212 — fonctions maison", () => {
  afterEach(() => { setEigeneFunktionen(null); });
  it("une fonction des Stammdaten reçoit son Soll (0 h · nicht im LV), sans toucher aux pools", () => {
    setEigeneFunktionen(HAUS);
    expect(FUNKTIONS_KATALOG.some((f) => f.code === "451")).toBe(true);
    const lv = sollLvGruppen(projektLv());
    for (const c of ["451", "302"]) expect(lv.funktionen[c]).toMatchObject({ art: "ohne", soll: 0 });
    expect(lv.gruppen.find((g) => g.art === "ohne").codes).toEqual(expect.arrayContaining(["451", "302"]));
    expect(lv.sollGesamt).toBe(22500);
  });
  it("la grille lit le catalogue AU RENDU (pas la liste figée au chargement du module)", () => {
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/sollLvGruppen\(projekt, \{ codes: FUNKTIONEN\.map\(fnCode\) \}\)/);
    setEigeneFunktionen(HAUS);
    expect(FUNKTIONEN.some((f) => f.startsWith("451 "))).toBe(true);
  });
});
