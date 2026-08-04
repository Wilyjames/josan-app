// ============================================================
//  LE PDF DU NACHWEIS — Bloc 15b (Wortlaut 65/66).
//  « le nouveau template de lohn doit completement remplacer l ancien »
//  — ce rendu reproduit la Vorlage_Nachweis_leer.pdf : en-tête, damier,
//  tableau journalier, panneau Lohnkosten, chaîne AZK. Les cellules
//  viennent de nachweisVorlageDaten (pur) — jamais un deuxième calcul.
//  jsPDF + autotable en import DYNAMIQUE (même règle que lib/export/pdf).
// ============================================================
import { nachweisVorlageDaten } from "./nachweisVorlage.js";

const hex = (h) => {
  const m = String(h || "").replace("#", "");
  return [parseInt(m.slice(0, 2), 16) || 0, parseInt(m.slice(2, 4), 16) || 0, parseInt(m.slice(4, 6), 16) || 0];
};
const NAVY = [24, 44, 74], INK = [26, 26, 26], GRAU = [217, 217, 217];
const fh = (x) => (x == null || x === "" ? "" : (Math.round((+x || 0) * 100) / 100).toLocaleString("de-DE"));
const eu = (x) => (x == null ? "" : (Math.round((+x || 0) * 100) / 100).toLocaleString("de-DE", { minimumFractionDigits: 2 }) + " €");

