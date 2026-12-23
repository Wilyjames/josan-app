// ============================================================
//  PROJEKTIERUNG · LA FICHE D'INSTRUCTION EN PDF
//
//  A4 debout, une à deux pages par Schicht, gros corps : la fiche se lit de
//  nuit, à la lampe. Elle trace les blocs de `einweisungBloecke()` — la même
//  suite que l'aperçu à l'écran — puis la liste de présence de l'instruction
//  (Unterweisungsnachweis), sans rien décider.
//
//  pdf-lib est REÇU en paramètre, comme dans blatt.js.
// ============================================================
import { druckbar } from "./blatt.js";
import { einweisungBloecke } from "./einweisung.js";

export const EINWEISUNG_SEITE = Object.freeze({ breite: 595.28, hoehe: 841.89, rand: 36, kopf: 54, fuss: 18 });
/** Corps de la fiche : 12 pt au moins pour tout ce qui se lit sur le chantier. */
export const EINWEISUNG_SCHRIFT = Object.freeze({ titel: 18, block: 13, text: 12, klein: 9, zeile: 15, tabelle: 21 });
const LABEL_BREITE = 150;
const ROT = [0.8, 0, 0];
const GRAU = [0.88, 0.88, 0.88];
const NACHWEIS_SATZ = "Mit der Unterschrift bestätige ich, dass ich an der Einweisung teilgenommen und sie verstanden habe.";

/** Coupe un texte en lignes qui tiennent dans `breite`. */
export function umbrechen(text, breite, messen) {
  const aus = [];
  // Les retours à la ligne se lisent AVANT le nettoyage, qui les efface.
  for (const absatz of String(text ?? "").split(/\r\n?|\n/)) {
    let zeile = "";
    for (let wort of druckbar(absatz).split(/\s+/).filter(Boolean)) {
      const versuch = zeile ? `${zeile} ${wort}` : wort;
      if (messen(versuch) <= breite) { zeile = versuch; continue; }
      if (zeile) aus.push(zeile);
      // Un mot plus large que la ligne (un chemin, un long nom composé) se coupe : il ne sort jamais de la page.
      while (wort.length > 1 && messen(wort) > breite) {
        let n = wort.length - 1;
        while (n > 1 && messen(wort.slice(0, n)) > breite) n -= 1;
        aus.push(wort.slice(0, n));
        wort = wort.slice(n);
      }
      zeile = wort;
    }
    aus.push(zeile);
  }
  return aus.length ? aus : [""];
}

/**
 * @param {object} pdfLib        le module pdf-lib déjà chargé
 * @param {object|Array} einweisungen  une fiche de einweisungFuerSchicht(), ou plusieurs
 * @param {object} [optionen]    { firma }
 * @returns {Promise<{bytes: Uint8Array, seiten: number, jeEinweisung: number[]}>}
 */
