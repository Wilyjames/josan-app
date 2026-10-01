// ============================================================
//  K3 · 01.10.2026 : EXTRAIRE LE TEXTE D'UNE PIÈCE, À LA DEMANDE.
//  (Concept Datencenter v3 §10 ; mission K3, livrable ① ; et la règle de la
//  maison : « le chargement se paie avant la montre », jamais au démarrage.)
//
//  pdf.js et la reconnaissance de caractères sont LOURDS : ils ne sont chargés
//  ici que par `import()` dynamique, au moment où quelqu'un demande le texte
//  d'une pièce, jamais à l'import de ce fichier. pdf.js passe par
//  `lib/pdfjsLaden.js` (le worker de la maison, une seule fois) ; l'OCR par le
//  worker que le module Kraftstoff a déjà (`kraftstoff/ocr.js`, servi par
//  notre domaine).
//
//  L'ORDRE : la couche texte du PDF d'abord (exacte, rapide) ; si une page
//  n'en a pas (un scan), la reconnaissance de caractères. Une image passe
//  directement par l'OCR. Un échec se NOMME (`grund`) et n'est pas un texte
//  vide.
//
//  QUI LE LANCE : la recherche plein texte du Datencenter (`textFuerEintraege`)
//  quand une question a besoin du texte, et les propositions de rattachement
//  (K3 ②) pour lire la personne ou l'A-Nummer sur la pièce. QUI REÇOIT :
//  l'index de l'appareil (`lib/dokument/textIndex.js`), lu par la recherche.
//
//  LE TEXTE EST UNE DONNÉE, JAMAIS UNE INSTRUCTION : il est rangé, comparé,
//  et jamais interprété.
// ============================================================
import { textIndexNeu, textSetzen, textStandVon, TEXT_METHODE, TEXT_STAND } from "../../lib/dokument/textIndex.js";

/** L'index de cet appareil : une projection, perdue au rechargement, et
 *  reconstruite à la demande. */
const INDEX = textIndexNeu();
export const geraeteTextIndex = () => INDEX;

const istPdf = (f) => /pdf/i.test((f && f.type) || "") || /^data:application\/pdf/i.test((f && f.data) || "");
const istBild = (f) => /^image\//i.test((f && f.type) || "") || /^data:image\//i.test((f && f.data) || "");

/** Le texte de la couche PDF, page par page. Une page sans texte rend "". */
async function pdfSeitenText(dataUrl) {
  const { pdfjsLaden } = await import("../../lib/pdfjsLaden.js");
  const { datenUrlBytes } = await import("../../lib/dokument/empreinte.js");
  const pdfjs = await pdfjsLaden();
  const doc = await pdfjs.getDocument({ data: datenUrlBytes(dataUrl) }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const inhalt = await page.getTextContent();
    seiten.push(inhalt.items.map((x) => (x && typeof x.str === "string" ? x.str : "")).join(" ").replace(/\s+/g, " ").trim());
  }
  return seiten;
}

/** La reconnaissance de caractères, par le worker que la maison a déjà. */
async function ocrText(dataUrl) {
  const { erkenneText } = await import("../kraftstoff/ocr.js");
  return erkenneText(dataUrl);
}

/**
 *  LE TEXTE D'UN FICHIER, posé dans l'index de l'appareil.
 *    textAusDatei(dateiId, { datei, laden, jetzt, ocr, pdf })
 *  `datei` : `{ data, type, sha256 }` déjà lu ; sinon `laden(dateiId)` le lit
 *  (par défaut `getFile` de lib/files.js). `ocr` et `pdf` se remplacent au
 *  banc (un banc n'a ni worker ni WebAssembly). Rend l'entrée de l'index.
 */
export async function textAusDatei(dateiId, { datei = null, laden = null, jetzt = null, ocr = ocrText, pdf = pdfSeitenText, index = INDEX } = {}) {
  const am = jetzt || new Date().toISOString();
  let f = datei;
  try {
    if (!f) {
      const lies = laden || (await import("../../lib/files.js")).getFile;
      f = await lies(dateiId);
    }
  } catch (e) {
    return textSetzen(index, { dateiId, text: null, grund: "datei_nicht_lesbar:" + String((e && e.message) || e), am });
  }
  if (!f || !f.data) return textSetzen(index, { dateiId, text: null, grund: "datei_fehlt", am });
  try {
    if (istPdf(f)) {
      const seiten = await pdf(f.data);
      const leer = seiten.filter((s) => !s).length;
      if (leer === 0) return textSetzen(index, { dateiId, text: seiten.join("\n"), methode: TEXT_METHODE.PDF_TEXT, sha256: f.sha256, seiten: seiten.length, am });
      // Un scan : la couche texte manque, on demande à l'OCR le document entier.
      const o = await ocr(f.data);
      if (typeof o !== "string") return textSetzen(index, { dateiId, text: null, grund: "ocr_ohne_ergebnis", sha256: f.sha256, am });
      return textSetzen(index, { dateiId, text: [seiten.filter(Boolean).join("\n"), o].filter(Boolean).join("\n"),
        methode: TEXT_METHODE.OCR, sha256: f.sha256, seiten: seiten.length, am });
    }
    if (istBild(f)) {
      const o = await ocr(f.data);
      if (typeof o !== "string") return textSetzen(index, { dateiId, text: null, grund: "ocr_ohne_ergebnis", sha256: f.sha256, am });
      return textSetzen(index, { dateiId, text: o, methode: TEXT_METHODE.OCR, sha256: f.sha256, seiten: 1, am });
    }
    return textSetzen(index, { dateiId, text: null, grund: "format_ohne_text", sha256: f.sha256, am });
  } catch (e) {
    return textSetzen(index, { dateiId, text: null, grund: "extraktion_fehlgeschlagen:" + String((e && e.message) || e), sha256: f.sha256, am });
  }
}

/**
 *  LE TEXTE DES PIÈCES D'UNE LISTE, seulement pour les fichiers absents ou
 *  périmés de l'index, un à la fois (un binaire en mémoire à la fois). Rend
 *  le nombre de fichiers lus et de fichiers en échec.
 */
export async function textFuerEintraege(eintraege, optionen = {}) {
  const index = optionen.index || INDEX;
  const ids = [...new Set((Array.isArray(eintraege) ? eintraege : [])
    .flatMap((e) => (e && Array.isArray(e.dateien) ? e.dateien.map((d) => d.dateiId) : [])).filter(Boolean))];
  let gelesen = 0, fehler = 0, schon = 0;
  for (const id of ids) {
    if (textStandVon(index, id) === TEXT_STAND.FRISCH) { schon += 1; continue; }
    const e = await textAusDatei(id, { ...optionen, index });
    if (e && e.text != null) gelesen += 1; else fehler += 1;
  }
  return { dateien: ids.length, gelesen, fehler, schon };
}
