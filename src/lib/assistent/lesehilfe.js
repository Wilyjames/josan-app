// ============================================================
//  LES LECTEURS NUS D'UNE PHRASE — la base commune du Faktenraum et de la
//  grammaire (SMART lot C partie 2, concept V2 §3 et §6).
//
//  07.10.2026. Ces fonctions vivaient dans `faktenraum.js` et elles y
//  servaient bien ; la grammaire en a besoin des mêmes, au caractère près.
//  Les recopier aurait fait DEUX lectures de la date, qui dérivent le jour où
//  l'une est corrigée — exactement le travers que la maison refuse. Elles sont
//  donc posées ici, une seule fois, et `faktenraum.js` les ré-exporte pour que
//  rien de ce qui les importait déjà ne change de chemin.
//
//  AUCUNE N'INVENTE RIEN. Une année absente reste `null`, une heure illisible
//  rend `null`, une semaine hors de 1 à 53 n'est pas une semaine. Ce fichier
//  ne connaît ni la maison, ni les droits, ni l'écran : il lit du texte.
// ============================================================
import { isoDay } from "../dates.js";

/** Le texte, mis à plat : apostrophes unifiées, lettres turques et polonaises
 *  ramenées à leur base, signes retirés, minuscules. C'est la forme sur
 *  laquelle TOUS les motifs travaillent. */
