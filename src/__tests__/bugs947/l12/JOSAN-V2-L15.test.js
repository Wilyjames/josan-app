// ============================================================
//  BUGS-947 / L12 · JOSAN-V2-L15 (P3) — « LE TOAST DIT UN CHIFFRE QU'ON
//  N'A PAS PRIS ».
//
//  Defaut arrive par la coordination (partie C de l'audit), hors du fichier
//  de lot : src/modules/lohn/components/LohnabzuegeTab.jsx L390.
//
//      toast(`✂ Vom Lohn abgezogen — ${euro(a.betrag)}`)
//
//  `a.betrag` est le Vorschuss ENTIER. Sur une coupe partielle — celle que
//  le champ `extra.betrag` nomme, et que la boite de confirmation affiche
//  deux lignes plus haut — la personne confirme 200 EUR et lit
//  « 800 EUR abgezogen ». Deux chiffres pour une seule ecriture, et c'est
//  le FAUX qui reste a l'ecran.
//
//  CE QUE CE BANC TIENT EN PLUS, et c'est la raison pour laquelle la
//  correction posee va plus loin que celle proposee (`euro(teil ?? a.betrag)`) :
//  le montant juste n'est pas non plus celui qu'on a DEMANDE. La porte
//  `vorschussAbziehen` plafonne la coupe (`abzugKappung` sur `verfuegbar`,
//  le Brutto du mois qui va porter la retenue) AVANT d'ecrire. Demander 800
//  sur un mois qui porte 300 ecrit 300 et reporte le reste. `teil ?? a.betrag`
//  dirait encore 800. Le seul chiffre qui soit celui pris est celui que la
//  porte REND : `abzugBetrag`.
//
//  Les clauses ① a ③ mesurent la porte — elles disent CE QUE l'ecran doit
//  afficher, et elles passent sur la base comme apres (la porte etait
//  juste, l'ecran la lisait mal). La clause ④ mesure l'ecran : c'est elle
//  qui est ROUGE sur le code d'avant.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const ohneKommentar = (t) => t
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");
const TAB = ohneKommentar(readFileSync(
  new URL("../../../modules/lohn/components/LohnabzuegeTab.jsx", import.meta.url), "utf8"));

const genehmigt = async (betrag) => {
  const a = await sonstigeAntraegeRepository.antragStellen({
    mitarbeiterId: "m1", name: "Anna Krause", typ: "vorschuss", betrag });
  return sonstigeAntraegeRepository.antragBearbeiten({
    id: a.id, status: "genehmigt", bearbeitetVon: "GF" });
};

describe("JOSAN-V2-L15 · ce que la porte a VRAIMENT pris", () => {
  it("① une coupe partielle rend le PARTIEL, pas l'avance entiere", async () => {
    const a = await genehmigt(800);
    const nach = await sonstigeAntraegeRepository.vorschussAbziehen({
      id: a.id, abgezogenVon: "Lohn", monat: a.abzugFaellig.slice(0, 7),
      betrag: 200, aenderungsGrund: "Teilzahlung vereinbart" });
    expect(nach.abzugBetrag, "le montant ecrit").toBe(200);
    expect(nach.betrag, "l'avance accordee — ce que le toast lisait").toBe(800);
    expect(nach.abzuege.at(-1).betrag).toBe(200);
  });

  it("② le plafond du mois rabat MEME le montant demande", async () => {
    const a = await genehmigt(800);
    const nach = await sonstigeAntraegeRepository.vorschussAbziehen({
      id: a.id, abgezogenVon: "Lohn", monat: a.abzugFaellig.slice(0, 7),
      verfuegbar: 300 });
    expect(nach.abzugBetrag, "le mois ne portait que 300").toBe(300);
    expect(nach.abzuege.at(-1).gekappt).toBe(true);
    expect(nach.status, "le reste est encore du").toBe("genehmigt");
  });

  it("③ sans montant ni plafond, c'est tout le RESTE — pas le soll", async () => {
    const a = await genehmigt(800);
    const m1 = a.abzugFaellig.slice(0, 7);
    const m2 = (([j, m]) => (m === 12 ? `${j + 1}-01` : `${j}-${String(m + 1).padStart(2, "0")}`))(m1.split("-").map(Number));   // M3 08.12 : en décembre, « 2026-13 » n'est pas le mois suivant (le banc ne passait que parce que la porte acceptait ce mois inexistant)
    await sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn",
      monat: m1, betrag: 200, aenderungsGrund: "Teilzahlung" });
    const fertig = await sonstigeAntraegeRepository.vorschussAbziehen({
      id: a.id, abgezogenVon: "Lohn", monat: m2 });
    expect(fertig.abzugBetrag).toBe(600);
    expect(fertig.status).toBe("abgezogen");
  });
});

describe("JOSAN-V2-L15 · l'ecran lit la REPONSE de la porte", () => {
  // La fonction `abziehen` seule : `stornieren`, juste en dessous, a son
  // propre toast et n'a jamais porte de montant.
  const fn = (() => {
    const i = TAB.indexOf("const abziehen = async (a, extra = {}) => {");
    expect(i, "la fonction `abziehen` existe toujours").toBeGreaterThan(-1);
    const j = TAB.indexOf("const stornieren = async (", i);
    return TAB.slice(i, j > i ? j : i + 4000);
  })();

  it("④ le toast de reussite ne dit plus `a.betrag`", () => {
    const zeile = fn.split("\n").find((l) => l.includes("Vom Lohn abgezogen"));
    expect(zeile, "le toast de reussite existe").toBeTruthy();
    expect(zeile.includes("euro(a.betrag)"),
      "le total de l'avance n'est pas ce qu'on a pris").toBe(false);
  });

  it("⑤ la reponse de la porte est CAPTUREE, et c'est son `abzugBetrag` qui sort", () => {
    expect(/(?:const|let)\s+\w+\s*=\s*await\s+sonstigeAntraegeRepository\.vorschussAbziehen\(/
      .test(fn), "l'appel garde sa reponse").toBe(true);
    expect(fn, "le montant ecrit par la porte").toMatch(/\.abzugBetrag/);
  });

  it("⑥ et il reste un repli pour une reponse qui ne le porterait pas", () => {
    expect(fn).toMatch(/abzugBetrag\s*!=\s*null/);
    expect(fn, "le partiel demande, puis le soll").toMatch(/teil\s*==\s*null\s*\?\s*a\.betrag\s*:\s*teil/);
  });
});
