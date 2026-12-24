// START-APP-TEILE 24.12.2026 : tout brand.js sauf les deux logos (des images, 58 Ko). Le démarrage ne voulait que `csvDeutsch` et `csvMitBom`.
// ============================================================
//  Josan-Export — Marken-Fundament (PLAN-V2 §1.5 / §11, Wortlaut :
//  « tout les export de l'app doivent etre retravailler de façon très
//  premium … un gabarit premium unique — logo, typographie,
//  en-têtes/pieds de page — réutilisé PARTOUT = cohérence totale »).
//
//  EINZIGE Quelle der Export-Identität (Navy/Gold, Logo, Typo,
//  Zahlen-/Datums-Formate, Dateinamen). Sowohl der PDF-Motor
//  (lib/export/pdf.js) als auch der Excel-Motor (lib/export/excel.js)
//  ziehen ihre Farben und Metadaten von hier — kein Export definiert
//  je wieder eigene Farben. Farbwerte gespiegelt aus styles.js (C.*).
// ============================================================
import { activeLocale } from "../../i18n.js";
import { heuteIso } from "../dates.js"; import { dateiSicher } from "../format.js";

// ---------- Farbpalette (Hex, ohne #) — gespiegelt aus styles.js C.* ----------
export const FARBEN = {
  navy:     "0C1826", // C.shell  — Kopfband
  navy2:    "13233A", // C.shell2
  navy3:    "1B324E", // C.shell3 — Block-Titel
  gold:     "B0893C", // C.prim
  goldSoft: "D4BC85", // C.primSoft
  goldPale: "F4EBD6", // C.primPale
  goldDeep: "8F7434", // C.primDeep
  cream:    "FAF8F4", // C.paper — Zebra hell
  cream2:   "F6EFDD", // wärmeres Creme (Zeilen)
  weiss:    "FFFFFF",
  line:     "EAE5DB", // C.line
  lineSoft: "F1ECE2", // C.lineSoft
  ink:      "1A2738", // C.ink — Text
  body:     "45505F", // C.body
  slate:    "72767E", // C.slate — Sekundärtext
  slate2:   "9AA0A8",
  green:    "376E44", // C.green (05.09 : un ton plus sombre, contraste ≥ 4,9:1)
  red:      "A2332F", // C.red
  amber:    "B06A22", // C.amber
};