export function normalisieren(text) {
  return String(text == null ? "" : text)
    .replace(/[’`´]/g, "'")
    .replace(/ı/g, "i").replace(/İ/g, "I").replace(/ł/g, "l").replace(/Ł/g, "L")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** Les jours relatifs, texte normalisé : décalage en jours depuis aujourd'hui. */
export const RELATIV = Object.freeze([
  [/\b(ubermorgen|uebermorgen|apres[- ]demain|day after tomorrow|obur gun|pojutrze|poimaine)\b/, 2],
  [/\b(morgen|demain|tomorrow|yarin|jutro|maine)\b/, 1],
  [/\b(heute|aujourd'?hui|today|bugun|dzis|dzisiaj|azi|astazi)\b/, 0],
]);

/** Le jour relatif de la question, en ISO, ou `null`. `jetzt` vient de l'hôte
 *  (`welt.jetzt`) ; sans lui, l'heure de l'appareil. */
export function relativesDatum(text, jetzt = null) {
  const n = normalisieren(text);
  for (const [re, plus] of RELATIV) {
    if (re.test(n)) {
      const d = jetzt instanceof Date && !isNaN(jetzt) ? new Date(jetzt) : new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() + plus);
      return isoDay(d);
    }
  }
  return null;
}

/** Les mois, par RACINE, dans les six langues (texte normalisé). */
export const MONATS_STAMM = [
  ["jan", "ocak", "stycz", "ian"], ["feb", "fev", "subat", "lut"],
  ["mar"], ["apr", "avr", "nisan", "kwie"], ["mai", "may", "maj"],
  ["jun", "juin", "haziran", "czerw", "iun"], ["jul", "juil", "temmuz", "lip", "iul"],
  ["aug", "aou", "agust", "sierp"], ["sep", "eylul", "wrzes"],
  ["okt", "oct", "ekim", "pazdz"], ["nov", "kasim", "listop", "noi"],
  ["dez", "dec", "aralik", "grud"],
];

/** Le numéro du mois d'un mot, ou `null`. */
export const monatVon = (wort) => {
  const w = String(wort || "");
  if (w.length < 3) return null;
  const i = MONATS_STAMM.findIndex((st) => st.some((s) => w.startsWith(s)));
  return i < 0 ? null : i + 1;
};

const gueltigerTag = (j, m, t) => {
  if (!(m >= 1 && m <= 12 && t >= 1 && t <= 31)) return false;
  if (j == null) return true;
  const d = new Date(j, m - 1, t, 12);
  return d.getMonth() === m - 1 && d.getDate() === t;
};
const vierstellig = (j) => (j == null ? null : (j < 100 ? 2000 + j : j));
const zweistellig = (h, mi) => `${String(h).padStart(2, "0")}:${String(mi || 0).padStart(2, "0")}`;

/** La date de la question : `{ tag, monat, jahr|null, roh }` ou `null`.
 *  Trois écritures : ISO, « 2.10.(2026) » / « 2/10 », et le mois en toutes
 *  lettres (« 2. Oktober », « 2 octobre », « October 2 », « 2 Ekim'de »,
 *  « 2 października », « 2 octombrie »). L'année n'est JAMAIS inventée :
 *  absente, elle vaut `null`, et c'est le contexte qui dira s'il l'établit. */
export function datumAus(text) {
  const n = normalisieren(text);
  let m = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(n);
  if (m && gueltigerTag(+m[1], +m[2], +m[3])) return { tag: +m[3], monat: +m[2], jahr: +m[1], roh: m[0] };
  m = /\b(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?\b/.exec(n);
  if (m && gueltigerTag(vierstellig(m[3] ? +m[3] : null), +m[2], +m[1])) {
    return { tag: +m[1], monat: +m[2], jahr: m[3] ? vierstellig(+m[3]) : null, roh: m[0] };
  }
  const re = /\b(\d{1,2})\.?\s*(?:de\s+|of\s+)?([a-z]+)(?:'?[a-z]*)?(?:\s+(\d{4}))?/g;
  for (let x = re.exec(n); x; x = re.exec(n)) {
    const monat = monatVon(x[2]);
    if (monat && gueltigerTag(x[3] ? +x[3] : null, monat, +x[1])) {
      return { tag: +x[1], monat, jahr: x[3] ? +x[3] : null, roh: x[0] };
    }
  }
  const en = /\b([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?\b(?:,?\s+(\d{4}))?/g;
  for (let x = en.exec(n); x; x = en.exec(n)) {
    const monat = monatVon(x[1]);
    if (monat && gueltigerTag(x[3] ? +x[3] : null, monat, +x[2])) {
      return { tag: +x[2], monat, jahr: x[3] ? +x[3] : null, roh: x[0] };
    }
  }
  return null;
}

/** L'horaire « de … à … » dans les six langues, ou `null`. La date déjà lue
 *  est retirée du texte, pour que « 2.10. 22-6 » ne donne pas « 2 à 10 ». */
export function uhrzeitAus(text, datumRoh = "") {
  let n = normalisieren(text);
  if (datumRoh) n = n.replace(datumRoh, " ");
  const re = /(\d{1,2})(?:[:.h](\d{2}))?\s*(?:uhr|h)?\s*(?:'?(?:den|dan|ten|tan)\s*(?:(?:bis|a|to|until|till|do|la|-|–)\s*)?|(?:bis|a|to|until|till|do|la|-|–)\s*)(\d{1,2})(?:[:.h](\d{2}))?/;
  const m = re.exec(n);
  if (!m) return null;
  const [vh, vm, bh, bm] = [+m[1], m[2] ? +m[2] : 0, +m[3], m[4] ? +m[4] : 0];
  if (vh > 24 || bh > 24 || vm > 59 || bm > 59) return null;
  return { von: zweistellig(vh % 24, vm), bis: zweistellig(bh % 24, bm) };
}

/** La semaine calendaire demandée : « KW 40 », « semaine 40 », « week 40 »,
 *  « hafta 40 » / « 40. hafta », « tydzień 40 », « săptămâna 40 ». */
export function kwAus(text) {
  const n = normalisieren(text);
  const m = /\b(?:kw|week|semaine|hafta|tydzien|tygodni[ua]|saptamana|saptamanii)\s*(\d{1,2})\b/.exec(n)
    || /\b(\d{1,2})\.?\s*(?:kw|hafta)\b/.exec(n);
  if (!m) return null;
  const kw = +m[1];
  return kw >= 1 && kw <= 53 ? kw : null;
}

/** Une année écrite en toutes lettres dans la question, ou `null`. */
export const jahrAus = (text) => {
  const m = /\b(20\d{2})\b/.exec(String(text == null ? "" : text));
  return m ? +m[1] : null;
};
