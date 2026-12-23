// ============================================================
//  P2 · 02.10.2026 — LE PLANUNGSASSISTENT SE COMMANDE AUSSI EN PARLANT.
//  (Wortlaut 340 ; docs/KONZEPT-PLANUNGSASSISTENT-V2.md, section 9, lot H ;
//   docs/KONZEPT-JOSAN-ASSISTENT-V4.md, section 6.2 : « poser un Kasten depuis
//   une phrase ».)
//
//  « Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI » devient un
//  BROUILLON de Kasten : un chantier, un jour, un horaire, des postes ouverts.
//  Rien n'est écrit ici ; l'hôte montre le brouillon, attend le oui, et pose
//  le Kasten par sa propre porte. Les postes ouverts sont ensuite proposés par
//  le brouillon de la semaine, comme tous les autres.
//
//  PUR. Il lit la phrase par les lecteurs que le Josan-Assistent emploie déjà
//  (`uhrzeitAus`, `datumAus`), et les fonctions au catalogue de la maison.
//
//  RIEN N'EST DEVINÉ. Ce que la phrase ne dit pas est NOMMÉ dans `fehlend` :
//  un jour absent ne devient pas « lundi », un horaire absent ne devient pas
//  « 07:00-15:00 », un nombre absent devant une fonction vaut UN poste parce
//  que « die SA » en désigne un, et cela se dit (`anzahlAngenommen`).
// ============================================================
import { normalisieren, datumAus, uhrzeitAus } from "../assistent/lesehilfe.js";   // 23.12 : là où ces trois lectures vivent ; faktenraum.js emmenait la connaissance de Josan dans le Wochenplan
import { FUNKTIONS_KATALOG } from "../funktionen.js";
import { emptyBlock } from "../woche.js";
import { dayDate, isoDay } from "../dates.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Le verbe qui fait d'une phrase un ordre de planification. */
const PLAN_VERB = /^\s*(?:bitte\s+)?(?:plane?|planen|einplanen|leg(?:e)?\s+an)\b/;
export const istPlanSatz = (text) => PLAN_VERB.test(normalisieren(text));

const WOCHENTAG = [
  ["montag", "lundi", "monday"], ["dienstag", "mardi", "tuesday"], ["mittwoch", "mercredi", "wednesday"],
  ["donnerstag", "jeudi", "thursday"], ["freitag", "vendredi", "friday"], ["samstag", "sonnabend", "samedi", "saturday"],
  ["sonntag", "dimanche", "sunday"],
];
/** Le jour de la semaine nommé dans la phrase : 0 (lundi) à 6, ou `null`. */
export function wochentagAus(text) {
  const n = normalisieren(text);
  for (let d = 0; d < 7; d += 1) {
    if (WOCHENTAG[d].some((w) => new RegExp(`\\b${w}\\b`).test(n))) return d;
  }
  return null;
}

const ZAHLWORT = { ein: 1, eine: 1, einen: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, funf: 5, sechs: 6, sieben: 7, acht: 8 };
/** HF-IOS 30.11 : le caractère (point de code, paire de substitution comprise) juste avant `i` — ce que lisait le lookbehind en mode u ; "" au début. */
const zeichenDavor = (s, i) => {
  if (i <= 0) return "";
  const lo = s.charCodeAt(i - 1);
  if (i >= 2 && lo >= 0xdc00 && lo <= 0xdfff) { const hi = s.charCodeAt(i - 2); if (hi >= 0xd800 && hi <= 0xdbff) return s.slice(i - 2, i); }
  return s.slice(i - 1, i);
};

/**
 *  Les postes : « eine SA und zwei SI », « 2 x SI ». Chaque fonction est lue AU
 *  CATALOGUE par son sigle, écrit comme la maison l'écrit ; le sigle le plus
 *  long gagne. Un code à trois chiffres seul n'est pas lu ici. Rend
 *  `[{ funktion, anzahl, anzahlAngenommen }]` dans l'ordre de la phrase.
 */
export function postenAus(text) {
  const t = txt(text);
  const sigel = FUNKTIONS_KATALOG.map((f) => ({ code: String(f.code), k: txt(f.kuerzel) })).filter((f) => f.k)
    .sort((a, b) => b.k.length - a.k.length);
  const treffer = [];
  const belegt = [];
  const frei = (a, b) => belegt.every(([x, y]) => b <= x || a >= y);
  for (const f of sigel) {
    const k = f.k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    // HF-IOS 30.11 : le lookbehind « pas de [\p{L}\d] » devant le sigle (SyntaxError sur iOS < 16.4) est tenu À LA MAIN, au même endroit :
    // sans nombre devant (m[1] absent), un sigle collé à une lettre ou un chiffre n'est pas un départ — on repart à la position
    // suivante, exactement comme le moteur l'aurait fait. Avec un nombre devant, le sigle suit un blanc : la condition tient déjà.
    const re = new RegExp(`(?:(\\d{1,2}|[A-Za-zäöüÄÖÜ]+)\\s*(?:x|×)?\\s+)?(${k})(?![\\p{L}\\d])`, "gu");
    const naechster = () => {
      for (let m = re.exec(t); m; m = re.exec(t)) {
        if (m[1] !== undefined || !/[\p{L}\d]/u.test(zeichenDavor(t, m.index))) return m;
        re.lastIndex = m.index + ((t.codePointAt(m.index) || 0) > 0xffff ? 2 : 1);
      }
      return null;
    };
    for (let m = naechster(); m; m = naechster()) {
      const ab = m.index + m[0].lastIndexOf(m[2]);
      const bis = ab + m[2].length;
      if (!frei(ab, bis)) continue;
      belegt.push([ab, bis]);
      const vor = normalisieren(m[1] || "");
      // revue 11.11 (l-revue-d PS1) : le chiffre qui FINIT une heure (« von 22 bis 6 SA », « 22-6 SA », « 7:30 SA ») ou un
      // nombre à virgule (« 1,5 SA ») n'est pas un nombre de postes — le compte est alors SUPPOSÉ (1), et le brouillon le dit.
      const istUhr = /^\d+$/.test(vor) && /(?:\bbis|\d\s*[-–]|\d[:.,])\s*$/iu.test(t.slice(0, m.index).replace(/\s+$/, " ").replace(/([:.,])\s+$/, "$1 "));
      const zahl = istUhr ? 0 : /^\d+$/.test(vor) ? Number(vor) : ZAHLWORT[vor];
      treffer.push({ ab, funktion: `${f.code} ${f.k}`, anzahl: zahl > 0 ? zahl : 1, anzahlAngenommen: !(zahl > 0) });
    }
  }
  return treffer.sort((a, b) => a.ab - b.ab).map(({ funktion, anzahl, anzahlAngenommen }) => ({ funktion, anzahl, anzahlAngenommen }));
}

