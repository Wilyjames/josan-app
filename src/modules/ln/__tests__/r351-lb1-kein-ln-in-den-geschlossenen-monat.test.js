// ============================================================
//  R3.5.1 · L-B1 (28.10.2026, retest LN sur le staging) — UN LN NE SE
//  DÉPOSE PLUS EN SILENCE DANS UN MOIS CLOS.
//
//  Mesuré : octobre clos, m01 téléverse un LN pour le 01.10 (« LN
//  hochgeladen — Danke! »), le LN-Management ne peut pas l'accepter
//  (« Der Monat 2026-10 ist geschlossen. ») : la remise reste pendue.
//  « hochladen » et `upLn` ne lisaient pas la clôture ; « digital erfasst »
//  et « entfernen », sur la même carte, la lisaient.
//
//  Attendu (décision du coordinateur, PR #20) : le téléversement est fermé
//  dans un mois clos, avec le motif au bouton ; même source
//  (`abschlussRepository.istGeschlossen`) ; une remise déjà pendue reste
//  visible et porte le même mot ; rien n'est effacé.
//
//  App.jsx ne se monte pas ici : la mesure lit la source, comme S158-4 et
//  EXT-02b L4 pour les gestes voisins.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { lnMonatSperrGrund, ersterZuMonat } from "../lnMonatSperre.js";

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const LNM = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/components/LnManagementView.jsx"), "utf8");
const ROLES = fs.readFileSync(path.resolve(process.cwd(), "src/lib/roles.js"), "utf8");

/** Le corps de `upLn` (de sa déclaration à `setLnForm(null);};`). */
function upLn() {
  const a = APP.indexOf("const upLn=async(ev)=>{");
  if (a < 0) return "";
  return APP.slice(a, APP.indexOf("setLnForm(null);};", a));
}
/** Le bouton « hochladen » de la carte du Mitarbeiter. */
function hochladenKnopf() {
  const i = APP.indexOf("setLnForm({block:e.block,baustelle:e.baustelle,anr,von:iso,bis:iso});");
  if (i < 0) return "";
  return APP.slice(APP.lastIndexOf("<button", i), APP.indexOf("</button>", i));
}

describe("R3.5.1 · L-B1 — le mois clos ferme le téléversement du LN", () => {
  it("le mot nomme le mois et ceux qui peuvent rouvrir — sans en promettre d'autres", () => {
    expect(lnMonatSperrGrund("2026-10")).toBe("Monat 2026-10 ist geschlossen — Lohn/Geschäftsführung kann ihn wieder öffnen");
    expect(lnMonatSperrGrund("")).toBe("");
    // Qui rouvre un mois : le domaine `abschluss`. Le LN-Management n'y est pas,
    // donc la phrase ne le nomme pas.
    const zeile = ROLES.split("\n").find((l) => /^\s*abschluss\s*:/.test(l)) || "";
    expect(zeile).toMatch(/standard:\s*\[\s*"master",\s*"chefin",\s*"lohn"\s*\]/);
    expect(lnMonatSperrGrund("2026-10")).not.toMatch(/LN-Management/);
  });

  it("une ignorance ne ferme rien : seul un mois lu clos ferme", () => {
    expect(ersterZuMonat(["2026-09", "2026-10"], { "2026-10": true })).toBe("2026-10");
    expect(ersterZuMonat(["2026-10"], {})).toBe("");
    expect(ersterZuMonat(["2026-10"], { "2026-10": false })).toBe("");
  });

  it("`upLn` demande la clôture des jours du LN avant d'écrire le fichier", () => {
    const k = upLn();
    expect(k).not.toBe("");
    const frage = k.indexOf("ersterGesperrterMonat(");
    expect(frage).toBeGreaterThan(-1);
    expect(k.slice(frage, frage + 220)).toContain("abschlussRepository.istGeschlossen");
    expect(frage).toBeLessThan(k.indexOf("saveFile("));
    expect(k).toContain("lnMonatSperrGrund(");
  });

  it("le bouton « hochladen » est fermé, avec le motif, dans un mois clos", () => {
    const k = hochladenKnopf();
    expect(k).not.toBe("");
    expect(k).toMatch(/lnZuGrund\?\{disabled:true,title:tt\(lnZuGrund\)\}/);
    // la lecture de l'état : une fois par semaine affichée, même autorité
    expect(APP).toMatch(/useGeschlosseneMonate\(/);
    expect(APP).toMatch(/const lnZuGrund=[^;]*lnMonatZu\[monthKey\(dd\)\]===true\?lnMonatSperrGrund\(monthKey\(dd\)\)/);
  });

  it("une remise déjà pendue reste visible et porte le même mot, chez le Mitarbeiter et sur la tafel", () => {
    expect(APP).toContain('data-anker="ma-ln-monat-zu"');
    expect(LNM).toContain('data-anker="lnb-box-monat-zu"');
    expect(LNM).toContain("lnMonatSperrGrund(");
  });
});
