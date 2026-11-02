// ============================================================
//  Wortlaut 220 : la clause que ce banc prouve (citation exacte pour la couverture de la loi, scripts/v10/loi).
//  UPDATE 15 · 28.09.2026 — LE NOMBRE DE BOX À CÔTÉ DE LA QUANTITÉ.
//
//  Wortlaut, clause 220 : « lorsqu on planifie le atws comme materiel dans le
//  wochenplann on doit pouvoir egalement mettre a cote le nombre de box..
//  uniquement pour les atws ».
//
//  Recette du concept, mot pour mot : « planifier `ATWS 130 m` et `4 Box`,
//  recharger, exporter, réimporter, copier la semaine, dupliquer le Kasten,
//  les deux valeurs restent ; un article non ATWS ne montre pas le champ ; une
//  semaine ancienne sans Box se lit sans changement. »
//
//  DEUX ÉTAGES.
//    UNITÉ  — `lib/atws.js` : la reconnaissance, la normalisation, l'affichage.
//    CHAÎNE — `packWeek`/`unpackWeek`, l'export et l'import Excel de la maison,
//             la copie de semaine et la duplication d'un Kasten.
//
//  LE CATALOGUE RESTE L'AUTORITÉ : `lib/atws.js` ne peut pas importer
//  `modules/material/logic.js` (boucle ESM, voir l'en-tête du fichier), donc
//  le banc ① confronte la règle au catalogue RÉEL, article par article.
// ============================================================
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { istAtws, boxenZahl, matNormalisieren, matAnzeige } from "../atws.js";
import { packWeek, unpackWeek, emptyBlock } from "../woche.js";
import { parseWorkbook } from "../excel.js";
import { blockMitNeuenSids, wocheMitNeuenSids } from "../schichtId.js";
import { MATERIAL_STAMMDATEN } from "../../modules/material/logic.js";

const TAG = "14.09-20.09.26";
const MONTAG = new Date(2026, 8, 14).toISOString();

/** La position de la recette : ATWS Zollner, 130 m, 4 Box. */
const atwsPosition = () => ({ tag: 0, name: "ATWS Zollner", menge: "130", einheit: "m",
  status: "auf Baustelle", standort: "Köln", boxen: 4 });
/** Un article qui n'est PAS un ATWS. */
const fremdePosition = () => ({ tag: 0, name: "Erdungsgarnitur", menge: "2", einheit: "Stück",
  status: "im Lager", standort: "Lager" });

