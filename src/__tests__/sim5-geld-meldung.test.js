// ============================================================
//  SIM5 · #10 de la roadmap — L'ARGENT QUE LA PORTE N'A PAS SU LIRE SE DIT.
//
//  `parseRegister` (lib/excel.js) pose sur chaque ligne dont une cellule
//  d'argent ne se lit pas un drapeau `geldNichtGelesen` : la colonne, la
//  cellule, la ligne du classeur, le texte brut. La valeur reste 0 — on ne
//  devine pas un montant. MESURE du 24.10 sur 09aa18e9f : ce drapeau n'avait
//  AUCUN lecteur hors bancs. Celui qui importait le registre apprenait
//  « N Rechnungen · Eingegangen netto gesamt X € » — un total qui compte ces
//  cellules pour zéro — et jamais « Netto E8 « ca. 2974 » non lu ». Le zéro
//  n'était plus muet dans la donnée ; il l'était encore à l'écran.
//
//  Le lecteur suit le patron exact de `zeitraumMeldung` (A18 ⑫) : le calcul
//  vit dans `lib/excel.js`, posé APRÈS sa dernière ligne ; la coque ne garde
//  que l'extension de ses deux lignes existantes (l'import, l'avis).
//
//  DEUX FAÇONS DE SE TROMPER, ET LE BANC GARDE LES DEUX :
//   · le SILENCE — un classeur dont l'argent n'a pas été lu ne dit rien ;
//   · la FAUSSE ALERTE — un classeur sain produit quand même un avis.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import * as EXCEL_MOD from "../lib/excel.js";

const { parseRegister } = EXCEL_MOD;
const geldMeldung = (...a) => {
  expect(typeof EXCEL_MOD.geldMeldung, "lib/excel.js exporte geldMeldung").toBe("function");
  return EXCEL_MOD.geldMeldung(...a);
};

//  La forme du v3 (même gabarit que le banc A18) : cinq lignes de KPI, une
//  ligne vide, l'en-tête en ligne 7 — la première facture est en ligne 8.
const KPI = [["Rechnungsausgang 2026"], ["Offen (Netto)", 1], ["Bezahlt (Netto)", 2], ["Überfällig", 0], ["Stand", "22.10.2026"], []];
const KOPF = ["Nummer", "Objekt", "Baustelle", "Kunde", "Netto", "Brutto",
  "Eingegangenes Brutto", "Offen", "Status", "Datum", "Leistungszeitraum", "Jahr"];
const blatt = (zeilen) => XLSX.utils.aoa_to_sheet([...KPI, KOPF, ...zeilen]);
function mappe(blaetter) {
  const wb = XLSX.utils.book_new();
  for (const [name, ws] of blaetter) XLSX.utils.book_append_sheet(wb, ws, name);
  return wb;
}

const KRANK = () => parseRegister(mappe([
  ["Mai 2026", blatt([
    ["2688", null, "Baustelle Nord", "Kunde A", "ca. 2974", 3540, 3540, 0, "bez.", "04.05.2026", "04.05.2026", 2026],
    ["2689", null, "Baustelle Nord", "Kunde A", 100, 119, 119, 0, "bez.", "05.05.2026", "05.05.2026", 2026],
  ])],
  ["Juni 2026", blatt([
    ["2701", null, "Baustelle Süd", "Kunde B", 500, "s. Anlage", 0, "?", "offen", "02.06.2026", "02.06.2026", 2026],
  ])],
]));
const GESUND = () => parseRegister(mappe([
  ["Mai 2026", blatt([
    ["2801", null, "Baustelle Süd", "Kunde B", 500, 595, 595, 0, "bez.", "05.05.2026", "05.05.2026", 2026],
    ["2802", null, "Baustelle Süd", "Kunde B", "2.974,24 EUR", "", null, 0, "offen", "06.05.2026", "06.05.2026", 2026],
  ])],
]));

