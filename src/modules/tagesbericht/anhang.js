// ============================================================
//  TAGESBERICHT · ANHÄNGE — les règles PURES côté client (clé tagesbericht:anhang, migration 20261127120000).
//  Les mêmes limites que le serveur (qui juge de toute façon) : 10 Mo par fichier, 10 par jour, types pdf, jpg/jpeg,
//  png, heic/heif, docx, xlsx — l'extension du nom ET le type MIME doivent concorder. Ici seulement pour dire l'erreur
//  AVANT l'envoi, en clair, et pour l'icône et la taille lisible. Aucun import, aucune donnée.
// ============================================================

export const ANHANG_BUCKET = "tagesbericht-anhang";
export const ANHANG_MAX_BYTES = 10 * 1024 * 1024;
export const ANHANG_MAX_TAG = 10;
/** La durée d'une URL signée pour ouvrir un fichier (courte : 2 minutes). */
export const ANHANG_URL_S = 120;

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
/** extension → [types MIME admis (le premier est celui par défaut), famille d'icône] */
const TYPEN = Object.freeze({
  pdf: [["application/pdf"], "pdf"],
  jpg: [["image/jpeg"], "bild"],
  jpeg: [["image/jpeg"], "bild"],
  png: [["image/png"], "bild"],
  heic: [["image/heic", "image/heif"], "bild"],
  heif: [["image/heif", "image/heic"], "bild"],
  docx: [[DOCX], "word"],
  xlsx: [[XLSX], "excel"],
});

/** L'attribut `accept` de l'input : extensions et types (au téléphone, l'appareil photo est proposé avec image/*). */
export const ANHANG_ACCEPT = ".pdf,.jpg,.jpeg,.png,.heic,.heif,.docx,.xlsx,application/pdf,image/jpeg,image/png,image/heic,image/heif," + DOCX + "," + XLSX;

export const FEHLER_TYP = "Dateityp nicht erlaubt — PDF, JPG, PNG, HEIC, DOCX oder XLSX";
export const FEHLER_GROSS = "Datei zu groß — höchstens 10 MB";
export const FEHLER_LEER = "Die Datei ist leer";
export const FEHLER_ANZAHL = "Höchstens 10 Anhänge pro Tag";

export function endung(name) {
  const m = /\.([A-Za-z0-9]{1,8})$/.exec(String(name || ""));
  return m ? m[1].toLowerCase() : "";
}

/** Le type à annoncer pour un fichier : le MIME du navigateur s'il concorde, sinon celui de l'extension ; null si refusé. */
export function anhangTyp(name, typ) {
  const t = TYPEN[endung(name)];
  if (!t) return null;
  const roh = String(typ || "").toLowerCase().trim();
  if (roh === "" || roh === "application/octet-stream") return t[0][0];
  return t[0].includes(roh) ? roh : null;
}

/** La famille d'icône : pdf | bild | word | excel | datei. */
export function anhangArt(name, typ) {
  const t = TYPEN[endung(name)];
  if (t) return t[1];
  const roh = String(typ || "");
  if (roh === "application/pdf") return "pdf";
  if (roh.startsWith("image/")) return "bild";
  return "datei";
}

/** Le refus à dire AVANT l'envoi (le texte du serveur), ou null. `schonDa` = pièces déjà jointes ce jour-là. */
export function anhangPruefen(datei, schonDa = 0) {
  if (!datei) return FEHLER_LEER;
  if (Number(schonDa) >= ANHANG_MAX_TAG) return FEHLER_ANZAHL;
  if (!anhangTyp(datei.name, datei.type)) return FEHLER_TYP;
  const g = Number(datei.size);
  if (!(g >= 1)) return FEHLER_LEER;
  if (g > ANHANG_MAX_BYTES) return FEHLER_GROSS;
  return null;
}

/** La taille lisible, à l'allemande : « 820 KB », « 3,4 MB ». */
export function groesseText(bytes) {
  const b = Number(bytes);
  if (!Number.isFinite(b) || b < 0) return "";
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return Math.max(1, Math.round(b / 1024)) + " KB";
  return (Math.round((b / (1024 * 1024)) * 10) / 10).toLocaleString("de-DE") + " MB";
}
