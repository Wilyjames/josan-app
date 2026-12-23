// ============================================================
//  PROJEKTIERUNG · LE TEXTE QUE LA POLICE STANDARD SAIT ÉCRIRE
//
//  Un seul nettoyage pour tous les PDF du module. Ce fichier n'importe rien.
// ============================================================

/** Les signes de WinAnsi au-delà du Latin-1 (0x80 à 0x9F du codage). */
const WINANSI_OBEN = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
const ERSATZ = Object.freeze({
  "→": "->", "←": "<-", "↔": "<->", "≤": "<=", "≥": ">=", "≈": "ca.", "−": "-", "‐": "-", "‑": "-", "‒": "-", "―": "-",
  "′": "'", "″": "\"", "ł": "l", "Ł": "L", "đ": "d", "Đ": "D", "ı": "i", "ẞ": "SS",
  "⌈": "aufgerundet (", "⌉": ")",   // la police n'a pas ces signes : « n = ?L ÷ 2a? + 1 » au Materialbedarf
});
// Les signes sans largeur, les espaces de toute sorte et les accents combinants : écrits par leur numéro, pour qu'aucun éditeur ne les avale.
const bereich = (...paare) => new RegExp(`[${paare.map(([von, bis]) => `\\u{${von.toString(16)}}-\\u{${bis.toString(16)}}`).join("")}]`, "gu");
const UNSICHTBAR = bereich([0xAD, 0xAD], [0x200B, 0x200F], [0x2060, 0x2060], [0xFE0E, 0xFE0F], [0xFEFF, 0xFEFF]);
const LEERRAUM = bereich([0x09, 0x0D], [0x1680, 0x1680], [0x2000, 0x200A], [0x2028, 0x2029], [0x202F, 0x202F], [0x205F, 0x205F], [0x3000, 0x3000]);
const AKZENTE = bereich([0x300, 0x36F]);
const schreibbar = (zeichen) => {
  const c = zeichen.codePointAt(0);
  return (c >= 0x20 && c <= 0x7E) || (c >= 0xA0 && c <= 0xFF) || WINANSI_OBEN.includes(zeichen);
};

/**
 * La police standard de pdf-lib ne connaît que WinAnsi : un signe hors de
 * ce jeu fait échouer la page entière. Un NOM doit rester lisible (le journal
 * dit qui a acquitté) : une lettre accentuée hors Latin-1 garde sa lettre de base
 * (« Ş » → « S », « ł » → « l »), et seul ce qui n'a aucune lettre de base
 * (un pictogramme, une autre écriture) devient « ? ». Le dossier, la feuille,
 * le Streckenband, les Protokolle et l'Einweisung passent tous par ici : le même texte partout.
 */
export function druckText(text) {
  let aus = "";
  for (const zeichen of String(text ?? "").normalize("NFC").replace(UNSICHTBAR, "").replace(LEERRAUM, " ")) {
    if (schreibbar(zeichen)) { aus += zeichen; continue; }
    if (ERSATZ[zeichen] != null) { aus += ERSATZ[zeichen]; continue; }
    const basis = zeichen.normalize("NFKD").replace(AKZENTE, "");
    aus += basis && [...basis].every(schreibbar) ? basis : "?";
  }
  return aus;
}
