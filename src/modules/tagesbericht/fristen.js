// ============================================================
//  TAGESBERICHT · D5 — FRISTEN (échéances récurrentes par tâche), la RÈGLE PURE côté client.
//  Concept TB.2 v7 §4 D (« Fristen par tâche, récurrentes, calculées (pas stockées), seule l'exécution l'est ;
//  week-end / férié RP → Werktag précédent »), axe T3 §2.4. Migration : 20261126120000_tagesbericht_fristen.sql.
//
//  JUMELLE de tagesbericht_frist_regel / _werktag / _termine (SQL) : mêmes règles, mêmes dates (banc
//  fristen-pglite : client = serveur sur 2026–2030). Les fériés de Rhénanie-Palatinat sont calculés ICI (Pâques de
//  Meeus/Jones/Butcher, la liste fixe de RP), comme tagesbericht_feiertage_rp (20261124230000) : aucun import de
//  lib/feiertageLand.js ni de lib/feiertagListe.js (ils tirent des modules de paie : lohnEinstellungenWirkung.js,
//  lohn.js). Ce fichier n'importe RIEN : pur, sans horloge, sans réseau, sans paie.
//
//  La liste FERMÉE des règles (regel) :
//    { art: "monatlich", tag: 1…31 }            jour N du mois (29–31 : le dernier jour d'un mois plus court) ;
//    { art: "monatlich_letzter" }               le dernier Werktag du mois ;
//    { art: "woechentlich", wochentag: 1…7 }    ISO (1 = lundi … 7 = dimanche) ;
//    { art: "quartalsweise", monat: 1…3, tag }  jour N du 1er, 2e ou 3e mois de chaque trimestre ;
//    { art: "jaehrlich", monat: 1…12, tag }     TT.MM. (29.02 → 28.02 une année non bissextile ; 30.02, 31.04 : non).
//  Une date nominale qui tombe un samedi, un dimanche ou un férié RP est ramenée au Werktag PRÉCÉDENT.
// ============================================================

