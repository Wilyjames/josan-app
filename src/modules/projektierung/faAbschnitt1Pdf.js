// ============================================================
//  PROJEKTIERUNG · L'ABSCHNITT 1 « AUF- UND ABBAU FESTE ABSPERRUNG » EN PDF
//
//  A4 debout. La feuille suit l'ordre du formulaire (1.1 à 1.11) : celui qui
//  saisit l'Abschnitt 1 dans le SiPla-Workflow la lit de haut en bas. C'est une
//  feuille de la maison (« Vorlage »), pas le formulaire lui-même : elle le dit
//  dans son en-tête. Elle trace les lignes de faAbschnitt1() sans rien décider.
//
//  pdf-lib est REÇU en paramètre, comme dans blatt.js.
// ============================================================
import { druckbar } from "./blatt.js";
import { umbrechen } from "./einweisungPdf.js";
import { FA1_ARBEITEN } from "./faAbschnitt1.js";

export const FA1_SEITE = Object.freeze({ breite: 595.28, hoehe: 841.89, rand: 40, fuss: 26 });
const LABEL = 196;
const GRAU = [0.9, 0.9, 0.9];

/**
 * @param {object} pdfLib  le module pdf-lib déjà chargé
 * @param {object} a1      le résultat de faAbschnitt1()
 * @param {{firma?:string, erstellt?:string}} [optionen]
 * @returns {Promise<{bytes: Uint8Array, seiten: number}>}
 */
export async function faAbschnitt1Pdf(pdfLib, a1, optionen = {}) {
  const { PDFDocument, StandardFonts, rgb } = pdfLib;
  const doc = await PDFDocument.create();
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const fett = await doc.embedFont(StandardFonts.HelveticaBold);
  const S = FA1_SEITE;
  const schwarz = rgb(0, 0, 0);
  const matt = rgb(0.35, 0.35, 0.35);
  const innen = S.breite - 2 * S.rand;
  const wertBreite = innen - LABEL - 6;
  const seiten = [];
  let page = null;
  let y = 0;
  doc.setTitle(druckbar(`Abschnitt 1 ${FA1_ARBEITEN} ${a1.nummer || ""}`.trim()));
  const text = (t, x, yy, size = 10, f = false, farbe = schwarz) => page.drawText(druckbar(t), { x, y: yy, size, font: f ? fett : normal, color: farbe });
  const neueSeite = () => {
    page = doc.addPage([S.breite, S.hoehe]);
    seiten.push(page);
    y = S.hoehe - S.rand;
    text("Abschnitt 1 zum Sicherungsplan", S.rand, y - 16, 16, true);
    const firma = druckbar(optionen.firma || "");
    if (firma) text(firma, S.breite - S.rand - fett.widthOfTextAtSize(firma, 10), y - 12, 10, true);
    y -= 22;
    text(FA1_ARBEITEN, S.rand, y - 12, 12, true);
    y -= 17;
    const unter = `Vorlage zum Eintragen in den SiPla-Workflow${a1.nummer ? ` · gehört zum Sicherungsplan ${a1.nummer}` : ""}`;
    text(unter, S.rand, y - 9, 9, false, matt);
    y -= 14;
    page.drawLine({ start: { x: S.rand, y }, end: { x: S.breite - S.rand, y }, thickness: 1.2, color: schwarz });
    y -= 8;
  };
  const platz = (h) => { if (!page || y - h < S.rand + S.fuss) neueSeite(); };
  const kasten = (x, yy, an) => {
    page.drawRectangle({ x, y: yy, width: 8, height: 8, borderColor: schwarz, borderWidth: 0.8 });
    if (an) {
      page.drawLine({ start: { x: x + 1.2, y: yy + 1.2 }, end: { x: x + 6.8, y: yy + 6.8 }, thickness: 1.1, color: schwarz });
      page.drawLine({ start: { x: x + 1.2, y: yy + 6.8 }, end: { x: x + 6.8, y: yy + 1.2 }, thickness: 1.1, color: schwarz });
    }
  };
  neueSeite();

  let gruppe = null;
  for (const f of a1.felder || []) {
    if (f.gruppe !== gruppe) {
      gruppe = f.gruppe;
      // Un titre ne reste jamais seul en bas de page.
      platz(18 + 30);
      y -= 4;
      page.drawRectangle({ x: S.rand, y: y - 15, width: innen, height: 15, color: rgb(...GRAU) });
      text(gruppe, S.rand + 5, y - 11, 10, true);
      y -= 19;
    }
    const labelZeilen = umbrechen(f.titel, LABEL - 8, (t) => fett.widthOfTextAtSize(t, 8.5));
    const x = S.rand + LABEL;
    if (Array.isArray(f.wahl)) {
      const hoch = Math.max(labelZeilen.length * 11, 13) + 4;
      platz(hoch);
      labelZeilen.forEach((t, i) => text(t, S.rand + 5, y - 9 - i * 11, 8.5, true));
      let xx = x;
      for (const w of f.wahl) {
        kasten(xx, y - 10, f.wert === w);
        text(w, xx + 12, y - 9, 10, f.wert === w);
        xx += 12 + (f.wert === w ? fett : normal).widthOfTextAtSize(druckbar(w), 10) + 18;
      }
      // Une valeur saisie hors du choix s'imprime telle quelle : rien ne se perd.
      if (f.wert && !f.wahl.includes(f.wert)) text(f.wert, xx, y - 9, 10);
      y -= hoch;
    } else {
      const zeilen = f.wert ? umbrechen(f.wert, wertBreite, (t) => normal.widthOfTextAtSize(t, 10)) : [""];
      const hoch = Math.max(labelZeilen.length * 11, zeilen.length * 13) + 4;
      platz(hoch);
      labelZeilen.forEach((t, i) => text(t, S.rand + 5, y - 9 - i * 11, 8.5, true));
      zeilen.forEach((t, i) => text(t, x, y - 9 - i * 13, 10));
      // Un champ resté vide : un trait à remplir, jamais une valeur supposée.
      if (!f.wert) page.drawLine({ start: { x, y: y - 11 }, end: { x: S.breite - S.rand, y: y - 11 }, thickness: 0.6, color: schwarz });
      y -= hoch;
    }
  }

  seiten.forEach((p, i) => {
    const links = druckbar(`${FA1_ARBEITEN}${a1.nummer ? ` · zu ${a1.nummer}` : ""}${optionen.erstellt ? ` · erstellt am ${optionen.erstellt}` : ""}`);
    const rechts = `Seite ${i + 1} von ${seiten.length}`;
    p.drawLine({ start: { x: S.rand, y: S.rand + 12 }, end: { x: S.breite - S.rand, y: S.rand + 12 }, thickness: 0.5, color: matt });
    p.drawText(links, { x: S.rand, y: S.rand, size: 8, font: normal, color: matt });
    p.drawText(rechts, { x: S.breite - S.rand - normal.widthOfTextAtSize(rechts, 8), y: S.rand, size: 8, font: normal, color: matt });
  });
  return { bytes: await doc.save(), seiten: seiten.length };
}