/** Le chantier : ce qui suit le verbe, jusqu'au jour, à la virgule ou au
 *  premier chiffre. « Plane Hanau Nord am Montag » rend « Hanau Nord ». */
export function baustelleAus(text) {
  const m = /^\s*(?:bitte\s+)?(?:plane?|planen|einplanen|leg(?:e)?\s+an)\s+(.+?)(?=\s+(?:am|an|fuer|für|von|ab|den|le|on)\b|\s*,|\s+\d|$)/iu.exec(txt(text));
  const roh = m ? txt(m[1]) : "";
  if (!roh) return null;
  // Un sigle de fonction ou un nom de jour n'est pas un chantier.
  if (wochentagAus(roh) != null) { const ohneTag = roh.replace(/\s+(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)$/iu, ""); if (ohneTag === roh || !ohneTag || /^(?:am|an|den|fuer|für|von|ab|le|on)$/iu.test(ohneTag) || wochentagAus(ohneTag) != null) return null; return ohneTag; }   // 27.10.2026 : « Plane Hanau Montag … » (sans « am ») gardait le jour dans le nom et perdait le chantier
  const sigel = new Set(FUNKTIONS_KATALOG.map((f) => txt(f.kuerzel).toUpperCase()));
  return sigel.has(roh.toUpperCase()) ? null : roh;
}

/**
 *  LA PHRASE, LUE. `week` est la semaine affichée : une date écrite (« am
 *  5.10. ») doit tomber dans CETTE semaine, sinon elle est nommée hors semaine
 *  au lieu d'être rangée sur un jour qui n'est pas le sien.
 *
 *  Rend `{ erkannt, werte: { baustelle, d, datum, von, bis, posten }, fehlend }`.
 *  `fehlend` porte des codes : « baustelle », « tag », « tag_ausserhalb »,
 *  « uhrzeit », « posten ».
 */
export function planSatz(text, { week = null } = {}) {
  if (!istPlanSatz(text)) return { erkannt: false, werte: null, fehlend: [] };
  const fehlend = [];
  const baustelle = baustelleAus(text);
  if (!baustelle) fehlend.push("baustelle");

  let d = wochentagAus(text);
  const dat = datumAus(text);
  if (dat) { const genannt = d;   // 27.10.2026 : un jour ET une date — la date décide, et un désaccord se nomme au lieu de ranger la Schicht sur le jour dit
    // Une date écrite : on cherche son jour dans la semaine affichée.
    d = null;
    if (week && week.monday) {
      for (let i = 0; i < 7; i += 1) {
        const x = dayDate(week.monday, i);
        if (x.getDate() === dat.tag && x.getMonth() + 1 === dat.monat && (dat.jahr == null || x.getFullYear() === dat.jahr)) { d = i; break; }
      }
    }
    if (d == null) fehlend.push("tag_ausserhalb"); else if (genannt != null && genannt !== d) { fehlend.push("tag_widerspruch"); d = null; }
  } else if (d == null) fehlend.push("tag");

  const zeit = uhrzeitAus(text, dat ? dat.roh : "");
  if (!zeit) fehlend.push("uhrzeit");
  const posten = postenAus(text);
  if (!posten.length) fehlend.push("posten");

  return {
    erkannt: true,
    werte: {
      baustelle, d,
      datum: d != null && week && week.monday ? isoDay(dayDate(week.monday, d)) : null,
      von: zeit ? zeit.von : null, bis: zeit ? zeit.bis : null,
      posten,
    },
    fehlend,
  };
}

/**
 *  LE KASTEN DU BROUILLON, dans la forme de la maison (`emptyBlock`) : le
 *  titre et l'horaire sur le jour dit, une ligne par poste, la fonction
 *  écrite et le nom VIDE. `null` tant que la phrase est incomplète : un
 *  Kasten à moitié deviné ne se pose pas.
 */
export function kastenAusSatz(r) {
  if (!r || !r.erkannt || r.fehlend.length) return null;
  const w = r.werte;
  const b = emptyBlock();
  b.titles[w.d] = w.baustelle;
  b.days[w.d] = { ...b.days[w.d], uhrzeit: `${w.von}-${w.bis}` };
  const leer7 = () => Array.from({ length: 7 }, () => ({}));
  for (const p of w.posten) {
    for (let i = 0; i < p.anzahl; i += 1) {
      const perDay = leer7();
      perDay[w.d] = { gemeldet: "", funktion: p.funktion, abgerechnet: "", maId: "" };
      b.pers.push({ perDay });
    }
  }
  return b;
}