export async function einweisungSeiten(pdfLib, einweisungen, optionen = {}) {
  const { PDFDocument, StandardFonts, rgb } = pdfLib;
  const liste = (Array.isArray(einweisungen) ? einweisungen : [einweisungen]).filter((e) => e && !e.fehler);
  const doc = await PDFDocument.create();
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const fett = await doc.embedFont(StandardFonts.HelveticaBold);
  const S = EINWEISUNG_SEITE;
  const F = EINWEISUNG_SCHRIFT;
  const innen = S.breite - 2 * S.rand;
  const schwarz = rgb(0, 0, 0);
  const jeEinweisung = [];
  doc.setTitle(druckbar(`Einweisung ${liste[0] ? liste[0].kopf.sicherungsplanNr || "" : ""}`.trim()));

  for (const e of liste) {
    const seiten = [];
    let page = null;
    let y = 0;
    const text = (t, x, yy, size = F.text, f = false, farbe = schwarz) => page.drawText(druckbar(t), { x, y: yy, size, font: f ? fett : normal, color: farbe });
    const neueSeite = () => {
      page = doc.addPage([S.breite, S.hoehe]);
      seiten.push(page);
      y = S.hoehe - S.rand;
      text("EINWEISUNG ZUR SCHICHT", S.rand, y - F.titel, F.titel, true);
      const rechts = `${e.kopf.datumText || "ohne Datum"} · ${e.kopf.sicherungsplanNr || ""}`;
      text(rechts, S.breite - S.rand - fett.widthOfTextAtSize(druckbar(rechts), F.block), y - F.titel, F.block, true);
      y -= F.titel + 8;
      page.drawLine({ start: { x: S.rand, y }, end: { x: S.breite - S.rand, y }, thickness: 1.2, color: schwarz });
      y -= 10;
    };
    const platz = (h) => { if (!page || y - h < S.rand + S.fuss) neueSeite(); };
    neueSeite();

    for (const block of einweisungBloecke(e)) {
      // Un titre ne reste jamais seul en bas de page.
      platz(F.block + 10 + F.zeile * 2);
      const farbe = block.warn ? rgb(...ROT) : schwarz;
      page.drawRectangle({ x: S.rand, y: y - F.block - 6, width: innen, height: F.block + 6, color: block.warn ? rgb(1, 0.9, 0.9) : rgb(...GRAU), borderColor: farbe, borderWidth: block.warn ? 1.5 : 0 });
      text(block.titel, S.rand + 5, y - F.block - 1, F.block, true, farbe);
      y -= F.block + 6 + 3;
      for (const z of block.zeilen) {
        const mitLabel = Boolean(z.label);
        const x = mitLabel ? S.rand + LABEL_BREITE : S.rand + 5;
        const breite = S.breite - S.rand - x;
        const schrift = z.fett ? fett : normal;
        const zeilen = z.leer && !z.wert ? [""] : umbrechen(z.wert, breite, (t) => schrift.widthOfTextAtSize(t, F.text));
        const labelZeilen = mitLabel ? umbrechen(z.label, LABEL_BREITE - 10, (t) => fett.widthOfTextAtSize(t, F.text)) : [];
        const hoch = Math.max(zeilen.length, labelZeilen.length) * F.zeile + (z.leer ? 6 : 0);
        platz(hoch);
        labelZeilen.forEach((t, i) => text(t, S.rand + 5, y - F.text - i * F.zeile, F.text, true, farbe));
        zeilen.forEach((t, i) => text(t, x, y - F.text - i * F.zeile, F.text, z.fett, farbe));
        // Un champ à remplir à la main : un trait, jamais une valeur supposée.
        if (z.leer && !z.wert) page.drawLine({ start: { x, y: y - F.text - 4 }, end: { x: S.breite - S.rand, y: y - F.text - 4 }, thickness: 0.6, color: schwarz });
        y -= hoch;
      }
      y -= 5;
    }

    // ── Unterweisungsnachweis : lignes vides numérotées ─────
    const zeilen = (e.unterweisung && e.unterweisung.zeilen) || [];
    const spalten = [[0, 30, "Nr."], [30, 190, "Name"], [220, 125, "Funktion"], [345, innen - 345, "Unterschrift"]];
    const tabellenKopf = () => {
      platz(F.tabelle * 2);
      page.drawRectangle({ x: S.rand, y: y - F.tabelle, width: innen, height: F.tabelle, color: rgb(...GRAU), borderColor: schwarz, borderWidth: 0.8 });
      for (const [dx, , titel] of spalten) text(titel, S.rand + dx + 4, y - F.tabelle + 7, F.text, true);
      y -= F.tabelle;
    };
    platz(F.block + 10 + F.zeile * 3 + F.tabelle * 4);
    text("Unterweisungsnachweis", S.rand, y - F.block, F.block, true);
    y -= F.block + 6;
    for (const t of umbrechen(NACHWEIS_SATZ, innen, (s) => normal.widthOfTextAtSize(s, F.text))) { text(t, S.rand, y - F.text); y -= F.zeile; }
    for (const feld of ["Einweisung durch (Name, Funktion)", "Datum, Uhrzeit der Einweisung"]) {
      platz(F.zeile + 8);
      text(feld, S.rand, y - F.text, F.text, true);
      page.drawLine({ start: { x: S.rand + 220, y: y - F.text - 4 }, end: { x: S.breite - S.rand, y: y - F.text - 4 }, thickness: 0.6, color: schwarz });
      y -= F.zeile + 8;
    }
    y -= 2;
    tabellenKopf();
    for (const z of zeilen) {
      if (y - F.tabelle < S.rand + S.fuss) { neueSeite(); tabellenKopf(); }
      page.drawRectangle({ x: S.rand, y: y - F.tabelle, width: innen, height: F.tabelle, borderColor: schwarz, borderWidth: 0.8 });
      for (const [dx] of spalten.slice(1)) page.drawLine({ start: { x: S.rand + dx, y }, end: { x: S.rand + dx, y: y - F.tabelle }, thickness: 0.8, color: schwarz });
      text(String(z.nr), S.rand + 6, y - F.tabelle + 7, F.text);
      y -= F.tabelle;
    }

    // ── Pied : état, version, page ──────────────────────────
    const fertig = e.zustand.abgeschlossen && e.zustand.imZeitraum === true;
    const stand = e.zustand.gueltig ? "geprüft" : e.zustand.geprueft ? "geprüft, Schicht außerhalb der Gültigkeit"
      : fertig ? "Planung abgeschlossen" : e.zustand.abgeschlossen ? "Planung abgeschlossen, Schicht außerhalb der Gültigkeit" : "ENTWURF, nicht geprüft";
    seiten.forEach((p, i) => {
      const links = [optionen.firma, `Sicherungsplan ${e.kopf.sicherungsplanNr || ""}`, e.kopf.version != null ? `Version ${e.kopf.version}` : null, stand].filter(Boolean).join(" · ");
      p.drawText(druckbar(links), { x: S.rand, y: S.rand - 8, size: F.klein, font: normal, color: e.zustand.gueltig || fertig ? schwarz : rgb(...ROT) });
      const rechts = `Seite ${i + 1} von ${seiten.length}`;
      p.drawText(rechts, { x: S.breite - S.rand - normal.widthOfTextAtSize(rechts, F.klein), y: S.rand - 8, size: F.klein, font: normal, color: schwarz });
    });
    jeEinweisung.push(seiten.length);
  }
  return { bytes: await doc.save(), seiten: jeEinweisung.reduce((a, b) => a + b, 0), jeEinweisung };
}