function wocheMitMaterial(positionen) {
  const b = emptyBlock();
  b.titles[0] = "Köln Süd";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00 - 14:30", kunde: "DB InfraGO", anr: "A-4103" };
  b.mat = positionen;
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

describe("UNITÉ · qui est un ATWS, et qui ne l'est pas", () => {
  it("① le catalogue RÉEL et la règle disent la même chose de chaque article", () => {
    const ausKatalog = MATERIAL_STAMMDATEN.filter((a) => a.kategorie === "atws");
    expect(ausKatalog.length, "les quatre articles ATWS du catalogue").toBe(4);
    for (const a of MATERIAL_STAMMDATEN) {
      const erwartet = a.kategorie === "atws";
      expect(istAtws({ artikelId: a.id, name: a.name }), `${a.id} par son identifiant`).toBe(erwartet);
      expect(istAtws({ name: a.name }, a), `${a.name} par sa fiche`).toBe(erwartet);
    }
  });

  it("② une position tapée à la main, sans identifiant, se reconnaît par son nom", () => {
    expect(istAtws({ name: "ATWS Zollner" })).toBe(true);
    expect(istAtws({ name: "atws se td" })).toBe(true);
    expect(istAtws({ name: "130m ATWS" })).toBe(true);
    expect(istAtws({ name: "Erdungsgarnitur" })).toBe(false);
    expect(istAtws({ name: "Batwsch" }), "un mot qui CONTIENT les lettres n'est pas un ATWS").toBe(false);
    expect(istAtws(null)).toBe(false);
  });

  it("③ le nombre de Box est un entier, et l'ABSENCE n'est pas un zéro", () => {
    expect(boxenZahl(4)).toBe(4);
    expect(boxenZahl("4")).toBe(4);
    expect(boxenZahl("4,9")).toBe(4);
    expect(boxenZahl(0), "zéro Box est un fait").toBe(0);
    expect(boxenZahl(""), "l'absence est une question").toBeNull();
    expect(boxenZahl(null)).toBeNull();
    expect(boxenZahl("quatre")).toBeNull();
    expect(boxenZahl(-2)).toBeNull();
  });

  it("④ la normalisation EFFACE le champ sur un article non ATWS", () => {
    const fremd = matNormalisieren({ ...fremdePosition(), boxen: 4 });
    expect(Object.prototype.hasOwnProperty.call(fremd, "boxen")).toBe(false);
    expect(fremd.name).toBe("Erdungsgarnitur");
    const atws = matNormalisieren(atwsPosition());
    expect(atws.boxen).toBe(4);
    // Un ATWS SANS Box n'a pas le champ non plus : rien n'est inventé.
    const ohne = matNormalisieren({ ...atwsPosition(), boxen: "" });
    expect(Object.prototype.hasOwnProperty.call(ohne, "boxen")).toBe(false);
  });

  it("⑤ l'affichage dit « 130 m · 4 Box », et ne comble aucun trou", () => {
    expect(matAnzeige(atwsPosition())).toBe("130 m · 4 Box");
    expect(matAnzeige(atwsPosition(), { boxWort: "Box" })).toBe("130 m · 4 Box");
    expect(matAnzeige(fremdePosition())).toBe("2 Stück");
    expect(matAnzeige({ ...fremdePosition(), boxen: 4 }),
      "un non-ATWS n'affiche jamais de Box").toBe("2 Stück");
    expect(matAnzeige({ name: "ATWS Zollner", boxen: 4 })).toBe("4 Box");
    expect(matAnzeige({ name: "ATWS Zollner", menge: "130" })).toBe("130");
    expect(matAnzeige({})).toBe("");
  });

  it("⑥ mètres et Box ne se convertissent JAMAIS l'un dans l'autre", () => {
    const p = matNormalisieren(atwsPosition());
    expect(p.menge).toBe("130");
    expect(p.boxen).toBe(4);
    const ohneMenge = matNormalisieren({ ...atwsPosition(), menge: "" });
    expect(ohneMenge.boxen).toBe(4);
    expect(ohneMenge.menge).toBe("");
  });
});

describe("CHAÎNE · aller-retour du magasin", () => {
  it("⑦ 130 m et 4 Box survivent à packWeek/unpackWeek", () => {
    const w = wocheMitMaterial([atwsPosition()]);
    const relu = unpackWeek(packWeek(w));
    expect(relu.blocks[0].mat[0].menge).toBe("130");
    expect(relu.blocks[0].mat[0].einheit).toBe("m");
    expect(relu.blocks[0].mat[0].boxen).toBe(4);
    expect(matAnzeige(relu.blocks[0].mat[0])).toBe("130 m · 4 Box");
  });

  it("⑧ un article non ATWS ne PORTE pas le champ, même si on le lui pose", () => {
    const w = wocheMitMaterial([{ ...fremdePosition(), boxen: 4 }]);
    const paquet = packWeek(w);
    expect(paquet.blocks[0].m[0]).toHaveLength(9); // les Box ne sont pas écrites
    const relu = unpackWeek(paquet);
    expect(Object.prototype.hasOwnProperty.call(relu.blocks[0].mat[0], "boxen")).toBe(false);
  });

  it("⑨ une semaine ANCIENNE sans Box se relit sans changement, octet pour octet", () => {
    const alt = { tag: TAG, monday: MONTAG, blocks: [{ a: "", rn: "", t: ["Alt"],
      d: [["06:00 - 14:30", "DB", "A-1", "", "", "", "", "", "", "", "", "", "", "s1-fest"]],
      p: [],
      // Les formes anciennes que `packWeek` a RÉELLEMENT écrites : cinq cases
      // (n°109 antérieur), huit cases (un identifiant d'article, pas d'unité),
      // neuf cases (identifiant et unité).
      m: [["0", "Erdungsgarnitur", "2", "im Lager", "Lager"],
        ["0", "ATWS Zollner", "130", "auf Baustelle", "Köln", "std-atws-zollner", "", ""],
        ["0", "ATWS SE", "80", "auf Baustelle", "Köln", "std-atws-se", "", "", "m"]] } ] };
    expect(packWeek(unpackWeek(alt)).blocks[0].m).toEqual(alt.blocks[0].m);
    for (const p of unpackWeek(alt).blocks[0].mat)
      expect(Object.prototype.hasOwnProperty.call(p, "boxen"), p.name).toBe(false);
  });

  it("⑩ la copie de semaine et la duplication d'un Kasten gardent les deux valeurs", () => {
    const w = unpackWeek(packWeek(wocheMitMaterial([atwsPosition()])));
    const kopie = unpackWeek(packWeek(wocheMitNeuenSids({ ...w, tag: "21.09-27.09.26" })));
    expect(kopie.blocks[0].mat[0].boxen).toBe(4);
    expect(kopie.blocks[0].mat[0].einheit).toBe("m");
    const dupl = blockMitNeuenSids(w.blocks[0]);
    const relu = unpackWeek(packWeek({ ...w, blocks: [w.blocks[0], dupl] }));
    expect(relu.blocks[1].mat[0].boxen, "la copie emporte son matériel").toBe(4);
    expect(relu.blocks[1].mat[0].menge).toBe("130");
  });
});

describe("CHAÎNE · l'export et l'import Excel de la maison", () => {
  /** L'export écrit une ligne `M` par position ; l'import la relit. On rejoue
   *  les DEUX offsets neufs sur une feuille construite comme `exportWorkbook`
   *  la construit, puis on la fait relire par `parseWorkbook`. */
  function feuilleMitMaterial(positionen) {
    const ws = {};
    const S = (a, v) => { if (v !== "" && v != null) ws[a] = { v, t: typeof v === "number" ? "n" : "s" }; };
    const addr = (c, r) => XLSX.utils.encode_cell({ c: c - 1, r: r - 1 });
    ws.C4 = { v: new Date(2026, 8, 14), t: "d" };
    let r = 36;
    S(`A${r}`, "T"); S(addr(2, r), "Köln Süd"); r++;
    S(`A${r}`, "D"); S(addr(2 + 4, r), "06:00 - 14:30"); S(addr(2 + 5, r), "DB InfraGO"); S(addr(2 + 6, r), "A-4103"); r++;
    S(`A${r}`, "MK"); r++;
    for (const mt of positionen) {
      S(`A${r}`, "M"); const c = 2 + mt.tag * 9;
      S(addr(c, r), mt.name); S(addr(c + 1, r), mt.menge);
      S(addr(c + 2, r), mt.boxen == null ? "" : mt.boxen); S(addr(c + 3, r), mt.einheit || "");
      S(addr(c + 4, r), mt.status); S(addr(c + 5, r), mt.standort); r++;
    }
    S(`A${r}`, "■"); ws["!ref"] = `A1:BL${r + 2}`;
    return { SheetNames: ["14.09-20.09.26"], Sheets: { "14.09-20.09.26": ws } };
  }

  it("⑪ l'aller-retour Excel garde 130, m et 4 Box", () => {
    const { weeks } = parseWorkbook(feuilleMitMaterial([atwsPosition()]));
    expect(weeks).toHaveLength(1);
    const p = weeks[0].blocks[0].mat[0];
    expect(p.name).toBe("ATWS Zollner");
    expect(p.menge).toBe("130");
    expect(p.einheit).toBe("m");
    expect(p.boxen).toBe(4);
    expect(matAnzeige(p)).toBe("130 m · 4 Box");
  });

  it("⑫ un « 4 » posé sur un article non ATWS n'entre pas dans le modèle", () => {
    const { weeks } = parseWorkbook(feuilleMitMaterial([{ ...fremdePosition(), boxen: 4 }]));
    const p = weeks[0].blocks[0].mat[0];
    expect(p.name).toBe("Erdungsgarnitur");
    expect(Object.prototype.hasOwnProperty.call(p, "boxen")).toBe(false);
    expect(p.einheit).toBe("Stück");
  });

  it("⑬ une ligne M SANS les deux offsets neufs se lit comme avant", () => {
    const wb = feuilleMitMaterial([{ ...atwsPosition(), boxen: null, einheit: "" }]);
    const { weeks } = parseWorkbook(wb);
    const p = weeks[0].blocks[0].mat[0];
    expect(Object.prototype.hasOwnProperty.call(p, "boxen")).toBe(false);
    expect(p.einheit).toBe("");
    expect(p.menge).toBe("130");
    expect(p.status).toBe("auf Baustelle");
  });
});
