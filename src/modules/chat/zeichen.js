// ============================================================
//  11.11.2026 · audit du domaine chat — COUPER UN TEXTE SANS COUPER UN SIGNE.
//
//  `text.slice(0, n)` compte en unités UTF-16 : un emoji en occupe deux, et une
//  coupe qui tombe entre les deux laisse une DEMI-PAIRE au bout du texte.
//  À l'écran c'est un « � » ; au serveur c'est pire : Postgres refuse un JSON
//  qui porte une demi-paire (22P02, mesuré sous PGlite), donc l'écriture
//  entière est rejetée — une citation de 140 signes dont le 140ᵉ est un emoji
//  rendait le message « nicht gesendet », à chaque nouvel essai.
//
//  `ganzSchnitt` coupe au plus à `max` unités et recule d'une si la coupe
//  tombait au milieu d'une paire. Jamais plus long que `slice`, jamais invalide.
// ============================================================
export function ganzSchnitt(text, max) {
  const t = String(text == null ? "" : text);
  const n = Math.max(0, Math.floor(Number(max) || 0));
  if (t.length <= n) return t;
  const c = n > 0 ? t.charCodeAt(n - 1) : 0;
  return t.slice(0, c >= 0xd800 && c <= 0xdbff ? n - 1 : n);
}

/** Le premier SIGNE entier d'un mot (une initiale) — `w[0]` rendait la moitié
 *  d'un emoji pour « 🚧 Gleisbau ». */
export const erstesZeichen = (wort) => Array.from(String(wort == null ? "" : wort))[0] || "";