/** Génère et télécharge le Nachweis d'un mois sur LE template. */
export async function nachweisPdfErzeugen(n, { dateiname } = {}) {
  const d = nachweisVorlageDaten(n);
  if (!d) throw new Error("Kein Nachweis berechnet");
  const { jsPDF } = await import("jspdf");
  const atm = await import("jspdf-autotable");
  const autoTable = atm.default || atm.autoTable;

  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const M = 28, contentW = W - 2 * M;

  // ---------- 1. En-tête du template ----------
  doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(...NAVY);
  doc.text(d.kopf.firma, M, 34);
  doc.setFontSize(10); doc.setTextColor(...INK);
  doc.text(d.kopf.titel, M, 48);
  doc.setFont("helvetica", "normal"); doc.setFontSize(8.5);
  doc.text(`Mitarbeiter: ${d.kopf.mitarbeiter}`, M, 64);
  doc.text(`Monat: ${d.kopf.monat}    Jahr: ${d.kopf.jahr}`, M, 76);
  doc.text(`Stand - Arbeitsvertrag: ${d.kopf.standArbeitsvertrag}`, M, 88);
  // À droite : les trois compteurs d'heures du gabarit.
  let ry = 60;
  doc.setFontSize(8.5);
  for (const z of d.kopf.zaehlerRechts) {
    doc.setFont("helvetica", "bold");
    doc.text(z.label, W - M - 150, ry);
    doc.setFont("helvetica", "normal");
    doc.text(`${fh(z.wert)} ${z.einheit}`, W - M, ry, { align: "right" });
    ry += 12;
  }

  // ---------- 2. Le damier des compteurs ----------
  autoTable(doc, {
    startY: 98,
    head: [d.damier.map((c) => c.label)],
    body: [d.damier.map((c) => fh(c.wert))],
    margin: { left: M, right: M },
    tableWidth: contentW,
    styles: { font: "helvetica", fontSize: 5.6, halign: "center",
      cellPadding: { top: 2, right: 1, bottom: 2, left: 1 },
      textColor: INK, lineColor: GRAU, lineWidth: 0.5 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 5.2 },
    didParseCell: (h) => {
      // Les couleurs du template : Krank jaune, Urlaub bleu, Feiertag
      // rouge, UP orange, AZK vert — sur la ligne des valeurs.
      const c = d.damier[h.column.index];
      if (h.section === "body" && c && c.farbe) h.cell.styles.fillColor = hex(c.farbe);
    },
  });

  // ---------- 3. Le tableau journalier ----------
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    head: [d.tabelle.spalten],
    body: d.tabelle.zeilen.length
      ? d.tabelle.zeilen.map((z) => z.map((x, i) => (i >= 5 && i <= 10 ? fh(x) : i === 12 ? (x ? eu(x) : "") : String(x ?? ""))))
      : [d.tabelle.spalten.map(() => "—")],
    foot: [d.tabelle.gesamt.map((x, i) => (i >= 5 && i <= 10 ? fh(x) : i === 12 ? (x ? eu(x) : "") : String(x ?? "")))],
    margin: { left: M, right: M },
    tableWidth: contentW,
    styles: { font: "helvetica", fontSize: 6.8, cellPadding: { top: 2.5, right: 3, bottom: 2.5, left: 3 },
      textColor: INK, lineColor: GRAU, lineWidth: 0.5 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 6.6 },
    footStyles: { fillColor: GRAU, textColor: INK, fontStyle: "bold" },
    columnStyles: { 5: { halign: "right" }, 6: { halign: "right" }, 7: { halign: "right" },
      8: { halign: "right" }, 9: { halign: "right" }, 10: { halign: "right" }, 12: { halign: "right" } },
  });

  // ---------- 4. Lohnkosten (gauche) + AZK (droite) ----------
  const yStart = doc.lastAutoTable.finalY + 10;
  const lkW = contentW * 0.62;
  autoTable(doc, {
    startY: yStart,
    head: [d.lohnkosten.spalten],
    body: [
      ...d.lohnkosten.zeilen.map((z) => [z.label, fh(z.total),
        z.menge == null ? "" : eu(z.menge), z.summe == null ? "" : eu(z.summe)]),
      ["Lohnkosten-Std. + Zulagen", "", "", eu(d.lohnkosten.stdUndZulagen)],
      ["Lohnkosten-VMA", "", "", eu(d.lohnkosten.vma)],
      ["Lohnkosten-Gesamt", "", "", eu(d.lohnkosten.gesamt)],
    ],
    margin: { left: M, right: M + contentW - lkW },
    tableWidth: lkW,
    styles: { font: "helvetica", fontSize: 6.8, cellPadding: { top: 2.5, right: 4, bottom: 2.5, left: 4 },
      textColor: INK, lineColor: GRAU, lineWidth: 0.5 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 6.8 },
    columnStyles: { 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right" } },
    didParseCell: (h) => {
      const z = d.lohnkosten.zeilen[h.row.index];
      if (h.section === "body" && z && z.farbe) h.cell.styles.fillColor = hex(z.farbe);
      if (h.section === "body" && h.row.index >= d.lohnkosten.zeilen.length) h.cell.styles.fontStyle = "bold";
    },
  });
  const azkRows = [
    ["Sollstunden (Vertrag)", fh(d.azk.soll)], ["Iststunden", fh(d.azk.ist)],
    ["Überschreitung", fh(d.azk.ueberschreitung)],
    ["AZK Vormonat", fh(d.azk.vormonat)], ["AZK Aufbau (-)", fh(d.azk.aufbau)],
    ["AZK Abbau (+)", fh(d.azk.abbau)], ["AZK NEU", fh(d.azk.neu)],
  ];
  autoTable(doc, {
    startY: yStart,
    head: [["AZK", "Std."]],
    body: azkRows,
    margin: { left: M + lkW + 10, right: M },
    tableWidth: contentW - lkW - 10,
    styles: { font: "helvetica", fontSize: 6.8, cellPadding: { top: 2.5, right: 4, bottom: 2.5, left: 4 },
      textColor: INK, lineColor: GRAU, lineWidth: 0.5 },
    headStyles: { fillColor: hex("#93C47D"), textColor: INK, fontSize: 6.8 },
    columnStyles: { 1: { halign: "right" } },
  });
  if (d.azk.unterdeckung) {
    doc.setFont("helvetica", "italic"); doc.setFontSize(7); doc.setTextColor(180, 57, 43);
    doc.text("Unterdeckung: das Konto ist im Minus.", M + lkW + 10, doc.lastAutoTable.finalY + 10);
  }

  const name = dateiname || `Nachweis_${String(d.kopf.mitarbeiter).replace(/\s+/g, "_")}_${d.kopf.monat}.pdf`;
  doc.save(name);
  return name;
}
