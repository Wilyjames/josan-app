// ============================================================
//  C3 · X1 (c3/croisement-r48-mz01-1219) — réserve R2 d'A9 sur mz01 (ordre COORD3 14:49Z). Les hôtes de mz01 hors EchtAnsicht :
//  mz/modell.js (`return mitKopf({…})`) et audit104/HeuteZuerst.jsx (`useMitRechten(…)`) ne changent QUE par leurs compléments connus
//  (listes fermées _mz01Komplemente.js, outil K-R8 _komplemente.js). Le diff vient du point de départ commun avec l'essai (réf par son
//  NOM, jamais un sha ; absente → NON PROUVÉ). Contre-épreuves : un écart autour de l'appel (invisible au double rendu de
//  mz01-aus-octet) → ROUGE, sur chacun. Aucune paie lue (noms fixes, hors paie). À lancer sous wache, TZ=UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { vorher, essaiDiff, diffFremd, ESSAI_REF } from "../../modules/v2/ansicht/ueberwachung/__tests__/_komplemente.js";   // outil K-R8 (copie à l'octet)
import { MZ_DATEI, MZ_KOMPLEMENTE, MZ_BLOCK, HZ_DATEI, HZ_KOMPLEMENTE } from "./_mz01Komplemente.js";

const WURZEL = path.resolve(__dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const diff = (plus, minus) => `--- a/x\n+++ b/x\n${minus.map((m) => `-${m}`).join("\n")}\n${plus.map((p) => `+${p}`).join("\n")}\n`;
const imDiff = (datei, liste) => {
  const d = essaiDiff(WURZEL, datei);
  expect(d, `NON PROUVÉ : ${ESSAI_REF} absente`).not.toBeNull();
  return diffFremd(d, liste);
};

describe("mz01 · mz/modell.js : seulement `return mitKopf({…})` et son import", () => {
  it("chaque complément présent, le bloc une seule fois ; le diff depuis l'essai ne porte que la liste", () => {
    const t = lies(MZ_DATEI);
    // TOUTE la liste, jamais un complément retiré ou doublé en silence. Seule exception : la fin « }); » (non unique en soi ; son unicité = le bloc MZ_BLOCK, vérifié ci-dessous).
    MZ_KOMPLEMENTE.forEach(([neu], i) => { if (neu.trim() === "});") return; expect(t.split(neu).length - 1, `complément n°${i + 1}/${MZ_KOMPLEMENTE.length} (« ${neu.slice(-50)} ») : attendu EXACTEMENT 1 fois`).toBe(1); });
    expect((t.match(MZ_BLOCK) || []).length).toBe(1);
    expect(imDiff(MZ_DATEI, MZ_KOMPLEMENTE)).toEqual([]);
  });
  it("contre-épreuve : un écart autour de l'appel (objet changé, autre enveloppe, ligne neuve) → ROUGE", () => {
    const zeile = "  return mitKopf({", vor = "  return {";
    expect(diffFremd(diff([zeile], [vor]), MZ_KOMPLEMENTE)).toEqual([]);   // témoin
    expect(diffFremd(diff(["  return mitKopf({ ...rest,"], [vor]), MZ_KOMPLEMENTE)).not.toEqual([]);   // CE2 : l'objet passé change
    expect(diffFremd(diff(["  return mitKopf(andere({"], [vor]), MZ_KOMPLEMENTE)).not.toEqual([]);
    expect(diffFremd(diff([zeile, "  // neu"], [vor]), MZ_KOMPLEMENTE)).toEqual(["+   // neu"]);
    expect(diffFremd(diff(["  });"], []), MZ_KOMPLEMENTE)).not.toEqual([]);   // fin ajoutée sans la ligne d'avant
    const t = lies(MZ_DATEI);
    expect((t.replace("  return mitKopf({", "  return mitKopf({}) || mitKopf({").match(MZ_BLOCK) || []).length).not.toBe(1);
  });
});

describe("mz01 · audit104/HeuteZuerst.jsx : seulement `useMitRechten(…)` et son import", () => {
  it("le code d'avant se calcule (chaque complément une fois, même nombre de lignes) ; le diff ne porte que la liste", () => {
    const t = lies(HZ_DATEI);
    expect(vorher(t, HZ_KOMPLEMENTE, "HeuteZuerst.jsx").split("\n")).toHaveLength(t.split("\n").length);
    expect(imDiff(HZ_DATEI, HZ_KOMPLEMENTE)).toEqual([]);
  });
  it("contre-épreuve : un écart autour de l'appel → ROUGE ; complément en double ou absent → ROUGE", () => {
    const t = lies(HZ_DATEI);
    const zeile = t.split("\n").find((l) => l.includes(HZ_KOMPLEMENTE[1][0]));
    const vor = zeile.replace(HZ_KOMPLEMENTE[1][0], HZ_KOMPLEMENTE[1][1]);
    expect(diffFremd(diff([zeile], [vor]), HZ_KOMPLEMENTE)).toEqual([]);   // témoin
    expect(diffFremd(diff([zeile.replace("useMitRechten(useVerdikte(", "useMitRechten({ ...useVerdikte(").replace("voll: true }))", "voll: true }) })")], [vor]), HZ_KOMPLEMENTE)).not.toEqual([]);   // CE2
    expect(diffFremd(diff([zeile.replace("// SUITE R3", "// SUITE R3 x")], [vor]), HZ_KOMPLEMENTE)).not.toEqual([]);
    expect(() => vorher(t.replace(HZ_KOMPLEMENTE[1][0], `${HZ_KOMPLEMENTE[1][0]}; ${HZ_KOMPLEMENTE[1][0]}`), HZ_KOMPLEMENTE, "x")).toThrow(/2 fois/);
    expect(() => vorher(t.replace(HZ_KOMPLEMENTE[0][0], HZ_KOMPLEMENTE[0][1]), HZ_KOMPLEMENTE, "x")).toThrow(/0 fois/);
  });
});
