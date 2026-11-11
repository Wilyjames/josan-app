// ============================================================
//  Josan-Export — PDF-Motor (Premium-Gabarit, EINZIG für alle PDFs).
//  Rendert ein Dokument-Modell (lib/export/dokument.js) als A4-PDF mit
//  Navy/Gold-Kopfband + Logo, Meta-Zeile, KPI-Karten, gestylten
//  Tabellen (autoTable) und Fußzeile mit Seitenzahl auf JEDER Seite.
//
//  jsPDF + jspdf-autotable werden LAZY per dynamischem Import geladen
//  (kein Gewicht im Haupt-Bundle — Anforderung „200 Mitarbeiter,
//  Cache/Speicher"). Reine I/O-Schicht; der Aufbau ist in dokument.js.
// ============================================================
import { FARBEN, FIRMA, LOGO_GOLD, rgb } from "./brand.js"; import { winAnsiSchuetzen } from "./winansi.js";

const M = 40;               // Seitenrand
const BAND_H = 58;          // Höhe Kopfband
const FUSS_RES = 46;        // reservierte Fußzeilenhöhe
const AUSR = { l: "left", r: "right", c: "center" };

/** Zeichnet Kopfband (+ Meta auf Seite 1) und Fußzeile auf EINE Seite. */
function rahmen(doc, dok, seite, gesamt, logoBild) {
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  // --- Kopfband (Navy) ---
  doc.setFillColor(...rgb(FARBEN.navy));
  doc.rect(0, 0, W, BAND_H, "F");
  // Logo (Gold-Monochrom) links im Band
  let textX = M;
  if (logoBild) {
    try {
      const h = 30, w = h * (logoBild.width / logoBild.height);
      doc.addImage(logoBild.data, "PNG", M, (BAND_H - h) / 2, w, h);
      textX = M + w + 14;
    } catch { /* Fallback: nur Wortmarke */ }
  }
  // Wortmarke
  doc.setTextColor(...rgb(FARBEN.goldSoft));
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(FIRMA.name.toUpperCase(), textX, 26);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...rgb(FARBEN.goldPale));
  doc.text(FIRMA.claim, textX, 40);
  // Dokument-Titel rechts im Band
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...rgb(FARBEN.weiss));
  doc.text(dok.titel, W - M, 25, { align: "right" });
  if (dok.untertitel) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...rgb(FARBEN.goldSoft));
    doc.text(dok.untertitel, W - M, 40, { align: "right" });
  }
  // Gold-Linie unter dem Band
  doc.setDrawColor(...rgb(FARBEN.gold));
  doc.setLineWidth(1.4);
  doc.line(0, BAND_H, W, BAND_H);

  // --- Meta nur auf Seite 1 ---
  if (seite === 1 && dok.meta && dok.meta.length) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...rgb(FARBEN.slate));
    const teile = dok.meta.map(([k, v]) => `${k}: ${v}`);
    doc.text(teile.join("      "), M, BAND_H + 17, { maxWidth: W - 2 * M });
  }

  // --- Fußzeile (jede Seite) ---
  const fy = H - 26;
  doc.setDrawColor(...rgb(FARBEN.line));
  doc.setLineWidth(0.6);
  doc.line(M, fy - 10, W - M, fy - 10);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...rgb(FARBEN.slate2));
  doc.text(FIRMA.fuss, M, fy, { maxWidth: W - 2 * M - 120 });
  doc.setTextColor(...rgb(FARBEN.slate));
  doc.text(`Seite ${seite} von ${gesamt}  ·  ${dok.erstelltAm}`, W - M, fy, { align: "right" });
}

