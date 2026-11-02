// ============================================================
//  BUGS-947 · L01 · JOSAN-V2-R04 — EFFACER UNE RANGEE ENTIERE PASSAIT
//  PAR-DESSUS LE MOIS CLOS.
//
//  `setP` et `delP` demandent tous deux `monatSperrt(d)` avant d'écrire
//  UNE cellule. `delPersonenZeile`, qui en emporte SEPT d'un coup
//  (`pers.splice`), ne le demandait pas du tout : une rangée dont le
//  lundi et le mardi tombaient dans un mois déjà clos par le
//  Monatsabschluss partait quand même, avec ses Bestätigungen.
//
//  La garde se pose sur les jours NOMMES — ceux que la rangée porte
//  vraiment —, pas sur les sept : une rangée vide n'a aucune réponse à
//  perdre, et la refuser pour un mois clos n'aurait servi personne.
//  `monatSperrt` toaste et rend `true` : c'est la porte des gestes.
//
//  Le second volet de R04 (le décalage des Bestätigungen clés par
//  POSITION quand le splice remonte les rangées du dessous) était DEJA
//  réparé sur cette base : `bestaetigungRepository.zeileEntfernt` et
//  `nachZeilenLoeschungReindexieren` s'en chargent déjà, et ce banc
//  épingle leur présence pour qu'ils ne repartent pas.
// ============================================================
import { describe, expect, it } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

const corps = () => {
  const i = APP.indexOf("const delPersonenZeile=async(bi,pi)=>{");
  expect(i, "delPersonenZeile doit exister").toBeGreaterThan(-1);
  return koerperAb(APP, i);
};

describe("JOSAN-V2-R04 · la rangee d'un mois clos ne part plus", () => {
  it("la garde existe, et elle porte sur les jours NOMMES", () => {
    expect(corps()).toContain("if(tageMitName.some(d=>monatSperrt(d)))return;");
  });

  it("elle est posee AVANT la question et AVANT le splice", () => {
    const c = corps();
    const garde = c.indexOf("tageMitName.some(d=>monatSperrt(d))");
    const frage = c.indexOf('frage({titel:tt("Diese Personenzeile löschen?")');
    const splice = c.indexOf("w.blocks[bi].pers.splice(pi,1)");
    expect(garde).toBeGreaterThan(-1);
    expect(frage).toBeGreaterThan(garde);
    expect(splice).toBeGreaterThan(garde);
  });

  it("monatSperrt est bien la porte qui TOASTE et rend true", () => {
    expect(APP).toContain("const monatSperrt=(d)=>{");
    const i = APP.indexOf("const monatSperrt=(d)=>{");
    const def = APP.slice(i, APP.indexOf("};", i) + 2);
    expect(def).toContain("if(!tagGesperrt(d))return false;");
    expect(def).toContain("Monat abgeschlossen: keine Änderung mehr möglich.");
    expect(def).toContain("return true;};");
  });

  it("le recalage des cles par POSITION reste en place (2e volet, deja fait)", () => {
    const c = corps();
    expect(c).toContain("bestaetigungRepository.zeileEntfernt(tagW,bi,pi,zeileGrund)");
    expect(c).toContain("nachZeilenLoeschungReindexieren(");
  });
});
