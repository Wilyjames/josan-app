// ============================================================
//  04.11.2026 · LN-ABGLEICH (Entscheid 6) — DER NACHWEIS BÜRO ALS EXCEL, AUF DER VORLAGE DER FIRMA.
//
//  Inhaber : « distingue bien le abrechnung pour le baustelle et pour le buro. Cree un nachweis
//  egalement pour le buro… tu as le template (… tu prends le template vide dafür) ».
//
//  Die Vorlage ist die « Stundenzettel - Zusammenstellung » der Firma (ein Blatt je Monat « 01 »…) :
//  von ihr ist hier NUR DIE SEITE übernommen — Zellen, Verbindungen, Schrift (Arial Narrow 8),
//  Füllfarben der Abwesenheiten und des AZK, Spaltenköpfe, die Formel der Tageszeile
//  `=((F-E-G)*24)` und die Summen der Zeile 72. Kein Wert aus einem Nachweis der Firma.
//   · B2 « Josan GmbH », F2 « Stundenzettel - Zusammenstellung », L2/M2 Monat, B3/D3 Mitarbeiter, L3/M3 Jahr ;
//   · B4..I7 die Funktionscodes mit ihren Stunden (999 = Büro) ; J4..K7 Krank / Urlaub / Feiertag / UP ;
//     L4..N7 AZK Aufbau (-) / Abbau (+) / Vormonat / NEU ;
//   · Zeilen 9–10 die Köpfe, 11–71 die Tage (ein Kalendertag je Zeile), 72 « Gesamt ».
//  Der Büro-Tag : 08:00–16:30, Pause 0:30 → 8 h ; Urlaub / Feiertag / Krank / UP mit ihren Stunden,
//  keine Zuschläge (ÜZ/NZ/SZ/FZ leer) und kein VMA — das ist die Abrechnung Büro, getrennt von der
//  Baustelle (dort : Zuschläge, VMA, AZK-Geld).
//
//  Eingabe : die Nachweis-Dokumente des Büros (`nachweisMonat` mit `einsaetze: []`, wie NachweisTab
//  `nBuero` und nachweisReihe `bereich: "buero"`). ExcelJS wird erst beim Klick geladen.
// ============================================================
import { FUNKTIONS_KATALOG } from "../../lib/funktionen.js";
import { dateiAusgeben } from "../../lib/dateiAusgabe.js";   // MOBIL-B (30.11.2026) : la porte de sortie commune — même Blob (mêmes octets), même nom ; seule la livraison change

export const MONATSNAMEN = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const TAGE = ["SO", "MO", "DI", "MI", "DO", "FR", "SA"];
const GRID = [[100, 225, 325, 425], [150, 250, 350, null], [175, 275, 375, null], [200, 300, 400, 999]];
const KAT = [["Krank", "krank", "FFFFFF00"], ["Urlaub", "urlaub", "FF0070C0"], ["Feiertag", "feiertag", "FFFF0000"], ["UP", "up", "FFFFC000"]];
const KAT_KURZ = { buero: "999", urlaub: "U", feiertag: "F", krank: "K", up: "UP" };
const KAT_ORT = { buero: "Büro", urlaub: "Urlaub", feiertag: "Feiertag", krank: "Krank", up: "Schulung" };
const AZK_GRUEN = "FF00B050";
const ERSTE = 11, LETZTE = 71, GESAMT = 72;
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const hm = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || "").trim()); return m ? (+m[1] * 60 + +m[2]) : null; };
/** Minuten → Excel-Tagesbruchteil (Zeitzelle). */
const zeit = (min) => (min == null ? null : min / 1440);