// ------------------------------------------------------------
//  P048-3 (11.11.2026) — LE LIBELLÉ D'UNE KENNZAHL PASSAIT SOUS SON CHIFFRE.
//
//  Huit Kennzahlen sur une rangée (Dokumentation, paysage) : la tuile fait
//  ~86 pt. « MITARBEITER IM BUCH » se repliait sur deux lignes, la deuxième
//  tombait dans la hauteur du chiffre (15 pt, ligne de base y+33), et jsPDF
//  coupait au caractère un mot plus large que la tuile (« PFLICHTDOKUMENT » /
//  « E FEHLEND »). On MESURE donc avant de dessiner, par la fonction du rendu
//  (`splitTextToSize`, même police) : le corps descend de 6,5 pt jusqu'à
//  4,5 pt tant qu'un mot ne tient pas entier, et la rangée grandit du nombre
//  de lignes en plus — le chiffre et le `sub` descendent d'autant.
// ------------------------------------------------------------
function kpiMasse(doc, kpis, contentW) {
  const n = kpis.length, gap = 10;
  const cw = (contentW - gap * (n - 1)) / n, bw = cw - 18;
  const labels = kpis.map((k) => String(k.label || "").toUpperCase());
  doc.setFont("helvetica", "bold");
  let fs = 6.5;
  const passt = () => labels.every((l) => l.split(/\s+/).filter(Boolean).every((w) => doc.getTextWidth(w) <= bw));
  for (doc.setFontSize(fs); fs > 4.5 && !passt(); doc.setFontSize(fs)) fs = Math.max(4.5, fs - 0.5);
  const zeilen = labels.map((l) => (l ? doc.splitTextToSize(l, bw) : [""]));
  const extra = (Math.max(1, ...zeilen.map((z) => z.length)) - 1) * fs * 1.15;
  return { gap, cw, fs, zeilen, extra };
}

