// ============================================================
//  PROJEKTIERUNG · LIRE UN KM, UNE RÄUMZEIT, UN PEGEL (calcul pur)
//
//  Une seule lecture pour le PDF (siplaModell.js) et pour le formulaire
//  (siplaManuell.js). Rien n'est deviné : ce qui ne se lit pas rend null, et
//  l'appelant le dit.
//
//  Un km s'écrit « 12,400 », parfois « 12.400 » (le point n'est PAS un
//  séparateur de milliers : aucune ligne n'a de km 12 400), ou « 12,4+50 »
//  (hectomètre + mètres : 12,450).
// ============================================================

/** Un km écrit seul → nombre ; sinon null. */
export function kmLesen(text) {
  const m = String(text ?? "").trim().match(/^(\d+(?:[.,]\d+)*)(?:\s*\+\s*(\d{1,3}))?$/);
  if (!m) return null;
  const basisText = m[1].includes(",") ? m[1].replace(/\./g, "").replace(",", ".") : m[1];
  if (!/^\d+(\.\d+)?$/.test(basisText)) return null;
  const basis = Number(basisText);
  if (m[2] == null) return basis;
  // Le « + » ajoute des mètres au kilomètre entier (+450) ou à l'hectomètre (,4+50) ; toute autre forme est douteuse.
  const stellen = (basisText.split(".")[1] || "").length;
  if (stellen > 1 || (stellen === 1 && Number(m[2]) >= 100)) return null;
  return Math.round((basis + Number(m[2]) / 1000) * 1000) / 1000;
}

const ZAHL = String.raw`(\d+(?:[.,]\d+)+(?:\s?\+\s?\d{1,3})?|\d+\+\d{3})`;
const KM_ZAHL = String.raw`(\d+[.,]\d{3}|\d+[.,]\d\s?\+\s?\d{1,3}|\d+\+\d{3})`;
const KEINE_EINHEIT = String.raw`(?!\s*(?:km\/h|m\b|s\b|Uhr|%)|[.,:+]?\d)`;
const BIS = String.raw`\s*(?:bis|–|-)\s*(?:km:?\s*)?`;
const WEITERE = String.raw`(?:\s*(?:,|;|und|sowie)\s*(?:von\s*)?(?:km:?\s*)?${KM_ZAHL}${BIS}${KM_ZAHL}${KEINE_EINHEIT})`;

/**
 * Tous les km d'un texte, dans l'ordre. « von km 56,345 bis 57,025 » porte
 * DEUX km : le second s'écrit parfois sans « km » (jamais suivi d'une unité).
 * « … und 15,000 bis 16,000 » : un second tronçon, écrit sans répéter « km ».
 */
export function kmWerte(text) {
  const t = String(text || "");
  const aus = [];
  const re = new RegExp(String.raw`\bkm:?\s*${ZAHL}(?:${BIS}${ZAHL}${KEINE_EINHEIT})?((?:${WEITERE.replace(/\((?=\\d)/g, "(?:")})*)`, "gi");
  for (const m of t.matchAll(re)) {
    aus.push(kmLesen(m[1]));
    if (m[2] != null) aus.push(kmLesen(m[2]));
    for (const p of String(m[3] || "").matchAll(new RegExp(KM_ZAHL, "g"))) aus.push(kmLesen(p[1]));
  }
  // « 12,400 bis 13,000 » sans le mot « km » : trois décimales des deux côtés, sans unité, c'est un km.
  if (!aus.length) for (const m of t.matchAll(new RegExp(String.raw`(?:^|[^\d.,])(\d+,\d{3})\s*(?:km)?\s*(?:bis|–|-)\s*(\d+,\d{3})${KEINE_EINHEIT}`, "gi"))) aus.push(kmLesen(m[1]), kmLesen(m[2]));
  return aus.filter((x) => x != null);
}

/** La Räumzeit écrite en 1.5 : `s` = secondes, `ohne` = « gesperrt / entfällt » (lu sûrement, sans nombre), `unlesbar` = un texte dont on ne tire rien. */
export function raeumzeitLesen(text) {
  const t = String(text ?? "").trim();
  if (!t) return { s: null, ohne: false, unlesbar: false };
  const m = t.match(/^(\d+(?:,\d+)?)\s*(?:s|sek|sekunden?)\b\.?/i);
  if (m) return { s: Number(m[1].replace(",", ".")), ohne: false, unlesbar: false };
  const ohne = /^(gesperrt|entfällt|keine|-|–|—|\/)/i.test(t);
  return { s: null, ohne, unlesbar: !ohne };
}

/** « 85 », « 85 dB(A) », « ca. 85 », « 85-90 » → le nombre le plus fort (le bruit ne se sous-estime pas) ; `genau` dit si c'était un nombre seul. */
export function pegelLesen(text) {
  const t = String(text ?? "").trim();
  if (/^\d+$/.test(t)) return { dbA: Number(t), genau: true };
  const z = [...t.matchAll(/\d{1,3}(?:,\d+)?/g)].map((m) => Number(m[0].replace(",", "."))).filter((n) => n <= 160);
  return { dbA: z.length ? Math.max(...z) : null, genau: /^\d{1,3}(?:,\d+)?\s*dB(\s*\(A\))?$/i.test(t) };
}