/** Die Zeile eines Tages : als / von / bis / Pause (Minuten) / Ort — oder null (frei). Rein. */
export function bueroTagesZeile(z) {
  if (!z) return null;
  const std = R2(z.std);
  const kurz = KAT_KURZ[z.kategorie] || (z.code ? String(z.code) : "");
  let von = hm(z.von), bis = hm(z.bis);
  if (von == null || bis == null || bis <= von || (bis - von) < Math.round(std * 60)) { von = 8 * 60; bis = null; }   // c-lohn1 : un von/bis PLUS COURT que les heures payées (« oder Std. » l'emporte) rendait moins d'heures sur la ligne que le compteur 999
  let pause = bis != null ? Math.max(0, (bis - von) - Math.round(std * 60)) : (std > 9 ? 45 : std >= 6 ? 30 : 0);   // L09 (M1.ba-03b) : ArbZG § 4 — plus de 9 h : 45 min (la marche des 6 h reste comme avant)
  if (bis == null) bis = von + Math.round(std * 60) + pause;
  return { als: kurz, von, bis, pause, std, ort: KAT_ORT[z.kategorie] || z.baustelle || "" };
}

/** Das Blatt als reines Modell : Werte je Zelladresse (für Bank und Druck). */
export function bueroNachweisModell(n) {
  const monat = String((n && n.kopf && n.kopf.monat) || "");
  const [j, m] = monat.split("-").map(Number);
  const zellen = {};
  zellen.B2 = "Josan GmbH"; zellen.F2 = "Stundenzettel - Zusammenstellung";
  zellen.L2 = "Monat:"; zellen.M2 = MONATSNAMEN[(m || 1) - 1] || "";
  zellen.B3 = "Mitarbeiter: "; zellen.D3 = (n && n.kopf && n.kopf.mitarbeiter) || "";
  zellen.L3 = "Jahr:"; zellen.M3 = j || "";
  const zf = (n && n.zaehler) || { funktionen: {}, kategorien: {} };
  const bueroStd = R2(((n && n.zeilen) || []).filter((z) => z.kategorie === "buero").reduce((s, z) => s + (+z.std || 0), 0));
  GRID.forEach((reihe, ri) => reihe.forEach((code, ci) => {
    if (code == null) return;
    const spalte = "BDFH"[ci], wert = "CEGI"[ci];
    zellen[`${spalte}${4 + ri}`] = code;
    const h = code === 999 ? bueroStd : R2((zf.funktionen || {})[String(code)] || 0);
    zellen[`${wert}${4 + ri}`] = h || null;
  }));
  KAT.forEach(([lbl, id], i) => { zellen[`J${4 + i}`] = lbl; const h = R2((zf.kategorien || {})[id] || 0); zellen[`K${4 + i}`] = h || null; });
  const azk = (n && n.azk) || {};
  [["AZK Aufbau (-)", azk.aufbau], ["AZK Abbau (+)", azk.abbau], ["AZK Vormonat", azk.vormonat], ["AZK NEU", azk.neu]]
    .forEach(([lbl, v], i) => { zellen[`L${4 + i}`] = lbl; zellen[`N${4 + i}`] = v != null && v !== 0 ? R2(v) : (i >= 2 ? R2(v || 0) : null); });
  Object.assign(zellen, { B9: "Tag", C9: "Datum", D9: "Funktion", H9: "Arbeitstunden", M9: "Baustelle", O9: "VMA",
    D10: "als", E10: "von", F10: "bis", G10: "Pause", H10: "Std.", I10: "ÜZ", J10: "NZ", K10: "SZ", L10: "FZ" });
  const jeTag = new Map();
  for (const z of (n && n.zeilen) || []) if (z && z.art === "kategorie") { if (!jeTag.has(z.datum)) jeTag.set(z.datum, []); jeTag.get(z.datum).push(z); }
  const tage = j && m ? new Date(j, m, 0).getDate() : 0;
  let r = ERSTE, vmaSumme = 0;
  for (let d = 1; d <= tage; d++) {
    const iso = `${monat}-${String(d).padStart(2, "0")}`;
    const wd = new Date(j, m - 1, d).getDay();
    const eintraege = jeTag.get(iso) || [null];
    for (const z of eintraege) {
      if (r > LETZTE) break;
      zellen[`B${r}`] = TAGE[wd]; zellen[`C${r}`] = d;
      const t = bueroTagesZeile(z);
      if (t) { zellen[`D${r}`] = t.als; zellen[`E${r}`] = zeit(t.von); zellen[`F${r}`] = zeit(t.bis); zellen[`G${r}`] = zeit(t.pause); zellen[`M${r}`] = t.ort; }
      if (z && +z.vma > 0) { zellen[`O${r}`] = R2(z.vma); vmaSumme = R2(vmaSumme + +z.vma); }   // P7-LOHN 23.12 : VMA Außendienst — versé au DATEV (1005), il manquait au document
      r++;
    }
  }
  for (let k = ERSTE; k <= LETZTE; k++) zellen[`H${k}`] = { formel: `((F${k}-E${k}-G${k})*24)` };
  zellen[`E${GESAMT}`] = "Gesamt";
  for (const c of "HIJKL") zellen[`${c}${GESAMT}`] = { formel: `SUM(${c}${ERSTE}:${c}${LETZTE})` };
  if (vmaSumme > 0) zellen[`O${GESAMT}`] = vmaSumme;
  return { blatt: String(m || 1).padStart(2, "0"), zellen, zeilenBelegt: r - ERSTE };
}

