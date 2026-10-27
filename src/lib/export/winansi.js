// ============================================================
//  R34 · 27.10.2026 — CE QUE LA POLICE STANDARD DE jsPDF SAIT ÉCRIRE.
//
//  MESURE. Les trois moteurs jsPDF de la maison (le gabarit premium
//  `lib/export/pdf.js`, les documents `lib/dokument/pdf.js`, le Stundenzettel
//  `lohn/nachweisPdf.js`) écrivent en Helvetica standard, encodée WinAnsi.
//  Un signe hors de cette table n'y lève pas : il sort FAUX. Relu par pdfjs :
//  « Kılıç Şahin » → « K1l1ç ^ahin », « Łukasz Żółć » → « Aukasz {óB »,
//  « → » disparaît. Le nom d'un Mitarbeiter, d'une Baustelle ou d'un client
//  imprimé de travers sur un document officiel.
//
//  LA RÈGLE EST CELLE DES ORIGINAUX (`dokument/original/werkzeug.js#
//  sicherText`) : un signe que la police porte reste tel quel ; sinon sa
//  lettre de base (ł → l, ı → i, ş → s) ; sinon « ? » — jamais un signe
//  inventé par l'encodage. Les flèches et puces deviennent leur forme ASCII.
// ============================================================

// La table WinAnsi (cp1252) au-delà de Latin-1 : 0x80–0x9F.
const CP1252 = new Set([..."€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ"]);

const ERSATZ = Object.freeze({
  "ł": "l", "Ł": "L", "ı": "i", "İ": "I", "đ": "d", "Đ": "D",
  "→": "->", "←": "<-", "⇒": "=>", "↔": "<->", "≥": ">=", "≤": "<=", "≠": "!=",
  "✓": "v", "✔": "v", "✗": "x", "✘": "x", "☐": "", "□": "", "▪": "•", "●": "•",
  "\u2009": " ", "\u202F": " ", "\u2011": "-", "\u2212": "-", "\u2010": "-",
});

const kodierbar = (z) => {
  const c = z.codePointAt(0);
  return (c >= 0x20 && c <= 0x7E) || (c >= 0xA0 && c <= 0xFF) || c === 0x0A || c === 0x0D || c === 0x09 || CP1252.has(z);
};

/** Le texte, signe par signe, tel que Helvetica (WinAnsi) peut l'écrire. */
export function winAnsiText(s) {
  if (s == null) return s;
  const t = String(s);
  // Le cas courant (allemand, ASCII) ne paie rien.
  if ([...t].every(kodierbar)) return t;
  let out = "";
  for (const z of t) {
    if (kodierbar(z)) { out += z; continue; }
    const e = ERSATZ[z];
    if (e != null) { out += e; continue; }
    const basis = z.normalize("NFD").replace(/[̀-ͯ]/g, "");
    out += basis && basis !== z && [...basis].every(kodierbar) ? basis : "?";
  }
  return out;
}

const sicher = (t) => (Array.isArray(t) ? t.map(sicher) : typeof t === "string" ? winAnsiText(t) : t);

/** Pose la règle sur UNE instance jsPDF : tout ce qui écrit ou mesure du
 *  texte (y compris ce que jspdf-autotable lui demande) passe par
 *  `winAnsiText`. Rend l'instance. */
export function winAnsiSchuetzen(doc) {
  if (!doc || doc.__winAnsi) return doc;
  for (const m of ["text", "getTextWidth", "splitTextToSize", "getStringUnitWidth", "getTextDimensions"]) {
    const orig = doc[m];
    if (typeof orig !== "function") continue;
    doc[m] = function (t, ...rest) { return orig.call(this, sicher(t), ...rest); };
  }
  doc.__winAnsi = true;
  return doc;
}
