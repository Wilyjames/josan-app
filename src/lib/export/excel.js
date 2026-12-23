// ============================================================
//  Josan-Export — Excel-Motor (Premium-Gabarit, ExcelJS lazy).
//  Gemeinsames Navy/Gold-Kopfband + Fußzeile für ALLE Excel-Exporte,
//  damit Einsatzplan, Kraftstoff-Bericht, Rentabilität … dieselbe
//  Identität tragen (PLAN-V2 §11). `kopfband()` ist wiederverwendbar
//  (auch vom Baukasten-Einsatzplan in lib/excel.js).
// ============================================================
import { FARBEN, FIRMA, argb, dateiName, exJetzt } from "./brand.js";
import { dateiAusgeben } from "../dateiAusgabe.js";   // MOBIL-B (30.11.2026) : la porte de sortie commune — même Blob (mêmes octets), même nom ; seule la livraison change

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
  dateiAusgeben({ blob, name }).catch(() => {});   // MOBIL-B : au bureau, le lien `download` d'hier, synchrone
}

// ------------------------------------------------------------
//  Revue 11.11.2026 (A.l-pdf) — LE NOM D'UN ONGLET QU'EXCEL ACCEPTE.
//  Le nom venait tel quel de l'écran (coupé à 31). Excel interdit
//  « \ / ? * [ ] : » et deux onglets du même nom (à la casse près) : ExcelJS
//  LÈVE, et « Exportieren » ne rendait rien pour « Gleis 4/5 » ou pour deux
//  Baustellen dont les 31 premiers signes sont égaux. Les signes interdits
//  deviennent « - », l'apostrophe de bord tombe, un homonyme prend « (2) ».
//  `vergeben` : l'ensemble (minuscules) des noms déjà pris dans le classeur.
// ------------------------------------------------------------
export function blattName(roh, vergeben = new Set(), ersatz = "Blatt") {
  const rein = (t) => String(t == null ? "" : t).replace(/[\\/?*[\]:]/g, "-").replace(/^'+|'+$/g, "").trim();
  const basis = (rein(roh) || rein(ersatz) || "Blatt").slice(0, 31).trim() || "Blatt";
  let name = basis;
  for (let k = 2; vergeben.has(name.toLowerCase()); k++) {
    const zusatz = ` (${k})`;
    name = basis.slice(0, 31 - zusatz.length).trim() + zusatz;
  }
  vergeben.add(name.toLowerCase());
  return name;
}

// ------------------------------------------------------------
//  Revue 11.11.2026 (A.l-pdf) — DEUX CLICS SUR « EXPORTIEREN ».
//  ExcelJS est chargé à la demande : le premier export met plusieurs centaines
//  de ms, le bouton reste cliquable, et un second clic lançait une DEUXIÈME
//  composition et un deuxième téléchargement (« … (1).xlsx »). Tant qu'un
//  fichier du même nom est en cours, le second appel reçoit la même promesse.
//  Ce n'est pas un verrou : dès que la pièce est rendue (ou a échoué), un
//  nouveau clic exporte de nouveau.
// ------------------------------------------------------------
const LAUFEND = new Map();

/**
 *  Erzeugt ein Premium-Excel aus einem Blatt-Modell.
 *  blaetter: [{ name, titel?, untertitel?, kopf:[…], format?:[…],
 *              zeilen:[[…]], summe?:[…], breiten?:[…] }]
 *  Werte in numerischen Spalten sollten echte Zahlen sein (Excel-Summen).
 */
export function erzeugePremiumExcel(opt = {}) {
  const name = opt.dateiname || dateiName(opt.titel || "Export", "xlsx");
  const schon = LAUFEND.get(name);
  if (schon) return schon;
  const lauf = baueUndLade(opt, name).finally(() => { LAUFEND.delete(name); });
  LAUFEND.set(name, lauf);
  return lauf;
}

async function baueUndLade({ titel = "Export", untertitel = "", blaetter = [] }, dateiname) {
  const Mod = await import("exceljs");
  const ExcelJS = Mod.default || Mod;
  const wb = new ExcelJS.Workbook();
  wb.creator = FIRMA.name;
  wb.created = new Date();

  // Revue 11.11.2026 : un classeur SANS onglet est un fichier qu'Excel déclare
  // endommagé. Un export qui n'a rien à montrer le DIT, au gabarit.
  const liste = (blaetter || []).filter(Boolean);
  if (!liste.length) liste.push({ name: titel, kopf: [titel], zeilen: [["Keine Daten"]], breiten: [60] });
  const vergeben = new Set();
  for (const bl of liste) {
    const spalten = bl.kopf.length;
    const ws = wb.addWorksheet(blattName(bl.name, vergeben, titel), {
      views: [{ state: "frozen", ySplit: 4 }],
      // A6 23.12 : à l'impression, 12 colonnes sortaient coupées sur trois feuilles et l'en-tête manquait dès la deuxième page.
      pageSetup: { paperSize: 9, orientation: spalten > 6 ? "landscape" : "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "1:4" },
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

    (bl.zeilen || []).filter(Array.isArray).forEach((z, ri) => {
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
  ladeBlob(buf, dateiname);
  return true;
}
