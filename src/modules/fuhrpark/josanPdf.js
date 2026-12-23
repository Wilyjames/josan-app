// ============================================================
//  HF-FUHRPARK-ÜBERGABE (18.11.2026) — LE PDF DU FORMULAIRE JOSAN, A4, À
//  L'IDENTIQUE DU PAPIER (en-tête, six rubriques, signatures, pied).
//  Côté client, à partir du protocole déjà lisible par le compte : aucune URL
//  publique, aucun stockage neuf. Les images (logo, signatures, Skizze,
//  photos) sont passées par l'appelant, déjà lues.
// ============================================================
import { winAnsiSchuetzen } from "../../lib/export/winansi.js";
import {
  KOPF, UNTERTITEL, ABSCHNITT_1, ABSCHNITT_2, ABSCHNITT_3, ABSCHNITT_4, ABSCHNITT_5, ABSCHNITT_6, UNTERSCHRIFTEN, FUSS,
  TANK_KRANZ, ZUSTAND_STUFEN, ZUSTAND_ZEILEN, AUSSTATTUNG, ZULASSUNG_ART, BESTAETIGUNGEN, titelFuer,
} from "./josanFormular.js";
import { protokollDateiname, zeitText } from "./fahrzeugAkte.js";

const s = (x) => String(x == null ? "" : x).trim();
const fmt = (d) => (/^data:image\/png/i.test(String(d || "")) ? "PNG" : /^data:image\/jpe?g/i.test(String(d || "")) ? "JPEG" : null);
const lokal = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s(v)); return m ? `${m[3]}.${m[2]}.${m[1]}, ${m[4]}:${m[5]}` : (s(v) || ""); };

/** Les valeurs de la page (pures : le banc les relit sans jsPDF). */
export function josanSeite(p, fahrzeug = null) {
  const f = (p && p.formular) || {};
  const art = p && p.art === "rueckgabe" ? "rueckgabe" : "uebernahme";
  const t = titelFuer(art);
  const ma = s(p && p.maName);
  return {
    art, titel: t.titel,
    a1: [
      [ABSCHNITT_1.datum, zeitText(p && (p.zeitpunkt || p.ts))],
      [ABSCHNITT_1.ort, s(f.uebergabeort) || s(p && p.ort) || "Betrieb"],
      [ABSCHNITT_1.rueckgabe, lokal(f.rueckgabeGeplant)],
      [ABSCHNITT_1.empfaenger, art === "uebernahme" ? ma : (s(f.empfaenger) || "")],
      [ABSCHNITT_1.uebergeber, art === "uebernahme" ? (s(f.uebergeber) || s(p && p.wer)) : ma],
    ],
    a2: [
      [ABSCHNITT_2.kennzeichen, s(p && p.kennzeichen)],
      [ABSCHNITT_2.modell, s(f.modell) || s(fahrzeug && fahrzeug.name)],
      [t.km, Number.isFinite(+(p && p.km)) ? `${p.km} km` : ""],
      [ABSCHNITT_2.fin, s(f.fin)],
    ],
    tank: s(p && p.tank),
    schluessel: f.schluesselAnzahl == null ? "" : String(f.schluesselAnzahl),
    zustandTitel: t.zustand,
    zustand: ZUSTAND_ZEILEN.map(([k, l]) => [l, (f.zustand || {})[k] || null]),
    ausstattung: AUSSTATTUNG.map(([k, l]) => [k, l, !!(f.ausstattung || {})[k]]),
    zulassungArt: f.zulassungArt || null,
    bemerkungen: s(f.bemerkungen) || s(p && p.maengel),
    keineVorschaeden: !!f.keineVorschaeden, schaedenDokumentiert: !!f.schaedenDokumentiert,
    bestaetigt: BESTAETIGUNGEN.map(([k, l]) => [l, (f.bestaetigt || {})[k] === true]),
    bestaetigtUm: f.bestaetigtUm ? zeitText(f.bestaetigtUm) : "",
    version: s(f.version), widerrufen: !!(p && p.widerrufen),
  };
}

/** Rend le PDF A4 et le propose au téléchargement. @returns le nom du fichier. */
export async function josanPdfLaden(p, fahrzeug = null, bilder = {}) {
  const doc = await josanPdfBauen(p, fahrzeug, bilder);
  const name = protokollDateiname(p, "pdf");
  doc.save(name);
  return name;
}

