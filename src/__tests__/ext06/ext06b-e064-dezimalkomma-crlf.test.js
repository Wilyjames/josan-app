import "../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  EXT-06b · E06-4 · 28.10.2026 — DEZIMALKOMMA UND CRLF IN DEN DATEIEN DER
//  PAIE (Inhaber-Entscheid E06-4, Koordinator #10 : « gilt für alle Lohn-,
//  Büro- und DATEV-Exporte, wie DATEV und das deutsche Excel es erwarten »).
//
//  Mesuré avant, sur le monde VT2609 : `csvDatev`, `csvMonat`, `csvVerlauf`,
//  `bueroCsvDatev` et les deux fichiers LOHN-GRUNDLAGE d'App.jsx écrivaient
//  « 2732.56 » et des fins de ligne LF. Un Excel allemand lit « 2732.56 »
//  comme du texte et « 1.50 » comme une date.
//  Ce banc lit les fichiers RENDUS : aucun nombre à point, chaque ligne en
//  CRLF, et les montants relus à la virgule refont le Brutto au centime.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { mondeMitLohn, MONATE } from "../vt2609/welt/messung.js";
import { csvDatev, csvMonat, csvLohnGesamt, csvVerlauf, maVerlauf } from "../../modules/lohn/logic.js";
import { bueroLohnMonat, bueroCsvDatev } from "../../modules/lohn/buero.js";
import { csvDeutsch } from "../../lib/export/brand.js";

const cent = (s) => Math.round(+String(s).replace(",", ".") * 100);
let W;
beforeAll(async () => { W = await mondeMitLohn(); }, 300000);

/** Les règles de forme d'un fichier de paie rendu. */
function pruefeForm(name, text) {
  expect(text.length, name).toBeGreaterThan(0);
  expect(text.endsWith("\r\n"), name + " finit par CRLF").toBe(true);
  expect(/[^\r]\n/.test(text), name + " sans LF nu").toBe(false);
  for (const z of text.split("\r\n").filter(Boolean))
    for (const f of z.split(";")) expect(/^[+-]?\d+\.\d+$/.test(f), `${name} : champ « ${f} »`).toBe(false);
}

describe("E06-4 · les fichiers de paie rendus sur VT2609", () => {
  it("csvDatev : virgule, CRLF, et Σ Lohnarten (hors 2000/2001) = Brutto", () => {
    for (const m of MONATE) {
      const t = csvDatev(W.monat[m], W.sd, null);
      pruefeForm("csvDatev " + m, t);
      const je = {};
      for (const z of t.split("\r\n").filter(Boolean).slice(1)) {
        const f = z.split(";");
        expect(f[6]).toMatch(/^-?\d+,\d\d$/); expect(f[7]).toMatch(/^-?\d+,\d\d$/);
        if (f[4] !== "2000" && f[4] !== "2001") je[f[1]] = (je[f[1]] || 0) + cent(f[7]);
      }
      for (const A of W.monat[m].rows) expect([A.name, je[A.name]]).toEqual([A.name, Math.round(A.brutto * 100)]);
    }
  });
  it("csvMonat et csvLohnGesamt : virgule, CRLF, Brutto par ligne au centime", () => {
    for (const m of MONATE) {
      for (const [n, t] of [["csvMonat", csvMonat(W.monat[m], W.sd, null)],
        ["csvLohnGesamt", csvLohnGesamt(W.monat[m], W.sd, null, { abgerechnet: {} })]]) {
        pruefeForm(`${n} ${m}`, t);
        const [kopf, ...zeilen] = t.split("\r\n").filter(Boolean);
        const iB = kopf.split(";").indexOf("Brutto");
        for (const A of W.monat[m].rows) {
          const z = zeilen.find((x) => x.startsWith(`"${A.name}"`));
          expect([A.name, cent(z.split(";")[iB])]).toEqual([A.name, Math.round(A.brutto * 100)]);
        }
      }
    }
  });
  it("csvVerlauf : virgule et CRLF", () => {
    const name = W.monat[MONATE[1]].rows[0].name;
    const v = maVerlauf({ einsaetze: W.einsaetze, sd: W.sd, konfig: W.konfig, ist: W.ist, name, periode: "monat" });
    pruefeForm("csvVerlauf", csvVerlauf(v));
  });
  it("bueroCsvDatev : virgule et CRLF", () => {
    let geprueft = 0;
    for (const m of MONATE) {
      const t = bueroCsvDatev(bueroLohnMonat(W.buero, W.sd, m, W.konfig), W.sd, m, null);
      if (t.split("\r\n").filter(Boolean).length > 1) geprueft++;
      pruefeForm("bueroCsvDatev " + m, t);
    }
    expect(geprueft).toBeGreaterThan(0);
  });
  it("App.jsx : les deux fichiers LOHN-GRUNDLAGE passent par csvDeutsch avant le téléchargement", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain('out=csvDeutsch(out);downloadText(lohnDateiname("Lohn","grundlage",mk),"\\uFEFF"+out,"text/csv")');
    // 06.11.2026 · AUDIT L-B3 : le DATEV Grundlage naît du module, qui rend déjà le texte par csvDeutsch.
    expect(app).toContain('const out=datevGrundlageCsv(einheit.res,sd,{vermerk:vm});');
    expect(app).toContain('downloadText(lohnDateiname("DATEV_Lohn","grundlage",mk),out,"text/csv")');
    expect(readFileSync(new URL("../../modules/lohn/datevGrundlage.js", import.meta.url), "utf8")).toMatch(/return csvDeutsch\(out\);/);
  });
});

describe("csvDeutsch — la règle elle-même", () => {
  it("nombre non entre guillemets → virgule ; texte entre guillemets intact ; CRLF", () => {
    expect(csvDeutsch('"Name 1.5";2732.56;-0.50;+3.00;2026-11;1000;\n"a;b";1.5\n'))
      .toBe('"Name 1.5";2732,56;-0,50;+3,00;2026-11;1000;\r\n"a;b";1,5\r\n');
  });
  it("idempotente : un texte déjà allemand ne bouge pas", () => {
    const t = "A;1,50\r\nB;2,00\r\n";
    expect(csvDeutsch(t)).toBe(t);
    expect(csvDeutsch(csvDeutsch("x;1.25\n"))).toBe("x;1,25\r\n");
  });
});