const VERBINDUNGEN = ["B2:E2", "F2:J2", "M2:N2", "B3:C3", "D3:J3", "M3:N3", "L4:M4", "L5:M5", "L6:M6", "L7:M7", "B8:N8",
  "B9:B10", "C9:C10", "D9:G9", "H9:L9", "M9:N10", "O9:O10", `E${GESAMT}:G${GESAMT}`];

/** Die Arbeitsmappe (ExcelJS) : ein Blatt je Dokument, auf der Seite der Vorlage. */
export function bueroNachweisMappe(ExcelJS, dokumente = []) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Josan GmbH"; wb.created = new Date();
  const dunn = { style: "thin" };
  const rahmen = { top: dunn, left: dunn, bottom: dunn, right: dunn };
  const schrift = (fett) => ({ name: "Arial Narrow", size: 8, bold: !!fett });
  for (const n of dokumente) {
    const mdl = bueroNachweisModell(n);
    let name = mdl.blatt; let i = 2; while (wb.getWorksheet(name)) name = `${mdl.blatt}-${i++}`;
    const ws = wb.addWorksheet(name, { properties: { defaultColWidth: 10.71 },
      pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 1,
        margins: { left: 0.2, right: 0.2, top: 0.2, bottom: 0.2, header: 0, footer: 0 } } });
    ws.getColumn("A").width = 0.71; ws.getColumn("B").width = 5.14; ws.getColumn("P").width = 1;
    for (let r = 2; r <= GESAMT; r++) ws.getRow(r).height = 11.45;
    ws.getRow(1).height = 3; ws.getRow(3).height = 30; ws.getRow(4).height = 11.25;
    for (const v of VERBINDUNGEN) ws.mergeCells(v);
    for (let r = ERSTE; r <= LETZTE; r++) ws.mergeCells(`M${r}:N${r}`);
    const setze = (adr, wert) => { const c = ws.getCell(adr); if (wert && typeof wert === "object" && wert.formel) c.value = { formula: wert.formel }; else if (wert != null) c.value = wert; return c; };
    for (const [adr, wert] of Object.entries(mdl.zellen)) setze(adr, wert);
    // Kopf
    for (const a of ["B2", "F2", "L2", "M2", "B3", "D3", "L3", "M3"]) ws.getCell(a).font = schrift(true);
    ws.getCell("F2").alignment = { horizontal: "center" };
    for (const a of ["B2", "M2", "B3", "D3", "M3"]) ws.getCell(a).alignment = { horizontal: "left", vertical: "middle" };
    // Codes, Abwesenheiten, AZK
    for (let r = 4; r <= 7; r++) {
      for (const c of "BDFH") Object.assign(ws.getCell(`${c}${r}`), { font: schrift(true), border: rahmen, alignment: { horizontal: "left", vertical: "middle" } });
      for (const c of "CEGI") Object.assign(ws.getCell(`${c}${r}`), { font: schrift(true), border: rahmen, numFmt: "#,##0.00", alignment: { horizontal: "right", vertical: "middle" } });
      const fuell = { type: "pattern", pattern: "solid", fgColor: { argb: KAT[r - 4][2] } };
      Object.assign(ws.getCell(`J${r}`), { font: schrift(true), border: rahmen, fill: fuell, alignment: { horizontal: "left", vertical: "middle" } });
      Object.assign(ws.getCell(`K${r}`), { font: schrift(true), border: rahmen, fill: fuell, numFmt: "#,##0.00", alignment: { horizontal: "right", vertical: "middle" } });
      const gruen = { type: "pattern", pattern: "solid", fgColor: { argb: AZK_GRUEN } };
      Object.assign(ws.getCell(`L${r}`), { font: schrift(true), border: rahmen, fill: gruen, alignment: { horizontal: "left", vertical: "middle" } });
      Object.assign(ws.getCell(`N${r}`), { font: schrift(true), border: rahmen, fill: gruen, numFmt: "#,##0.00", alignment: { horizontal: "right", vertical: "middle" } });
    }
    // Spaltenköpfe
    for (const a of ["B9", "C9", "D9", "H9", "M9", "O9", "B10", "C10", "D10", "E10", "F10", "G10", "H10", "I10", "J10", "K10", "L10", "M10", "N10", "O10", "E9", "F9", "G9", "I9", "J9", "K9", "L9", "N9"])
      Object.assign(ws.getCell(a), { font: schrift(true), border: rahmen, alignment: { horizontal: "center", vertical: "middle" } });
    // Tage
    for (let r = ERSTE; r <= LETZTE; r++) {
      const fmt = { B: "@", C: "00", D: "@", E: "h:mm;@", F: "h:mm;@", G: "h:mm;@", H: "0.00", I: "0.00", J: "0.00", K: "0.00", L: "0.00", M: "@", N: "@", O: '#,##0.00\\ "€"' };
      for (const [c, f] of Object.entries(fmt)) Object.assign(ws.getCell(`${c}${r}`), { font: schrift(false), border: rahmen, numFmt: f, alignment: { horizontal: c === "M" ? "left" : "center", vertical: "middle" } });
    }
    // Gesamt
    const unten = { top: dunn, left: dunn, right: dunn, bottom: { style: "medium" } };
    for (const c of "EFGHIJKL") Object.assign(ws.getCell(`${c}${GESAMT}`), { font: schrift(true), border: unten, numFmt: c >= "H" ? "0.00" : "General", alignment: { horizontal: "center" } });
    if (typeof ws.getCell(`O${GESAMT}`).value === "number") Object.assign(ws.getCell(`O${GESAMT}`), { font: schrift(true), border: unten, numFmt: '#,##0.00\\ "€"', alignment: { horizontal: "center" } });
    ws.pageSetup.printArea = `B2:O${GESAMT}`;
  }
  return wb;
}

/** Der Klick : ExcelJS laden, die Mappe bauen, die Datei geben. `dateiname` ohne Endung. */
export async function bueroNachweisExcelHerunterladen(dokumente, dateiname = "Nachweis Büro") {
  const Mod = await import("exceljs");
  const ExcelJS = Mod.default || Mod;
  const wb = bueroNachweisMappe(ExcelJS, (dokumente || []).filter(Boolean));
  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  dateiAusgeben({ blob, name: `${dateiname}.xlsx` }).catch(() => {});   // MOBIL-B : au bureau, le lien `download` d'hier, synchrone
  return `${dateiname}.xlsx`;
}

/** Die Codes, die das Raster trägt (für die Bank : jeder Katalog-Code hat eine Zelle, 999 = Büro). */
export const RASTER_CODES = GRID.flat().filter((c) => c != null);
export const KATALOG_OHNE_ZELLE = () => FUNKTIONS_KATALOG.map((f) => +f.code).filter((c) => !RASTER_CODES.includes(c));
