// ============================================================
//  Josan-Export — Excel-Motor (Premium-Gabarit, ExcelJS lazy).
//  Gemeinsames Navy/Gold-Kopfband + Fußzeile für ALLE Excel-Exporte,
//  damit Einsatzplan, Kraftstoff-Bericht, Rentabilität … dieselbe
//  Identität tragen (PLAN-V2 §11). `kopfband()` ist wiederverwendbar
//  (auch vom Baukasten-Einsatzplan in lib/excel.js).
// ============================================================
import { FARBEN, FIRMA, argb, dateiName, exJetzt } from "./brand.js";

const NUMFMT = {
  euro: '#,##0.00" €"',
  num2: "#,##0.00",
  int: "#,##0",
};

/**
 *  Schreibt das Marken-Kopfband (2 Zeilen) in ein Arbeitsblatt.
 *  Belegt Zeile 1 (Titel) + Zeile 2 (Untertitel/Meta), gemerged über
 *  `spalten` Spalten. Gibt die nächste freie Zeilennummer zurück.
 */
export function kopfband(ws, { titel, untertitel = "", spalten = 6 }) {
  const letzte = ws.getColumn(spalten).letter;
  // Zeile 1 — Navy-Band mit Wortmarke + Titel
  ws.mergeCells(`A1:${letzte}1`);
  const t = ws.getCell("A1");
  t.value = `${FIRMA.name.toUpperCase()}     ·     ${titel}`;
  t.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(FARBEN.navy) } };
  t.font = { name: "Calibri", color: { argb: argb(FARBEN.goldSoft) }, bold: true, size: 15 };
  t.alignment = { vertical: "middle", indent: 1 };
  ws.getRow(1).height = 30;
  // Zeile 2 — Untertitel + Zeitstempel (Gold-Pale)
  ws.mergeCells(`A2:${letzte}2`);
  const u = ws.getCell("A2");
  u.value = [untertitel, `${FIRMA.claim} · erstellt ${exJetzt()}`].filter(Boolean).join("   ·   ");
  u.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(FARBEN.navy3) } };
  u.font = { name: "Calibri", color: { argb: argb(FARBEN.goldPale) }, italic: true, size: 9.5 };
  u.alignment = { vertical: "middle", indent: 1 };
  ws.getRow(2).height = 18;
  return 4; // Zeile 3 bleibt Luft, Inhalt ab Zeile 4
}

/** Fußzeile (eine gemergte Zeile) unter den Inhalt. */
export function fusszeile(ws, zeile, spalten = 6) {
  const letzte = ws.getColumn(spalten).letter;
  ws.mergeCells(`A${zeile}:${letzte}${zeile}`);
  const f = ws.getCell(`A${zeile}`);
  f.value = `${FIRMA.fuss}  —  ${FIRMA.vertraulich}`;
  f.font = { name: "Calibri", color: { argb: argb(FARBEN.slate) }, italic: true, size: 8 };
  f.alignment = { vertical: "middle", indent: 1 };
}

function ladeBlob(buf, name) {
  const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 *  Erzeugt ein Premium-Excel aus einem Blatt-Modell.
 *  blaetter: [{ name, titel?, untertitel?, kopf:[…], format?:[…],
 *              zeilen:[[…]], summe?:[…], breiten?:[…] }]
 *  Werte in numerischen Spalten sollten echte Zahlen sein (Excel-Summen).
 */
export async function erzeugePremiumExcel({ titel = "Export", untertitel = "", blaetter = [], dateiname }) {
  const Mod = await import("exceljs");
  const ExcelJS = Mod.default || Mod;
  const wb = new ExcelJS.Workbook();
  wb.creator = FIRMA.name;
  wb.created = new Date();

  for (const bl of blaetter) {
    const spalten = bl.kopf.length;
    const ws = wb.addWorksheet((bl.name || titel).slice(0, 31), {
      views: [{ state: "frozen", ySplit: 4 }],
    });
    ws.columns = bl.kopf.map((_, i) => ({ width: (bl.breiten && bl.breiten[i]) || (i === 0 ? 30 : 16) }));

    let r = kopfband(ws, { titel: bl.titel || titel, untertitel: bl.untertitel || untertitel, spalten });

    // Spaltenköpfe (Navy/Gold)
    const kopfRow = ws.getRow(r);
    bl.kopf.forEach((h, i) => {
      const c = kopfRow.getCell(i + 1);
      c.value = h;
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(FARBEN.navy) } };
      c.font = { color: { argb: argb(FARBEN.goldSoft) }, bold: true, size: 10 };
      c.alignment = { vertical: "middle", horizontal: (bl.format && bl.format[i] && bl.format[i] !== "text") ? "right" : "left" };
      c.border = { bottom: { style: "medium", color: { argb: argb(FARBEN.gold) } } };
    });
    kopfRow.height = 20;
    r++;

    const setZelle = (row, i, val) => {
      const c = row.getCell(i + 1);
      const fmt = bl.format && bl.format[i];
      c.value = val;
      if (fmt && NUMFMT[fmt]) { c.numFmt = NUMFMT[fmt]; c.alignment = { horizontal: "right" }; }
      else c.alignment = { horizontal: "left" };
      return c;
    };

    (bl.zeilen || []).forEach((z, ri) => {
      const row = ws.getRow(r);
      z.forEach((val, i) => {
        const c = setZelle(row, i, val);
        if (ri % 2 === 1) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(FARBEN.cream2) } };
        c.border = { bottom: { style: "hair", color: { argb: argb(FARBEN.line) } } };
        if (i === 0) c.font = { bold: true, color: { argb: argb(FARBEN.ink) } };
      });
      r++;
    });

    if (bl.summe) {
      const row = ws.getRow(r);
      bl.summe.forEach((val, i) => {
        const c = setZelle(row, i, val);
        c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: argb(FARBEN.goldPale) } };
        c.font = { bold: true, color: { argb: argb(FARBEN.navy) } };
        c.border = { top: { style: "medium", color: { argb: argb(FARBEN.gold) } } };
      });
      row.height = 18;
      r++;
    }

    fusszeile(ws, r + 1, spalten);
  }

  const buf = await wb.xlsx.writeBuffer();
  ladeBlob(buf, dateiname || dateiName(titel, "xlsx"));
  return true;
}