export const FRIST_ARTEN = Object.freeze(["monatlich", "monatlich_letzter", "woechentlich", "quartalsweise", "jaehrlich"]);
export const WOCHENTAGE_KURZ = Object.freeze(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);
export const WOCHENTAGE_LANG = Object.freeze(["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]);
/** La fenêtre de « Mein Tagesbericht » : une échéance se montre au plus 7 jours avant (serveur : heute + 7). */
export const FRIST_VORLAUF_TAGE = 7;

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const pad2 = (n) => String(n).padStart(2, "0");
const isoAus = (j, m, t) => `${j}-${pad2(m)}-${pad2(t)}`;
const ms = (iso) => { const x = ISO.exec(iso); return Date.UTC(+x[1], +x[2] - 1, +x[3]); };
const ausMs = (n) => new Date(n).toISOString().slice(0, 10);
const TAG = 86400000;

/** Un jour « AAAA-MM-JJ » valide, sinon "". */
export function fristTag(x) {
  const s = String(x == null ? "" : x).trim().slice(0, 10);
  const m = ISO.exec(s);
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return isNaN(d) || d.toISOString().slice(0, 10) !== s ? "" : s;
}
/** iso + n jours. */
export const plusTage = (iso, n) => ausMs(ms(iso) + n * TAG);
/** 1 = lundi … 7 = dimanche (ISO). */
export const isoWochentag = (iso) => ((new Date(ms(iso)).getUTCDay() + 6) % 7) + 1;
const monatsLaenge = (j, m) => new Date(Date.UTC(j, m, 0)).getUTCDate();

const OSTERN = new Map();
/** Le dimanche de Pâques (grégorien, Meeus/Jones/Butcher) — le même calcul que tagesbericht_feiertage_rp. */
export function ostern(jahr) {
  const j = Number(jahr);
  if (OSTERN.has(j)) return OSTERN.get(j);
  const a = j % 19, b = Math.floor(j / 100), c = j % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const iso = isoAus(j, Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1);
  OSTERN.set(j, iso);
  return iso;
}

const FEIERTAGE = new Map();
/** Les fériés LÉGAUX de Rhénanie-Palatinat d'une année, triés : Neujahr, Karfreitag, Ostermontag, 1. Mai,
 *  Christi Himmelfahrt, Pfingstmontag, Fronleichnam, Tag der Deutschen Einheit, Allerheiligen, 25. et 26.12.
 *  Hors 1900–2200 : [] (comme le serveur). */
export function feiertageRP(jahr) {
  const j = Number(jahr);
  if (!Number.isInteger(j) || j < 1900 || j > 2200) return [];
  if (!FEIERTAGE.has(j)) {
    const o = ostern(j);
    FEIERTAGE.set(j, Object.freeze([isoAus(j, 1, 1), plusTage(o, -2), plusTage(o, 1), isoAus(j, 5, 1), plusTage(o, 39),
      plusTage(o, 50), plusTage(o, 60), isoAus(j, 10, 3), isoAus(j, 11, 1), isoAus(j, 12, 25), isoAus(j, 12, 26)].sort()));
  }
  return FEIERTAGE.get(j).slice();
}
/** Un Werktag de RP ? (ni samedi, ni dimanche, ni férié RP) */
export function istWerktagRP(iso) {
  const d = fristTag(iso);
  return !!d && isoWochentag(d) < 6 && !feiertageRP(+d.slice(0, 4)).includes(d);
}
/** Le Werktag de RP au plus tard ce jour (samedi, dimanche, férié → le jour ouvré précédent). */
export function werktagVor(iso) {
  let d = fristTag(iso);
  if (!d) return "";
  for (let i = 0; i < 14 && !istWerktagRP(d); i += 1) d = plusTage(d, -1);
  return d;
}

const zahl = (v, lo, hi) => (typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi ? v : null);

/** La règle dans sa forme canonique (les seuls champs de son art), ou null si elle sort de la liste fermée.
 *  Même jugement que tagesbericht_frist_regel (serveur). */
export function regelNorm(regel) {
  if (!regel || typeof regel !== "object" || Array.isArray(regel) || typeof regel.art !== "string") return null;
  const { art } = regel;
  if (art === "monatlich_letzter") return { art };
  if (art === "monatlich") { const tag = zahl(regel.tag, 1, 31); return tag == null ? null : { art, tag }; }
  if (art === "woechentlich") { const w = zahl(regel.wochentag, 1, 7); return w == null ? null : { art, wochentag: w }; }
  if (art === "quartalsweise") {
    const monat = zahl(regel.monat, 1, 3), tag = zahl(regel.tag, 1, 31);
    return monat == null || tag == null ? null : { art, monat, tag };
  }
  if (art === "jaehrlich") {
    const monat = zahl(regel.monat, 1, 12), tag = zahl(regel.tag, 1, 31);
    if (monat == null || tag == null || tag > monatsLaenge(2028, monat)) return null;   // 29.02 oui, 30.02 / 31.04 non
    return { art, monat, tag };
  }
  return null;
}

/** Les jours d'échéance d'une règle dans [von ; bis] (au plus 800 jours), triés, sans doublon. Jumelle exacte de
 *  tagesbericht_frist_termine : date nominale (jour trop grand → dernier jour du mois), puis Werktag précédent. */
export function fristTermine(regel, von, bis) {
  const r = regelNorm(regel), a = fristTag(von), b = fristTag(bis);
  if (!r || !a || !b || b < a || (ms(b) - ms(a)) / TAG > 800) return [];
  const ende = plusTage(b, 14);
  const aus = new Set();
  if (r.art === "woechentlich") {
    for (let d = plusTage(a, (r.wochentag - isoWochentag(a) + 7) % 7); d <= ende; d = plusTage(d, 7)) aus.add(werktagVor(d));
  } else {
    let j = +a.slice(0, 4), m = +a.slice(5, 7);
    while (isoAus(j, m, 1) <= ende) {
      if (r.art === "monatlich" || r.art === "monatlich_letzter"
        || (r.art === "quartalsweise" && ((m - 1) % 3) + 1 === r.monat) || (r.art === "jaehrlich" && m === r.monat)) {
        const tag = r.art === "monatlich_letzter" ? 31 : r.tag;
        aus.add(werktagVor(isoAus(j, m, Math.min(tag, monatsLaenge(j, m)))));
      }
      m += 1;
      if (m > 12) { m = 1; j += 1; }
    }
  }
  return [...aus].filter((d) => d >= a && d <= b).sort();
}

/** Les n prochaines échéances à partir de `ab` (inclus) — la Vorschau du Stamm. */
export function naechsteTermine(regel, ab, n = 3) {
  const a = fristTag(ab);
  if (!a || !regelNorm(regel)) return [];
  const out = [];
  for (let von = a; out.length < n && von <= plusTage(a, 3 * 366); von = plusTage(von, 400)) {
    for (const d of fristTermine(regel, von, plusTage(von, 399))) { if (out.length < n) out.push(d); }
  }
  return out;
}

/** « Mo 10.12. » */
export function fristDatumKurz(iso) {
  const d = fristTag(iso);
  return d ? `${WOCHENTAGE_KURZ[isoWochentag(d) - 1]} ${d.slice(8, 10)}.${d.slice(5, 7)}.` : "";
}

/** La règle en clair (allemand, comme l'écran). */
export function regelText(regel) {
  const r = regelNorm(regel);
  if (!r) return "";
  if (r.art === "monatlich") return `monatlich am ${r.tag}.${r.tag >= 29 ? " (sonst Monatsletzter)" : ""}`;
  if (r.art === "monatlich_letzter") return "monatlich am letzten Werktag";
  if (r.art === "woechentlich") return `wöchentlich am ${WOCHENTAGE_LANG[r.wochentag - 1]}`;
  if (r.art === "quartalsweise") return `quartalsweise am ${r.tag}. im ${r.monat}. Quartalsmonat`;
  return `jährlich am ${pad2(r.tag)}.${pad2(r.monat)}.`;
}

/** L'état d'une occurrence pour l'écran : "erledigt" | "ueberfaellig" | "offen". */
export function fristZustand(fall, heute) {
  if (!fall) return "offen";
  if (fall.erledigt === true) return "erledigt";
  return fall.ueberfaellig === true || (fristTag(fall.faellig_am) && fristTag(heute) && fall.faellig_am < heute) ? "ueberfaellig" : "offen";
}

/** Les occurrences d'une tâche (thema_id) dans la liste du serveur (tagesbericht_fristen_lesen), triées. */
export function fristenFuerThema(liste, themaId) {
  if (!Array.isArray(liste) || themaId == null) return [];
  return liste.filter((f) => f && f.thema_id === themaId).sort((x, y) => String(x.faellig_am).localeCompare(String(y.faellig_am)));
}

/** Le lundi de la semaine d'un jour. */
export const wochenAnfang = (iso) => { const d = fristTag(iso); return d ? plusTage(d, 1 - isoWochentag(d)) : ""; };