describe("#10 ① un classeur dont l'argent n'a pas été lu PRODUIT l'avis", () => {
  it("le drapeau existe bien en amont (sinon ce banc ne mesure rien)", () => {
    const r = KRANK();
    expect(r.filter((x) => x.geldNichtGelesen).length, "deux factures portent le drapeau").toBe(2);
  });

  it("l'avis compte les CELLULES non lues, et les nomme avec feuille et texte brut", () => {
    const txt = geldMeldung(KRANK());
    expect(txt, "un avis, pas un silence").not.toBe("");
    expect(txt, "trois cellules : Netto E8, Brutto F8 et Offen H8 de juin").toContain("(3)");
    expect(txt, "la cellule Netto de mai").toContain("E8");
    expect(txt, "et ce qu'elle contient vraiment").toContain("ca. 2974");
    expect(txt, "la feuille, sinon E8 n'est pas trouvable dans un classeur à douze mois").toContain("Mai 2026");
    expect(txt, "la cellule Brutto de juin").toContain("F8");
    expect(txt).toContain("s. Anlage");
    expect(txt, "la cellule Offen de juin").toContain("H8");
    expect(txt).toContain("Juni 2026");
  });

  it("l'avis ne devient pas une liste illisible : six cellules au plus, le compte reste juste", () => {
    const viele = Array.from({ length: 9 }, (_, k) => ({ blatt: "Mai 2026",
      geldNichtGelesen: [{ spalte: "netto", zelle: "E" + (8 + k), zeile: 8 + k, roh: "x" + k }] }));
    const txt = geldMeldung(viele);
    expect(txt, "le compte dit NEUF").toContain("(9)");
    expect((txt.match(/„x\d“/g) || []).length, "mais six cellules nommées").toBe(6);
  });
});

describe("#10 ② un classeur sain N'EN produit PAS", () => {
  it("toutes les cellules se lisent (même « 2.974,24 EUR » et le vide) : aucun avis", () => {
    const r = GESUND();
    expect(r.some((x) => x.geldNichtGelesen), "aucun drapeau en amont").toBe(false);
    expect(geldMeldung(r), "l'écran se tait au lieu d'annoncer zéro problème").toBe("");
  });

  it("un registre vide ou absent n'est pas un registre fautif", () => {
    expect(geldMeldung([])).toBe("");
    expect(geldMeldung(null)).toBe("");
    expect(geldMeldung([{ eingNetto: 1 }, null])).toBe("");
  });
});

describe("#10 ③ l'avis arrive sous les yeux de qui importe — sans faire grossir la coque", () => {
  const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
  const EXCEL = readFileSync(new URL("../lib/excel.js", import.meta.url), "utf8");
  const I18N = readFileSync(new URL("../i18n.auto.js", import.meta.url), "utf8");
  const PHRASE = "Geldbeträge nicht gelesen — als 0 € übernommen, bitte in der Datei korrigieren";

  it("la phrase passe par le dictionnaire, elle n'est pas de l'allemand en dur", () => {
    expect(EXCEL, "tt() au point de la phrase").toContain(`tt("${PHRASE}")`);
  });

  it("le libellé existe dans les cinq langues (fr, en, tr, pl, ro)", () => {
    const n = I18N.split(`"${PHRASE}":`).length - 1;
    expect(n, "fr, en, tr, pl, ro").toBe(5);
  });

  it("deux lignes de la coque ÉTENDUES sur place, aucune insérée", () => {
    const l = APP.split("\n");
    expect(l.length, "le nombre de lignes de App.jsx ne bouge pas").toBe(22594);
    expect(l[17256], "17257 — l'import du lecteur, étendu sur place")
      .toContain('{leseWorkbook,parseRegister,zeitraumMeldung,geldMeldung}=await import("../lib/excel.js")');
    expect(l[17262], "17263 — l'avis, sur la ligne du compte des factures, à côté de zeitraumMeldung")
      .toMatch(/Rechnungen \(vorher \$\{alt\}\).*\);const gm=geldMeldung\(rows\);if\(gm\)toast\(gm,"warn"\);const zm=zeitraumMeldung\(rows\);if\(zm\)toast\(zm,"warn"\);\}$/);
    expect(l.filter((x) => x.includes("geldMeldung")).length,
      "deux lignes touchées dans la coque, pas une de plus").toBe(2);
  });
});
