// ============================================================
//  TRAIN 39 · Rechnungsausgang v5 — l'onglet « 2025 » du vrai classeur
//  donne 0 ligne : son en-tête (ligne 3) est celui des mois, mais ses
//  cellules sont des FORMULES SANS VALEUR ENREGISTRÉE (fichier écrit par un
//  outil qui ne recalcule pas). Le lecteur n'y voit que des cases vides.
//  L'import le DIT désormais (toast d'avertissement), au lieu de se taire.
//
//  Classeur FABRIQUÉ (aucune donnée réelle) : un mois lisible + « 2025 »
//  réécrit en XML comme Excel l'écrit (<f> sans <v>).
// ============================================================
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { leseWorkbook, parseRegister } from "../../../lib/excel.js";
import * as V5 from "../registerV5.js";

const KOPF = ["Nummer", "Datum", "Objekt", "Netto", "Brutto", "Status"];
const blatt = (lignes) => XLSX.utils.aoa_to_sheet(lignes);

function fauxClasseur({ formeln = true } = {}) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, blatt([["Rechnungsausgang"], [], [], [], [], [], KOPF,
    ["26-2001", "05.01.2026", "A-100 Objekt Nord", 1000, 1190, "offen"],
    ["26-2002", "06.01.2026", "A-101 Objekt Süd", 2000, 2380, "bez."]]), "Januar");
  // « 2025 » : en-tête ligne 3, trois lignes de données (remplacées plus bas)
  XLSX.utils.book_append_sheet(wb, blatt([["Archiv 2025"], [], KOPF,
    ["x", "x", "x", 1, 1, "x"], ["x", "x", "x", 1, 1, "x"], ["x", "x", "x", 1, 1, "x"]]), "2025");
  XLSX.utils.book_append_sheet(wb, blatt([["Hilfsdaten"], ["Nummer"], ["egal"]]), "Hilfsdaten");
  const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  const cfb = XLSX.CFB.read(new Uint8Array(buf), { type: "array" });
  const i = cfb.FullPaths.findIndex((p) => p.endsWith("xl/worksheets/sheet2.xml"));
  const e = cfb.FileIndex[i];
  let x = Buffer.from(e.content).toString();
  for (const r of [4, 5, 6]) {
    const zeile = formeln
      ? `<row r="${r}"><c r="A${r}"><f>Januar!A8+${r}</f></c><c r="B${r}"><f>Januar!B8</f></c>`
        + `<c r="C${r}" t="str"><f>"Objekt "&amp;A${r}</f></c><c r="D${r}"><f>Januar!D8*2</f></c>`
        + `<c r="E${r}"><f>D${r}*1.19</f></c><c r="F${r}" t="str"><f>Januar!F8</f></c></row>`
      : `<row r="${r}"></row>`;
    x = x.replace(new RegExp(`<row r="${r}".*?</row>`), zeile);
  }
  e.content = Buffer.from(x); e.size = e.content.length;
  return leseWorkbook(XLSX.CFB.write(cfb, { type: "array", fileType: "zip" }));
}

describe("onglet « 2025 » en formules sans valeurs : l'import le dit", () => {
  it("le lecteur v5 lit le mois, et 0 ligne de « 2025 » (comme le vrai fichier)", () => {
    const wb = fauxClasseur();
    expect(V5.istRegisterV5(wb)).toBe(true);
    expect(V5.kopfZeile(wb.Sheets["2025"])).toBe(2);
    const rows = V5.registerZeilen(wb, parseRegister, true);
    expect(rows.map((r) => r.nr).sort()).toEqual(["26-2001", "26-2002"]);
    expect(rows.some((r) => r.blatt === "2025")).toBe(false);
  });

  it("EIN : « 2025 » est signalé, raison « formeln » ; Hilfsdaten et le mois ne le sont pas", () => {
    const l = V5.ungeleseneBlaetter(fauxClasseur(), true);
    expect(l.map((b) => [b.blatt, b.grund])).toEqual([["2025", "formeln"]]);
    expect(l[0].formeln).toBeGreaterThan(0);
    const m = V5.blattMeldung(fauxClasseur(), true);
    expect(m).toContain("„2025“");
    expect(m).toContain("Formeln ohne gespeicherte Werte");
    expect(m).toContain("nicht gelesen");
    expect(m).toContain("in Excel öffnen, speichern");
  });

  it("EIN : en-tête sans ligne ni formule → raison « leer », autre texte", () => {
    const l = V5.ungeleseneBlaetter(fauxClasseur({ formeln: false }), true);
    expect(l.map((b) => [b.blatt, b.grund])).toEqual([["2025", "leer"]]);
    expect(V5.blattMeldung(fauxClasseur({ formeln: false }), true)).toMatch(/Blatt „2025“: Kopfzeile gefunden, aber keine Rechnungszeile – nicht gelesen\./);
  });

  it("AUS : rien n'est signalé (comportement d'avant)", () => {
    expect(V5.ungeleseneBlaetter(fauxClasseur(), false)).toEqual([]);
    expect(V5.blattMeldung(fauxClasseur(), false)).toBe("");
  });

  it("un classeur sain : aucun avertissement", () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, blatt([KOPF, ["26-3001", "01.02.2026", "A-1 X", 10, 11.9, "offen"]]), "Februar");
    expect(V5.blattMeldung(leseWorkbook(XLSX.write(wb, { type: "array", bookType: "xlsx" })), true)).toBe("");
  });
});
