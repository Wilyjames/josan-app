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
import { wort } from "./lauf1226.js";
import { isoDay, berlinTag, berlinTagPlus } from "../dates.js";

/** Le texte, mis à plat : apostrophes unifiées, lettres turques et polonaises
 *  ramenées à leur base, signes retirés, minuscules. C'est la forme sur
 *  laquelle TOUS les motifs travaillent. */
const normal = wort(normalRoh);   // Z2 26.12 : dieselben Namen und Wörter nur einmal (lauf1226.js)
export function normalisieren(text) { return normal(text); }
function normalRoh(text) {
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

/** BUGS-947/S037-6 — « MORGEN » EST DEMAIN ET C'EST AUSSI LE MATIN. Le motif
 *  de demain était testé avant celui d'aujourd'hui et sans frontière de
 *  salutation : « Guten Morgen, wer arbeitet heute? » rendait la date de
 *  demain, et « heute morgen » — ce matin — aussi. L'assistant répondait sur
 *  le mauvais jour, sans un mot d'erreur. On retire donc d'abord les deux
 *  tournures où « morgen » ne nomme aucun lendemain. */
const MORGEN_OHNE_TAG = [
  [/\bguten\s+morgen\b/g, " "],
  [/\b(heute|gestern)\s+morgen\b/g, "$1"],
];

/** Le jour relatif de la question, en ISO, ou `null`.
 *
 *  `jetzt` vient de l'hôte (`welt.jetzt`) ; sans lui, l'heure de l'appareil.
 *
 *  BUGS-947/S038-1 — DEUX CHOSES QUE CETTE FONCTION NE FAISAIT PAS.
 *   ① Seul un `instanceof Date` était retenu pour `jetzt`, alors que les
 *     appelants passent `welt.jetzt`, d'ordinaire une CHAÎNE ISO : elle était
 *     jetée, et l'horloge de l'appareil décidait.
 *   ② Le jour était calculé avec les accesseurs LOCAUX. Le même instant
 *     donnait trois « aujourd'hui » selon le fuseau du poste. La maison décide
 *     en Europe/Berlin (n°252), et le code le NOMME : `berlinTag`.
 *  Un instant illisible ne fait pas une date fausse : l'horloge reprend la
 *  main, comme avant. */
export function relativesDatum(text, jetzt = null) {
  let n = normalisieren(text);
  for (const [re, ersatz] of MORGEN_OHNE_TAG) n = n.replace(re, ersatz);
  for (const [re, plus] of RELATIV) {
    if (re.test(n)) {
      const heute = berlinTag(jetzt) || berlinTag(new Date());
      return heute ? berlinTagPlus(heute, plus) : isoDay(new Date());
    }
  }
  return null;
}

/**  BUGS-947/S037-7 — LES MOIS SE NOMMENT EN MOTS ENTIERS.
 *
 *  Cette table portait des RACINES (« mar », « mai », « aug ») cherchées par
 *  `startsWith`. N'importe quel mot qui commence comme un mois devenait donc ce
 *  mois : « 5 Augen » rendait le 5 août, « 3 maine » le 3 mai, « 2 mardi » le
 *  2 mars — une date que personne n'avait écrite. Et le même défaut servait
 *  ailleurs : `ortAus` (faktenraum.js) écarte un lieu dont le nom est un mois,
 *  ce qui jetait « Marburg ».
 *
 *  Chaque case liste donc les mots ENTIERS du mois dans les six langues de la
 *  maison, avec les flexions qui arrivent vraiment : l'abréviation allemande
 *  et anglaise, le génitif polonais (« października » → `pazdziernika`), le
 *  nominatif polonais, et les formes roumaines. Le suffixe turc (« Ekim'de »)
 *  est déjà détaché par le motif de `datumAus`, qui ne garde que `ekim`.
 *
 *  Texte NORMALISÉ (`normalisieren`) : minuscules, signes retirés, « ł » → `l`.
 *  Le nom reste `MONATS_STAMM` : `faktenraum.js` le ré-exporte. */
export const MONATS_STAMM = [
  ["januar", "jan", "janner", "jaenner", "janvier", "january", "ocak", "styczen", "stycznia", "ianuarie"],
  ["februar", "feb", "fevrier", "february", "subat", "luty", "lutego", "februarie"],
  ["marz", "maerz", "mar", "mars", "march", "mart", "marzec", "marca", "martie"],
  ["april", "apr", "avril", "nisan", "kwiecien", "kwietnia", "aprilie"],
  ["mai", "may", "mayis", "maj", "maja"],
  ["juni", "jun", "juin", "june", "haziran", "czerwiec", "czerwca", "iunie"],
  ["juli", "jul", "juillet", "july", "temmuz", "lipiec", "lipca", "iulie"],
  ["august", "aug", "aout", "agustos", "sierpien", "sierpnia", "augustie"],
  ["september", "sep", "sept", "septembre", "eylul", "wrzesien", "wrzesnia", "septembrie"],
  ["oktober", "okt", "oct", "octobre", "october", "ekim", "pazdziernik", "pazdziernika", "octombrie"],
  ["november", "nov", "novembre", "kasim", "listopad", "listopada", "noiembrie"],
  ["dezember", "dez", "dec", "decembre", "december", "aralik", "grudzien", "grudnia", "decembrie"],
];

/** L'index inverse : un mot entier → le numéro de son mois. */
const MONATS_WORT = new Map();
MONATS_STAMM.forEach((liste, i) => { for (const w of liste) MONATS_WORT.set(w, i + 1); });

/** Le numéro du mois d'un mot, ou `null`. Le mot ENTIER décide ; un point
 *  d'abréviation final (« Okt. ») ne compte pas pour une lettre. */
export const monatVon = (wort) => {
  const w = String(wort || "").replace(/\.$/, "");
  if (w.length < 3) return null;
  const m = MONATS_WORT.get(w);
  return m == null ? null : m;
};

const gueltigerTag = (j, m, t) => {
  if (!(m >= 1 && m <= 12 && t >= 1 && t <= 31)) return false;
  if (j == null) j = 2024;   // revue 11.11 (P081-2) : sans année, une année bissextile juge — le 31.02 n'existe dans aucune, le 29.02 dans certaines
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
  //  BUGS-947/S037-8 — UNE HEURE N'EST PAS UNE DATE. « Schicht um 6.10 Uhr »
  //  etait lu comme le 6 octobre et la question changeait de jour sans un mot.
  //  « 8.12 » nu reste une date : c'est ce qui SUIT qui tranche.
  m = ersteDatumsform(n);   // T-06 : CHAQUE forme « n.n » est jugée, pas la première seule (note et code en fin de fichier)
  if (m) {
    return m;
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

// ------------------------------------------------------------
//  T-06 (audit transverse 11.11) — `datumAus` : SEULE LA PREMIÈRE FORME
//  « n.n » ÉTAIT JUGÉE. S037-8 n'avait écarté que « … Uhr » : dans « von 7.10
//  bis 16.00 am 6.10. », « 7.10 » est un HORAIRE, il passait quand même et la
//  question changeait de jour sans un mot. On essaie donc CHAQUE forme, et on
//  écarte celle qui ouvre un « von … bis … » dont l'autre borne n'est pas une
//  date : « von 7.10 bis 16.00 » est une plage d'heures, « vom 1.10 bis 5.10 »
//  reste une plage de jours et garde son premier jour. BUGS-947/S037-8 tient
//  toujours : « 6.10 Uhr » n'est pas une date, « 8.12 » nu en reste une.
//  Écrit EN FIN DE MODULE (règle src/lib) : aucune ligne citée ne se décale.
// ------------------------------------------------------------
/** « von A bis B » : A est-il une HEURE plutôt qu'une date ? Il l'est quand B
 *  n'est pas lui-même une date valable — « von 7.10 bis 16.00 » (il n'y a pas
 *  de mois 00). « vom 1.10 bis 5.10 » reste une plage de jours. */
function istZeitspanne(davor, danach) {
  if (!/\bvo[nm]\s*$/.test(davor)) return false;
  const z = /^\s*bis\s+(\d{1,2})[.:/](\d{1,2})(?:[./](\d{2,4}))?/.exec(danach);
  if (!z) return false;
  return !gueltigerTag(vierstellig(z[3] ? +z[3] : null), +z[2], +z[1]);
}
/** La première forme « jour.mois(.année) » qui soit une date et pas un horaire,
 *  ou `null`. */
function ersteDatumsform(n) {
  const num = /\b(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?\b(?!\s*(?:uhr|h)\b)/g;
  for (let x = num.exec(n); x; x = num.exec(n)) {
    if (!gueltigerTag(vierstellig(x[3] ? +x[3] : null), +x[2], +x[1])) continue;
    if (istZeitspanne(n.slice(0, x.index), n.slice(x.index + x[0].length))) continue;
    return { tag: +x[1], monat: +x[2], jahr: x[3] ? vierstellig(+x[3]) : null, roh: x[0] };
  }
  return null;
}
