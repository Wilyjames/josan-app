// ============================================================
//  AUDIT 18 · K3-FIX-ABWESENHEIT-REST (30.10.2026), repris au train 41
//  (couloir LU, P1 P38) derrière `urlaub:kontojahr_anzeige` (AUS par défaut).
//
//  18-K1 · Dans le compte de congés, la colonne « Übertrag verfällt » devenait
//          en édition un champ ANNÉE (`entwurf.jahr`) sans le dire : qui
//          attendait une date changeait l'année du compte.
//  18-M5 · « Genommen » se réécrit à la main à côté du registre
//          `gebuchteAntraege`. Ce qui se fait sans rien réécrire : en édition,
//          le champ dit ce que le REGISTRE compte pour l'année du compte.
//  (02-M5/02-M6 : lignes App.jsx, livrées par travail/M4/lignes ; 02-M6 = P3 P67, M3.ma-a.)
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { LU_SCHALTER } from "../luSchalter.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const VERW = lies("../../verwaltung/components/VerwaltungBereich.jsx");

describe("18-K1 · le champ de l'année du compte dit son nom (clé AN)", () => {
  const zeile = VERW.split("\n").find((l) => l.includes("value={entwurf.jahr}")) || "";
  const an = zeile.split(" : <td data-lbl")[0];

  it("la clé est `urlaub:kontojahr_anzeige`, lue à l'affichage", () => {
    expect(LU_SCHALTER.KONTOJAHR_ANZEIGE).toBe("urlaub:kontojahr_anzeige");
    expect(zeile).toMatch(/\{luAn\(LU_SCHALTER\.KONTOJAHR_ANZEIGE\) \? <td data-lbl=\{tt\("Kontojahr"\)\}>/);
  });
  it("AN : la cellule d'édition s'appelle « Kontojahr », pas « Übertrag verfällt »", () => {
    expect(an).toMatch(/data-lbl=\{tt\("Kontojahr"\)\}/);
    expect(an).toMatch(/aria-label=\{tt\("Kontojahr"\)\}/);
    expect(an).not.toMatch(/data-lbl=\{tt\("Übertrag verfällt"\)\}/);
  });
  it("AN : à côté du champ, la date de déchéance qui découle de l'année saisie", () => {
    expect(an).toMatch(/uebertragVerfaelltAm\(entwurf\.jahr/);
  });
  it("AUS : la cellule d'aujourd'hui, à l'identique", () => {
    expect(zeile).toContain(' : <td data-lbl={tt("Übertrag verfällt")}><input className="inp cell w-menge" type="number" value={entwurf.jahr} onChange={(e) => setEntwurf({ ...entwurf, jahr: e.target.value })} /></td>}');
  });
});

describe("18-M5 · le champ « Genommen » montre le registre à côté (clé AN)", () => {
  const zeile = VERW.split("\n").find((l) => l.includes("value={entwurf.genommen}")) || "";
  it("le registre de l'année du compte est lu par `gebuchteUrlaubstage`, seulement clé AN", () => {
    expect(VERW).toMatch(/gebuchteUrlaubstage,/);
    expect(zeile).toMatch(/\{luAn\(LU_SCHALTER\.KONTOJAHR_ANZEIGE\) && \(\(\) => \{ const reg = gebuchteUrlaubstage\(vw\.urlaubKonto\[m\.id\]\)\.filter\(\(t\) => t\.startsWith\(String\(entwurf\.jahr\)\)\)\.length/);
  });
  it("un écart entre saisie et registre est NOMMÉ, pas caché", () => {
    expect(zeile).toMatch(/laut Register/);
    expect(zeile).toMatch(/" orange"/);
  });
  it("AUS : le champ libre est celui d'aujourd'hui (même input)", () => {
    expect(zeile).toContain('<input className="inp cell w-menge" type="number" min="0" value={entwurf.genommen} onChange={(e) => setEntwurf({ ...entwurf, genommen: e.target.value })} />{luAn(');
  });
});