/** KPI-Karten zeichnen; gibt das neue Y zurück. */
function zeichneKpis(doc, kpis, y, contentW, masse = kpiMasse(doc, kpis, contentW)) {
  const { gap, cw, fs, zeilen, extra } = masse, ch = 52 + extra;
  kpis.forEach((k, i) => {
    const x = M + i * (cw + gap);
    doc.setFillColor(...rgb(FARBEN.cream2));
    doc.roundedRect(x, y, cw, ch, 6, 6, "F");
    doc.setFillColor(...rgb(k.farbe ? k.farbe.replace(/^#/, "") : FARBEN.gold));
    doc.roundedRect(x, y, 4, ch, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(fs);
    doc.setTextColor(...rgb(FARBEN.slate));
    doc.text(zeilen[i], x + 12, y + 15);
    doc.setFontSize(15);
    doc.setTextColor(...rgb(FARBEN.navy));
    doc.text(String(k.wert == null ? "" : k.wert), x + 12, y + 33 + extra, { maxWidth: cw - 18 });
    if (k.sub) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(...rgb(FARBEN.body));
      doc.text(String(k.sub), x + 12, y + 45 + extra, { maxWidth: cw - 18 });
    }
  });
  return y + ch + 14;
}

// ============================================================
//  11.09.2026 · DOKUMENTATION — LE MÊME PDF, TROIS SORTIES.
//
//  `erzeugePremiumPdf` faisait DEUX choses en une : composer la page et
//  appeler `doc.save()`. Or l'ordre de Wilfrid du 11.09 demande la même
//  pièce sous deux autres formes — ENVOYÉE (elle doit exister comme fichier
//  du magasin, `file:<id>`, pour voyager avec la cloche) et JOINTE (dans
//  l'archive d'un Postfach). Rendre le document deux fois avec deux moteurs,
//  c'est deux gabarits qui divergent au premier correctif.
//
//  La composition sort donc dans `baueDokument`, et les trois sorties se
//  posent dessus : `erzeugePremiumPdf` (télécharger — inchangée, même
//  signature, même effet), `pdfDatenUrl` (envoyer), `pdfBytes` (archiver).
// ============================================================
/** Compose le PDF et rend l'instance jsPDF, sans rien enregistrer. */
export async function baueDokument(dok) {
  if (!dok || !dok.titel) throw new Error("Kein gültiges Dokument");
  const { jsPDF } = await import("jspdf");
  const atm = await import("jspdf-autotable");
  const autoTable = atm.default || atm.autoTable;

  const doc = winAnsiSchuetzen(new jsPDF({ orientation: dok.querformat ? "landscape" : "portrait", unit: "pt", format: "a4" })); // R34 : « Kılıç », « Łukasz » lisibles
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const contentW = W - 2 * M;
  const marginTopCont = BAND_H + 14;
  const pageBottom = H - FUSS_RES;

  // Logo-Metadaten einmal lesen (für Seitenverhältnis)
  let logoBild = null;
  try {
    const p = doc.getImageProperties(LOGO_GOLD);
    logoBild = { data: LOGO_GOLD, width: p.width, height: p.height };
  } catch { /* logo absent or unsupported */ }

  // Inhalt oben-nach-unten anordnen
  // ------------------------------------------------------------
  //  S063-7 (BUGS-947) — UNE DEUXIEME LIGNE DE META PASSAIT SOUS LE CONTENU.
  //
  //  La meta est dessinee en `BAND_H + 17` AVEC `maxWidth` : jsPDF la replie
  //  donc sur plusieurs lignes quand elle est longue (un titre de chantier, un
  //  client et une periode y suffisent). Le contenu, lui, partait toujours de
  //  `BAND_H + 30` : la deuxieme ligne de meta et le premier bloc se
  //  superposaient, et la piece remise au client etait illisible a cet endroit.
  //  On MESURE le repli par la meme fonction que le rendu
  //  (`splitTextToSize`, meme largeur, meme police) et on descend d autant.
  // ------------------------------------------------------------
  let metaZeilen = 1;
  if (dok.meta && dok.meta.length) {
    try {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      const teile = dok.meta.map(([k, v]) => `${k}: ${v}`).join("      ");
      const z = doc.splitTextToSize(teile, W - 2 * M);
      metaZeilen = Math.max(1, Array.isArray(z) ? z.length : 1);
    } catch { /* une mesure impossible retombe sur une ligne, comme avant */ }
  }
  let y = (dok.meta && dok.meta.length
    ? BAND_H + 30 + (metaZeilen - 1) * 11
    : marginTopCont) + 4;

  for (const block of dok.bloecke) {
    if (block.typ === "kpis") {
      if (!block.kpis || !block.kpis.length) continue;
      const masse = kpiMasse(doc, block.kpis, contentW);   // P048-3 : la rangée peut grandir
      if (y + 66 + masse.extra > pageBottom) { doc.addPage(); y = marginTopCont; }
      y = zeichneKpis(doc, block.kpis, y, contentW, masse);
    } else if (block.typ === "text") {
      const hinweis = block.stil === "hinweis";
      doc.setFont("helvetica", hinweis ? "italic" : "normal");
      doc.setFontSize(8.5);
      const zeilen = doc.splitTextToSize(block.text, contentW - (hinweis ? 20 : 0));
      const bh = zeilen.length * 11 + (hinweis ? 14 : 6);
      if (y + bh > pageBottom) { doc.addPage(); y = marginTopCont; }
      if (hinweis) {
        doc.setFillColor(...rgb(FARBEN.lineSoft));
        doc.roundedRect(M, y - 2, contentW, bh - 4, 5, 5, "F");
        doc.setTextColor(...rgb(FARBEN.body));
        doc.text(zeilen, M + 10, y + 11);
      } else {
        doc.setTextColor(...rgb(FARBEN.body));
        doc.text(zeilen, M, y + 9);
      }
      y += bh;
    } else if (block.typ === "abschnitt") {
      // 12.09.2026 — le titre d'un objet du livre (chantier, véhicule, article,
      // homme). Un titre ne reste jamais seul en bas de page : s'il ne tient
      // pas avec trois lignes de suite, il passe à la page suivante.
      const ebene = block.ebene || 1;
      const groesse = ebene === 1 ? 12.5 : ebene === 2 ? 10.5 : 9.5;
      const hoehe = (ebene === 1 ? 30 : 22) + (block.untertitel ? 11 : 0);
      if (y + hoehe + 36 > pageBottom) { doc.addPage(); y = marginTopCont; }
      if (ebene === 1) {
        doc.setDrawColor(...rgb(FARBEN.goldSoft));
        doc.setLineWidth(0.8);
        doc.line(M, y + 4, M + contentW, y + 4);
        y += 10;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(groesse);
      doc.setTextColor(...rgb(ebene === 1 ? FARBEN.navy : FARBEN.navy3));
      doc.text(String(block.titel), M, y + 12, { maxWidth: contentW });
      y += ebene === 1 ? 20 : 16;
      if (block.untertitel) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.setTextColor(...rgb(FARBEN.slate));
        doc.text(String(block.untertitel), M, y + 6, { maxWidth: contentW });
        y += 13;
      }
    } else if (block.typ === "absatz") {
      // 12.09.2026 — une phrase du livre (« 14:10, X hat die Schicht an Y
      // vergeben »). Même corps que le texte courant, avec un retrait.
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      const zeilen = doc.splitTextToSize(String(block.text || ""), contentW - 14);
      const bh = zeilen.length * 11 + 5;
      if (y + bh > pageBottom) { doc.addPage(); y = marginTopCont; }
      doc.setTextColor(...rgb(FARBEN.body));
      doc.text(zeilen, M + 14, y + 9);
      y += bh;
    } else if (block.typ === "bilder") {
      // ============================================================
      //  12.09.2026, décision ⑭ — LES PETITES IMAGES DANS LA PIÈCE.
      //  Une grille : trois par ligne, chacune sous son nom et sa date.
      //  Une image qui ne tient pas sur la page en cours passe à la
      //  suivante ENTIÈRE — jamais coupée en deux par un saut de page.
      // ============================================================
      const bilder = (block.bilder || []).filter((b) => b && b.datenUrl);
      if (bilder.length) {
        if (block.titel) {
          if (y + 24 > pageBottom) { doc.addPage(); y = marginTopCont; }
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9.5);
          doc.setTextColor(...rgb(FARBEN.navy3));
          doc.text(block.titel, M, y + 10);
          y += 18;
        }
        const spalten = block.spalten || 3;
        const abstand = 10;
        const zellW = (contentW - abstand * (spalten - 1)) / spalten;
        const maxBildH = zellW * 0.78;
        let i = 0;
        while (i < bilder.length) {
          const reihe = bilder.slice(i, i + spalten);
          // La hauteur de la ligne : la plus haute image, plus sa légende.
          const masse = reihe.map((b) => {
            try {
              const p = doc.getImageProperties(b.datenUrl);
              const skala = Math.min(zellW / p.width, maxBildH / p.height);
              return { w: p.width * skala, h: p.height * skala, ok: true };
            } catch { return { w: 0, h: 0, ok: false }; }
          });
          const reihenH = Math.max(...masse.map((m) => m.h), 0) + 24;
          if (y + reihenH > pageBottom) { doc.addPage(); y = marginTopCont; }
          reihe.forEach((b, k) => {
            const x = M + k * (zellW + abstand);
            const m = masse[k];
            if (m.ok && m.w > 0) {
              try { doc.addImage(b.datenUrl, x, y, m.w, m.h); } catch { m.ok = false; }
            }
            if (!m.ok) {
              doc.setDrawColor(...rgb(FARBEN.lineSoft));
              doc.setLineWidth(0.5);
              doc.rect(x, y, zellW, 40);
              doc.setFont("helvetica", "italic");
              doc.setFontSize(7);
              doc.setTextColor(...rgb(FARBEN.slate));
              doc.text("Bild nicht lesbar", x + 6, y + 22);
            }
            const unten = y + (m.ok ? m.h : 40) + 9;
            doc.setFont("helvetica", "bold");
            doc.setFontSize(7);
            doc.setTextColor(...rgb(FARBEN.navy3));
            doc.text(doc.splitTextToSize(b.name || "", zellW).slice(0, 1), x, unten);
            if (b.untertitel) {
              doc.setFont("helvetica", "italic");
              doc.setTextColor(...rgb(FARBEN.slate));
              doc.text(doc.splitTextToSize(b.untertitel, zellW).slice(0, 1), x, unten + 8);
            }
          });
          y += reihenH;
          i += spalten;
        }
      }
    } else if (block.typ === "tabelle") {
      if (block.titel) {
        if (y + 24 > pageBottom) { doc.addPage(); y = marginTopCont; }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(...rgb(FARBEN.navy3));
        doc.text(block.titel, M, y + 10);
        y += 18;
      }
      const columnStyles = {};
      block.ausrichtung.forEach((a, i) => { columnStyles[i] = { halign: AUSR[a] || "left" }; });
      autoTable(doc, {
        startY: y,
        head: [block.kopf],
        body: block.zeilen.length ? block.zeilen : [block.kopf.map(() => "—")],
        foot: block.summe ? [block.summe] : undefined,
        margin: { left: M, right: M, top: marginTopCont, bottom: FUSS_RES + 6 },
        tableWidth: contentW,
        styles: {
          font: "helvetica", fontSize: 8, cellPadding: { top: 4, right: 6, bottom: 4, left: 6 },
          textColor: rgb(FARBEN.ink), lineColor: rgb(FARBEN.line), lineWidth: 0.5, overflow: "linebreak",
        },
        headStyles: {
          fillColor: rgb(block.akzent ? block.akzent.replace(/^#/, "") : FARBEN.navy),
          textColor: rgb(FARBEN.goldSoft), fontStyle: "bold", fontSize: 8, lineColor: rgb(FARBEN.navy2), lineWidth: 0.5,
        },
        footStyles: {
          fillColor: rgb(FARBEN.goldPale), textColor: rgb(FARBEN.navy), fontStyle: "bold", fontSize: 8.5,
          lineColor: rgb(FARBEN.goldSoft), lineWidth: 0.5,
        },
        alternateRowStyles: { fillColor: rgb(FARBEN.cream2) },
        columnStyles,
      });
      y = (doc.lastAutoTable ? doc.lastAutoTable.finalY : y) + 16;
    }
  }

  // Kopf-/Fußzeilen zum Schluss auf ALLE Seiten (füllen reservierte Ränder)
  const gesamt = doc.getNumberOfPages();
  for (let s = 1; s <= gesamt; s++) {
    doc.setPage(s);
    rahmen(doc, dok, s, gesamt, logoBild);
  }

  return doc;
}

/**
 *  Erzeugt und lädt das Premium-PDF (Browser). Wirft bei Fehler.
 *  @param dok  Dokument-Modell aus lib/export/dokument.js
 */
export async function erzeugePremiumPdf(dok) {
  const doc = await baueDokument(dok);
  doc.save(dok.dateiname || "Josan_Export.pdf");
  return true;
}

/** Le MÊME PDF, en pièce prête à déposer (`lib/files.js#saveFile`) et à
 *  faire voyager avec une cloche. Rend `{ name, type, data }`. */
export async function pdfDatenUrl(dok) {
  const doc = await baueDokument(dok);
  return {
    name: dok.dateiname || "Josan_Export.pdf",
    type: "application/pdf",
    data: doc.output("datauristring"),
  };
}

/** Le MÊME PDF, en octets — pour entrer dans une archive. */
export async function pdfBytes(dok) {
  const doc = await baueDokument(dok);
  return new Uint8Array(doc.output("arraybuffer"));
}