/** Hex (ohne #) → ExcelJS-ARGB "FFRRGGBB". */
export const argb = (hex) => "FF" + String(hex || "").replace(/^#/, "").toUpperCase();

/** Hex (ohne #) → jsPDF-RGB-Tripel [r,g,b]. */
export function rgb(hex) {
  const h = String(hex || "").replace(/^#/, "").trim();
  // Une couleur illisible ne doit JAMAIS produire NaN : le générateur PDF
  // rendrait un document cassé au moment où il part chez un tiers. Repli noir.
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return [0, 0, 0];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

// ---------- Firmen-Metadaten (Kopf/Fuß aller Exporte) ----------
export const FIRMA = {
  name: "Josan-Bahnbetrieb",
  claim: "Einsatzplanung & Controlling",
  fuss: "Josan-Bahnbetrieb · Einsatzplanung — automatisch erzeugt aus dem Josan-Cockpit",
  vertraulich: "Vertraulich — nur zur internen Verwendung",
};

// ---------- Export-Formatierer (Zahlen tabellarisch, DE-Norm) ----------
/** Betrag deutsch: 1.234,56 € (tabellenfähig). */
export function exEuro(n) {
  const v = Math.round((+n || 0) * 100) / 100 || 0;   // revue 11.11 : −0 → 0, jamais « -0,00 € »
  return v.toLocaleString(activeLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}
/** Dezimalzahl deutsch ohne €. */
export function exZahl(n, dez = 2) {
  const s = (Number(n) || 0).toLocaleString(activeLocale(), { minimumFractionDigits: dez, maximumFractionDigits: dez });
  // Revue 11.11 : un reste d'arrondi négatif (−0,001) s'écrivait « -0,00 ». Le
  // signe tombe quand TOUS les chiffres sont nuls ; l'arrondi lui-même ne change pas.
  return /[1-9]/.test(s) ? s : s.replace(/^[^\d]+/, "");
}
/** Minuten → dezimale Stunden "7,50" (Steuerberater-Norm). */
export function exStundenDez(min) {
  return exZahl((min || 0) / 60, 2);
}
/** Minuten → "7:30" (Anzeige). */
export function exStundenHM(min) {
  const m = Math.max(0, Math.round(min || 0));
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
}
/** Date → "18.07.2026". */
export function exDatum(d) {
  // Revue 11.11 : une date ABSENTE n'est pas le 01.01.1970 (new Date(null)) ; et
  // un jour civil « YYYY-MM-DD » se lit tel qu'écrit, sans passer par UTC.
  if (d == null || d === "") return "—";
  const iso = typeof d === "string" && /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.trim());
  if (iso) return +iso[3] >= 1 && +iso[3] <= 31 && +iso[2] >= 1 && +iso[2] <= 12 ? `${iso[3]}.${iso[2]}.${iso[1]}` : "—";
  const x = d instanceof Date ? d : new Date(d);
  if (isNaN(x)) return "—";
  return `${String(x.getDate()).padStart(2, "0")}.${String(x.getMonth() + 1).padStart(2, "0")}.${x.getFullYear()}`;
}
/** Zeitstempel jetzt "18.07.2026, 14:05". */
export function exJetzt() {
  const d = new Date();
  return `${exDatum(d)}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Standard-Dateiname: Josan_<Bereich>_<ISO-Datum>.<ext>. */
export function dateiName(bereich, ext, suffix) {
  const iso = heuteIso();
  const teil = dateiSicher([bereich, suffix].filter(Boolean).join("_"));   // AUD-D18-001 : ä/ö/ü/ß translittérés
  return `Josan_${teil}_${iso}.${ext}`;
}

// ============================================================
//  n°241 — LE NOM DU FICHIER DIT PAR QUELLE PORTE IL EST SORTI
//
//  Trois écrans exportent la paie d'un MÊME mois, et chacun exporte un fait
//  différent. Deux d'entre eux écrivaient le même nom de fichier :
//
//      module Lohn (onglet)  ->  Josan_DATEV_Lohn_2026-08.csv   AVEC Lohnart
//                                                               2000 (−6,98 €)
//      legacy LOHN-GRUNDLAGE ->  Josan_DATEV_Lohn_2026-08.csv   SANS
//
//  Chacun est juste devant son écran (l'un dit le versé, l'autre le brut),
//  mais le Steuerberater qui reçoit les deux ne peut pas les distinguer — et
//  dans un dossier de téléchargement le second EFFACE le premier. Le brut et
//  le versé se sont retrouvés sous un seul nom, et c'est le hasard de l'ordre
//  des clics qui décidait lequel survivait.
//
//  Famille (ii) — une valeur que personne ne lit : la porte est connue de
//  l'écran (son titre le dit), elle n'était écrite nulle part dans le fichier.
//
//  L'en-tête de ce fichier revendique déjà les NOMS DE FICHIERS comme part de
//  l'identité d'export. Les quatre portes de paie l'avaient contourné avec des
//  chaînes en ligne ; elles passent désormais toutes par ici, et la porte est
//  un argument OBLIGATOIRE — on ne peut plus l'oublier en silence.
// ============================================================

/** Les portes d'export de la paie d'un mois. Une porte = un écran = un fait.
 *
 *  `monat`     — module Lohn (Brutto + Abzüge + AUSZAHLUNG). C'est le fichier
 *                de référence : il garde le nom que le Steuerberater connaît.
 *  `grundlage` — écran legacy « LOHN-GRUNDLAGE » : le BRUT seul, sans retenue.
 *  `buero`     — salaires de bureau (Wortlaut n°143), comptés séparément.
 *                Cette porte nommait DÉJÀ sa portée et garde son nom exact ;
 *                elle entre ici pour que la table dise toutes les portes, pas
 *                seulement celles qui se marchaient dessus.
 *  `gesamt`    — 01.10.2026 · DÉCISION 42 : le TROISIÈME fichier, qui porte
 *                les deux autres ensemble (les retenues, l'arrondi et le
 *                versé de `monat`, la case « Abgerechnet » de `grundlage`)
 *                sans remplacer ni l'un ni l'autre. Il est NOMMÉ (« Gesamt »)
 *                et DATÉ (le jour où il a été tiré) : deux tirages du même
 *                mois ne s'écrasent pas, et celui qui l'ouvre sait de quand
 *                date la case qui libère le salaire. */
export const LOHN_PORTEN = ["monat", "grundlage", "buero", "gesamt"]; export const csvMitBom = (name, text) => (/DATEV/i.test(String(name || "")) ? String(text) : "\uFEFF" + String(text)); // R34 (Koordinator 27.10) : Excel lit l'UTF-8 seulement avec BOM — jamais pour un fichier DATEV ; seul le TÉLÉCHARGEMENT le porte, la pièce archivée et son empreinte restent le texte

/** Nom de fichier d'un export de paie. `porte` est obligatoire : c'est elle
 *  qui empêche deux écrans d'écrire le même fichier pour le même mois.
 *  `erstellt` (« YYYY-MM-DD ») est OBLIGATOIRE pour la porte `gesamt` — un
 *  fichier qui se dit daté sans date serait le nom du n°241 rejoué. */
export function lohnDateiname(art, porte, monat, erstellt = null) {
  const m = dateiSicher(monat || "");
  const a = dateiSicher(art || "");   // AUD-D18-001 : « Hans-Mueller », jamais « Hans-M-ller »
  switch (porte) {
    case "monat":     return `Josan_${a}_${m}.csv`;
    case "grundlage": return `Josan_${a}-Grundlage_${m}.csv`;
    // n°143/n°238 : nom d'origine, déjà distinct et déjà prouvé à l'écran.
    case "buero":     return `DATEV-Buero-${m}.csv`;
    case "gesamt": {
      const d = String(erstellt || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d))
        throw new Error("lohnDateiname: die Gesamt-Datei braucht ihr Erstellungsdatum (YYYY-MM-DD)");
      return `Josan_${a}-Gesamt_${m}_erstellt-${d}.csv`;
    }
    default:
      throw new Error(`lohnDateiname: unbekannte Export-Porte "${porte}"`);
  }
}

// ============================================================
//  28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid) — DEZIMALKOMMA UND CRLF
//  IN DEN LOHN-, BÜRO- UND DATEV-DATEIEN.
//
//  Mesuré sur VT2609 : les fichiers de paie écrivaient « 2732.56 » et des fins
//  de ligne LF. Un Excel allemand lit « 2732.56 » comme du TEXTE (la colonne
//  ne s'additionne plus) et « 1.50 » comme une DATE ; DATEV attend la virgule.
//  Une seule règle pour tous les fichiers de paie, appliquée à leur sortie :
//  un champ NON entre guillemets qui est un nombre décimal (« -12.50 »,
//  « +3.00 ») prend la virgule ; les textes entre guillemets ne bougent pas ;
//  chaque ligne finit par CRLF. Les colonnes, leur ordre et les montants ne
//  changent pas — seule l'écriture du séparateur décimal change.
// ============================================================
const DEZIMAL = /^[+-]?\d+\.\d+$/;
function felderMitQuote(zeile) {
  const out = []; let cur = ""; let q = false;
  for (let i = 0; i < zeile.length; i++) {
    const c = zeile[i];
    if (c === '"') { if (q && zeile[i + 1] === '"') { cur += '""'; i++; continue; } q = !q; cur += c; continue; }
    if (c === ";" && !q) { out.push(cur); cur = ""; continue; }
    cur += c;
  }
  out.push(cur);
  return out;
}
/** Le texte d'un CSV de paie (« ; », LF ou CRLF) → décimales à virgule, fins de ligne CRLF. */
export function csvDeutsch(text) {
  const s = String(text == null ? "" : text).replace(/\r\n/g, "\n");
  const ende = s.endsWith("\n");
  const zeilen = (ende ? s.slice(0, -1) : s).split("\n")
    .map((z) => felderMitQuote(z).map((f) => (DEZIMAL.test(f) ? f.replace(".", ",") : /^"[=+@\t\r]/.test(f) ? "\"'" + f.slice(1) : f)).join(";"));   // S3 : un nom qui commence par = + @ n'est pas une formule
  return zeilen.join("\r\n") + (ende ? "\r\n" : "");
}
