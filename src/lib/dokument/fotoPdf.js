// ============================================================
//  30.10.2026 · QCM D9 (Inhaber, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md)
//  « Photo au lieu de PDF pour l'envoi d'un LN » → a) « Oui ».
//  Audit-Lücke 01-B7, LUECKEN-STAND E14 : « Ja. Im Gerät zu PDF wandeln ;
//  die PDF-Prüfung bleibt danach gleich. »
//
//  WAS HIER GESCHIEHT. Ein Foto (JPEG oder PNG, an den OKTETTEN erkannt,
//  nicht am Namen) wird VOR der PDF-Prüfung auf dem Gerät in ein PDF mit
//  einer Seite gewandelt. Danach läuft `nurPdfPruefen` unverändert : die
//  Regel « ein LN ist ein PDF » (nurPdf.js) bleibt die einzige Autorität,
//  und der Magasin bekommt nur PDF. Alles andere (ein PDF, ein HEIC, ein
//  Text) geht unverändert weiter und wird dort beurteilt.
//
//  Im Browser wird das Foto vorher verkleinert (längste Seite 1600 px, JPEG),
//  damit das PDF unter der Grenze von `prepFile` bleibt.
// ============================================================
import { PDF_MIME, pdfKopfLesen } from "./nurPdf.js";

/** `accept` der LN-Uploads : PDF UND Fotos (die Fotos werden gewandelt). */
export const LN_ACCEPT = "application/pdf,.pdf,image/jpeg,image/png,.jpg,.jpeg,.png";

/** Der Hinweis am Upload. */
export const FOTO_PDF_HINWEIS = "Ein Foto wird auf dem Gerät in ein PDF umgewandelt.";

const JPEG = [0xff, 0xd8, 0xff];
const PNG = [0x89, 0x50, 0x4e, 0x47];
const beginnt = (b, m) => !!b && b.length >= m.length && m.every((x, i) => b[i] === x);

/** "jpeg" | "png" | null — an den ersten Oktetten. */
export function fotoArt(bytes) {
  if (beginnt(bytes, JPEG)) return "jpeg";
  if (beginnt(bytes, PNG)) return "png";
  return null;
}

async function alleBytes(file) {
  if (file && typeof file.arrayBuffer === "function") return new Uint8Array(await file.arrayBuffer());
  return null;
}

/** Im Browser : verkleinern (Canvas, JPEG). Ohne Canvas (Bank, Node) : nichts. */
async function verkleinernImBrowser(file, max = 1600) {
  if (typeof document === "undefined" || typeof Image === "undefined" || typeof URL === "undefined" || !URL.createObjectURL) return null;
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const sc = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.82));
    return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
  } catch { return null; } finally { URL.revokeObjectURL(url); }
}

const pdfName = (name) => {
  const n = String(name || "Foto").replace(/\.[A-Za-z0-9]{1,5}$/, "");
  return `${n || "Foto"}.pdf`;
};

/** EIN Foto → EIN PDF (A4 hoch oder quer, Bild eingepasst). Kein Foto : die
 *  Datei unverändert. `verkleinern` ist für die Bank austauschbar. */
export async function fotoAlsPdf(file, { verkleinern = verkleinernImBrowser } = {}) {
  if (!file) return file;
  const kopf = await pdfKopfLesen(file);
  const art = fotoArt(kopf && kopf.length >= 4 ? kopf : await alleBytes(file));
  if (!art) return file;
  const roh = await alleBytes(file);
  if (!roh) return file;
  const klein = await verkleinern(file);
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const bild = klein ? await pdf.embedJpg(klein) : art === "png" ? await pdf.embedPng(roh) : await pdf.embedJpg(roh);
  const quer = bild.width > bild.height;
  const [bw, bh] = quer ? [841.89, 595.28] : [595.28, 841.89];
  const rand = 18;
  const sc = Math.min((bw - 2 * rand) / bild.width, (bh - 2 * rand) / bild.height);
  const w = bild.width * sc, h = bild.height * sc;
  const seite = pdf.addPage([bw, bh]);
  seite.drawImage(bild, { x: (bw - w) / 2, y: (bh - h) / 2, width: w, height: h });
  const bytes = await pdf.save();
  const name = pdfName(file.name);
  if (typeof File === "function") return new File([bytes], name, { type: PDF_MIME });
  const b = new Blob([bytes], { type: PDF_MIME });
  b.name = name;
  return b;
}

/** Eine Liste (oder eine Datei) : jedes Foto wird gewandelt, der Rest bleibt.
 *  Gibt immer dieselbe Form zurück, die hereinkam. */
export async function fotosAlsPdf(files, opt = {}) {
  if (!Array.isArray(files)) return fotoAlsPdf(files, opt);
  const aus = [];
  for (const f of files) aus.push(f ? await fotoAlsPdf(f, opt) : f);
  return aus;
}
