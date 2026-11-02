// ============================================================
//  BUGS-947 / L10 · S119-5 — L'ECRITURE DE LA PRESENCE RATAIT SANS UN MOT,
//  ET LE VERLAUF ENREGISTRAIT QUAND MEME.
//
//  Le fait : `anwesenSchreiben` faisait `mutiereAnwesen(...).catch(() => {})`
//  et n'etait pas attendu. Un refus de la file (collision de version, session
//  morte, droit refuse) etait donc avale : l'ecran gardait son etat,
//  `logEreignis` ecrivait « vorher → nachher » pour un fait qui n'avait pas
//  eu lieu, et personne ne voyait passer un toast.
//
//  Le geste vit dans un composant qu'aucun rendu statique n'atteint (ce depot
//  n'a ni jsdom ni testing-library) : ce banc mesure donc le TEXTE de
//  l'ecran, et le mot que la maison dit d'une ecriture qui n'a pas tenu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schreibFehlerText, KOLLISION_MELDUNG } from "../../../lib/storage.js";

const PKX_SRC = readFileSync(
  new URL("../../../modules/durchfuehrung/components/PraesenzKontrolle.jsx", import.meta.url), "utf8");

describe("S119-5 · une presence qui ne s'ecrit pas le dit", () => {
  it("le `.catch(() => {})` qui avalait le refus n'existe plus", () => {
    expect(PKX_SRC).not.toContain("mutiereAnwesen(pk, wert).catch(() => {})");
    expect(PKX_SRC).toContain("? mutiereAnwesen(pk, wert)");
  });

  it("l'appelant attend le verdict, et sort sur un refus", () => {
    expect(PKX_SRC).toContain("await anwesenSchreiben(pk, { st: s, ts: new Date().toISOString(),");
    expect(PKX_SRC).toContain('toast && toast(tt(schreibFehlerText(e)), "err");');
  });

  it("le toast part AVANT le Verlauf : pas de trace pour un fait qui n'a pas eu lieu", () => {
    const iSchreiben = PKX_SRC.indexOf("await anwesenSchreiben(pk, {");
    const iFang = PKX_SRC.indexOf("toast && toast(tt(schreibFehlerText(e))");
    const iVerlauf = PKX_SRC.indexOf('logEreignis({ domaene: "durchfuehrung", aktion,');
    expect(iSchreiben).toBeGreaterThan(-1);
    expect(iFang).toBeGreaterThan(iSchreiben);
    expect(iVerlauf).toBeGreaterThan(iFang);
    // Et le `return` du catch ferme la route vers le journal.
    expect(PKX_SRC).toMatch(/toast\(tt\(schreibFehlerText\(e\)\), "err"\);\n\s*return;/);
  });

  it("le mot est celui de la maison, collision comprise", () => {
    expect(schreibFehlerText({ kollision: true })).toBe(KOLLISION_MELDUNG);
    expect(schreibFehlerText(new Error("Kein Schreibrecht"))).toBe("Kein Schreibrecht");
    expect(schreibFehlerText(null)).toBe("Speichern fehlgeschlagen");
  });
});
