// ============================================================
//  14.11.2026 — LOT A2 du train 39 (ordre M4, tour 01:04Z ; M5 …6ztu).
//  Défaut ANCIEN (déjà en prod @46b5f01613, classé par M2.nav37 …kdzz) :
//  Stammdaten (master) à 390 px, 20 textes « collés » au bord de leur carte.
//  La liste de nav37 (travail/M2.nav37/a2-stamm-kleber/) :
//    1-13  « Nachweis (fest) »  ⊂ FUNKTIONEN — EIGENE ERGÄNZEN
//    14-19 « SA/BAE » …         ⊂ DOPPELFUNKTIONEN — PAARE FÜR DAS PLANMENÜ
//    20    « 302 SAS/BAE »      ⊂ KOMBINATIONEN — EIGENER CODE FÜR EIN PAAR
//  (la mesure s'arrête à 20 : la suite de KOMBINATIONEN aussi).
//
//  CAUSE. Ces trois tableaux restaient des `<table className="tbl">` nus dans
//  un `.table-scroll` : à 390 px, `min-width:max-content` les rend plus larges
//  que la section, et leurs dernières colonnes sortent du bord droit de la
//  carte. Le reste de l'écran (la liste des Mitarbeiter) a déjà la forme
//  CARTE : cadre `.table-scroll.ts-karten`, table `.tbl.tbl-karten`, une
//  étiquette `data-lbl` par cellule ; le CSS (styles.js, blocs ≤ 620 px)
//  fait de chaque ligne une carte. Au-dessus de 620 px : le tableau, inchangé.
//
//  CE QUE CE BANC PROUVE (sans navigateur : il LIT LA SOURCE, comme
//  modules/datencenter/__tests__/agenten-responsive-planung.test.jsx) :
//    (a) les trois sections ont la forme carte (cadre + table) ;
//    (b) aucune cellule de leur <tbody> ne perd son étiquette ;
//    (c) le CSS des cartes existe bien dans styles.js (sinon (a) ne rend rien).
//  La preuve à l'écran (390 / 1440, clair / sombre, master) est la passe de
//  M2.nav37 / M2.nav37b : « kleber » doit tomber à 0 sur ces trois sections.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";

const SRC = readFileSync(path.resolve(process.cwd(), "src", "modules", "stammdaten", "StammdatenSchirm.jsx"), "utf8");

const SEKTIONEN = [
  "FUNKTIONEN — EIGENE ERGÄNZEN",
  "DOPPELFUNKTIONEN — PAARE FÜR DAS PLANMENÜ",
  "KOMBINATIONEN — EIGENER CODE FÜR EIN PAAR",
];

/** Le premier tableau qui suit le titre de la section : cadre, balise table, corps. */
const tabelle = (titel) => {
  const s = SRC.indexOf(`t="${titel}"`);
  expect(s, `section « ${titel} » introuvable`).toBeGreaterThan(0);
  const cadre = SRC.lastIndexOf("<div", SRC.indexOf("<table", s));
  const t = SRC.indexOf("<table", s);
  const tEnde = SRC.indexOf(">", t);
  const debut = SRC.indexOf("<tbody>", t);
  const fin = SRC.indexOf("</tbody>", debut);
  expect(cadre > s && debut > t && fin > debut, `tableau de « ${titel} » introuvable`).toBe(true);
  return { cadre: SRC.slice(cadre, SRC.indexOf(">", cadre) + 1), table: SRC.slice(t, tEnde + 1), corps: SRC.slice(debut, fin) };
};

describe("A2 · Stammdaten à 390 px : FUNKTIONEN, DOPPELFUNKTIONEN, KOMBINATIONEN en cartes", () => {
  it("(a) les trois tableaux ont la forme carte (cadre .ts-karten, table .tbl-karten)", () => {
    const fehlt = [];
    for (const titel of SEKTIONEN) {
      const { cadre, table } = tabelle(titel);
      if (!/className="table-scroll ts-karten[" ]/.test(cadre)) fehlt.push(`${titel} : cadre ${cadre}`);
      if (!/className="tbl tbl-karten[" ]/.test(table)) fehlt.push(`${titel} : ${table}`);
    }
    expect(fehlt, "un tableau sans forme carte déborde la section à 390 px (textes collés)").toEqual([]);
  });

  it("(b) aucune cellule de ces trois tableaux ne perd son étiquette data-lbl", () => {
    const orphelines = [];
    for (const titel of SEKTIONEN) {
      const { corps } = tabelle(titel);
      const tds = [...corps.matchAll(/<td(\s[^>]*)?>/g)];
      expect(tds.length, `${titel} : aucune cellule lue (le banc ne prouverait rien)`).toBeGreaterThan(0);
      for (const td of tds) {
        const attrs = td[1] || "";
        if (/colSpan/.test(attrs)) continue;
        if (!/data-lbl=/.test(attrs)) orphelines.push(`${titel} : <td${attrs.slice(0, 40)}>`);
      }
    }
    expect(orphelines, "une cellule sans étiquette est une valeur sans nom dans la carte").toEqual([]);
  });

  it("(c) le CSS des cartes existe : ligne en carte, étiquette data-lbl, cadre sans défilement", () => {
    const flach = css.replace(/\s+/g, " ");
    expect(flach).toMatch(/\.tbl\.tbl-karten tbody tr\{[^}]*border-left:4px solid/);
    expect(flach).toMatch(/\.tbl\.tbl-karten td\[data-lbl\]:before\{content:attr\(data-lbl\)/);
    expect(flach).toMatch(/\.table-scroll:has\(>\.tbl\.tbl-karten\)\{max-height:none;overflow:visible\}/);
  });
});