/** Le document jsPDF, sans le télécharger (banc, capture). */
export async function josanPdfBauen(p, fahrzeug = null, bilder = {}) {
  const { jsPDF } = await import("jspdf"); const { winAnsiSchuetzen } = await import("../../lib/export/winansi.js");
  const doc = winAnsiSchuetzen(new jsPDF({ unit: "mm", format: "a4" }));   // A6 23.12 : « Łukasz » sortait « Aukasz » (R34, comme les autres moteurs)
  const S = josanSeite(p, fahrzeug);
  const R = 14, B = 210 - 2 * R, UNTEN = 285, HALB = (B - 6) / 2;
  let y = 12;
  const neueSeite = () => { doc.addPage(); y = 15; };
  const platz = (h) => { if (y + h > UNTEN) neueSeite(); };
  const kasten = (x, yy, an) => { doc.setDrawColor(60); doc.setLineWidth(0.25); doc.rect(x, yy - 3, 3.4, 3.4); if (an) { doc.setLineWidth(0.4); doc.line(x + 0.6, yy - 2.4, x + 2.8, yy - 0.2); doc.line(x + 2.8, yy - 2.4, x + 0.6, yy - 0.2); } };
  const kopfzeile = (n, text) => { platz(11); doc.setFillColor(238, 234, 224); doc.rect(R, y, B, 5.6, "F"); doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.text(`${n}  ${text}`, R + 2, y + 4); y += 7; doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); };
  const feld = (label, wert, x = R, w = B, lw = 52) => { doc.setDrawColor(200); doc.setLineWidth(0.2); doc.setFont("helvetica", "bold"); doc.setFontSize(7.8); doc.text(label, x + 1, y + 3.4); doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.text(doc.splitTextToSize(s(wert) || " ", w - lw - 1)[0] || "", x + lw, y + 3.4); doc.line(x, y + 5, x + w, y + 5); };
  /** Les champs du papier, deux par ligne. */
  const felder = (liste) => { for (let i = 0; i < liste.length; i += 2) { platz(6.4); feld(liste[i][0], liste[i][1], R, HALB, 52); if (liste[i + 1]) feld(liste[i + 1][0], liste[i + 1][1], R + HALB + 6, HALB, 52); y += 5.8; } };
  /** Un paragraphe dont le début est en gras, la suite en romain, sur la même ligne. */
  const absatz = (fett, rest) => {
    doc.setFontSize(8.5);
    const woerter = [...(fett ? [{ w: fett, b: true }] : []), ...s(rest).split(/\s+/).filter(Boolean).map((w) => ({ w, b: false }))];
    const zeilen = []; let zeile = [], breite = 0;
    for (const t of woerter) {
      doc.setFont("helvetica", t.b ? "bold" : "normal");
      const tw = doc.getTextWidth(t.w + " ");
      if (breite + tw > B && zeile.length) { zeilen.push(zeile); zeile = []; breite = 0; }
      zeile.push({ ...t, x: breite }); breite += tw;
    }
    if (zeile.length) zeilen.push(zeile);
    for (const z of zeilen) { platz(4.5); for (const t of z) { doc.setFont("helvetica", t.b ? "bold" : "normal"); doc.text(t.w, R + t.x, y + 3.2); } y += 3.8; }
    y += 1.2; doc.setFont("helvetica", "normal");
  };

  // En-tête : logo à gauche, la maison à droite.
  if (fmt(bilder.logo)) { try { doc.addImage(bilder.logo, fmt(bilder.logo), R, y, 28, 16); } catch { /* logo illisible : la page reste */ } }
  doc.setFontSize(10); doc.setFont("helvetica", "bold"); doc.text(KOPF.firma, 210 - R, y + 4, { align: "right" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(8.5);
  doc.text(KOPF.adresse, 210 - R, y + 9, { align: "right" }); doc.text(KOPF.kontakt, 210 - R, y + 13.5, { align: "right" });
  y += 18; doc.setDrawColor(176, 141, 60); doc.setLineWidth(0.6); doc.line(R, y, 210 - R, y); y += 6.5;
  doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.text(S.titel + (S.widerrufen ? "  (WIDERRUFEN)" : ""), R, y); y += 5;
  doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.text(UNTERTITEL, R, y); y += 4.5;

  kopfzeile(1, ABSCHNITT_1.titel);
  felder(S.a1);
  y += 1; kopfzeile(2, ABSCHNITT_2.titel);
  felder([...S.a2, [ABSCHNITT_2.schluessel, S.schluessel]]);
  platz(6.4); doc.setFont("helvetica", "bold"); doc.text(ABSCHNITT_2.tank, R + 1, y + 3.4); doc.setFont("helvetica", "normal");
  { let x = R + 50; for (const [v, l] of TANK_KRANZ) { kasten(x, y + 3.7, S.tank === v); doc.text(l, x + 4.6, y + 3.4); x += 18; } }
  doc.setDrawColor(200); doc.setLineWidth(0.2); doc.line(R, y + 5, R + B, y + 5); y += 5.8;

  y += 1; kopfzeile(3, S.zustandTitel);
  doc.setFontSize(8); doc.text(ABSCHNITT_3.hinweis, R + 1, y + 2); y += 4.2; doc.setFontSize(8.5);
  const spalten = [R + 98, R + 128, R + 158];
  platz(5); doc.setFont("helvetica", "bold"); ZUSTAND_STUFEN.forEach(([, l], i) => doc.text(l, spalten[i], y + 3)); doc.setFont("helvetica", "normal"); y += 4.4;
  for (const [l, v] of S.zustand) { platz(5.4); doc.text(l, R + 1, y + 3.3); ZUSTAND_STUFEN.forEach(([k], i) => kasten(spalten[i] + 2, y + 3.6, v === k)); doc.setDrawColor(220); doc.line(R, y + 4.9, R + B, y + 4.9); y += 5.1; }

  y += 1; kopfzeile(4, ABSCHNITT_4.titel);
  S.ausstattung.forEach(([k, l, an], i) => {
    const x0 = i % 2 ? R + HALB + 6 : R; if (i % 2 === 0) platz(5.4);
    kasten(x0 + 1, y + 3.6, an); doc.text(l, x0 + 6, y + 3.3);
    if (k === "zulassung") { let x = x0 + 52; for (const [v, vl] of ZULASSUNG_ART) { kasten(x, y + 3.6, S.zulassungArt === v); doc.text(vl, x + 4.6, y + 3.3); x += 18; } }
    if (i % 2 === 1 || i === S.ausstattung.length - 1) y += 5.4;
  });

  y += 1; kopfzeile(5, ABSCHNITT_5.titel);
  { const z = doc.splitTextToSize(S.bemerkungen || " ", B - 2); const h = Math.max(10, z.length * 3.8 + 3); platz(h + 2); doc.setDrawColor(200); doc.rect(R, y, B, h); doc.text(z, R + 1.5, y + 4); y += h + 1.5; }
  platz(6); kasten(R + 1, y + 3.6, S.keineVorschaeden); doc.text(ABSCHNITT_5.keine, R + 6, y + 3.3);
  kasten(R + HALB + 7, y + 3.6, S.schaedenDokumentiert); doc.text(ABSCHNITT_5.dokumentiert, R + HALB + 12, y + 3.3); y += 5.6;
  if (fmt(bilder.skizze)) { platz(32); doc.setFontSize(8); doc.text("Schadensskizze", R + 1, y + 2.5); try { doc.addImage(bilder.skizze, fmt(bilder.skizze), R, y + 4, 70, 26); } catch { /* idem */ } y += 32; doc.setFontSize(9.5); }

  y += 1; kopfzeile(6, ABSCHNITT_6.titel);
  absatz(null, ABSCHNITT_6.haftung);
  absatz(ABSCHNITT_6.sauberkeitFett, ABSCHNITT_6.sauberkeit);
  absatz(ABSCHNITT_6.fuehrerscheinFett, ABSCHNITT_6.fuehrerschein);
  absatz(null, ABSCHNITT_6.schluss);
  platz(10);
  doc.setFontSize(8);
  { let x = R + 1; for (const [l, an] of S.bestaetigt) { kasten(x, y + 3.4, an); doc.text(l, x + 4.6, y + 3.1); x += doc.getTextWidth(l) + 12; } y += 4.8; }
  if (S.bestaetigtUm) { doc.setTextColor(90); doc.text(`Bestätigt am ${S.bestaetigtUm} · Fassung ${S.version}`, R + 1, y + 2.5); doc.setTextColor(0); y += 4; }
  doc.setFontSize(8.5);

  // Signatures : übergebende à gauche, empfangende à droite.
  platz(31); y += 2;
  const sigL = S.art === "uebernahme" ? bilder.unterschriftFirma : bilder.unterschrift;
  const sigR = S.art === "uebernahme" ? bilder.unterschrift : bilder.unterschriftFirma;
  const halb = (B - 10) / 2;
  [[R, sigL, UNTERSCHRIFTEN.uebergeber], [R + halb + 10, sigR, UNTERSCHRIFTEN.empfaenger]].forEach(([x, bild, label]) => {
    if (fmt(bild)) { try { doc.addImage(bild, fmt(bild), x, y, Math.min(halb, 60), 20); } catch { /* idem */ } }
    doc.setDrawColor(60); doc.setLineWidth(0.3); doc.line(x, y + 21, x + halb, y + 21);
    doc.setFontSize(8); doc.text(label, x, y + 24.5);
  });
  y += 27;

  const fotos = (bilder.fotos || []).filter(fmt);
  if (fotos.length) {
    neueSeite(); doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text(`Fotos · ${S.titel} · ${s(p && p.kennzeichen)}`, R, y); y += 6; doc.setFont("helvetica", "normal");
    let x = R;
    for (const d of fotos) { if (x + 58 > 210 - R) { x = R; y += 46; } platz(46); try { doc.addImage(d, fmt(d), x, y, 56, 42); } catch { /* idem */ } x += 60; }
  }
  const seiten = doc.getNumberOfPages();
  for (let i = 1; i <= seiten; i++) {
    doc.setPage(i); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(90);
    doc.text(FUSS, R, 290);   // DIAG 19.11 : à gauche, plus au centre — centré, il chevauchait l'identifiant posé à droite (banc diag-1119-fuhrpark-pdf ①)
    doc.text(`${s(p && p.id)} · ${i}/${seiten}`, 210 - R, 290, { align: "right" });
    doc.setTextColor(0);
  }
  return doc;
}
